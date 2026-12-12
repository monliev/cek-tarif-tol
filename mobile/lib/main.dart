import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'data/repositories/toll_repository.dart';
import 'data/services/ad_service.dart';
import 'data/services/location_service.dart';
import 'data/services/preferences_service.dart';
import 'data/services/toll_network_service.dart';
import 'ui/core/theme/app_theme.dart';
import 'ui/features/calculator/view_models/calculator_view_model.dart';
import 'ui/features/shell/views/app_shell_view.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  final sharedPreferences = await SharedPreferences.getInstance();
  final prefsService = PreferencesService(sharedPreferences);
  final networkService = TollNetworkService();
  final repository = TollRepository(
    networkService: networkService,
    preferencesService: prefsService,
    sharedPreferences: sharedPreferences,
  );
  await repository.initialize();

  final adService = AdService(prefs: prefsService);
  await adService.initialize();

  final viewModel = CalculatorViewModel(
    repository: repository,
    locationService: LocationService(),
    adService: adService,
  );

  runApp(TarifTolApp(viewModel: viewModel));
}

class TarifTolApp extends StatelessWidget {
  const TarifTolApp({
    super.key,
    required this.viewModel,
    this.useGoogleFonts = true,
  });

  final CalculatorViewModel viewModel;
  final bool useGoogleFonts;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'TarifTol.id',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.buildLightTheme(useGoogleFonts: useGoogleFonts),
      home: AppShellView(viewModel: viewModel),
    );
  }
}
