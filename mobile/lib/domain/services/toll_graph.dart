import 'dart:collection';
import 'dart:math' as math;

import '../models/toll_gate.dart';
import '../models/toll_network.dart';
import '../models/toll_rates.dart';
import '../models/toll_route_result.dart';

enum _EdgeKind { openHub, corridor, p2p, junction }

class _GraphEdge {
  const _GraphEdge({
    required this.node,
    required this.rates,
    required this.segment,
    required this.region,
    required this.kind,
    this.km = 0,
  });

  final String node;
  final TollRates rates;
  final String segment;
  final String region;
  final _EdgeKind kind;
  final double km;
}

class _GateMeta {
  _GateMeta({
    required this.name,
    required this.region,
    required this.hidden,
    String segment = '',
  }) : segments = LinkedHashSet<String>.from(segment.isNotEmpty ? [segment] : const <String>[]);

  final String name;
  String region;
  final LinkedHashSet<String> segments;
  bool hidden;
}

class _OpenSelfRate {
  const _OpenSelfRate({
    required this.rates,
    required this.segment,
    required this.region,
  });

  final TollRates rates;
  final String segment;
  final String region;
}

class _PqItem {
  const _PqItem(this.node, this.priority);

  final String node;
  final double priority;
}

class _BinaryMinHeap {
  final List<_PqItem> _items = [];

  bool get isEmpty => _items.isEmpty;

  void enqueue(String node, double priority) {
    _items.add(_PqItem(node, priority));
    var idx = _items.length - 1;
    while (idx > 0) {
      final parent = (idx - 1) >> 1;
      if (_items[parent].priority <= _items[idx].priority) break;
      final tmp = _items[parent];
      _items[parent] = _items[idx];
      _items[idx] = tmp;
      idx = parent;
    }
  }

  _PqItem dequeue() {
    final top = _items.first;
    final last = _items.removeLast();
    if (_items.isNotEmpty) {
      _items[0] = last;
      var idx = 0;
      final length = _items.length;
      while (true) {
        final left = idx * 2 + 1;
        final right = left + 1;
        var smallest = idx;
        if (left < length && _items[left].priority < _items[smallest].priority) {
          smallest = left;
        }
        if (right < length && _items[right].priority < _items[smallest].priority) {
          smallest = right;
        }
        if (smallest == idx) break;
        final tmp = _items[idx];
        _items[idx] = _items[smallest];
        _items[smallest] = tmp;
        idx = smallest;
      }
    }
    return top;
  }
}

class _MutableBreakdown {
  _MutableBreakdown({
    required this.segment,
    required this.region,
    required this.from,
    required this.to,
    required this.rates,
    required this.km,
  });

  final String segment;
  final String region;
  final String from;
  String to;
  TollRates rates;
  double km;

  RouteBreakdownItem freeze(Map<String, GateCoord> gateCoords) {
    var finalKm = km;
    if (finalKm <= 0 && from.isNotEmpty && to.isNotEmpty && from != to) {
      final ca = gateCoords[from];
      final cb = gateCoords[to];
      if (ca != null && cb != null) {
        finalKm = (math.max(0.5, haversineKm(ca, cb) * 1.15) * 10).round() / 10;
      }
    } else {
      finalKm = (finalKm * 10).round() / 10;
    }
    return RouteBreakdownItem(
      segment: segment,
      region: region,
      from: from,
      to: to,
      rates: rates,
      km: finalKm,
    );
  }
}

/// Core routing and tariff graph engine (1:1 Dart port of toll_graph.js).
class TollGraph {
  TollGraph._({
    required this.metadata,
    required this.seasonalBanner,
    required this.gateAliases,
    required this.gateCoords,
  });

  factory TollGraph.fromJson(Map<String, dynamic> rawJson) {
    return TollGraph.fromNetwork(TollNetworkData.fromJson(rawJson));
  }

  factory TollGraph.fromNetwork(TollNetworkData network) {
    final graph = TollGraph._(
      metadata: network.metadata,
      seasonalBanner: network.seasonalBanner,
      gateAliases: Map.unmodifiable(network.gateAliases),
      gateCoords: Map.unmodifiable(network.gateCoords),
    );

    for (final seg in network.openSegments) {
      if (seg.id.isEmpty || seg.name.isEmpty || seg.region.isEmpty || seg.gates.isEmpty) {
        throw FormatException('Invalid openSegment definition: ${seg.id}');
      }
      TollRates.validate(seg.rates, seg.name);
      for (final key in TollRates.rateKeys) {
        if (seg.rates[key] % 500 != 0) {
          throw FormatException(
            'Open segment "${seg.name}" rate $key=${seg.rates[key]} must be a multiple of 500',
          );
        }
      }

      final hubId = '__hub__${seg.id}';
      graph._registerGate(hubId, region: seg.region, segment: seg.name, hidden: true);

      final halfRates = seg.rates.half();
      TollRates.validate(halfRates, '${seg.name} (half)');

      final allowSelf = seg.allowSelfLoop || seg.gates.length == 1;
      for (final gate in seg.gates) {
        graph._registerGate(gate, region: seg.region, segment: seg.name);
        graph._addUndirectedEdge(
          gate,
          hubId,
          halfRates,
          segment: seg.name,
          region: seg.region,
          kind: _EdgeKind.openHub,
        );
        if (allowSelf) {
          graph._openSelfRates[gate] = _OpenSelfRate(
            rates: seg.rates,
            segment: seg.name,
            region: seg.region,
          );
        }
      }
    }

    for (final cor in network.closedCorridors) {
      final stops = cor.cumulativeStops;
      TollRates.validate(stops.first.rates, '${cor.name} start (${stops.first.gate})', allowZero: true);
      for (final key in TollRates.rateKeys) {
        if (stops.first.rates[key] != 0) {
          throw FormatException(
            'Closed corridor "${cor.name}" first stop "${stops.first.gate}" must have 0 rates',
          );
        }
      }

      for (final stop in stops) {
        graph._registerGate(stop.gate, region: cor.region, segment: cor.name);
      }

      for (var i = 0; i < stops.length - 1; i++) {
        final curr = stops[i];
        final next = stops[i + 1];
        final hopRates = TollRates(
          gol1: next.rates.gol1 - curr.rates.gol1,
          gol2: next.rates.gol2 - curr.rates.gol2,
          gol3: next.rates.gol3 - curr.rates.gol3,
          gol4: next.rates.gol4 - curr.rates.gol4,
          gol5: next.rates.gol5 - curr.rates.gol5,
        );
        TollRates.validate(hopRates, '${cor.name} hop ${curr.gate}->${next.gate}');
        final hopKm = (next.km > curr.km) ? (next.km - curr.km) : 0.0;
        graph._addUndirectedEdge(
          curr.gate,
          next.gate,
          hopRates,
          segment: cor.name,
          region: cor.region,
          kind: _EdgeKind.corridor,
          km: hopKm,
        );
      }
    }

    for (final seg in network.pointToPointSegments) {
      if (seg.from == seg.to || seg.from.trim().isEmpty || seg.to.trim().isEmpty) {
        throw FormatException('Invalid pointToPointSegment definition: ${seg.id}');
      }
      TollRates.validate(seg.rates, seg.name);
      graph._registerGate(seg.from, region: seg.region, segment: seg.name);
      graph._registerGate(seg.to, region: seg.region, segment: seg.name);
      graph._addUndirectedEdge(
        seg.from,
        seg.to,
        seg.rates,
        segment: seg.name,
        region: seg.region,
        kind: _EdgeKind.p2p,
        km: seg.km,
      );
    }

    const zeroRates = TollRates.zero();
    for (final pair in network.junctions) {
      final a = pair[0];
      final b = pair[1];
      final metaA = graph._gateMeta[a];
      final metaB = graph._gateMeta[b];
      if (metaA == null || metaB == null) {
        throw FormatException('Dangling junction ["$a", "$b"]: gate not registered');
      }
      if (metaA.hidden || metaB.hidden) {
        throw FormatException('Junction cannot reference hidden node: ["$a", "$b"]');
      }
      if (a == b) {
        throw FormatException('Self-junction is invalid: "$a"');
      }
      graph._addUndirectedEdge(
        a,
        b,
        zeroRates,
        segment: 'Simpang Susun / Integrasi',
        region: '',
        kind: _EdgeKind.junction,
      );
    }

    return graph;
  }

  final NetworkMetadata metadata;
  final SeasonalBanner? seasonalBanner;
  final Map<String, String> gateAliases;
  final Map<String, GateCoord> gateCoords;

  final LinkedHashMap<String, List<_GraphEdge>> _adj = LinkedHashMap();
  final LinkedHashMap<String, _GateMeta> _gateMeta = LinkedHashMap();
  final Map<String, _OpenSelfRate> _openSelfRates = {};

  void _registerGate(
    String name, {
    String region = '',
    String segment = '',
    bool hidden = false,
  }) {
    if (name.trim().isEmpty) {
      throw FormatException('Invalid gate name: "$name"');
    }
    _adj.putIfAbsent(name, () => []);
    final existing = _gateMeta[name];
    if (existing == null) {
      _gateMeta[name] = _GateMeta(
        name: name,
        region: region,
        segment: segment,
        hidden: hidden,
      );
    } else {
      if (segment.isNotEmpty) existing.segments.add(segment);
      if (existing.region.isEmpty && region.isNotEmpty) existing.region = region;
      if (!hidden) existing.hidden = false;
    }
  }

  void _addUndirectedEdge(
    String from,
    String to,
    TollRates rates, {
    required String segment,
    required String region,
    required _EdgeKind kind,
    double km = 0,
  }) {
    _adj[from]!.add(_GraphEdge(node: to, rates: rates, segment: segment, region: region, kind: kind, km: km));
    _adj[to]!.add(_GraphEdge(node: from, rates: rates, segment: segment, region: region, kind: kind, km: km));
  }

  List<TollGate> getPublicGates() {
    final list = <TollGate>[];
    for (final meta in _gateMeta.values) {
      if (!meta.hidden) {
        list.add(
          TollGate(
            name: meta.name,
            region: meta.region,
            segments: meta.segments.toList(growable: false),
            alias: gateAliases[meta.name] ?? '',
            coord: gateCoords[meta.name],
          ),
        );
      }
    }
    list.sort((a, b) => a.name.toLowerCase().compareTo(b.name.toLowerCase()));
    return list;
  }

  TollRouteResult? getShortestPath(String start, String end) {
    final startMeta = _gateMeta[start];
    final endMeta = _gateMeta[end];
    if (startMeta == null || endMeta == null || startMeta.hidden || endMeta.hidden) {
      return null;
    }

    if (start == end) {
      final self = _openSelfRates[start];
      if (self != null) {
        return TollRouteResult(
          path: [start, start],
          totalRates: self.rates,
          breakdown: [
            RouteBreakdownItem(
              segment: self.segment,
              region: self.region,
              from: start,
              to: start,
              rates: self.rates,
            ),
          ],
        );
      }
      return const TollRouteResult.sameGateError();
    }

    final costs = <String, double>{};
    final prevFrom = <String, String>{};
    final prevEdge = <String, _GraphEdge>{};
    final pq = _BinaryMinHeap();

    for (final node in _adj.keys) {
      costs[node] = double.infinity;
    }
    costs[start] = 0;
    pq.enqueue(start, 0);

    while (!pq.isEmpty) {
      final item = pq.dequeue();
      final current = item.node;
      if (item.priority > costs[current]!) continue;
      if (current == end) break;

      final neighbors = _adj[current] ?? const [];
      for (final neighbor in neighbors) {
        final newCost = costs[current]! + neighbor.rates.gol1;
        if (newCost < costs[neighbor.node]!) {
          costs[neighbor.node] = newCost;
          prevFrom[neighbor.node] = current;
          prevEdge[neighbor.node] = neighbor;
          pq.enqueue(neighbor.node, newCost);
        }
      }
    }

    if (costs[end] == double.infinity) {
      return null;
    }

    final steps = <({String from, String to, _GraphEdge edge})>[];
    var curr = end;
    while (curr != start) {
      final from = prevFrom[curr]!;
      final edge = prevEdge[curr]!;
      steps.add((from: from, to: curr, edge: edge));
      curr = from;
    }
    final orderedSteps = steps.reversed.toList(growable: false);

    final path = <String>[start];
    for (final step in orderedSteps) {
      final meta = _gateMeta[step.to];
      if (meta != null && !meta.hidden) {
        path.add(step.to);
      }
    }

    var totalInternal = const TollRates.zero();
    final breakdown = <RouteBreakdownItem>[];
    _MutableBreakdown? active;

    for (final step in orderedSteps) {
      totalInternal = totalInternal + step.edge.rates;

      if (step.edge.kind == _EdgeKind.junction) {
        if (active != null) {
          breakdown.add(active.freeze(gateCoords));
          active = null;
        }
        continue;
      }

      final fromHidden = _gateMeta[step.from]!.hidden;
      final toHidden = _gateMeta[step.to]!.hidden;

      if (active != null && active.segment == step.edge.segment) {
        active.rates = active.rates + step.edge.rates;
        active.km += step.edge.km;
        if (!toHidden) {
          active.to = step.to;
        }
      } else {
        if (active != null) {
          breakdown.add(active.freeze(gateCoords));
        }
        active = _MutableBreakdown(
          segment: step.edge.segment,
          region: step.edge.region,
          from: fromHidden ? '' : step.from,
          to: toHidden ? '' : step.to,
          rates: step.edge.rates,
          km: step.edge.km,
        );
      }
    }

    if (active != null) {
      breakdown.add(active.freeze(gateCoords));
    }

    final totalKm = (breakdown.fold<double>(0, (acc, b) => acc + b.km) * 10).round() / 10;

    return TollRouteResult(
      path: path,
      totalRates: totalInternal,
      breakdown: breakdown,
      totalKm: totalKm,
    );
  }

  Set<String> getReachableGates(String startGate) {
    final reachable = <String>{};
    final startMeta = _gateMeta[startGate];
    if (startMeta == null || startMeta.hidden) return reachable;

    final visited = <String>{startGate};
    final queue = Queue<String>()..add(startGate);

    while (queue.isNotEmpty) {
      final node = queue.removeFirst();
      final meta = _gateMeta[node];
      if (meta != null && !meta.hidden) {
        reachable.add(node);
      }
      for (final nb in _adj[node] ?? const []) {
        if (visited.add(nb.node)) {
          queue.add(nb.node);
        }
      }
    }
    return reachable;
  }

  List<List<String>> getClusters() {
    final visited = <String>{};
    final clusters = <List<String>>[];

    for (final meta in _gateMeta.values) {
      if (meta.hidden || visited.contains(meta.name)) continue;
      final cluster = <String>[];
      final queue = Queue<String>()..add(meta.name);
      visited.add(meta.name);

      while (queue.isNotEmpty) {
        final node = queue.removeFirst();
        final nodeMeta = _gateMeta[node];
        if (nodeMeta != null && !nodeMeta.hidden) {
          cluster.add(node);
        }
        for (final nb in _adj[node] ?? const []) {
          if (visited.add(nb.node)) {
            queue.add(nb.node);
          }
        }
      }
      clusters.add(cluster);
    }
    return clusters;
  }

  /// Exposes internal edges for integrity testing (matches tariff_accuracy checks).
  Iterable<({String from, String to, bool isJunction, TollRates rates})> debugEdges() sync* {
    for (final entry in _adj.entries) {
      for (final edge in entry.value) {
        yield (
          from: entry.key,
          to: edge.node,
          isJunction: edge.kind == _EdgeKind.junction,
          rates: edge.rates,
        );
      }
    }
  }

  /// Finds nearest public gate to GPS coordinates within [maxKm] radius.
  NearestGateMatch? findNearestGate(
    double lat,
    double lng, {
    double maxKm = 80.0,
  }) {
    final userPos = GateCoord(lat: lat, lng: lng);
    NearestGateMatch? best;
    for (final gate in getPublicGates()) {
      final coord = gate.coord;
      if (coord == null) continue;
      final d = haversineKm(userPos, coord);
      if (d <= maxKm && (best == null || d < best.distanceKm)) {
        best = NearestGateMatch(gate: gate, distanceKm: d);
      }
    }
    return best;
  }
}
