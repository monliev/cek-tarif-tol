import 'package:material_ui/material_ui.dart';

import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/ad_banner_slot.dart';
import '../../calculator/view_models/calculator_view_model.dart';
import '../../calculator/views/calculator_view.dart';
import '../../info/views/info_view.dart';
import '../../onboarding/views/onboarding_view.dart';
import '../../routes/views/routes_view.dart';

class AppShellView extends StatefulWidget {
  const AppShellView({
    super.key,
    required this.viewModel,
  });

  final CalculatorViewModel viewModel;

  @override
  State<AppShellView> createState() => _AppShellViewState();
}

class _AppShellViewState extends State<AppShellView> with WidgetsBindingObserver {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      widget.viewModel.adService.maybeShowAppOpenOnResume();
    }
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: widget.viewModel,
      builder: (context, _) {
        if (!widget.viewModel.onboardingDone) {
          return OnboardingView(viewModel: widget.viewModel);
        }

        final activeTab = widget.viewModel.activeTabIndex;

        return PopScope(
          canPop: activeTab == 0,
          onPopInvokedWithResult: (didPop, _) {
            if (!didPop && activeTab != 0) {
              widget.viewModel.setTab(0);
            }
          },
          child: Scaffold(
            backgroundColor: AppColors.canvas,
            body: IndexedStack(
              index: activeTab,
              children: [
                CalculatorView(viewModel: widget.viewModel),
                RoutesView(viewModel: widget.viewModel),
                InfoView(viewModel: widget.viewModel),
              ],
            ),
            bottomNavigationBar: Material(
              color: AppColors.canvas,
              child: SafeArea(
                top: false,
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Divider(height: 1, thickness: 1, color: AppColors.border),
                    _CompactBottomNavBar(
                      selectedIndex: activeTab,
                      onSelected: widget.viewModel.setTab,
                    ),
                    AdBannerSlot(
                      adService: widget.viewModel.adService,
                      visible: widget.viewModel.onboardingDone,
                    ),
                  ],
                ),
              ),
            ),
          ),
        );
      },
    );
  }
}

class _CompactBottomNavBar extends StatelessWidget {
  const _CompactBottomNavBar({
    required this.selectedIndex,
    required this.onSelected,
  });

  final int selectedIndex;
  final ValueChanged<int> onSelected;

  @override
  Widget build(BuildContext context) {
    return ConstrainedBox(
      constraints: const BoxConstraints(minHeight: 56),
      child: Row(
        children: [
          _NavTabItem(
            label: 'Hitung',
            icon: Icons.calculate_outlined,
            activeIcon: Icons.calculate_rounded,
            selected: selectedIndex == 0,
            onTap: () => onSelected(0),
          ),
          _NavTabItem(
            label: 'Rute',
            icon: Icons.alt_route_outlined,
            activeIcon: Icons.alt_route_rounded,
            selected: selectedIndex == 1,
            onTap: () => onSelected(1),
          ),
          _NavTabItem(
            label: 'Info',
            icon: Icons.info_outline_rounded,
            activeIcon: Icons.info_rounded,
            selected: selectedIndex == 2,
            onTap: () => onSelected(2),
          ),
        ],
      ),
    );
  }
}

class _NavTabItem extends StatelessWidget {
  const _NavTabItem({
    required this.label,
    required this.icon,
    required this.activeIcon,
    required this.selected,
    required this.onTap,
  });

  final String label;
  final IconData icon;
  final IconData activeIcon;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final color = selected ? AppColors.highwayBlue : AppColors.inkSecondary;

    return Expanded(
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 4),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 3),
                decoration: BoxDecoration(
                  color: selected ? AppColors.surfaceTint : Colors.transparent,
                  borderRadius: BorderRadius.circular(99),
                ),
                child: Icon(selected ? activeIcon : icon, size: 20, color: color),
              ),
              const SizedBox(height: 2),
              Text(
                label,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontSize: 11,
                  fontWeight: selected ? FontWeight.w700 : FontWeight.w600,
                  color: color,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
