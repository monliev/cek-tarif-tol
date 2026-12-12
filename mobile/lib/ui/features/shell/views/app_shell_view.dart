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
            bottomNavigationBar: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Divider(height: 1, thickness: 1, color: AppColors.border),
                NavigationBar(
                  selectedIndex: activeTab,
                  onDestinationSelected: widget.viewModel.setTab,
                  height: 64,
                  destinations: const [
                    NavigationDestination(
                      icon: Icon(Icons.calculate_outlined),
                      selectedIcon: Icon(Icons.calculate_rounded),
                      label: 'Hitung',
                    ),
                    NavigationDestination(
                      icon: Icon(Icons.alt_route_outlined),
                      selectedIcon: Icon(Icons.alt_route_rounded),
                      label: 'Rute',
                    ),
                    NavigationDestination(
                      icon: Icon(Icons.info_outline_rounded),
                      selectedIcon: Icon(Icons.info_rounded),
                      label: 'Info',
                    ),
                  ],
                ),
                AdBannerSlot(
                  adService: widget.viewModel.adService,
                  visible: widget.viewModel.onboardingDone,
                ),
              ],
            ),
          ),
        );
      },
    );
  }
}
