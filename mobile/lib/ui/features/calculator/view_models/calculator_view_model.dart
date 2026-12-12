import 'package:flutter/foundation.dart';

import '../../../../data/repositories/toll_repository.dart';
import '../../../../data/services/ad_service.dart';
import '../../../../data/services/location_service.dart';
import '../../../../data/services/preferences_service.dart';
import '../../../../domain/models/toll_gate.dart';
import '../../../../domain/models/toll_network.dart';
import '../../../../domain/models/toll_rates.dart';
import '../../../../domain/models/toll_route_result.dart';

class CalculatorViewModel extends ChangeNotifier {
  CalculatorViewModel({
    required this.repository,
    required this.locationService,
    required this.adService,
    this.enableMapTiles = true,
  }) {
    _selectedGol = repository.prefs.getDefaultGol();
    _isRoundTrip = repository.prefs.getDefaultRoundTrip();
    _onboardingDone = repository.prefs.isOnboardingDone();
    _recentRoutes = repository.prefs.getRecentRoutes();
  }

  final TollRepository repository;
  final LocationService locationService;
  final AdService adService;
  final bool enableMapTiles;

  int _activeTabIndex = 0;
  bool _onboardingDone = false;
  String? _originGate;
  String? _destinationGate;
  int _selectedGol = 1;
  bool _isRoundTrip = false;
  TollRouteResult? _rawResult;
  bool _routeNotConnected = false;
  Set<String> _reachableFromOrigin = const {};
  List<RecentRouteRecord> _recentRoutes = const [];

  bool _isLocating = false;
  String? _locationFeedback;
  bool _isCheckingOta = false;
  String? _otaFeedback;
  bool _bannerDismissedInSession = false;

  int get activeTabIndex => _activeTabIndex;
  bool get onboardingDone => _onboardingDone;
  String? get originGate => _originGate;
  String? get destinationGate => _destinationGate;
  int get selectedGol => _selectedGol;
  bool get isRoundTrip => _isRoundTrip;
  bool get routeNotConnected => _routeNotConnected;
  Set<String> get reachableFromOrigin => _reachableFromOrigin;
  List<RecentRouteRecord> get recentRoutes => _recentRoutes;
  bool get isLocating => _isLocating;
  String? get locationFeedback => _locationFeedback;
  bool get isCheckingOta => _isCheckingOta;
  String? get otaFeedback => _otaFeedback;

  NetworkMetadata get metadata => repository.networkData.metadata;
  List<TollGate> get publicGates => repository.publicGates;
  Map<String, GateCoord> get gateCoords => repository.networkData.gateCoords;

  SeasonalBanner? get activeSeasonalBanner {
    final banner = repository.networkData.seasonalBanner;
    if (banner == null || _bannerDismissedInSession) return null;
    if (repository.prefs.isBannerDismissed(banner.id)) return null;
    if (!banner.isActiveOn(DateTime.now())) return null;
    return banner;
  }

  int get activeDiscountPercent => activeSeasonalBanner?.discountPercent ?? 0;

  TollRouteResult? get effectiveResult {
    final raw = _rawResult;
    if (raw == null || raw.isSameGateError) return raw;
    return raw.withTripAndDiscount(
      tripMultiplier: _isRoundTrip ? 2 : 1,
      discountPercent: activeDiscountPercent,
    );
  }

  List<String> get availableRegions {
    final set = <String>{};
    for (final gate in publicGates) {
      if (gate.region.isNotEmpty) set.add(gate.region);
    }
    final list = set.toList();
    list.sort();
    return ['Semua', ...list];
  }

  void setTab(int index) {
    if (_activeTabIndex == index) return;
    _activeTabIndex = index;
    notifyListeners();
  }

  Future<void> completeOnboarding({int? defaultGol, bool? roundTrip}) async {
    if (defaultGol != null) {
      _selectedGol = defaultGol.clamp(1, 5);
      await repository.prefs.setDefaultGol(_selectedGol);
    }
    if (roundTrip != null) {
      _isRoundTrip = roundTrip;
      await repository.prefs.setDefaultRoundTrip(roundTrip);
    }
    _onboardingDone = true;
    await repository.prefs.setOnboardingDone(true);
    notifyListeners();
  }

  Future<void> replayOnboarding() async {
    _onboardingDone = false;
    await repository.prefs.setOnboardingDone(false);
    notifyListeners();
  }

  Future<void> setDefaultGol(int gol) async {
    _selectedGol = gol.clamp(1, 5);
    await repository.prefs.setDefaultGol(_selectedGol);
    notifyListeners();
  }

  Future<void> setDefaultRoundTrip(bool roundTrip) async {
    _isRoundTrip = roundTrip;
    await repository.prefs.setDefaultRoundTrip(roundTrip);
    notifyListeners();
  }

  void selectGol(int gol) {
    _selectedGol = gol.clamp(1, 5);
    notifyListeners();
  }

  void setRoundTrip(bool roundTrip) {
    if (_isRoundTrip == roundTrip) return;
    _isRoundTrip = roundTrip;
    notifyListeners();
  }

  Future<void> selectOrigin(String gateName) async {
    _originGate = gateName;
    _locationFeedback = null;
    _reachableFromOrigin = repository.reachableFrom(gateName);
    await _recalculate(triggerAd: false);
    notifyListeners();
  }

  Future<void> selectDestination(String gateName) async {
    _destinationGate = gateName;
    await _recalculate(triggerAd: true);
    notifyListeners();
  }

  Future<void> applyRoute(String from, String to, {bool switchToCalcTab = false}) async {
    _originGate = from;
    _destinationGate = to;
    _locationFeedback = null;
    _reachableFromOrigin = repository.reachableFrom(from);
    if (switchToCalcTab) {
      _activeTabIndex = 0;
    }
    await _recalculate(triggerAd: false);
    notifyListeners();
  }

  Future<void> swapGates() async {
    if (_originGate == null && _destinationGate == null) return;
    final tmp = _originGate;
    _originGate = _destinationGate;
    _destinationGate = tmp;
    _reachableFromOrigin =
        _originGate != null ? repository.reachableFrom(_originGate!) : const {};
    await _recalculate(triggerAd: false);
    notifyListeners();
  }

  Future<void> clearRecentRoutes() async {
    await repository.prefs.clearRecentRoutes();
    _recentRoutes = const [];
    notifyListeners();
  }

  Future<void> dismissSeasonalBanner() async {
    final banner = repository.networkData.seasonalBanner;
    _bannerDismissedInSession = true;
    if (banner != null) {
      await repository.prefs.dismissBanner(banner.id);
    }
    notifyListeners();
  }

  Future<void> detectNearestOriginGate() async {
    if (_isLocating) return;
    _isLocating = true;
    _locationFeedback = 'Mencari posisi GPS...';
    notifyListeners();

    final pos = await locationService.getCurrentPosition();
    _isLocating = false;

    if (!pos.isSuccess) {
      _locationFeedback = pos.errorMessage;
      notifyListeners();
      return;
    }

    final nearest = repository.findNearestGate(pos.lat!, pos.lng!);
    if (nearest == null) {
      _locationFeedback = 'Tidak ada gerbang tol dalam radius 80 km.';
      notifyListeners();
      return;
    }

    _originGate = nearest.gate.name;
    _reachableFromOrigin = repository.reachableFrom(nearest.gate.name);
    _locationFeedback =
        'Terdekat: ${nearest.gate.name} (~${nearest.distanceKm.toStringAsFixed(1)} km)';
    await _recalculate(triggerAd: false);
    notifyListeners();
  }

  Future<void> checkOtaUpdate() async {
    if (_isCheckingOta) return;
    _isCheckingOta = true;
    _otaFeedback = 'Memeriksa pembaruan tarif...';
    notifyListeners();

    final res = await repository.checkOtaUpdate();
    _isCheckingOta = false;
    _otaFeedback = res.message;
    if (res.updated) {
      if (_originGate != null) {
        _reachableFromOrigin = repository.reachableFrom(_originGate!);
      }
      await _recalculate(triggerAd: false);
    }
    notifyListeners();
  }

  Future<void> _recalculate({required bool triggerAd}) async {
    _routeNotConnected = false;
    if (_originGate == null || _destinationGate == null) {
      _rawResult = null;
      return;
    }

    final result = repository.calculateRoute(_originGate!, _destinationGate!);
    if (result == null) {
      _rawResult = null;
      _routeNotConnected = true;
      return;
    }

    _rawResult = result;
    if (!result.isSameGateError) {
      _recentRoutes = await repository.prefs.saveRecentRoute(_originGate!, _destinationGate!);
      if (triggerAd) {
        adService.maybeShowInterstitial();
      }
    }
  }

  String buildShareSummary() {
    final res = effectiveResult;
    if (res == null || res.isSameGateError) return '';
    final tripLabel = _isRoundTrip ? 'Pulang-Pergi (2x)' : 'Sekali Jalan (1x)';
    final kmText = res.totalKm > 0 ? ' • ~${res.totalKm.toStringAsFixed(1)} km' : '';
    final buffer = StringBuffer()
      ..writeln('TarifTol.id - Estimasi Biaya Tol Resmi BPJT')
      ..writeln('Rute: ${res.origin} -> ${res.destination}')
      ..writeln('Mode: $tripLabel$kmText')
      ..writeln('--------------------------------')
      ..writeln('Gol I: ${formatRupiah(res.totalRates.gol1Int)}')
      ..writeln('Gol II / III: ${formatRupiah(res.totalRates.gol2Int)}')
      ..writeln('Gol IV / V: ${formatRupiah(res.totalRates.gol4Int)}')
      ..writeln('--------------------------------')
      ..writeln('Rincian (${res.breakdown.length} ruas):');

    for (final b in res.breakdown) {
      final pathText =
          b.from.isNotEmpty && b.to.isNotEmpty ? '${b.from} -> ${b.to}' : b.region;
      final segKm = b.km > 0 ? ' (${b.km.toStringAsFixed(1)} km)' : '';
      buffer.writeln('- ${b.segment} ($pathText)$segKm: ${formatRupiah(b.rates.forGol(_selectedGol))}');
    }
    buffer.writeln('\nData per ${metadata.lastUpdated} | https://monliev.github.io/cek-tarif-tol/');
    return buffer.toString().trim();
  }

  /// Calculates quick card price without mutating active calculator state.
  TollRouteResult? previewRoute(String from, String to) {
    return repository.calculateRoute(from, to);
  }
}
