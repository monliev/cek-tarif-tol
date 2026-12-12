import 'package:material_ui/material_ui.dart';

import '../../../core/theme/app_theme.dart';
import '../../calculator/view_models/calculator_view_model.dart';

class OnboardingView extends StatefulWidget {
  const OnboardingView({
    super.key,
    required this.viewModel,
  });

  final CalculatorViewModel viewModel;

  @override
  State<OnboardingView> createState() => _OnboardingViewState();
}

class _OnboardingViewState extends State<OnboardingView> {
  int _step = 0;
  late int _chosenGol;
  late bool _chosenRoundTrip;

  @override
  void initState() {
    super.initState();
    _chosenGol = widget.viewModel.selectedGol;
    _chosenRoundTrip = widget.viewModel.isRoundTrip;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.canvas,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(20, 12, 20, 20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                children: [
                  _DotIndicator(active: _step == 0),
                  const SizedBox(width: 6),
                  _DotIndicator(active: _step == 1),
                  const Spacer(),
                  TextButton(
                    onPressed: () => widget.viewModel.completeOnboarding(),
                    child: const Text(
                      'Lewati',
                      style: TextStyle(
                        fontWeight: FontWeight.w700,
                        color: AppColors.inkSecondary,
                      ),
                    ),
                  ),
                ],
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.symmetric(vertical: 8),
                  child: _step == 0 ? _buildStepOne() : _buildStepTwo(),
                ),
              ),
              const SizedBox(height: 12),
              if (_step == 0)
                FilledButton(
                  onPressed: () => setState(() => _step = 1),
                  style: FilledButton.styleFrom(
                    backgroundColor: AppColors.highwayBlue,
                    padding: const EdgeInsets.symmetric(vertical: 15),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  ),
                  child: const Text(
                    'Lanjut',
                    style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                  ),
                )
              else
                Row(
                  children: [
                    Expanded(
                      child: OutlinedButton(
                        onPressed: () => setState(() => _step = 0),
                        style: OutlinedButton.styleFrom(
                          padding: const EdgeInsets.symmetric(vertical: 15),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                        ),
                        child: const Text(
                          'Kembali',
                          style: TextStyle(fontWeight: FontWeight.w700),
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      flex: 2,
                      child: FilledButton(
                        onPressed: () => widget.viewModel.completeOnboarding(
                          defaultGol: _chosenGol,
                          roundTrip: _chosenRoundTrip,
                        ),
                        style: FilledButton.styleFrom(
                          backgroundColor: AppColors.highwayBlue,
                          padding: const EdgeInsets.symmetric(vertical: 15),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                        ),
                        child: const Text(
                          'Mulai Cek Tarif',
                          style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                        ),
                      ),
                    ),
                  ],
                ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildStepOne() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          width: double.infinity,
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
              const Text(
                'KALKULATOR TARIF TOL',
                style: TextStyle(
                  color: Colors.white70,
                  fontSize: 11,
                  fontWeight: FontWeight.w700,
                  letterSpacing: 0.6,
                ),
              ),
              const SizedBox(height: 8),
              const Text(
                'Jakarta IC -> Surabaya',
                style: TextStyle(
                  color: Colors.white,
                  fontSize: 22,
                  fontWeight: FontWeight.w800,
                ),
              ),
              const SizedBox(height: 12),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  _HeroBadge(label: '100% Offline'),
                  _HeroBadge(label: 'Peta & Jarak KM'),
                  _HeroBadge(label: 'GPS Gerbang Terdekat'),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 20),
        const Text(
          'Hitung total tol lintas ruas tanpa bingung gerbang.',
          style: TextStyle(
            fontSize: 22,
            fontWeight: FontWeight.w800,
            height: 1.25,
            color: AppColors.inkPrimary,
          ),
        ),
        const SizedBox(height: 8),
        const Text(
          'Ketik nama kota seperti Bandung, Jogja, atau Surabaya untuk melihat tarif resmi BPJT beserta rincian ruas dan peta.',
          style: TextStyle(
            fontSize: 14,
            height: 1.45,
            color: AppColors.inkSecondary,
          ),
        ),
        const SizedBox(height: 18),
        const _FeatureItem(
          icon: Icons.route_rounded,
          title: 'Otomatis Sambung Antar Ruas',
          subtitle: 'Akumulasi lintas operator di Jawa, Sumatera, Bali, Kalimantan, dan Sulawesi.',
        ),
        const SizedBox(height: 10),
        const _FeatureItem(
          icon: Icons.map_outlined,
          title: 'Visualisasi Rute & Gerbang Terdekat',
          subtitle: 'Lihat jalur tol di peta lengkap dengan estimasi jarak kilometer.',
        ),
      ],
    );
  }

  Widget _buildStepTwo() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Pilih Kendaraan Utama Anda',
          style: TextStyle(
            fontSize: 21,
            fontWeight: FontWeight.w800,
            color: AppColors.inkPrimary,
          ),
        ),
        const SizedBox(height: 6),
        const Text(
          'Tarif golongan pilihan Anda tampil paling atas saat membuka aplikasi. Bisa diubah kapan saja di tab Info.',
          style: TextStyle(fontSize: 13, color: AppColors.inkSecondary, height: 1.4),
        ),
        const SizedBox(height: 14),
        for (final info in VehicleClassInfo.all) ...[
          Material(
            color: _chosenGol == info.gol ? AppColors.surfaceTint : AppColors.surfaceSubtle,
            borderRadius: BorderRadius.circular(14),
            child: InkWell(
              borderRadius: BorderRadius.circular(14),
              onTap: () => setState(() => _chosenGol = info.gol),
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 11),
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(
                    color: _chosenGol == info.gol ? AppColors.highwayBlue : AppColors.border,
                    width: _chosenGol == info.gol ? 1.5 : 1,
                  ),
                ),
                child: Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                      decoration: BoxDecoration(
                        color: _chosenGol == info.gol ? AppColors.highwayBlue : AppColors.canvas,
                        borderRadius: BorderRadius.circular(99),
                      ),
                      child: Text(
                        info.shortLabel,
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w800,
                          color: _chosenGol == info.gol ? Colors.white : AppColors.inkPrimary,
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        info.description,
                        style: const TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w600,
                          color: AppColors.inkPrimary,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
          const SizedBox(height: 8),
        ],
        const SizedBox(height: 10),
        const Text(
          'MODE PERJALANAN DEFAULT',
          style: TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.w700,
            color: AppColors.inkSecondary,
            letterSpacing: 0.4,
          ),
        ),
        const SizedBox(height: 8),
        Row(
          children: [
            Expanded(
              child: ChoiceChip(
                label: const Center(child: Text('Sekali Jalan (1x)')),
                selected: !_chosenRoundTrip,
                onSelected: (_) => setState(() => _chosenRoundTrip = false),
                selectedColor: AppColors.highwayBlue,
                backgroundColor: AppColors.surfaceSubtle,
                labelStyle: TextStyle(
                  fontWeight: FontWeight.w700,
                  color: !_chosenRoundTrip ? Colors.white : AppColors.inkPrimary,
                ),
                showCheckmark: false,
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: ChoiceChip(
                label: const Center(child: Text('Pulang-Pergi (2x)')),
                selected: _chosenRoundTrip,
                onSelected: (_) => setState(() => _chosenRoundTrip = true),
                selectedColor: AppColors.highwayBlue,
                backgroundColor: AppColors.surfaceSubtle,
                labelStyle: TextStyle(
                  fontWeight: FontWeight.w700,
                  color: _chosenRoundTrip ? Colors.white : AppColors.inkPrimary,
                ),
                showCheckmark: false,
              ),
            ),
          ],
        ),
      ],
    );
  }
}

class _DotIndicator extends StatelessWidget {
  const _DotIndicator({required this.active});

  final bool active;

  @override
  Widget build(BuildContext context) {
    return AnimatedContainer(
      duration: const Duration(milliseconds: 200),
      width: active ? 24 : 8,
      height: 8,
      decoration: BoxDecoration(
        color: active ? AppColors.highwayBlue : AppColors.border,
        borderRadius: BorderRadius.circular(99),
      ),
    );
  }
}

class _HeroBadge extends StatelessWidget {
  const _HeroBadge({required this.label});

  final String label;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.16),
        borderRadius: BorderRadius.circular(99),
      ),
      child: Text(
        label,
        style: const TextStyle(
          fontSize: 11,
          fontWeight: FontWeight.w700,
          color: Colors.white,
        ),
      ),
    );
  }
}

class _FeatureItem extends StatelessWidget {
  const _FeatureItem({
    required this.icon,
    required this.title,
    required this.subtitle,
  });

  final IconData icon;
  final String title;
  final String subtitle;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: AppColors.surfaceSubtle,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.border),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 38,
            height: 38,
            decoration: BoxDecoration(
              color: AppColors.surfaceTint,
              borderRadius: BorderRadius.circular(10),
            ),
            child: Icon(icon, size: 20, color: AppColors.highwayBlue),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: const TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w700,
                    color: AppColors.inkPrimary,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  subtitle,
                  style: const TextStyle(fontSize: 12, color: AppColors.inkSecondary, height: 1.35),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
