import 'package:material_ui/material_ui.dart';

import '../../../../data/repositories/toll_repository.dart';
import '../../../../domain/models/toll_rates.dart';
import '../../../core/theme/app_theme.dart';
import '../../calculator/view_models/calculator_view_model.dart';

class RoutesView extends StatefulWidget {
  const RoutesView({
    super.key,
    required this.viewModel,
  });

  final CalculatorViewModel viewModel;

  @override
  State<RoutesView> createState() => _RoutesViewState();
}

class _RoutesViewState extends State<RoutesView> {
  String _selectedRegion = 'Semua';

  static const List<String> _routeRegions = [
    'Semua',
    'Trans Jawa',
    'Jabodetabek',
    'Jawa Barat',
    'Jawa Timur',
    'Trans Sumatera',
    'Bali',
    'Kalimantan',
    'Sulawesi',
  ];

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: widget.viewModel,
      builder: (context, _) {
        final routes = TollRepository.popularRoutes.where((r) {
          if (_selectedRegion == 'Semua') return true;
          return r.region == _selectedRegion;
        }).toList(growable: false);

        final recent = widget.viewModel.recentRoutes;
        final activeClass = VehicleClassInfo.byGol(widget.viewModel.selectedGol);

        return SafeArea(
          bottom: false,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 14, 16, 10),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Direktori Rute Populer',
                      style: TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.w800,
                        color: AppColors.inkPrimary,
                      ),
                    ),
                    const SizedBox(height: 3),
                    Text(
                      'Tarif ${activeClass.shortLabel}. Tap rute untuk melihat rincian ruas & peta.',
                      style: const TextStyle(fontSize: 12, color: AppColors.inkSecondary),
                    ),
                  ],
                ),
              ),
              SizedBox(
                height: 38,
                child: ListView.separated(
                  scrollDirection: Axis.horizontal,
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  itemCount: _routeRegions.length,
                  separatorBuilder: (_, _) => const SizedBox(width: 8),
                  itemBuilder: (context, index) {
                    final region = _routeRegions[index];
                    final active = _selectedRegion == region;
                    return ChoiceChip(
                      label: Text(region),
                      selected: active,
                      onSelected: (_) => setState(() => _selectedRegion = region),
                      selectedColor: AppColors.highwayBlue,
                      backgroundColor: AppColors.surfaceSubtle,
                      labelStyle: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        color: active ? Colors.white : AppColors.inkSecondary,
                      ),
                      side: BorderSide(
                        color: active ? AppColors.highwayBlue : AppColors.border,
                      ),
                      showCheckmark: false,
                      visualDensity: VisualDensity.compact,
                    );
                  },
                ),
              ),
              const SizedBox(height: 10),
              Expanded(
                child: ListView(
                  padding: const EdgeInsets.fromLTRB(16, 4, 16, 24),
                  children: [
                    if (recent.isNotEmpty) ...[
                      Row(
                        children: [
                          const Expanded(
                            child: Text(
                              'Riwayat Terakhir',
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w700,
                                color: AppColors.inkSecondary,
                              ),
                            ),
                          ),
                          TextButton(
                            onPressed: widget.viewModel.clearRecentRoutes,
                            child: const Text('Hapus'),
                          ),
                        ],
                      ),
                      for (final item in recent.take(3)) ...[
                        _buildRouteCard(
                          title: '${item.from} -> ${item.to}',
                          subtitle: 'Pencarian terakhir',
                          from: item.from,
                          to: item.to,
                        ),
                        const SizedBox(height: 8),
                      ],
                      const SizedBox(height: 12),
                    ],
                    const Text(
                      'Daftar Koridor Utama',
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w700,
                        color: AppColors.inkSecondary,
                      ),
                    ),
                    const SizedBox(height: 8),
                    for (final route in routes) ...[
                      _buildRouteCard(
                        title: route.title,
                        subtitle: '${route.region} • ${route.from} -> ${route.to}',
                        from: route.from,
                        to: route.to,
                      ),
                      const SizedBox(height: 8),
                    ],
                  ],
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _buildRouteCard({
    required String title,
    required String subtitle,
    required String from,
    required String to,
  }) {
    final res = widget.viewModel.previewRoute(from, to);
    final rate = res?.totalRates.forGol(widget.viewModel.selectedGol) ?? 0;
    final kmText = res != null && res.totalKm > 0 ? ' • ~${res.totalKm.toStringAsFixed(0)} km' : '';

    return Material(
      color: AppColors.surfaceSubtle,
      borderRadius: BorderRadius.circular(14),
      child: InkWell(
        borderRadius: BorderRadius.circular(14),
        onTap: () => widget.viewModel.applyRoute(from, to, switchToCalcTab: true),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(14),
            border: Border.all(color: AppColors.border),
          ),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: const TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w700,
                        color: AppColors.inkPrimary,
                      ),
                    ),
                    const SizedBox(height: 3),
                    Text(
                      '$subtitle$kmText',
                      style: const TextStyle(fontSize: 12, color: AppColors.inkSecondary),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 10),
              Text(
                formatRupiah(rate),
                style: const TextStyle(
                  fontSize: 14,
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
}
