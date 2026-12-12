import 'toll_gate.dart';
import 'toll_rates.dart';

/// Single corridor or toll segment item in a route breakdown.
class RouteBreakdownItem {
  const RouteBreakdownItem({
    required this.segment,
    required this.region,
    required this.from,
    required this.to,
    required this.rates,
    this.km = 0,
  });

  final String segment;
  final String region;
  final String from;
  final String to;
  final TollRates rates;
  final double km;
}

/// Shortest-path tariff calculation output.
class TollRouteResult {
  const TollRouteResult({
    required this.path,
    required this.totalRates,
    required this.breakdown,
    this.totalKm = 0,
    this.isSameGateError = false,
  });

  const TollRouteResult.sameGateError()
      : path = const [],
        totalRates = const TollRates.zero(),
        breakdown = const [],
        totalKm = 0,
        isSameGateError = true;

  final List<String> path;
  final TollRates totalRates;
  final List<RouteBreakdownItem> breakdown;
  final double totalKm;
  final bool isSameGateError;

  String get origin => path.isNotEmpty ? path.first : '';
  String get destination => path.isNotEmpty ? path.last : '';

  TollRouteResult withTripAndDiscount({
    required int tripMultiplier,
    required int discountPercent,
  }) {
    final effectiveTotal = totalRates.discounted(discountPercent).multiply(tripMultiplier);
    final effectiveBreakdown = breakdown
        .map(
          (item) => RouteBreakdownItem(
            segment: item.segment,
            region: item.region,
            from: item.from,
            to: item.to,
            rates: item.rates.discounted(discountPercent).multiply(tripMultiplier),
            km: item.km * tripMultiplier,
          ),
        )
        .toList(growable: false);

    return TollRouteResult(
      path: path,
      totalRates: effectiveTotal,
      breakdown: effectiveBreakdown,
      totalKm: totalKm * tripMultiplier,
      isSameGateError: isSameGateError,
    );
  }

  /// Coordinates along the route path that have known geo locations.
  List<GateCoord> routeCoords(Map<String, GateCoord> gateCoords) {
    final result = <GateCoord>[];
    for (final gateName in path) {
      final coord = gateCoords[gateName];
      if (coord != null) {
        result.add(coord);
      }
    }
    return result;
  }
}
