import 'toll_gate.dart';
import 'toll_rates.dart';

class NetworkMetadata {
  const NetworkMetadata({
    required this.version,
    required this.lastUpdated,
    required this.source,
  });

  factory NetworkMetadata.fromJson(Map<String, dynamic> json) {
    return NetworkMetadata(
      version: (json['version'] as String?) ?? '0.0.0',
      lastUpdated: (json['lastUpdated'] as String?) ?? '-',
      source: (json['source'] as String?) ?? 'BPJT Kementerian PU',
    );
  }

  final String version;
  final String lastUpdated;
  final String source;
}

class SeasonalBanner {
  const SeasonalBanner({
    required this.enabled,
    required this.id,
    required this.badge,
    required this.title,
    required this.message,
    required this.discountPercent,
    required this.startDate,
    required this.endDate,
    required this.linkUrl,
    required this.linkLabel,
  });

  factory SeasonalBanner.fromJson(Map<String, dynamic> json) {
    return SeasonalBanner(
      enabled: json['enabled'] == true,
      id: (json['id'] as String?) ?? 'default',
      badge: (json['badge'] as String?) ?? 'Info',
      title: (json['title'] as String?) ?? '',
      message: (json['message'] as String?) ?? '',
      discountPercent: (json['discountPercent'] as num?)?.toInt() ?? 0,
      startDate: (json['startDate'] as String?) ?? '',
      endDate: (json['endDate'] as String?) ?? '',
      linkUrl: (json['linkUrl'] as String?) ?? '',
      linkLabel: (json['linkLabel'] as String?) ?? 'Info Resmi BPJT',
    );
  }

  final bool enabled;
  final String id;
  final String badge;
  final String title;
  final String message;
  final int discountPercent;
  final String startDate;
  final String endDate;
  final String linkUrl;
  final String linkLabel;

  bool isActiveOn(DateTime now) {
    if (!enabled) return false;
    final start = DateTime.tryParse(startDate);
    final endRaw = DateTime.tryParse(endDate);
    if (start != null && now.isBefore(start)) return false;
    if (endRaw != null) {
      final endInclusive = DateTime(endRaw.year, endRaw.month, endRaw.day, 23, 59, 59);
      if (now.isAfter(endInclusive)) return false;
    }
    return true;
  }
}

class OpenSegmentData {
  const OpenSegmentData({
    required this.id,
    required this.region,
    required this.name,
    required this.gates,
    required this.allowSelfLoop,
    required this.rates,
  });

  factory OpenSegmentData.fromJson(Map<String, dynamic> json) {
    final gatesRaw = json['gates'];
    if (gatesRaw is! List || gatesRaw.isEmpty) {
      throw FormatException('Invalid openSegment gates: $json');
    }
    return OpenSegmentData(
      id: json['id'] as String,
      region: json['region'] as String,
      name: json['name'] as String,
      gates: gatesRaw.cast<String>(),
      allowSelfLoop: json['allowSelfLoop'] == true,
      rates: TollRates.fromJson(json['rates'] as Map<String, dynamic>),
    );
  }

  final String id;
  final String region;
  final String name;
  final List<String> gates;
  final bool allowSelfLoop;
  final TollRates rates;
}

class ClosedCorridorStop {
  const ClosedCorridorStop({
    required this.gate,
    required this.rates,
    this.km = 0,
  });

  factory ClosedCorridorStop.fromJson(Map<String, dynamic> json) {
    return ClosedCorridorStop(
      gate: json['gate'] as String,
      rates: TollRates.fromJson(json['rates'] as Map<String, dynamic>),
      km: (json['km'] as num?)?.toDouble() ?? 0,
    );
  }

  final String gate;
  final TollRates rates;
  final double km;
}

class ClosedCorridorData {
  const ClosedCorridorData({
    required this.id,
    required this.region,
    required this.name,
    required this.cumulativeStops,
  });

  factory ClosedCorridorData.fromJson(Map<String, dynamic> json) {
    final stopsRaw = json['cumulativeStops'];
    if (stopsRaw is! List || stopsRaw.length < 2) {
      throw FormatException('Invalid closedCorridor stops: $json');
    }
    return ClosedCorridorData(
      id: json['id'] as String,
      region: json['region'] as String,
      name: json['name'] as String,
      cumulativeStops: stopsRaw
          .map((e) => ClosedCorridorStop.fromJson(e as Map<String, dynamic>))
          .toList(growable: false),
    );
  }

  final String id;
  final String region;
  final String name;
  final List<ClosedCorridorStop> cumulativeStops;
}

class PointToPointSegmentData {
  const PointToPointSegmentData({
    required this.id,
    required this.region,
    required this.name,
    required this.from,
    required this.to,
    required this.rates,
    this.km = 0,
  });

  factory PointToPointSegmentData.fromJson(Map<String, dynamic> json) {
    return PointToPointSegmentData(
      id: json['id'] as String,
      region: json['region'] as String,
      name: json['name'] as String,
      from: json['from'] as String,
      to: json['to'] as String,
      rates: TollRates.fromJson(json['rates'] as Map<String, dynamic>),
      km: (json['km'] as num?)?.toDouble() ?? 0,
    );
  }

  final String id;
  final String region;
  final String name;
  final String from;
  final String to;
  final TollRates rates;
  final double km;
}

class TollNetworkData {
  const TollNetworkData({
    required this.metadata,
    required this.gateAliases,
    required this.gateCoords,
    required this.seasonalBanner,
    required this.openSegments,
    required this.closedCorridors,
    required this.pointToPointSegments,
    required this.junctions,
  });

  factory TollNetworkData.fromJson(Map<String, dynamic> json) {
    final aliases = <String, String>{};
    final rawAliases = json['gateAliases'];
    if (rawAliases is Map) {
      for (final entry in rawAliases.entries) {
        aliases[entry.key.toString()] = entry.value.toString();
      }
    }

    final coords = <String, GateCoord>{};
    final rawCoords = json['gateCoords'];
    if (rawCoords is Map) {
      for (final entry in rawCoords.entries) {
        if (entry.value is Map<String, dynamic>) {
          coords[entry.key.toString()] = GateCoord.fromJson(entry.value as Map<String, dynamic>);
        }
      }
    }

    final rawBanner = json['seasonalBanner'];
    final banner = rawBanner is Map<String, dynamic> ? SeasonalBanner.fromJson(rawBanner) : null;

    final rawOpen = (json['openSegments'] as List<dynamic>? ?? [])
        .map((e) => OpenSegmentData.fromJson(e as Map<String, dynamic>))
        .toList(growable: false);
    final rawClosed = (json['closedCorridors'] as List<dynamic>? ?? [])
        .map((e) => ClosedCorridorData.fromJson(e as Map<String, dynamic>))
        .toList(growable: false);
    final rawP2P = (json['pointToPointSegments'] as List<dynamic>? ?? [])
        .map((e) => PointToPointSegmentData.fromJson(e as Map<String, dynamic>))
        .toList(growable: false);
    final rawJunctions = (json['junctions'] as List<dynamic>? ?? [])
        .map((pair) {
          final list = pair as List<dynamic>;
          if (list.length != 2) {
            throw FormatException('Invalid junction pair: $pair');
          }
          return [list[0].toString(), list[1].toString()];
        })
        .toList(growable: false);

    return TollNetworkData(
      metadata: NetworkMetadata.fromJson(
        (json['metadata'] as Map<String, dynamic>?) ?? const {},
      ),
      gateAliases: aliases,
      gateCoords: coords,
      seasonalBanner: banner,
      openSegments: rawOpen,
      closedCorridors: rawClosed,
      pointToPointSegments: rawP2P,
      junctions: rawJunctions,
    );
  }

  final NetworkMetadata metadata;
  final Map<String, String> gateAliases;
  final Map<String, GateCoord> gateCoords;
  final SeasonalBanner? seasonalBanner;
  final List<OpenSegmentData> openSegments;
  final List<ClosedCorridorData> closedCorridors;
  final List<PointToPointSegmentData> pointToPointSegments;
  final List<List<String>> junctions;
}

class PopularRouteEntry {
  const PopularRouteEntry({
    required this.title,
    required this.region,
    required this.from,
    required this.to,
  });

  final String title;
  final String region;
  final String from;
  final String to;
}
