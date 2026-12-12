import 'dart:convert';

import 'package:flutter/services.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

import '../../domain/models/toll_network.dart';
import '../../domain/services/toll_graph.dart';

class TollNetworkService {
  static const String bundledAssetPath = 'assets/data/toll_network.json';
  static const String remoteDataUrl =
      'https://monliev.github.io/cek-tarif-tol/data/toll_network.json';
  static const String _otaCacheKey = 'cached_toll_network_json_v1';

  TollNetworkService({this.httpClient});

  final http.Client? httpClient;

  /// Loads cached OTA network if newer/valid, otherwise falls back to bundled asset.
  Future<({TollNetworkData data, TollGraph graph, bool fromOtaCache})> loadInitialNetwork(
    SharedPreferences prefs,
  ) async {
    final bundledString = await rootBundle.loadString(bundledAssetPath);
    final bundledJson = jsonDecode(bundledString) as Map<String, dynamic>;
    final bundledData = TollNetworkData.fromJson(bundledJson);
    final bundledGraph = TollGraph.fromNetwork(bundledData);

    final cachedString = prefs.getString(_otaCacheKey);
    if (cachedString != null && cachedString.isNotEmpty) {
      try {
        final cachedJson = jsonDecode(cachedString) as Map<String, dynamic>;
        final cachedData = TollNetworkData.fromJson(cachedJson);
        final cachedGraph = TollGraph.fromNetwork(cachedData);
        if (_compareSemver(cachedData.metadata.version, bundledData.metadata.version) >= 0 &&
            cachedData.gateCoords.isNotEmpty) {
          return (data: cachedData, graph: cachedGraph, fromOtaCache: true);
        }
      } catch (_) {
        await prefs.remove(_otaCacheKey);
      }
    }

    return (data: bundledData, graph: bundledGraph, fromOtaCache: false);
  }

  /// Fetches latest network JSON from GitHub Pages and validates it before caching.
  Future<({bool updated, String message, TollNetworkData? data, TollGraph? graph})>
      fetchAndValidateRemote(
    SharedPreferences prefs,
    String currentVersion,
  ) async {
    final client = httpClient ?? http.Client();
    try {
      final response = await client
          .get(
            Uri.parse(remoteDataUrl),
            headers: const {'Accept': 'application/json'},
          )
          .timeout(const Duration(seconds: 12));

      if (response.statusCode != 200) {
        return (
          updated: false,
          message: 'Server mengembalikan status ${response.statusCode}.',
          data: null,
          graph: null,
        );
      }

      final parsed = jsonDecode(response.body) as Map<String, dynamic>;
      final data = TollNetworkData.fromJson(parsed);
      final graph = TollGraph.fromNetwork(data);

      final cmp = _compareSemver(data.metadata.version, currentVersion);
      if (cmp <= 0) {
        return (
          updated: false,
          message: 'Data tarif sudah versi terbaru (${data.metadata.version}).',
          data: null,
          graph: null,
        );
      }

      await prefs.setString(_otaCacheKey, response.body);
      return (
        updated: true,
        message: 'Data diperbarui ke v${data.metadata.version} (${data.metadata.lastUpdated}).',
        data: data,
        graph: graph,
      );
    } catch (e) {
      return (
        updated: false,
        message: 'Gagal memeriksa update. Pastikan koneksi internet aktif.',
        data: null,
        graph: null,
      );
    }
  }

  static int _compareSemver(String a, String b) {
    final pa = a.split('.').map((e) => int.tryParse(e) ?? 0).toList();
    final pb = b.split('.').map((e) => int.tryParse(e) ?? 0).toList();
    final len = pa.length > pb.length ? pa.length : pb.length;
    for (var i = 0; i < len; i++) {
      final va = i < pa.length ? pa[i] : 0;
      final vb = i < pb.length ? pb[i] : 0;
      if (va != vb) return va.compareTo(vb);
    }
    return 0;
  }
}
