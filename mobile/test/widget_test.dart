import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:tariftol/data/repositories/toll_repository.dart';
import 'package:tariftol/data/services/ad_service.dart';
import 'package:tariftol/data/services/location_service.dart';
import 'package:tariftol/data/services/preferences_service.dart';
import 'package:tariftol/data/services/toll_network_service.dart';
import 'package:tariftol/domain/models/toll_gate.dart';
import 'package:tariftol/domain/models/toll_network.dart';
import 'package:tariftol/domain/models/toll_route_result.dart';
import 'package:tariftol/domain/services/toll_graph.dart';
import 'package:tariftol/main.dart';
import 'package:tariftol/ui/features/calculator/view_models/calculator_view_model.dart';
import 'package:tariftol/ui/features/routes/views/routes_view.dart';

class _TestTollRepository extends TollRepository {
  _TestTollRepository({
    required super.networkService,
    required super.preferencesService,
    required super.sharedPreferences,
    required TollNetworkData preloadedData,
  })  : _preloadedData = preloadedData,
        _preloadedGraph = TollGraph.fromNetwork(preloadedData);

  final TollNetworkData _preloadedData;
  final TollGraph _preloadedGraph;

  @override
  Future<void> initialize() async {}

  @override
  TollNetworkData get networkData => _preloadedData;

  @override
  TollGraph get graph => _preloadedGraph;

  @override
  late final List<TollGate> publicGates = _preloadedGraph.getPublicGates();

  @override
  TollRouteResult? calculateRoute(String origin, String destination) =>
      _preloadedGraph.getShortestPath(origin, destination);

  @override
  Set<String> reachableFrom(String origin) =>
      _preloadedGraph.getReachableGates(origin);

  @override
  NearestGateMatch? findNearestGate(double lat, double lng) =>
      _preloadedGraph.findNearestGate(lat, lng);
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  final rawJson = jsonDecode(File('assets/data/toll_network.json').readAsStringSync())
      as Map<String, dynamic>;
  final preloadedData = TollNetworkData.fromJson(rawJson);

  testWidgets('TarifTolApp renders 3 tabs and calculates popular route to Hitung tab',
      (WidgetTester tester) async {
    SharedPreferences.setMockInitialValues({'onboarding_done': true});
    final sharedPrefs = await SharedPreferences.getInstance();
    final prefsService = PreferencesService(sharedPrefs);
    final repo = _TestTollRepository(
      networkService: TollNetworkService(),
      preferencesService: prefsService,
      sharedPreferences: sharedPrefs,
      preloadedData: preloadedData,
    );

    final viewModel = CalculatorViewModel(
      repository: repo,
      locationService: LocationService(),
      adService: AdService(prefs: prefsService, enabled: false),
      enableMapTiles: false,
    );

    await tester.pumpWidget(TarifTolApp(viewModel: viewModel, useGoogleFonts: false));
    await tester.pump();

    // Verify 3-tab Docked Bottom Navigation Bar is present
    expect(find.text('Hitung'), findsOneWidget);
    expect(find.text('Rute'), findsOneWidget);
    expect(find.text('Info'), findsOneWidget);
    expect(find.text('TarifTol.id'), findsOneWidget);

    // Switch to Rute tab
    await tester.tap(find.text('Rute'));
    await tester.pumpAndSettle();
    expect(find.text('Direktori Rute Populer'), findsOneWidget);

    // Scroll to Bandar (Jombang) -> Surabaya in RoutesView and tap
    final routeFinder = find.descendant(
      of: find.byType(RoutesView),
      matching: find.text('Bandar (Jombang) -> Surabaya'),
    );
    final routesScrollable = find.descendant(
      of: find.byType(RoutesView),
      matching: find.byType(Scrollable),
    ).last;
    await tester.scrollUntilVisible(routeFinder, 250, scrollable: routesScrollable);
    await tester.tap(routeFinder);
    await tester.pumpAndSettle();

    // Should navigate back to Hitung tab and show calculated Bandar -> Warugunung tariff (Rp 98.500)
    expect(find.text('Rp 98.500'), findsWidgets);
    expect(find.text('Rincian Ruas Tol'), findsOneWidget);
    expect(find.text('Visualisasi Peta Rute'), findsOneWidget);

    // Switch to Info tab
    await tester.tap(find.text('Info'));
    await tester.pumpAndSettle();
    expect(find.text('Info & Pengaturan'), findsOneWidget);
    expect(find.text('Panduan Golongan Kendaraan BPJT'), findsOneWidget);
  });
}
