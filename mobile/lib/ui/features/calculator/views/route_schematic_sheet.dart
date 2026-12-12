import 'dart:math' as math;

import 'package:material_ui/material_ui.dart';

import '../../../../domain/models/toll_gate.dart';
import '../../../../domain/models/toll_rates.dart';
import '../../../../domain/models/toll_route_result.dart';
import '../../../core/theme/app_theme.dart';

Future<void> showRouteSchematicSheet({
  required BuildContext context,
  required TollRouteResult result,
  required Map<String, GateCoord> gateCoords,
  required int selectedGol,
}) {
  return showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    useSafeArea: true,
    backgroundColor: AppColors.canvas,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
    ),
    builder: (_) => _RouteSchematicSheet(
      result: result,
      gateCoords: gateCoords,
      selectedGol: selectedGol,
    ),
  );
}

class _RouteSchematicSheet extends StatelessWidget {
  const _RouteSchematicSheet({
    required this.result,
    required this.gateCoords,
    required this.selectedGol,
  });

  final TollRouteResult result;
  final Map<String, GateCoord> gateCoords;
  final int selectedGol;

  @override
  Widget build(BuildContext context) {
    final points = <({String name, GateCoord coord})>[];
    for (final name in result.path) {
      final c = gateCoords[name];
      if (c != null) {
        points.add((name: name, coord: c));
      }
    }

    final kmPart = result.totalKm > 0 ? ' • ~${result.totalKm.toStringAsFixed(1)} km' : '';

    return FractionallySizedBox(
      heightFactor: 0.90,
      child: Column(
        children: [
          const SizedBox(height: 10),
          Container(
            width: 40,
            height: 4,
            decoration: BoxDecoration(
              color: AppColors.border,
              borderRadius: BorderRadius.circular(99),
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 8, 10),
            child: Row(
              children: [
                const Icon(Icons.route_rounded, color: AppColors.highwayBlue, size: 22),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Skema Jalur Tol',
                        style: TextStyle(
                          fontSize: 17,
                          fontWeight: FontWeight.w800,
                          color: AppColors.inkPrimary,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        '${result.origin} -> ${result.destination}$kmPart • ${result.breakdown.length} ruas',
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(fontSize: 12, color: AppColors.inkSecondary),
                      ),
                    ],
                  ),
                ),
                IconButton(
                  tooltip: 'Tutup',
                  onPressed: () => Navigator.of(context).pop(),
                  icon: const Icon(Icons.close_rounded, color: AppColors.inkSecondary),
                ),
              ],
            ),
          ),
          const Divider(height: 1, color: AppColors.border),
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.fromLTRB(16, 14, 16, 24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  if (points.isNotEmpty) ...[
                    _VectorCorridorCanvas(points: points),
                    const SizedBox(height: 16),
                  ],
                  const Text(
                    'Alur Ruas & Estimasi Jarak',
                    style: TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w700,
                      color: AppColors.inkPrimary,
                    ),
                  ),
                  const SizedBox(height: 10),
                  for (var i = 0; i < result.breakdown.length; i++)
                    _CorridorTimelineTile(
                      item: result.breakdown[i],
                      selectedGol: selectedGol,
                      isFirst: i == 0,
                      isLast: i == result.breakdown.length - 1,
                    ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _VectorCorridorCanvas extends StatelessWidget {
  const _VectorCorridorCanvas({required this.points});

  final List<({String name, GateCoord coord})> points;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: const Color(0xFFF8FAFC),
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: AppColors.border),
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        children: [
          SizedBox(
            height: 230,
            width: double.infinity,
            child: Stack(
              children: [
                InteractiveViewer(
                  minScale: 1.0,
                  maxScale: 3.0,
                  child: CustomPaint(
                    size: const Size(double.infinity, 230),
                    painter: _SchematicPainter(points: points),
                  ),
                ),
                Positioned(
                  top: 10,
                  right: 10,
                  child: Container(
                    width: 28,
                    height: 28,
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: Colors.white.withValues(alpha: 0.92),
                      shape: BoxShape.circle,
                      border: Border.all(color: AppColors.border),
                    ),
                    child: const Text(
                      'U',
                      style: TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w800,
                        color: AppColors.inkSecondary,
                      ),
                    ),
                  ),
                ),
                Positioned(
                  top: 10,
                  left: 10,
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: Colors.white.withValues(alpha: 0.92),
                      borderRadius: BorderRadius.circular(99),
                      border: Border.all(color: AppColors.border),
                    ),
                    child: const Text(
                      'Pinch untuk zoom',
                      style: TextStyle(
                        fontSize: 10,
                        fontWeight: FontWeight.w600,
                        color: AppColors.inkSecondary,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            decoration: const BoxDecoration(
              color: AppColors.surfaceSubtle,
              border: Border(top: BorderSide(color: AppColors.border)),
            ),
            child: const Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                _LegendDot(color: AppColors.highwayBlue, label: 'Gerbang Asal'),
                SizedBox(width: 14),
                _LegendDot(color: Colors.white, borderColor: AppColors.highwayBlue, label: 'Lintasan'),
                SizedBox(width: 14),
                _LegendDot(color: AppColors.emerald, label: 'Gerbang Tujuan'),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _LegendDot extends StatelessWidget {
  const _LegendDot({
    required this.color,
    required this.label,
    this.borderColor,
  });

  final Color color;
  final String label;
  final Color? borderColor;

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 10,
          height: 10,
          decoration: BoxDecoration(
            color: color,
            shape: BoxShape.circle,
            border: Border.all(color: borderColor ?? color, width: 2),
          ),
        ),
        const SizedBox(width: 5),
        Text(
          label,
          style: const TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.w600,
            color: AppColors.inkSecondary,
          ),
        ),
      ],
    );
  }
}

class _SchematicPainter extends CustomPainter {
  _SchematicPainter({required this.points});

  final List<({String name, GateCoord coord})> points;

  @override
  void paint(Canvas canvas, Size size) {
    // Subtle blueprint grid dots
    final dotPaint = Paint()..color = const Color(0xFFCBD5E1);
    const step = 20.0;
    for (var x = step; x < size.width; x += step) {
      for (var y = step; y < size.height; y += step) {
        canvas.drawCircle(Offset(x, y), 1.0, dotPaint);
      }
    }

    if (points.isEmpty) return;

    final projected = _projectPoints(size);

    if (projected.length >= 2) {
      final path = Path()..moveTo(projected.first.pos.dx, projected.first.pos.dy);
      for (var i = 0; i < projected.length - 1; i++) {
        final p0 = projected[i].pos;
        final p1 = projected[i + 1].pos;
        final mid = Offset((p0.dx + p1.dx) / 2, (p0.dy + p1.dy) / 2);
        if (i == 0) {
          path.lineTo(mid.dx, mid.dy);
        } else {
          path.quadraticBezierTo(p0.dx, p0.dy, mid.dx, mid.dy);
        }
      }
      path.lineTo(projected.last.pos.dx, projected.last.pos.dy);

      // Soft outer halo
      canvas.drawPath(
        path,
        Paint()
          ..color = AppColors.highwayBlue.withValues(alpha: 0.16)
          ..style = PaintingStyle.stroke
          ..strokeWidth = 12
          ..strokeCap = StrokeCap.round
          ..strokeJoin = StrokeJoin.round,
      );

      // Primary highway line
      canvas.drawPath(
        path,
        Paint()
          ..color = AppColors.highwayBlue
          ..style = PaintingStyle.stroke
          ..strokeWidth = 6
          ..strokeCap = StrokeCap.round
          ..strokeJoin = StrokeJoin.round,
      );

      // Dashed white center divider
      _drawDashedPath(
        canvas,
        path,
        Paint()
          ..color = Colors.white.withValues(alpha: 0.92)
          ..style = PaintingStyle.stroke
          ..strokeWidth = 1.5
          ..strokeCap = StrokeCap.round,
      );
    }

    // Intermediate nodes
    for (var i = 1; i < projected.length - 1; i++) {
      final p = projected[i].pos;
      canvas.drawCircle(p, 4.2, Paint()..color = Colors.white);
      canvas.drawCircle(
        p,
        4.2,
        Paint()
          ..color = AppColors.highwayBlue
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2,
      );
    }

    // Origin & Destination markers
    _drawEndpoint(canvas, projected.first.pos, AppColors.highwayBlue);
    if (projected.length > 1) {
      _drawEndpoint(canvas, projected.last.pos, AppColors.emerald);
    }

    // Non-overlapping key pill labels (origin, midpoint if long, destination)
    final placedLabels = <Rect>[];
    _drawLabelPill(canvas, size, projected.first.pos, projected.first.name, AppColors.highwayBlueDark, placedLabels);
    if (projected.length > 1) {
      _drawLabelPill(canvas, size, projected.last.pos, projected.last.name, AppColors.emerald, placedLabels);
    }
    if (projected.length >= 5) {
      final midItem = projected[projected.length ~/ 2];
      _drawLabelPill(canvas, size, midItem.pos, midItem.name, AppColors.inkPrimary, placedLabels);
    }
  }

  List<({String name, Offset pos})> _projectPoints(Size size) {
    const padX = 48.0;
    const padTop = 44.0;
    const padBottom = 38.0;
    final drawW = math.max(10.0, size.width - padX * 2);
    final drawH = math.max(10.0, size.height - padTop - padBottom);

    var minLng = double.infinity;
    var maxLng = -double.infinity;
    var minLat = double.infinity;
    var maxLat = -double.infinity;
    for (final p in points) {
      minLng = math.min(minLng, p.coord.lng);
      maxLng = math.max(maxLng, p.coord.lng);
      minLat = math.min(minLat, p.coord.lat);
      maxLat = math.max(maxLat, p.coord.lat);
    }

    final spanLng = math.max(0.05, maxLng - minLng);
    final spanLat = math.max(0.05, maxLat - minLat);
    final scale = math.min(drawW / spanLng, drawH / spanLat);
    final usedW = spanLng * scale;
    final usedH = spanLat * scale;
    final offsetX = padX + (drawW - usedW) / 2;
    final offsetY = padTop + (drawH - usedH) / 2;

    return points
        .map(
          (p) => (
            name: p.name,
            pos: Offset(
              offsetX + (p.coord.lng - minLng) * scale,
              offsetY + (maxLat - p.coord.lat) * scale,
            ),
          ),
        )
        .toList(growable: false);
  }

  void _drawDashedPath(Canvas canvas, Path source, Paint paint) {
    for (final metric in source.computeMetrics()) {
      var distance = 0.0;
      const dashLen = 7.0;
      const gapLen = 6.0;
      while (distance < metric.length) {
        final next = math.min(distance + dashLen, metric.length);
        canvas.drawPath(metric.extractPath(distance, next), paint);
        distance += dashLen + gapLen;
      }
    }
  }

  void _drawEndpoint(Canvas canvas, Offset pos, Color color) {
    canvas.drawCircle(pos, 9, Paint()..color = color.withValues(alpha: 0.22));
    canvas.drawCircle(pos, 6.5, Paint()..color = color);
    canvas.drawCircle(
      pos,
      6.5,
      Paint()
        ..color = Colors.white
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.2,
    );
  }

  void _drawLabelPill(
    Canvas canvas,
    Size canvasSize,
    Offset anchor,
    String text,
    Color textColor,
    List<Rect> placed,
  ) {
    final painter = TextPainter(
      text: TextSpan(
        text: text,
        style: TextStyle(
          fontSize: 10.5,
          fontWeight: FontWeight.w700,
          color: textColor,
        ),
      ),
      maxLines: 1,
      textDirection: TextDirection.ltr,
    )..layout(maxWidth: 130);

    final pillW = painter.width + 14;
    final pillH = painter.height + 6;
    final candidates = [
      Offset(anchor.dx - pillW / 2, anchor.dy - pillH - 12),
      Offset(anchor.dx - pillW / 2, anchor.dy + 12),
      Offset(anchor.dx + 12, anchor.dy - pillH / 2),
      Offset(anchor.dx - pillW - 12, anchor.dy - pillH / 2),
    ];

    Rect? chosen;
    for (final topLeft in candidates) {
      final clampedX = topLeft.dx.clamp(8.0, math.max(8.0, canvasSize.width - pillW - 8)).toDouble();
      final clampedY = topLeft.dy.clamp(38.0, math.max(38.0, canvasSize.height - pillH - 8)).toDouble();
      final rect = Rect.fromLTWH(clampedX, clampedY, pillW, pillH);
      if (!placed.any((r) => r.overlaps(rect.inflate(3)))) {
        chosen = rect;
        break;
      }
    }
    if (chosen == null) return;
    placed.add(chosen);

    final rrect = RRect.fromRectAndRadius(chosen, const Radius.circular(8));
    canvas.drawRRect(rrect, Paint()..color = Colors.white.withValues(alpha: 0.95));
    canvas.drawRRect(
      rrect,
      Paint()
        ..color = AppColors.border
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1,
    );
    painter.paint(canvas, Offset(chosen.left + 7, chosen.top + 3));
  }

  @override
  bool shouldRepaint(covariant _SchematicPainter oldDelegate) =>
      oldDelegate.points != points;
}

class _CorridorTimelineTile extends StatelessWidget {
  const _CorridorTimelineTile({
    required this.item,
    required this.selectedGol,
    required this.isFirst,
    required this.isLast,
  });

  final RouteBreakdownItem item;
  final int selectedGol;
  final bool isFirst;
  final bool isLast;

  @override
  Widget build(BuildContext context) {
    final routeText = item.from.isNotEmpty && item.to.isNotEmpty
        ? '${item.from} -> ${item.to}'
        : item.region;
    final kmText = item.km > 0 ? '~${item.km.toStringAsFixed(1)} km' : null;

    return IntrinsicHeight(
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          SizedBox(
            width: 24,
            child: Column(
              children: [
                Container(
                  width: 2,
                  height: 10,
                  color: isFirst ? Colors.transparent : AppColors.highwayBlue.withValues(alpha: 0.35),
                ),
                Container(
                  width: 10,
                  height: 10,
                  decoration: BoxDecoration(
                    color: isFirst
                        ? AppColors.highwayBlue
                        : isLast
                            ? AppColors.emerald
                            : Colors.white,
                    shape: BoxShape.circle,
                    border: Border.all(
                      color: isLast ? AppColors.emerald : AppColors.highwayBlue,
                      width: 2.2,
                    ),
                  ),
                ),
                Expanded(
                  child: Container(
                    width: 2,
                    color: isLast ? Colors.transparent : AppColors.highwayBlue.withValues(alpha: 0.35),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(width: 8),
          Expanded(
            child: Container(
              margin: const EdgeInsets.only(bottom: 10),
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
              decoration: BoxDecoration(
                color: AppColors.surfaceSubtle,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: AppColors.border),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          item.segment,
                          style: const TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w700,
                            color: AppColors.inkPrimary,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          routeText,
                          style: const TextStyle(fontSize: 11.5, color: AppColors.inkSecondary),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 8),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      Text(
                        formatRupiah(item.rates.forGol(selectedGol)),
                        style: const TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w800,
                          color: AppColors.highwayBlue,
                        ),
                      ),
                      if (kmText != null) ...[
                        const SizedBox(height: 2),
                        Text(
                          kmText,
                          style: const TextStyle(fontSize: 10.5, color: AppColors.inkMuted),
                        ),
                      ],
                    ],
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
