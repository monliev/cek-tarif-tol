import 'package:material_ui/material_ui.dart';

import '../../../../domain/models/toll_gate.dart';
import '../../../core/theme/app_theme.dart';

Future<String?> showGatePickerSheet({
  required BuildContext context,
  required String title,
  required List<TollGate> gates,
  required List<String> regions,
  Set<String> reachableGates = const {},
  String? selectedGate,
}) {
  return showModalBottomSheet<String>(
    context: context,
    isScrollControlled: true,
    useSafeArea: true,
    backgroundColor: AppColors.canvas,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
    ),
    builder: (ctx) => _GatePickerSheet(
      title: title,
      gates: gates,
      regions: regions,
      reachableGates: reachableGates,
      selectedGate: selectedGate,
    ),
  );
}

class _GatePickerSheet extends StatefulWidget {
  const _GatePickerSheet({
    required this.title,
    required this.gates,
    required this.regions,
    required this.reachableGates,
    required this.selectedGate,
  });

  final String title;
  final List<TollGate> gates;
  final List<String> regions;
  final Set<String> reachableGates;
  final String? selectedGate;

  @override
  State<_GatePickerSheet> createState() => _GatePickerSheetState();
}

class _GatePickerSheetState extends State<_GatePickerSheet> {
  final TextEditingController _searchCtrl = TextEditingController();
  String _selectedRegion = 'Semua';

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  List<TollGate> get _filteredGates {
    final query = _searchCtrl.text.trim().toLowerCase();
    final filtered = widget.gates.where((g) {
      if (_selectedRegion != 'Semua' && g.region != _selectedRegion) {
        return false;
      }
      if (query.isEmpty) return true;
      return g.name.toLowerCase().contains(query) ||
          g.alias.toLowerCase().contains(query) ||
          g.region.toLowerCase().contains(query) ||
          g.segments.any((s) => s.toLowerCase().contains(query));
    }).toList();

    if (widget.reachableGates.isNotEmpty) {
      filtered.sort((a, b) {
        final aReach = widget.reachableGates.contains(a.name) ? 0 : 1;
        final bReach = widget.reachableGates.contains(b.name) ? 0 : 1;
        if (aReach != bReach) return aReach.compareTo(bReach);
        return a.name.toLowerCase().compareTo(b.name.toLowerCase());
      });
    }
    return filtered;
  }

  @override
  Widget build(BuildContext context) {
    final items = _filteredGates;
    final hasReachableFilter = widget.reachableGates.isNotEmpty;

    return FractionallySizedBox(
      heightFactor: 0.88,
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
            padding: const EdgeInsets.fromLTRB(16, 12, 8, 8),
            child: Row(
              children: [
                Expanded(
                  child: Text(
                    widget.title,
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.w700,
                      color: AppColors.inkPrimary,
                    ),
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
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: TextField(
              controller: _searchCtrl,
              onChanged: (_) => setState(() {}),
              decoration: InputDecoration(
                hintText: 'Cari gerbang atau kota (mis. Bandung, Jogja)',
                hintStyle: const TextStyle(fontSize: 14, color: AppColors.inkMuted),
                prefixIcon: const Icon(Icons.search_rounded, color: AppColors.inkSecondary),
                suffixIcon: _searchCtrl.text.isNotEmpty
                    ? IconButton(
                        onPressed: () {
                          _searchCtrl.clear();
                          setState(() {});
                        },
                        icon: const Icon(Icons.clear_rounded, size: 18),
                      )
                    : null,
                filled: true,
                fillColor: AppColors.surfaceSubtle,
                contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(12),
                  borderSide: const BorderSide(color: AppColors.border),
                ),
                enabledBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(12),
                  borderSide: const BorderSide(color: AppColors.border),
                ),
                focusedBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(12),
                  borderSide: const BorderSide(color: AppColors.highwayBlue, width: 1.5),
                ),
              ),
            ),
          ),
          const SizedBox(height: 10),
          SizedBox(
            height: 38,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 16),
              itemCount: widget.regions.length,
              separatorBuilder: (_, _) => const SizedBox(width: 8),
              itemBuilder: (context, index) {
                final region = widget.regions[index];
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
          const SizedBox(height: 8),
          Expanded(
            child: items.isEmpty
                ? const Center(
                    child: Padding(
                      padding: EdgeInsets.all(24),
                      child: Text(
                        'Gerbang tidak ditemukan. Coba kata kunci kota atau wilayah lain.',
                        textAlign: TextAlign.center,
                        style: TextStyle(color: AppColors.inkSecondary, fontSize: 14),
                      ),
                    ),
                  )
                : ListView.separated(
                    padding: const EdgeInsets.fromLTRB(16, 4, 16, 24),
                    itemCount: items.length,
                    separatorBuilder: (_, _) => const SizedBox(height: 8),
                    itemBuilder: (context, index) {
                      final gate = items[index];
                      final isReachable =
                          !hasReachableFilter || widget.reachableGates.contains(gate.name);
                      final isSelected = widget.selectedGate == gate.name;

                      return Material(
                        color: isSelected
                            ? AppColors.surfaceTint
                            : isReachable
                                ? AppColors.surfaceSubtle
                                : AppColors.canvas,
                        borderRadius: BorderRadius.circular(12),
                        child: InkWell(
                          borderRadius: BorderRadius.circular(12),
                          onTap: () => Navigator.of(context).pop(gate.name),
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                            decoration: BoxDecoration(
                              borderRadius: BorderRadius.circular(12),
                              border: Border.all(
                                color: isSelected
                                    ? AppColors.highwayBlue
                                    : AppColors.border,
                              ),
                            ),
                            child: Row(
                              children: [
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Row(
                                        children: [
                                          Flexible(
                                            child: Text(
                                              gate.name,
                                              style: TextStyle(
                                                fontSize: 15,
                                                fontWeight: FontWeight.w700,
                                                color: isReachable
                                                    ? AppColors.inkPrimary
                                                    : AppColors.inkMuted,
                                              ),
                                            ),
                                          ),
                                          if (gate.alias.isNotEmpty) ...[
                                            const SizedBox(width: 6),
                                            Flexible(
                                              child: Text(
                                                '(${gate.alias})',
                                                overflow: TextOverflow.ellipsis,
                                                style: const TextStyle(
                                                  fontSize: 12,
                                                  color: AppColors.highwayBlue,
                                                  fontWeight: FontWeight.w600,
                                                ),
                                              ),
                                            ),
                                          ],
                                        ],
                                      ),
                                      const SizedBox(height: 3),
                                      Text(
                                        gate.subtitle,
                                        style: const TextStyle(
                                          fontSize: 12,
                                          color: AppColors.inkSecondary,
                                        ),
                                      ),
                                      if (hasReachableFilter && !isReachable)
                                        const Padding(
                                          padding: EdgeInsets.only(top: 4),
                                          child: Text(
                                            'Jaringan terpisah (beda pulau / belum tersambung)',
                                            style: TextStyle(
                                              fontSize: 11,
                                              color: AppColors.amberInk,
                                              fontWeight: FontWeight.w600,
                                            ),
                                          ),
                                        ),
                                    ],
                                  ),
                                ),
                                const SizedBox(width: 8),
                                Icon(
                                  isSelected
                                      ? Icons.check_circle_rounded
                                      : Icons.chevron_right_rounded,
                                  color: isSelected
                                      ? AppColors.highwayBlue
                                      : AppColors.inkMuted,
                                  size: 20,
                                ),
                              ],
                            ),
                          ),
                        ),
                      );
                    },
                  ),
          ),
        ],
      ),
    );
  }
}
