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

  testWidgets('TarifTolApp handles 1.15x text scaling without overflow and opens Skema Jalur',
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
    );

    await tester.pumpWidget(
      MediaQuery(
        data: const MediaQueryData(
          size: Size(360, 800),
          textScaler: TextScaler.linear(1.15),
        ),
        child: TarifTolApp(viewModel: viewModel, useGoogleFonts: false),
      ),
    );
    await tester.pump();

    // Verify compact 3-tab Bottom Nav is present
    expect(find.text('Hitung'), findsOneWidget);
    expect(find.text('Rute'), findsOneWidget);
    expect(find.text('Info'), findsOneWidget);

    // Switch to Rute tab
    await tester.tap(find.text('Rute'));
    await tester.pumpAndSettle();
    expect(find.text('Direktori Rute Populer'), findsOneWidget);

    // Scroll to Bandar (Jombang) -> Surabaya in RoutesView and tap
    final routeFinder = find.descendant(
      of: find.byType(RoutesView),
      matching: find.text('Bandar (Jombang) -> Surabaya'),
    );
    final routesScrollable = find
        .descendant(
          of: find.byType(RoutesView),
          matching: find.byType(Scrollable),
        )
        .last;
    await tester.scrollUntilVisible(routeFinder, 250, scrollable: routesScrollable);
    await tester.tap(routeFinder);
    await tester.pumpAndSettle();

    // Should navigate back to Hitung tab and render Gol I..V without overflow
    expect(find.text('Rp 98.500'), findsWidgets);
    expect(find.text('Gol II'), findsOneWidget);
    expect(find.text('Gol V'), findsOneWidget);
    expect(find.text('Rincian Ruas Tol'), findsOneWidget);

    // Open Skema Jalur vector schematic bottom sheet
    final skemaBtn = find.text('Skema Jalur');
    await tester.ensureVisible(skemaBtn);
    await tester.tap(skemaBtn);
    await tester.pumpAndSettle();

    expect(find.text('Skema Jalur Tol'), findsOneWidget);
    expect(find.text('Alur Ruas & Estimasi Jarak'), findsOneWidget);

    // Close Skema Jalur sheet and switch to Info tab
    await tester.tap(find.byTooltip('Tutup').last);
    await tester.pumpAndSettle();
    await tester.tap(find.text('Info'));
    await tester.pumpAndSettle();
    expect(find.text('Info & Pengaturan'), findsOneWidget);
  });
}
