import 'package:shared_preferences/shared_preferences.dart';

import '../../domain/models/toll_gate.dart';
import '../../domain/models/toll_network.dart';
import '../../domain/models/toll_route_result.dart';
import '../../domain/services/toll_graph.dart';
import '../services/preferences_service.dart';
import '../services/toll_network_service.dart';

class TollRepository {
  TollRepository({
    required this.networkService,
    required this.preferencesService,
    required this.sharedPreferences,
  });

  final TollNetworkService networkService;
  final PreferencesService preferencesService;
  final SharedPreferences sharedPreferences;

  late TollNetworkData _networkData;
  late TollGraph _graph;
  late List<TollGate> _publicGates;

  static const List<PopularRouteEntry> popularRoutes = [
    PopularRouteEntry(title: 'Jakarta -> Bandung (Pasteur)', region: 'Jawa Barat', from: 'Jakarta IC', to: 'Pasteur'),
    PopularRouteEntry(title: 'Jakarta -> Cileunyi', region: 'Jawa Barat', from: 'Jakarta IC', to: 'Cileunyi'),
    PopularRouteEntry(title: 'Jakarta -> Cirebon (Palimanan)', region: 'Trans Jawa', from: 'Jakarta IC', to: 'Palimanan'),
    PopularRouteEntry(title: 'Jakarta -> Semarang (Kalikangkung)', region: 'Trans Jawa', from: 'Jakarta IC', to: 'Semarang/Kalikangkung'),
    PopularRouteEntry(title: 'Jakarta -> Solo / Kartasura', region: 'Trans Jawa', from: 'Jakarta IC', to: 'Kartasura'),
    PopularRouteEntry(title: 'Jakarta -> Surabaya (Warugunung)', region: 'Trans Jawa', from: 'Jakarta IC', to: 'Warugunung'),
    PopularRouteEntry(title: 'Semarang -> Solo', region: 'Trans Jawa', from: 'Banyumanik', to: 'Kartasura'),
    PopularRouteEntry(title: 'Bandar (Jombang) -> Surabaya', region: 'Trans Jawa', from: 'Bandar', to: 'Warugunung'),
    PopularRouteEntry(title: 'Surabaya (Waru) -> Malang', region: 'Jawa Timur', from: 'Waru', to: 'Malang'),
    PopularRouteEntry(title: 'Cawang -> Bandara Soekarno-Hatta', region: 'Jabodetabek', from: 'Cawang', to: 'Bandara Soekarno-Hatta'),
    PopularRouteEntry(title: 'Cawang -> Bogor', region: 'Jabodetabek', from: 'Cawang', to: 'Bogor'),
    PopularRouteEntry(title: 'Cawang -> Pluit (Dalam Kota)', region: 'Jabodetabek', from: 'Cawang', to: 'Pluit'),
    PopularRouteEntry(title: 'Jakarta -> Merak', region: 'Trans Jawa', from: 'Tomang', to: 'Merak'),
    PopularRouteEntry(title: 'Jakarta -> Jogja (Prambanan)', region: 'Trans Jawa', from: 'Jakarta IC', to: 'Prambanan'),
    PopularRouteEntry(title: 'Solo -> Surabaya', region: 'Trans Jawa', from: 'Kartasura', to: 'Warugunung'),
    PopularRouteEntry(title: 'Gempol -> Probolinggo (Gending)', region: 'Trans Jawa', from: 'Gempol', to: 'Gending'),
    PopularRouteEntry(title: 'Bakauheni -> Palembang', region: 'Trans Sumatera', from: 'Bakauheni Selatan', to: 'Palembang'),
    PopularRouteEntry(title: 'Belawan -> Tebing Tinggi', region: 'Trans Sumatera', from: 'Belawan', to: 'Tebing Tinggi'),
    PopularRouteEntry(title: 'Pekanbaru -> Dumai', region: 'Trans Sumatera', from: 'Pekanbaru', to: 'Dumai'),
    PopularRouteEntry(title: 'Nusa Dua -> Bandara Ngurah Rai', region: 'Bali', from: 'Nusa Dua', to: 'Ngurah Rai'),
    PopularRouteEntry(title: 'Balikpapan -> Samarinda', region: 'Kalimantan', from: 'Manggar', to: 'Simpang Jembatan Mahkota 2'),
    PopularRouteEntry(title: 'Makassar -> Bandara Mandai', region: 'Sulawesi', from: 'Ujung Pandang (Makassar Kota)', to: 'Mandai'),
  ];

  Future<void> initialize() async {
    final loaded = await networkService.loadInitialNetwork(sharedPreferences);
    _networkData = loaded.data;
    _graph = loaded.graph;
    _publicGates = _graph.getPublicGates();
  }

  TollNetworkData get networkData => _networkData;
  TollGraph get graph => _graph;
  List<TollGate> get publicGates => _publicGates;
  PreferencesService get prefs => preferencesService;

  TollRouteResult? calculateRoute(String origin, String destination) {
    return _graph.getShortestPath(origin, destination);
  }

  Set<String> reachableFrom(String origin) => _graph.getReachableGates(origin);

  NearestGateMatch? findNearestGate(double lat, double lng) => _graph.findNearestGate(lat, lng);

  Future<({bool updated, String message})> checkOtaUpdate() async {
    final res = await networkService.fetchAndValidateRemote(
      sharedPreferences,
      _networkData.metadata.version,
    );
    if (res.updated && res.data != null && res.graph != null) {
      _networkData = res.data!;
      _graph = res.graph!;
      _publicGates = _graph.getPublicGates();
    }
    return (updated: res.updated, message: res.message);
  }
}
