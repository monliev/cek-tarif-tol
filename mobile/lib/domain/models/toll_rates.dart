import 'dart:math' as math;

/// Vehicle class tariff rates in Indonesian Rupiah.
/// Stored as doubles internally so open-system half-rates remain exact during Dijkstra.
class TollRates {
  static const List<String> rateKeys = ['gol1', 'gol2', 'gol3', 'gol4', 'gol5'];

  const TollRates({
    required this.gol1,
    required this.gol2,
    required this.gol3,
    required this.gol4,
    required this.gol5,
  });

  const TollRates.zero()
      : gol1 = 0,
        gol2 = 0,
        gol3 = 0,
        gol4 = 0,
        gol5 = 0;

  factory TollRates.fromJson(Map<String, dynamic> json) {
    double readRate(String key) {
      final raw = json[key];
      if (raw is num && raw.isFinite) {
        return raw.toDouble();
      }
      throw FormatException('Invalid rate "$key": $raw');
    }

    return TollRates(
      gol1: readRate('gol1'),
      gol2: readRate('gol2'),
      gol3: readRate('gol3'),
      gol4: readRate('gol4'),
      gol5: readRate('gol5'),
    );
  }

  final double gol1;
  final double gol2;
  final double gol3;
  final double gol4;
  final double gol5;

  int get gol1Int => gol1.round();
  int get gol2Int => gol2.round();
  int get gol3Int => gol3.round();
  int get gol4Int => gol4.round();
  int get gol5Int => gol5.round();

  double operator [](String key) {
    return switch (key) {
      'gol1' => gol1,
      'gol2' => gol2,
      'gol3' => gol3,
      'gol4' => gol4,
      'gol5' => gol5,
      _ => throw ArgumentError.value(key, 'key', 'Unknown rate key'),
    };
  }

  int forGol(int gol) {
    return switch (gol) {
      1 => gol1Int,
      2 => gol2Int,
      3 => gol3Int,
      4 => gol4Int,
      5 => gol5Int,
      _ => gol1Int,
    };
  }

  TollRates half() {
    return TollRates(
      gol1: gol1 / 2,
      gol2: gol2 / 2,
      gol3: gol3 / 2,
      gol4: gol4 / 2,
      gol5: gol5 / 2,
    );
  }

  TollRates operator +(TollRates other) {
    return TollRates(
      gol1: gol1 + other.gol1,
      gol2: gol2 + other.gol2,
      gol3: gol3 + other.gol3,
      gol4: gol4 + other.gol4,
      gol5: gol5 + other.gol5,
    );
  }

  TollRates multiply(int factor) {
    if (factor == 1) return this;
    return TollRates(
      gol1: gol1 * factor,
      gol2: gol2 * factor,
      gol3: gol3 * factor,
      gol4: gol4 * factor,
      gol5: gol5 * factor,
    );
  }

  TollRates discounted(int discountPercent) {
    if (discountPercent <= 0) return this;
    final multiplier = (100 - math.min(50, discountPercent)) / 100.0;
    double roundTo500(double value) => (value * multiplier / 500).round() * 500;
    return TollRates(
      gol1: roundTo500(gol1),
      gol2: roundTo500(gol2),
      gol3: roundTo500(gol3),
      gol4: roundTo500(gol4),
      gol5: roundTo500(gol5),
    );
  }

  static void validate(TollRates rates, String context, {bool allowZero = false}) {
    var prev = -1.0;
    for (final key in rateKeys) {
      final val = rates[key];
      if (!val.isFinite) {
        throw FormatException('Invalid rate "$key" for $context: $val');
      }
      if (allowZero ? val < 0 : val <= 0) {
        throw FormatException(
          'Rate "$key" must be ${allowZero ? '>= 0' : '> 0'} for $context, got $val',
        );
      }
      if ((val * 2).round() != (val * 2) || val % 250 != 0) {
        throw FormatException('Rate "$key" for $context must be a multiple of 250, got $val');
      }
      if (val < prev) {
        throw FormatException('Non-monotonic rates for $context: $key=$val < previous=$prev');
      }
      prev = val;
    }
  }
}

/// Formats integer Rupiah amount with Indonesian dot thousands separator.
String formatRupiah(int amount, {bool withPrefix = true}) {
  final isNegative = amount < 0;
  final digits = amount.abs().toString();
  final buffer = StringBuffer();
  for (var i = 0; i < digits.length; i++) {
    final posFromRight = digits.length - i;
    if (i > 0 && posFromRight % 3 == 0) {
      buffer.write('.');
    }
    buffer.write(digits[i]);
  }
  final formatted = '${isNegative ? '-' : ''}${buffer.toString()}';
  return withPrefix ? 'Rp $formatted' : formatted;
}
