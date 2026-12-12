import 'package:geolocator/geolocator.dart';

class LocationResult {
  const LocationResult.success({required this.lat, required this.lng})
      : errorMessage = null;

  const LocationResult.failure(this.errorMessage)
      : lat = null,
        lng = null;

  final double? lat;
  final double? lng;
  final String? errorMessage;

  bool get isSuccess => lat != null && lng != null;
}

class LocationService {
  Future<LocationResult> getCurrentPosition() async {
    try {
      final serviceEnabled = await Geolocator.isLocationServiceEnabled();
      if (!serviceEnabled) {
        return const LocationResult.failure(
          'GPS perangkat belum aktif. Aktifkan lokasi terlebih dahulu.',
        );
      }

      var permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        permission = await Geolocator.requestPermission();
        if (permission == LocationPermission.denied) {
          return const LocationResult.failure(
            'Izin lokasi ditolak. Pilih gerbang secara manual.',
          );
        }
      }

      if (permission == LocationPermission.deniedForever) {
        return const LocationResult.failure(
          'Izin lokasi diblokir permanen di Pengaturan.',
        );
      }

      final pos = await Geolocator.getCurrentPosition(
        locationSettings: const LocationSettings(
          accuracy: LocationAccuracy.medium,
          timeLimit: Duration(seconds: 10),
        ),
      );
      return LocationResult.success(lat: pos.latitude, lng: pos.longitude);
    } catch (_) {
      return const LocationResult.failure(
        'Tidak dapat membaca lokasi saat ini. Pilih gerbang manual.',
      );
    }
  }
}
