import 'package:material_ui/material_ui.dart';
import 'package:share_plus/share_plus.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../../../data/repositories/toll_repository.dart';
import '../../../../domain/models/toll_network.dart';
import '../../../../domain/models/toll_rates.dart';
import '../../../../domain/models/toll_route_result.dart';
import '../../../core/theme/app_theme.dart';
import '../view_models/calculator_view_model.dart';
import 'gate_picker_sheet.dart';
import 'route_schematic_sheet.dart';

class CalculatorView extends StatelessWidget {
  const CalculatorView({
    super.key,
    required this.viewModel,
  });

  final CalculatorViewModel viewModel;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: viewModel,
      builder: (context, _) {
        final result = viewModel.effectiveResult;
        final banner = viewModel.activeSeasonalBanner;

        return SafeArea(
          bottom: false,
          child: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 24),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                _buildHeader(context),
                const SizedBox(height: 12),
                if (banner != null) ...[
                  _buildSeasonalBanner(banner),
                  const SizedBox(height: 12),
                ],
                _buildComposerCard(context),
                if (viewModel.locationFeedback != null) ...[
                  const SizedBox(height: 8),
                  _buildFeedbackPill(viewModel.locationFeedback!),
                ],
                const SizedBox(height: 14),
                if (viewModel.routeNotConnected)
                  _buildErrorCard(
                    title: 'Jaringan Tol Terpisah',
                    message:
                        'Gerbang asal dan tujuan berada di ruas atau pulau yang belum tersambung jaringan tol.',
                  )
                else if (result != null && result.isSameGateError)
                  _buildErrorCard(
                    title: 'Gerbang Asal dan Tujuan Sama',
                    message:
                        'Pilih gerbang keluar yang berbeda untuk ruas tol sistem tertutup.',
                  )
                else if (result != null)
                  _buildResultSection(context, result)
                else
                  _buildIdleSuggestions(context),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildHeader(BuildContext context) {
    final activeClass = VehicleClassInfo.byGol(viewModel.selectedGol);

    return Row(
      children: [
        Container(
          width: 40,
          height: 40,
          decoration: BoxDecoration(
            color: AppColors.highwayBlue,
            borderRadius: BorderRadius.circular(12),
          ),
          child: const Icon(Icons.add_road_rounded, color: Colors.white, size: 22),
        ),
        const SizedBox(width: 10),
        const Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'TarifTol.id',
                style: TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.w800,
                  color: AppColors.inkPrimary,
                ),
              ),
              Text(
                'Kalkulator Tol Resmi BPJT',
                style: TextStyle(
                  fontSize: 12,
                  color: AppColors.inkSecondary,
                ),
              ),
            ],
          ),
        ),
        ActionChip(
          avatar: Icon(activeClass.icon, size: 16, color: AppColors.highwayBlue),
          label: Text(activeClass.shortLabel),
          labelStyle: const TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.w700,
            color: AppColors.highwayBlue,
          ),
          backgroundColor: AppColors.surfaceTint,
          side: BorderSide.none,
          onPressed: () => viewModel.setTab(2),
        ),
      ],
    );
  }

  Widget _buildSeasonalBanner(SeasonalBanner banner) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AppColors.amberBg,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.amberBorder.withValues(alpha: 0.6)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  color: AppColors.amberInk,
                  borderRadius: BorderRadius.circular(99),
                ),
                child: Text(
                  banner.badge.toUpperCase(),
                  style: const TextStyle(
                    fontSize: 10,
                    fontWeight: FontWeight.w800,
                    color: Colors.white,
                  ),
                ),
              ),
              const Spacer(),
              InkWell(
                onTap: viewModel.dismissSeasonalBanner,
                borderRadius: BorderRadius.circular(16),
                child: const Padding(
                  padding: EdgeInsets.all(4),
                  child: Icon(Icons.close_rounded, size: 18, color: AppColors.amberInk),
                ),
              ),
            ],
          ),
          const SizedBox(height: 6),
          Text(
            banner.title,
            style: const TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w700,
              color: AppColors.amberInk,
            ),
          ),
          const SizedBox(height: 3),
          Text(
            banner.message,
            style: const TextStyle(
              fontSize: 12,
              height: 1.4,
              color: AppColors.amberInk,
            ),
          ),
          if (banner.linkUrl.isNotEmpty) ...[
            const SizedBox(height: 6),
            InkWell(
              onTap: () => launchUrl(
                Uri.parse(banner.linkUrl),
                mode: LaunchMode.externalApplication,
              ),
              child: Text(
                banner.linkLabel,
                style: const TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w700,
                  color: AppColors.amberInk,
                  decoration: TextDecoration.underline,
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildComposerCard(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AppColors.surfaceSubtle,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: AppColors.border),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(
                  children: [
                    const Text(
                      'GERBANG ASAL',
                      style: TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w700,
                        letterSpacing: 0.4,
                        color: AppColors.inkSecondary,
                      ),
                    ),
                    const Spacer(),
                    InkWell(
                      onTap: viewModel.isLocating ? null : viewModel.detectNearestOriginGate,
                      borderRadius: BorderRadius.circular(8),
                      child: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(
                              viewModel.isLocating
                                  ? Icons.hourglass_top_rounded
                                  : Icons.my_location_rounded,
                              size: 14,
                              color: AppColors.highwayBlue,
                            ),
                            const SizedBox(width: 4),
                            Text(
                              viewModel.isLocating ? 'Mencari...' : 'Terdekat (GPS)',
                              style: const TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w700,
                                color: AppColors.highwayBlue,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 6),
                _GateSelectorButton(
                  placeholder: 'Pilih Gerbang Asal...',
                  value: viewModel.originGate,
                  dotColor: AppColors.highwayBlue,
                  onTap: () async {
                    final picked = await showGatePickerSheet(
                      context: context,
                      title: 'Pilih Gerbang Asal',
                      gates: viewModel.publicGates,
                      regions: viewModel.availableRegions,
                      selectedGate: viewModel.originGate,
                    );
                    if (picked != null) {
                      await viewModel.selectOrigin(picked);
                    }
                  },
                ),
                const SizedBox(height: 12),
                const Text(
                  'GERBANG TUJUAN',
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    letterSpacing: 0.4,
                    color: AppColors.inkSecondary,
                  ),
                ),
                const SizedBox(height: 6),
                _GateSelectorButton(
                  placeholder: 'Pilih Gerbang Tujuan...',
                  value: viewModel.destinationGate,
                  dotColor: AppColors.emerald,
                  onTap: () async {
                    final picked = await showGatePickerSheet(
                      context: context,
                      title: 'Pilih Gerbang Tujuan',
                      gates: viewModel.publicGates,
                      regions: viewModel.availableRegions,
                      reachableGates: viewModel.reachableFromOrigin,
                      selectedGate: viewModel.destinationGate,
                    );
                    if (picked != null) {
                      await viewModel.selectDestination(picked);
                    }
                  },
                ),
              ],
            ),
          ),
          const SizedBox(width: 10),
          IconButton.filledTonal(
            tooltip: 'Tukar Asal dan Tujuan',
            onPressed: viewModel.swapGates,
            style: IconButton.styleFrom(
              backgroundColor: AppColors.canvas,
              foregroundColor: AppColors.highwayBlue,
              side: const BorderSide(color: AppColors.border),
              minimumSize: const Size(44, 44),
            ),
            icon: const Icon(Icons.swap_vert_rounded),
          ),
        ],
      ),
    );
  }

  Widget _buildFeedbackPill(String text) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: AppColors.surfaceTint,
        borderRadius: BorderRadius.circular(10),
      ),
      child: Row(
        children: [
          const Icon(Icons.info_outline_rounded, size: 16, color: AppColors.highwayBlue),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              text,
              style: const TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: AppColors.highwayBlueDark,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildErrorCard({required String title, required String message}) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.dangerBg,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.danger.withValues(alpha: 0.3)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: const TextStyle(
              fontSize: 15,
              fontWeight: FontWeight.w700,
              color: AppColors.danger,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            message,
            style: const TextStyle(fontSize: 13, color: AppColors.inkPrimary, height: 1.4),
          ),
        ],
      ),
    );
  }

  Widget _buildIdleSuggestions(BuildContext context) {
    final quickList = TollRepository.popularRoutes.take(5).toList(growable: false);
    final recent = viewModel.recentRoutes;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Container(
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: AppColors.canvas,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: AppColors.border),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  const Expanded(
                    child: Text(
                      'Coba Rute Populer',
                      style: TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w700,
                        color: AppColors.inkPrimary,
                      ),
                    ),
                  ),
                  TextButton(
                    onPressed: () => viewModel.setTab(1),
                    child: const Text('Lihat Semua'),
                  ),
                ],
              ),
              const SizedBox(height: 6),
              for (final route in quickList) ...[
                _buildQuickRouteTile(route),
                if (route != quickList.last) const SizedBox(height: 8),
              ],
            ],
          ),
        ),
        if (recent.isNotEmpty) ...[
          const SizedBox(height: 14),
          Material(
            color: AppColors.surfaceSubtle,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(16),
              side: const BorderSide(color: AppColors.border),
            ),
            clipBehavior: Clip.antiAlias,
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                Row(
                  children: [
                    const Expanded(
                      child: Text(
                        'Pencarian Terakhir',
                        style: TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.w700,
                          color: AppColors.inkPrimary,
                        ),
                      ),
                    ),
                    TextButton(
                      onPressed: viewModel.clearRecentRoutes,
                      child: const Text('Hapus'),
                    ),
                  ],
                ),
                for (final item in recent.take(4))
                  ListTile(
                    dense: true,
                    contentPadding: EdgeInsets.zero,
                    leading: const Icon(Icons.history_rounded, size: 18, color: AppColors.inkSecondary),
                    title: Text(
                      '${item.from} -> ${item.to}',
                      style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
                    ),
                    trailing: const Icon(Icons.chevron_right_rounded, size: 18),
                    onTap: () => viewModel.applyRoute(item.from, item.to),
                  ),
                ],
              ),
            ),
          ),
        ],
      ],
    );
  }

  Widget _buildQuickRouteTile(PopularRouteEntry route) {
    final preview = viewModel.previewRoute(route.from, route.to);
    final price = preview?.totalRates.forGol(viewModel.selectedGol) ?? 0;

    return Material(
      color: AppColors.surfaceSubtle,
      borderRadius: BorderRadius.circular(12),
      child: InkWell(
        borderRadius: BorderRadius.circular(12),
        onTap: () => viewModel.applyRoute(route.from, route.to),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      route.title,
                      style: const TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w700,
                        color: AppColors.inkPrimary,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      '${route.from} -> ${route.to}',
                      style: const TextStyle(fontSize: 11, color: AppColors.inkSecondary),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              Text(
                formatRupiah(price),
                style: const TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w800,
                  color: AppColors.highwayBlue,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildResultSection(BuildContext context, TollRouteResult result) {
    final activeInfo = VehicleClassInfo.byGol(viewModel.selectedGol);
    final activeRate = result.totalRates.forGol(viewModel.selectedGol);
    final otherClasses = VehicleClassInfo.all
        .where((c) => c.gol != viewModel.selectedGol)
        .toList(growable: false);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        // Trip Mode 1x / 2x Toggle
        Container(
          padding: const EdgeInsets.all(4),
          decoration: BoxDecoration(
            color: AppColors.surfaceSubtle,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: AppColors.border),
          ),
          child: Row(
            children: [
              Expanded(
                child: _TripSegmentButton(
                  label: 'Sekali Jalan (1x)',
                  active: !viewModel.isRoundTrip,
                  onTap: () => viewModel.setRoundTrip(false),
                ),
              ),
              Expanded(
                child: _TripSegmentButton(
                  label: 'Pulang-Pergi (2x)',
                  active: viewModel.isRoundTrip,
                  onTap: () => viewModel.setRoundTrip(true),
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),

        // Hero Tariff Card
        Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            gradient: const LinearGradient(
              colors: [AppColors.highwayBlue, AppColors.highwayBlueDark],
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
            ),
            borderRadius: BorderRadius.circular(20),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: Colors.white.withValues(alpha: 0.18),
                      borderRadius: BorderRadius.circular(99),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(activeInfo.icon, color: Colors.white, size: 15),
                        const SizedBox(width: 6),
                        Text(
                          activeInfo.title.toUpperCase(),
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 11,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const Spacer(),
                  if (result.totalKm > 0)
                    InkWell(
                      onTap: () => showRouteSchematicSheet(
                        context: context,
                        result: result,
                        gateCoords: viewModel.gateCoords,
                        selectedGol: viewModel.selectedGol,
                      ),
                      borderRadius: BorderRadius.circular(99),
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
                        decoration: BoxDecoration(
                          color: Colors.white.withValues(alpha: 0.16),
                          borderRadius: BorderRadius.circular(99),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const Icon(Icons.route_rounded, color: Colors.white, size: 13),
                            const SizedBox(width: 4),
                            Text(
                              '~${result.totalKm.toStringAsFixed(1)} km',
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 11,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                ],
              ),
              const SizedBox(height: 12),
              Text(
                formatRupiah(activeRate),
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 32,
                  fontWeight: FontWeight.w800,
                  letterSpacing: -0.5,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                activeInfo.description,
                style: TextStyle(
                  color: Colors.white.withValues(alpha: 0.88),
                  fontSize: 12,
                ),
              ),
              const SizedBox(height: 10),
              Text(
                '${result.origin} -> ${result.destination} (${result.breakdown.length} ruas)',
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 12,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),

        // Other 4 Vehicle Classes (auto-sizing 2x2 grid with zero bottom overflow)
        Column(
          children: [
            Row(
              children: [
                Expanded(child: _buildOtherGolCard(otherClasses[0], result)),
                const SizedBox(width: 8),
                Expanded(child: _buildOtherGolCard(otherClasses[1], result)),
              ],
            ),
            const SizedBox(height: 8),
            Row(
              children: [
                Expanded(child: _buildOtherGolCard(otherClasses[2], result)),
                const SizedBox(width: 8),
                Expanded(child: _buildOtherGolCard(otherClasses[3], result)),
              ],
            ),
          ],
        ),
        const SizedBox(height: 14),

        // Rincian Ruas
        Container(
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: AppColors.canvas,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: AppColors.border),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  const Expanded(
                    child: Text(
                      'Rincian Ruas Tol',
                      style: TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w700,
                        color: AppColors.inkPrimary,
                      ),
                    ),
                  ),
                  Text(
                    '${result.breakdown.length} ruas',
                    style: const TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      color: AppColors.inkSecondary,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 10),
              for (var i = 0; i < result.breakdown.length; i++) ...[
                _BreakdownRow(
                  item: result.breakdown[i],
                  selectedGol: viewModel.selectedGol,
                ),
                if (i < result.breakdown.length - 1) const Divider(height: 16),
              ],
            ],
          ),
        ),
        const SizedBox(height: 12),

        // Action Row: Skema Jalur (Vector) + Bagikan
        Row(
          children: [
            Expanded(
              child: FilledButton.tonalIcon(
                onPressed: () => showRouteSchematicSheet(
                  context: context,
                  result: result,
                  gateCoords: viewModel.gateCoords,
                  selectedGol: viewModel.selectedGol,
                ),
                icon: const Icon(Icons.route_rounded, size: 18),
                label: const Text('Skema Jalur'),
                style: FilledButton.styleFrom(
                  backgroundColor: AppColors.surfaceTint,
                  foregroundColor: AppColors.highwayBlue,
                  padding: const EdgeInsets.symmetric(vertical: 13),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  textStyle: const TextStyle(fontSize: 13.5, fontWeight: FontWeight.w700),
                ),
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: OutlinedButton.icon(
                onPressed: () {
                  final text = viewModel.buildShareSummary();
                  if (text.isNotEmpty) {
                    Share.share(text, subject: 'Tarif Tol ${result.origin} ke ${result.destination}');
                  }
                },
                icon: const Icon(Icons.share_rounded, size: 18),
                label: const Text('Bagikan'),
                style: OutlinedButton.styleFrom(
                  foregroundColor: AppColors.highwayBlue,
                  side: const BorderSide(color: AppColors.highwayBlue),
                  padding: const EdgeInsets.symmetric(vertical: 13),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  textStyle: const TextStyle(fontSize: 13.5, fontWeight: FontWeight.w700),
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 10),
        Text(
          'Data tarif per ${viewModel.metadata.lastUpdated} • Sumber: ${viewModel.metadata.source}. Tidak berafiliasi dengan BPJT/Operator.',
          textAlign: TextAlign.center,
          style: const TextStyle(fontSize: 11, color: AppColors.inkMuted),
        ),
      ],
    );
  }

  Widget _buildOtherGolCard(VehicleClassInfo info, TollRouteResult result) {
    final rate = result.totalRates.forGol(info.gol);
    return Material(
      color: AppColors.surfaceSubtle,
      borderRadius: BorderRadius.circular(14),
      child: InkWell(
        borderRadius: BorderRadius.circular(14),
        onTap: () => viewModel.selectGol(info.gol),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(14),
            border: Border.all(color: AppColors.border),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                info.shortLabel,
                style: const TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w600,
                  color: AppColors.inkSecondary,
                ),
              ),
              const SizedBox(height: 3),
              FittedBox(
                fit: BoxFit.scaleDown,
                alignment: Alignment.centerLeft,
                child: Text(
                  formatRupiah(rate),
                  style: const TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w800,
                    color: AppColors.inkPrimary,
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _GateSelectorButton extends StatelessWidget {
  const _GateSelectorButton({
    required this.placeholder,
    required this.value,
    required this.dotColor,
    required this.onTap,
  });

  final String placeholder;
  final String? value;
  final Color dotColor;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final hasValue = value != null && value!.isNotEmpty;
    return Material(
      color: AppColors.canvas,
      borderRadius: BorderRadius.circular(12),
      child: InkWell(
        borderRadius: BorderRadius.circular(12),
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(12),
            border: Border.all(
              color: hasValue ? AppColors.highwayBlue.withValues(alpha: 0.45) : AppColors.border,
            ),
          ),
          child: Row(
            children: [
              Container(
                width: 9,
                height: 9,
                decoration: BoxDecoration(color: dotColor, shape: BoxShape.circle),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Text(
                  hasValue ? value! : placeholder,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: 14,
                    fontWeight: hasValue ? FontWeight.w700 : FontWeight.w500,
                    color: hasValue ? AppColors.inkPrimary : AppColors.inkMuted,
                  ),
                ),
              ),
              const Icon(Icons.keyboard_arrow_down_rounded, color: AppColors.inkSecondary),
            ],
          ),
        ),
      ),
    );
  }
}

class _TripSegmentButton extends StatelessWidget {
  const _TripSegmentButton({
    required this.label,
    required this.active,
    required this.onTap,
  });

  final String label;
  final bool active;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: active ? AppColors.canvas : Colors.transparent,
      borderRadius: BorderRadius.circular(9),
      child: InkWell(
        borderRadius: BorderRadius.circular(9),
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 10),
          alignment: Alignment.center,
          decoration: active
              ? BoxDecoration(
                  borderRadius: BorderRadius.circular(9),
                  border: Border.all(color: AppColors.border),
                )
              : null,
          child: Text(
            label,
            style: TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w700,
              color: active ? AppColors.highwayBlue : AppColors.inkSecondary,
            ),
          ),
        ),
      ),
    );
  }
}

class _BreakdownRow extends StatelessWidget {
  const _BreakdownRow({
    required this.item,
    required this.selectedGol,
  });

  final RouteBreakdownItem item;
  final int selectedGol;

  @override
  Widget build(BuildContext context) {
    final subLabel = item.from.isNotEmpty && item.to.isNotEmpty
        ? '${item.from} -> ${item.to}'
        : item.region;
    final kmPart = item.km > 0 ? ' • ${item.km.toStringAsFixed(1)} km' : '';

    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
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
                '$subLabel$kmPart',
                style: const TextStyle(fontSize: 12, color: AppColors.inkSecondary),
              ),
            ],
          ),
        ),
        const SizedBox(width: 10),
        Text(
          formatRupiah(item.rates.forGol(selectedGol)),
          style: const TextStyle(
            fontSize: 13,
            fontWeight: FontWeight.w800,
            color: AppColors.highwayBlue,
          ),
        ),
      ],
    );
  }
}
