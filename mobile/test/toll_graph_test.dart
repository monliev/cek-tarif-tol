import 'dart:collection';
import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:tariftol/domain/models/toll_network.dart';
import 'package:tariftol/domain/models/toll_rates.dart';
import 'package:tariftol/domain/services/toll_graph.dart';

Map<String, int> _buildJunctionClasses(TollNetworkData network) {
  final jAdj = <String, List<String>>{};
  for (final pair in network.junctions) {
    jAdj.putIfAbsent(pair[0], () => []).add(pair[1]);
    jAdj.putIfAbsent(pair[1], () => []).add(pair[0]);
  }
  final eqMap = <String, int>{};
  var classId = 0;
  for (final node in jAdj.keys) {
    if (eqMap.containsKey(node)) continue;
    final queue = Queue<String>()..add(node);
    eqMap[node] = classId;
    while (queue.isNotEmpty) {
      final curr = queue.removeFirst();
      for (final nb in jAdj[curr] ?? const <String>[]) {
        if (!eqMap.containsKey(nb)) {
          eqMap[nb] = classId;
          queue.add(nb);
        }
      }
    }
    classId++;
  }
  return eqMap;
}

void main() {
  final rawText = File('assets/data/toll_network.json').readAsStringSync();
  final rawJson = jsonDecode(rawText) as Map<String, dynamic>;
  final network = TollNetworkData.fromJson(rawJson);
  final graph = TollGraph.fromNetwork(network);

  group('TollGraph Schema & Integrity', () {
    test('exposes >= 150 public gates with valid Indonesian coords and no __hub__ leaks', () {
      final gates = graph.getPublicGates();
      expect(gates.length, greaterThanOrEqualTo(150));
      final names = <String>{};
      for (final g in gates) {
        expect(g.name.startsWith('__hub__'), isFalse);
        expect(g.name.trim(), isNotEmpty);
        expect(g.coord, isNotNull, reason: 'Missing coord for ${g.name}');
        expect(g.coord!.lat, inInclusiveRange(-11.0, 6.0));
        expect(g.coord!.lng, inInclusiveRange(95.0, 141.0));
        names.add(g.name);
      }
      expect(names.containsAll(['Nusa Dua', 'Ngurah Rai', 'Benoa', 'Ujung Pandang (Makassar Kota)']), isTrue);
    });

    test('every non-junction edge has strictly positive & monotonic Gol I..V rates', () {
      for (final edge in graph.debugEdges()) {
        if (edge.isJunction) {
          for (final k in TollRates.rateKeys) {
            expect(edge.rates[k], equals(0));
          }
        } else {
          var prev = 0.0;
          for (final k in TollRates.rateKeys) {
            expect(edge.rates[k], greaterThan(0), reason: '${edge.from} -> ${edge.to}');
            expect(edge.rates[k], greaterThanOrEqualTo(prev));
            prev = edge.rates[k];
          }
        }
      }
    });

    test('exhaustive intra-cluster zero-cost shortcut check (>5000 pairs)', () {
      final eqMap = _buildJunctionClasses(network);
      final clusters = graph.getClusters();
      var checkedPairs = 0;

      for (final cluster in clusters) {
        for (var i = 0; i < cluster.length; i++) {
          for (var j = i + 1; j < cluster.length; j++) {
            final a = cluster[i];
            final b = cluster[j];
            final res = graph.getShortestPath(a, b);
            expect(res, isNotNull);
            expect(res!.isSameGateError, isFalse);
            checkedPairs++;

            final sameJunction = eqMap.containsKey(a) && eqMap[a] == eqMap[b];
            if (res.totalRates.gol1Int == 0) {
              expect(
                sameJunction,
                isTrue,
                reason: 'Unintended Rp 0 shortcut between $a and $b (${res.path.join(" -> ")})',
              );
            }
          }
        }
      }
      expect(checkedPairs, greaterThan(5000));
    });
  });

  group('44 Popular Route Spot-Checks (Parity with JS)', () {
    const checks = [
      // Jabodetabek
      (from: 'Cawang', to: 'Pluit', gol1: 11000, gol2: 16500, gol4: 19000),
      (from: 'Cawang', to: 'Ciawi', gol1: 7500, gol2: 12000, gol4: 17000),
      (from: 'Cawang', to: 'Cimanggis', gol1: 7500, gol2: 12000, gol4: 17000),
      (from: 'Cawang', to: 'Sentul Selatan', gol1: 7500, gol2: 12000, gol4: 17000),
      (from: 'Cawang', to: 'Bandara Soekarno-Hatta', gol1: 19500, gol2: 28000, gol4: 31500),
      (from: 'Pluit', to: 'Bandara Soekarno-Hatta', gol1: 8500, gol2: 11500, gol4: 12500),
      (from: 'Pondok Pinang', to: 'Rorotan', gol1: 17000, gol2: 25000, gol4: 33500),
      (from: 'Cawang', to: 'Simpang Semplak', gol1: 22500, gol2: 34500, gol4: 47000),
      (from: 'Cawang', to: 'Limo', gol1: 22500, gol2: 35000, gol4: 47500),
      (from: 'Jakarta IC', to: 'Cibitung', gol1: 9500, gol2: 14000, gol4: 19000),
      (from: 'Jakarta IC', to: 'Karawang Barat', gol1: 16500, gol2: 24500, gol4: 32500),
      (from: 'Jakarta IC', to: 'Cikampek', gol1: 27000, gol2: 40500, gol4: 54000),

      // Jakarta - Bandung
      (from: 'Sadang', to: 'SS Padalarang', gol1: 37000, gol2: 62500, gol4: 90500),
      (from: 'Padalarang', to: 'Cileunyi', gol1: 10000, gol2: 17500, gol4: 23500),
      (from: 'Jakarta IC', to: 'Pasteur', gol1: 75500, gol2: 122500, gol4: 172500),
      (from: 'Jakarta IC', to: 'Cileunyi', gol1: 82500, gol2: 135000, gol4: 189000),
      (from: 'Jakarta IC', to: 'Soreang', gol1: 85500, gol2: 138500, gol4: 192500),

      // Trans Jawa
      (from: 'Cikupa', to: 'Merak', gol1: 58000, gol2: 91000, gol4: 117500),
      (from: 'Balaraja Timur', to: 'Serang Timur', gol1: 31500, gol2: 49500, gol4: 64000),
      (from: 'Merak', to: 'Cikampek', gol1: 104500, gol2: 160500, gol4: 207000),
      (from: 'Kalijati', to: 'Subang', gol1: 17000, gol2: 28000, gol4: 35000),
      (from: 'Subang', to: 'Palimanan', gol1: 84000, gol2: 138500, gol4: 174000),
      (from: 'Cikampek Utama', to: 'Palimanan', gol1: 132000, gol2: 217500, gol4: 273000),
      (from: 'Semarang/Kalikangkung', to: 'Banyumanik', gol1: 6000, gol2: 9000, gol4: 12000),
      (from: 'Ungaran', to: 'Salatiga', gol1: 36500, gol2: 54500, gol4: 72500),
      (from: 'Jakarta IC', to: 'Warugunung', gol1: 929500, gol2: 1432500, gol4: 1894500),
      (from: 'Bandar', to: 'Warugunung', gol1: 98500, gol2: 163500, gol4: 217500),
      (from: 'Bandar', to: 'Jombang', gol1: 20000, gol2: 33500, gol4: 40000),
      (from: 'Bandar', to: 'Mojokerto Barat', gol1: 47000, gol2: 79000, gol4: 94000),
      (from: 'Warugunung', to: 'Driyorejo', gol1: 15000, gol2: 24500, gol4: 37000),
      (from: 'Gempol', to: 'Grati', gol1: 48500, gol2: 73000, gol4: 97000),
      (from: 'Grati', to: 'Gending', gol1: 52000, gol2: 78000, gol4: 104000),
      (from: 'Dupak', to: 'Waru', gol1: 6000, gol2: 9000, gol4: 12000),
      (from: 'Porong', to: 'Kejapanan', gol1: 6000, gol2: 9000, gol4: 12000),
      (from: 'Gempol', to: 'Pandaan', gol1: 14500, gol2: 23500, gol4: 29500),
      (from: 'Waru', to: 'Malang', gol1: 72000, gol2: 111000, gol4: 145500),
      (from: 'Junction Walantaka', to: 'SS Cikeusal', gol1: 13000, gol2: 19000, gol4: 25500),

      // Bali, Sumatera, Sulawesi, Kalimantan
      (from: 'Nusa Dua', to: 'Ngurah Rai', gol1: 14000, gol2: 21000, gol4: 28000),
      (from: 'Nusa Dua', to: 'Benoa', gol1: 14000, gol2: 21000, gol4: 28000),
      (from: 'Bakauheni Selatan', to: 'Palembang', gol1: 495000, gol2: 743000, gol4: 990500),
      (from: 'Belawan', to: 'Tebing Tinggi', gol1: 69000, gol2: 105500, gol4: 143000),
      (from: 'Ujung Pandang (Makassar Kota)', to: 'Mandai', gol1: 22000, gol2: 34500, gol4: 49000),
      (from: 'Manado', to: 'Bitung', gol1: 49000, gol2: 74000, gol4: 98500),
      (from: 'Manggar', to: 'Simpang Jembatan Mahkota 2', gol1: 146500, gol2: 219500, gol4: 293500),
    ];

    for (final tc in checks) {
      test('${tc.from} -> ${tc.to} == Rp ${tc.gol1}', () {
        final res = graph.getShortestPath(tc.from, tc.to);
        expect(res, isNotNull);
        expect(res!.isSameGateError, isFalse);
        expect(res.totalRates.gol1Int, equals(tc.gol1));
        expect(res.totalRates.gol2Int, equals(tc.gol2));
        expect(res.totalRates.gol3Int, equals(tc.gol2));
        expect(res.totalRates.gol4Int, equals(tc.gol4));
        expect(res.totalRates.gol5Int, equals(tc.gol4));

        expect(res.breakdown, isNotEmpty);
        final sumGol1 = res.breakdown.fold<int>(0, (acc, b) => acc + b.rates.gol1Int);
        expect(sumGol1, equals(tc.gol1));
        for (final node in res.path) {
          expect(node.startsWith('__hub__'), isFalse);
        }

        final rev = graph.getShortestPath(tc.to, tc.from);
        expect(rev, isNotNull);
        expect(rev!.totalRates.gol1Int, equals(tc.gol1));
      });
    }
  });

  group('Edge Cases, Geo Nearest Gate & KM Totals', () {
    test('open-system self-loop works for Bandara Soetta & Bali Mandara', () {
      final soetta = graph.getShortestPath('Bandara Soekarno-Hatta', 'Bandara Soekarno-Hatta');
      expect(soetta?.totalRates.gol1Int, equals(8500));
      final bali = graph.getShortestPath('Nusa Dua', 'Nusa Dua');
      expect(bali?.totalRates.gol1Int, equals(14000));
    });

    test('closed-system same gate returns SAME_GATE error', () {
      final same = graph.getShortestPath('Subang', 'Subang');
      expect(same, isNotNull);
      expect(same!.isSameGateError, isTrue);
    });

    test('cross-island routes return null', () {
      expect(graph.getShortestPath('Jakarta IC', 'Bakauheni Selatan'), isNull);
      expect(graph.getShortestPath('Jakarta IC', 'Nusa Dua'), isNull);
      expect(graph.getShortestPath('Palembang', 'Manggar'), isNull);
    });

    test('totalKm is positive on corridor & cross-corridor routes', () {
      expect(graph.getShortestPath('Bandar', 'Warugunung')!.totalKm, greaterThan(50));
      expect(graph.getShortestPath('Jakarta IC', 'Pasteur')!.totalKm, greaterThan(100));
      expect(graph.getShortestPath('Jakarta IC', 'Warugunung')!.totalKm, greaterThan(650));
      expect(graph.getShortestPath('Bakauheni Selatan', 'Palembang')!.totalKm, greaterThan(300));
    });

    test('findNearestGate resolves Warugunung and Cawang accurately', () {
      final sby = graph.findNearestGate(-7.3352, 112.6626);
      expect(sby, isNotNull);
      expect(sby!.gate.name, equals('Warugunung'));

      final jkt = graph.findNearestGate(-6.2452, 106.8732);
      expect(jkt, isNotNull);
      expect(jkt!.gate.name, equals('Cawang'));
    });
  });
}
