import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

class RecentRouteRecord {
  const RecentRouteRecord({
    required this.from,
    required this.to,
    required this.timestampMs,
  });

  factory RecentRouteRecord.fromJson(Map<String, dynamic> json) {
    return RecentRouteRecord(
      from: (json['from'] as String?) ?? '',
      to: (json['to'] as String?) ?? '',
      timestampMs: (json['timestampMs'] as num?)?.toInt() ?? 0,
    );
  }

  final String from;
  final String to;
  final int timestampMs;

  Map<String, dynamic> toJson() {
    return {
      'from': from,
      'to': to,
      'timestampMs': timestampMs,
    };
  }
}

class PreferencesService {
  PreferencesService(this._prefs);

  final SharedPreferences _prefs;

  static const String _keyDefaultGol = 'default_gol';
  static const String _keyDefaultRoundTrip = 'default_round_trip';
  static const String _keyOnboardingDone = 'onboarding_done';
  static const String _keyRecentRoutes = 'recent_routes_v1';
  static const String _keyDismissedBannerPrefix = 'dismissed_banner_';
  static const String _keyAdFreeUntilMs = 'ad_free_until_ms';

  int getDefaultGol() {
    final val = _prefs.getInt(_keyDefaultGol) ?? 1;
    return val.clamp(1, 5);
  }

  Future<void> setDefaultGol(int gol) async {
    await _prefs.setInt(_keyDefaultGol, gol.clamp(1, 5));
  }

  bool getDefaultRoundTrip() => _prefs.getBool(_keyDefaultRoundTrip) ?? false;

  Future<void> setDefaultRoundTrip(bool isRoundTrip) async {
    await _prefs.setBool(_keyDefaultRoundTrip, isRoundTrip);
  }

  bool isOnboardingDone() => _prefs.getBool(_keyOnboardingDone) ?? false;

  Future<void> setOnboardingDone(bool done) async {
    await _prefs.setBool(_keyOnboardingDone, done);
  }

  bool isBannerDismissed(String bannerId) {
    return _prefs.getBool('$_keyDismissedBannerPrefix$bannerId') ?? false;
  }

  Future<void> dismissBanner(String bannerId) async {
    await _prefs.setBool('$_keyDismissedBannerPrefix$bannerId', true);
  }

  int getAdFreeUntilMs() => _prefs.getInt(_keyAdFreeUntilMs) ?? 0;

  Future<void> setAdFreeUntilMs(int timestampMs) async {
    await _prefs.setInt(_keyAdFreeUntilMs, timestampMs);
  }

  List<RecentRouteRecord> getRecentRoutes() {
    final raw = _prefs.getString(_keyRecentRoutes);
    if (raw == null || raw.isEmpty) return const [];
    try {
      final decoded = jsonDecode(raw) as List<dynamic>;
      return decoded
          .map((e) => RecentRouteRecord.fromJson(e as Map<String, dynamic>))
          .where((r) => r.from.isNotEmpty && r.to.isNotEmpty)
          .toList(growable: false);
    } catch (_) {
      return const [];
    }
  }

  Future<List<RecentRouteRecord>> saveRecentRoute(String from, String to) async {
    final current = getRecentRoutes()
        .where((r) => !(r.from == from && r.to == to))
        .toList(growable: true);
    current.insert(
      0,
      RecentRouteRecord(
        from: from,
        to: to,
        timestampMs: DateTime.now().millisecondsSinceEpoch,
      ),
    );
    final trimmed = current.take(8).toList(growable: false);
    await _prefs.setString(
      _keyRecentRoutes,
      jsonEncode(trimmed.map((e) => e.toJson()).toList(growable: false)),
    );
    return trimmed;
  }

  Future<void> clearRecentRoutes() async {
    await _prefs.remove(_keyRecentRoutes);
  }
}
