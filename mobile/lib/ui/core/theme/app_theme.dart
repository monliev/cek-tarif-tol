import 'package:material_ui/material_ui.dart';
import 'package:google_fonts/google_fonts.dart';

class AppColors {
  static const Color canvas = Color(0xFFFFFFFF);
  static const Color surfaceSubtle = Color(0xFFF4F6F8);
  static const Color surfaceTint = Color(0xFFEEF4FF);
  static const Color border = Color(0xFFE2E8F0);
  static const Color highwayBlue = Color(0xFF0B57D0);
  static const Color highwayBlueDark = Color(0xFF0842A0);
  static const Color inkPrimary = Color(0xFF0F172A);
  static const Color inkSecondary = Color(0xFF475569);
  static const Color inkMuted = Color(0xFF64748B);
  static const Color amberBg = Color(0xFFFEF3C7);
  static const Color amberBorder = Color(0xFFF59E0B);
  static const Color amberInk = Color(0xFF92400E);
  static const Color emerald = Color(0xFF047857);
  static const Color emeraldBg = Color(0xFFECFDF5);
  static const Color danger = Color(0xFFB91C1C);
  static const Color dangerBg = Color(0xFFFEF2F2);
}

class VehicleClassInfo {
  const VehicleClassInfo({
    required this.gol,
    required this.shortLabel,
    required this.title,
    required this.description,
    required this.icon,
  });

  final int gol;
  final String shortLabel;
  final String title;
  final String description;
  final IconData icon;

  static const List<VehicleClassInfo> all = [
    VehicleClassInfo(
      gol: 1,
      shortLabel: 'Gol I',
      title: 'Golongan I',
      description: 'Sedan, Jip, Pick Up, Truk Kecil, Bus',
      icon: Icons.directions_car_rounded,
    ),
    VehicleClassInfo(
      gol: 2,
      shortLabel: 'Gol II',
      title: 'Golongan II',
      description: 'Truk dengan 2 gandar',
      icon: Icons.local_shipping_outlined,
    ),
    VehicleClassInfo(
      gol: 3,
      shortLabel: 'Gol III',
      title: 'Golongan III',
      description: 'Truk dengan 3 gandar',
      icon: Icons.local_shipping_rounded,
    ),
    VehicleClassInfo(
      gol: 4,
      shortLabel: 'Gol IV',
      title: 'Golongan IV',
      description: 'Truk dengan 4 gandar',
      icon: Icons.fire_truck_outlined,
    ),
    VehicleClassInfo(
      gol: 5,
      shortLabel: 'Gol V',
      title: 'Golongan V',
      description: 'Truk dengan 5 gandar atau lebih',
      icon: Icons.rv_hookup_rounded,
    ),
  ];

  static VehicleClassInfo byGol(int gol) {
    return all.firstWhere((e) => e.gol == gol, orElse: () => all.first);
  }
}

class AppTheme {
  static ThemeData buildLightTheme({bool useGoogleFonts = true}) {
    final fontFamily = useGoogleFonts ? GoogleFonts.plusJakartaSans().fontFamily : null;
    final base = ThemeData(
      useMaterial3: true,
      fontFamily: fontFamily,
      colorScheme: ColorScheme.fromSeed(
        seedColor: AppColors.highwayBlue,
        primary: AppColors.highwayBlue,
        surface: AppColors.canvas,
      ),
      scaffoldBackgroundColor: AppColors.canvas,
    );

    return base.copyWith(
      textTheme: base.textTheme.apply(
        fontFamily: fontFamily,
        bodyColor: AppColors.inkPrimary,
        displayColor: AppColors.inkPrimary,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: AppColors.canvas,
        foregroundColor: AppColors.inkPrimary,
        elevation: 0,
        scrolledUnderElevation: 0,
        surfaceTintColor: Colors.transparent,
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: AppColors.canvas,
        indicatorColor: AppColors.surfaceTint,
        labelTextStyle: WidgetStateProperty.resolveWith((states) {
          final selected = states.contains(WidgetState.selected);
          return TextStyle(
            fontSize: 12,
            fontWeight: selected ? FontWeight.w700 : FontWeight.w600,
            color: selected ? AppColors.highwayBlue : AppColors.inkSecondary,
          );
        }),
        iconTheme: WidgetStateProperty.resolveWith((states) {
          final selected = states.contains(WidgetState.selected);
          return IconThemeData(
            color: selected ? AppColors.highwayBlue : AppColors.inkSecondary,
          );
        }),
      ),
      cardTheme: CardThemeData(
        color: AppColors.canvas,
        elevation: 0,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: const BorderSide(color: AppColors.border),
        ),
      ),
    );
  }
}
