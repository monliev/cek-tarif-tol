import 'package:material_ui/material_ui.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:latlong2/latlong.dart';

import '../../../../domain/models/toll_gate.dart';
import '../../../../domain/models/toll_route_result.dart';
import '../../../core/theme/app_theme.dart';

class RouteMapCard extends StatelessWidget {
  const RouteMapCard({
    super.key,
    required this.result,
    required this.gateCoords,
    this.enableTiles = true,
  });

  final TollRouteResult result;
  final Map<String, GateCoord> gateCoords;
  final bool enableTiles;

  @override
  Widget build(BuildContext context) {
    final points = <({String name, LatLng latLng})>[];
    for (final name in result.path) {
      final coord = gateCoords[name];
      if (coord != null) {
        points.add((name: name, latLng: LatLng(coord.lat, coord.lng)));
      }
    }

    if (points.isEmpty) {
      return const SizedBox.shrink();
    }

    final polylinePoints = points.map((p) => p.latLng).toList(growable: false);
    final uniquePointCount = polylinePoints.toSet().length;

    return Container(
      decoration: BoxDecoration(
        color: AppColors.canvas,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.border),
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(14, 12, 14, 10),
            child: Row(
              children: [
                const Icon(Icons.map_outlined, size: 18, color: AppColors.highwayBlue),
                const SizedBox(width: 8),
                const Expanded(
                  child: Text(
                    'Visualisasi Peta Rute',
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w700,
                      color: AppColors.inkPrimary,
                    ),
                  ),
                ),
                if (result.totalKm > 0)
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                    decoration: BoxDecoration(
                      color: AppColors.surfaceTint,
                      borderRadius: BorderRadius.circular(99),
                    ),
                    child: Text(
                      '~${result.totalKm.toStringAsFixed(1)} km',
                      style: const TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w700,
                        color: AppColors.highwayBlue,
                      ),
                    ),
                  ),
              ],
            ),
          ),
          SizedBox(
            height: 196,
            child: enableTiles
                ? FlutterMap(
                    key: ValueKey('${result.origin}-${result.destination}-${points.length}'),
                    options: MapOptions(
                      initialCenter: polylinePoints.first,
                      initialZoom: 10,
                      initialCameraFit: uniquePointCount >= 2
                          ? CameraFit.bounds(
                              bounds: LatLngBounds.fromPoints(polylinePoints),
                              padding: const EdgeInsets.all(28),
                              maxZoom: 13,
                            )
                          : null,
                      interactionOptions: const InteractionOptions(
                        flags: InteractiveFlag.pinchZoom | InteractiveFlag.drag,
                      ),
                    ),
                    children: [
                      TileLayer(
                        urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
                        userAgentPackageName: 'id.my.monliev.tariftol',
                      ),
                      if (polylinePoints.length >= 2)
                        PolylineLayer(
                          polylines: [
                            Polyline(
                              points: polylinePoints,
                              strokeWidth: 4.5,
                              color: AppColors.highwayBlue,
                            ),
                          ],
                        ),
                      MarkerLayer(
                        markers: [
                          for (var i = 0; i < points.length; i++)
                            Marker(
                              point: points[i].latLng,
                              width: (i == 0 || i == points.length - 1) ? 28 : 14,
                              height: (i == 0 || i == points.length - 1) ? 28 : 14,
                              child: _buildMarker(i == 0, i == points.length - 1, points[i].name),
                            ),
                        ],
                      ),
                    ],
                  )
                : Container(
                    color: AppColors.surfaceSubtle,
                    alignment: Alignment.center,
                    padding: const EdgeInsets.all(16),
                    child: Text(
                      'Peta rute ${result.origin} -> ${result.destination} (${points.length} titik koordinat)',
                      textAlign: TextAlign.center,
                      style: const TextStyle(fontSize: 12, color: AppColors.inkSecondary),
                    ),
                  ),
          ),
          Container(
            width: double.infinity,
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
            color: AppColors.surfaceSubtle,
            child: SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: [
                  for (var i = 0; i < result.path.length; i++) ...[
                    if (i > 0)
                      const Padding(
                        padding: EdgeInsets.symmetric(horizontal: 4),
                        child: Icon(
                          Icons.arrow_forward_rounded,
                          size: 13,
                          color: AppColors.inkMuted,
                        ),
                      ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: i == 0 || i == result.path.length - 1
                            ? AppColors.canvas
                            : Colors.transparent,
                        borderRadius: BorderRadius.circular(8),
                        border: i == 0 || i == result.path.length - 1
                            ? Border.all(color: AppColors.border)
                            : null,
                      ),
                      child: Text(
                        result.path[i],
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: i == 0 || i == result.path.length - 1
                              ? FontWeight.w700
                              : FontWeight.w500,
                          color: i == 0
                              ? AppColors.highwayBlue
                              : i == result.path.length - 1
                                  ? AppColors.emerald
                                  : AppColors.inkSecondary,
                        ),
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildMarker(bool isStart, bool isEnd, String label) {
    if (isStart || isEnd) {
      final color = isStart ? AppColors.highwayBlue : AppColors.emerald;
      return Tooltip(
        message: label,
        child: Container(
          decoration: BoxDecoration(
            color: color,
            shape: BoxShape.circle,
            border: Border.all(color: Colors.white, width: 2.5),
            boxShadow: const [
              BoxShadow(color: Colors.black26, blurRadius: 4, offset: Offset(0, 2)),
            ],
          ),
          child: Icon(
            isStart ? Icons.trip_origin_rounded : Icons.flag_rounded,
            color: Colors.white,
            size: 14,
          ),
        ),
      );
    }

    return Tooltip(
      message: label,
      child: Container(
        decoration: BoxDecoration(
          color: Colors.white,
          shape: BoxShape.circle,
          border: Border.all(color: AppColors.highwayBlue, width: 2),
        ),
      ),
    );
  }
}
