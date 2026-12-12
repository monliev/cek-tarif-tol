import 'dart:math' as math;

/// Geographic coordinate for a toll gate or interchange.
class GateCoord {
  const GateCoord({
    required this.lat,
    required this.lng,
  });

  factory GateCoord.fromJson(Map<String, dynamic> json) {
    final lat = json['lat'];
    final lng = json['lng'];
    if (lat is! num || lng is! num || !lat.isFinite || !lng.isFinite) {
      throw const FormatException('Invalid GateCoord lat/lng');
    }
    return GateCoord(lat: lat.toDouble(), lng: lng.toDouble());
  }

  final double lat;
  final double lng;
}

/// Public toll gate metadata returned by TollGraph.getPublicGates().
class TollGate {
  const TollGate({
    required this.name,
    required this.region,
    required this.segments,
    this.alias = '',
    this.coord,
  });

  final String name;
  final String region;
  final List<String> segments;
  final String alias;
  final GateCoord? coord;

  String get subtitle {
    final parts = <String>[region];
    if (segments.isNotEmpty) {
      parts.add(segments.take(2).join(', '));
    }
    return parts.join(' • ');
  }
}

/// Nearest gate match produced by Haversine lookup.
class NearestGateMatch {
  const NearestGateMatch({
    required this.gate,
    required this.distanceKm,
  });

  final TollGate gate;
  final double distanceKm;
}

/// Computes great-circle distance in kilometers between two coordinates.
double haversineKm(GateCoord a, GateCoord b) {
  const earthRadiusKm = 6371.0;
  double toRad(double deg) => deg * math.pi / 180.0;
  final dLat = toRad(b.lat - a.lat);
  final dLng = toRad(b.lng - a.lng);
  final sLat = math.sin(dLat / 2);
  final sLng = math.sin(dLng / 2);
  final h = sLat * sLat + math.cos(toRad(a.lat)) * math.cos(toRad(b.lat)) * sLng * sLng;
  return 2 * earthRadiusKm * math.asin(math.min(1.0, math.sqrt(h)));
}
