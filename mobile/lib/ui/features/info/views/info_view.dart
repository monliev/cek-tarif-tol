import 'package:material_ui/material_ui.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../../core/theme/app_theme.dart';
import '../../calculator/view_models/calculator_view_model.dart';

class InfoView extends StatelessWidget {
  const InfoView({
    super.key,
    required this.viewModel,
  });

  final CalculatorViewModel viewModel;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: Listenable.merge([viewModel, viewModel.adService]),
      builder: (context, _) {
        final adService = viewModel.adService;
        final adFree = adService.isAdFreeActive;

        return SafeArea(
          bottom: false,
          child: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(16, 14, 16, 28),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const Text(
                  'Info & Pengaturan',
                  style: TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.w800,
                    color: AppColors.inkPrimary,
                  ),
                ),
                const SizedBox(height: 12),

                // Rewarded Ad-Free 24 Hours Card
                Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: adFree ? AppColors.emeraldBg : AppColors.surfaceTint,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(
                      color: adFree
                          ? AppColors.emerald.withValues(alpha: 0.35)
                          : AppColors.highwayBlue.withValues(alpha: 0.25),
                    ),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Icon(
                            adFree ? Icons.verified_rounded : Icons.workspace_premium_rounded,
                            color: adFree ? AppColors.emerald : AppColors.highwayBlue,
                            size: 20,
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              adFree ? 'Mode Bebas Iklan Aktif' : 'Bebas Iklan 24 Jam',
                              style: TextStyle(
                                fontSize: 15,
                                fontWeight: FontWeight.w700,
                                color: adFree ? AppColors.emerald : AppColors.inkPrimary,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 6),
                      Text(
                        adFree
                            ? adService.adFreeRemainingLabel
                            : 'Tonton 1 video singkat untuk mematikan seluruh banner dan iklan selama 24 jam penuh.',
                        style: const TextStyle(fontSize: 12, color: AppColors.inkSecondary),
                      ),
                      if (!adFree) ...[
                        const SizedBox(height: 10),
                        FilledButton(
                          onPressed: () async {
                            final ok = await adService.showRewardedAdFree();
                            if (!ok && context.mounted) {
                              ScaffoldMessenger.of(context).showSnackBar(
                                const SnackBar(
                                  content: Text(
                                    'Iklan Rewarded belum siap. Pastikan koneksi internet aktif.',
                                  ),
                                ),
                              );
                            }
                          },
                          style: FilledButton.styleFrom(
                            backgroundColor: AppColors.highwayBlue,
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(10),
                            ),
                          ),
                          child: const Text('Aktifkan Bebas Iklan 24 Jam'),
                        ),
                      ],
                    ],
                  ),
                ),
                const SizedBox(height: 14),

                // Default Vehicle Class & Mode Settings
                _SectionCard(
                  title: 'Pengaturan Default',
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Golongan Kendaraan Default',
                        style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.inkSecondary),
                      ),
                      const SizedBox(height: 8),
                      Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        children: [
                          for (final info in VehicleClassInfo.all)
                            ChoiceChip(
                              label: Text(info.shortLabel),
                              selected: viewModel.selectedGol == info.gol,
                              onSelected: (_) => viewModel.setDefaultGol(info.gol),
                              selectedColor: AppColors.highwayBlue,
                              backgroundColor: AppColors.surfaceSubtle,
                              labelStyle: TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.w700,
                                color: viewModel.selectedGol == info.gol
                                    ? Colors.white
                                    : AppColors.inkPrimary,
                              ),
                              showCheckmark: false,
                            ),
                        ],
                      ),
                      const SizedBox(height: 12),
                      SwitchListTile(
                        contentPadding: EdgeInsets.zero,
                        title: const Text(
                          'Mode Default Pulang-Pergi (2x)',
                          style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600),
                        ),
                        value: viewModel.isRoundTrip,
                        onChanged: viewModel.setDefaultRoundTrip,
                        activeThumbColor: AppColors.highwayBlue,
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 14),

                // BPJT Vehicle Class Guide
                _SectionCard(
                  title: 'Panduan Golongan Kendaraan BPJT',
                  child: Column(
                    children: [
                      for (var i = 0; i < VehicleClassInfo.all.length; i++) ...[
                        Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Icon(
                              VehicleClassInfo.all[i].icon,
                              size: 20,
                              color: AppColors.highwayBlue,
                            ),
                            const SizedBox(width: 10),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    VehicleClassInfo.all[i].title,
                                    style: const TextStyle(
                                      fontSize: 13,
                                      fontWeight: FontWeight.w700,
                                      color: AppColors.inkPrimary,
                                    ),
                                  ),
                                  Text(
                                    VehicleClassInfo.all[i].description,
                                    style: const TextStyle(
                                      fontSize: 12,
                                      color: AppColors.inkSecondary,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                        if (i < VehicleClassInfo.all.length - 1) const Divider(height: 14),
                      ],
                    ],
                  ),
                ),
                const SizedBox(height: 14),

                // OTA Update & Data Status
                _SectionCard(
                  title: 'Data Tarif & Update OTA',
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Versi v${viewModel.metadata.version} • Diperbarui ${viewModel.metadata.lastUpdated}',
                        style: const TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w700,
                          color: AppColors.inkPrimary,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Sumber data: ${viewModel.metadata.source}. Dapat digunakan 100% offline.',
                        style: const TextStyle(fontSize: 12, color: AppColors.inkSecondary),
                      ),
                      if (viewModel.otaFeedback != null) ...[
                        const SizedBox(height: 8),
                        Text(
                          viewModel.otaFeedback!,
                          style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                            color: AppColors.highwayBlue,
                          ),
                        ),
                      ],
                      const SizedBox(height: 10),
                      OutlinedButton.icon(
                        onPressed: viewModel.isCheckingOta ? null : viewModel.checkOtaUpdate,
                        icon: const Icon(Icons.sync_rounded, size: 18),
                        label: Text(
                          viewModel.isCheckingOta ? 'Memeriksa...' : 'Cek Update Tarif OTA',
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 14),

                // Onboarding Replay & Links
                _SectionCard(
                  title: 'Tentang & Privasi',
                  child: Column(
                    children: [
                      ListTile(
                        dense: true,
                        contentPadding: EdgeInsets.zero,
                        leading: const Icon(Icons.play_circle_outline_rounded, color: AppColors.highwayBlue),
                        title: const Text('Putar Ulang Panduan Awal'),
                        trailing: const Icon(Icons.chevron_right_rounded),
                        onTap: viewModel.replayOnboarding,
                      ),
                      const Divider(height: 8),
                      ListTile(
                        dense: true,
                        contentPadding: EdgeInsets.zero,
                        leading: const Icon(Icons.privacy_tip_outlined, color: AppColors.highwayBlue),
                        title: const Text('Kebijakan Privasi & Ketentuan'),
                        trailing: const Icon(Icons.open_in_new_rounded, size: 18),
                        onTap: () => launchUrl(
                          Uri.parse('https://monliev.github.io/cek-tarif-tol/privacy.html'),
                          mode: LaunchMode.externalApplication,
                        ),
                      ),
                      const Divider(height: 8),
                      ListTile(
                        dense: true,
                        contentPadding: EdgeInsets.zero,
                        leading: const Icon(Icons.public_rounded, color: AppColors.highwayBlue),
                        title: const Text('Situs Resmi BPJT Kementerian PU'),
                        trailing: const Icon(Icons.open_in_new_rounded, size: 18),
                        onTap: () => launchUrl(
                          Uri.parse('https://bpjt.pu.go.id/info-tarif-dan-golongan/'),
                          mode: LaunchMode.externalApplication,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }
}

class _SectionCard extends StatelessWidget {
  const _SectionCard({
    required this.title,
    required this.child,
  });

  final String title;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: AppColors.canvas,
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
            Text(
              title,
              style: const TextStyle(
                fontSize: 15,
                fontWeight: FontWeight.w700,
                color: AppColors.inkPrimary,
              ),
            ),
            const SizedBox(height: 10),
            child,
          ],
        ),
      ),
    );
  }
}
