import 'package:flutter/foundation.dart';
import 'package:google_mobile_ads/google_mobile_ads.dart';

import 'preferences_service.dart';

/// Platform-aware Google AdMob wrapper with Policy-safe frequency caps.
/// Production unit IDs can be injected via `--dart-define`; Google test IDs are used by default.
class AdService extends ChangeNotifier {
  AdService({
    required this.prefs,
    bool? enabled,
  }) : _enabled = enabled ?? (!kIsWeb && _isMobilePlatform);

  final PreferencesService prefs;
  final bool _enabled;

  static bool get _isMobilePlatform =>
      defaultTargetPlatform == TargetPlatform.android ||
      defaultTargetPlatform == TargetPlatform.iOS;

  // Provide real IDs via --dart-define=ADMOB_ANDROID_BANNER=... in CI/release builds
  static const String _androidBanner = String.fromEnvironment(
    'ADMOB_ANDROID_BANNER',
    defaultValue: 'ca-app-pub-3940256099942544/9214589741',
  );
  static const String _iosBanner = String.fromEnvironment(
    'ADMOB_IOS_BANNER',
    defaultValue: 'ca-app-pub-3940256099942544/2435281174',
  );
  static const String _androidInterstitial = String.fromEnvironment(
    'ADMOB_ANDROID_INTERSTITIAL',
    defaultValue: 'ca-app-pub-3940256099942544/1033173712',
  );
  static const String _iosInterstitial = String.fromEnvironment(
    'ADMOB_IOS_INTERSTITIAL',
    defaultValue: 'ca-app-pub-3940256099942544/4411468910',
  );
  static const String _androidAppOpen = String.fromEnvironment(
    'ADMOB_ANDROID_APP_OPEN',
    defaultValue: 'ca-app-pub-3940256099942544/9257395921',
  );
  static const String _iosAppOpen = String.fromEnvironment(
    'ADMOB_IOS_APP_OPEN',
    defaultValue: 'ca-app-pub-3940256099942544/5575463023',
  );
  static const String _androidRewarded = String.fromEnvironment(
    'ADMOB_ANDROID_REWARDED',
    defaultValue: 'ca-app-pub-3940256099942544/5224354917',
  );
  static const String _iosRewarded = String.fromEnvironment(
    'ADMOB_IOS_REWARDED',
    defaultValue: 'ca-app-pub-3940256099942544/1712485313',
  );

  bool _initialized = false;
  InterstitialAd? _interstitialAd;
  AppOpenAd? _appOpenAd;
  RewardedAd? _rewardedAd;

  int _lastInterstitialMs = 0;
  int _sessionInterstitialCount = 0;
  int _lastAppOpenMs = 0;

  static const int _interstitialCooldownMs = 90 * 1000;
  static const int _maxInterstitialsPerSession = 2;
  static const int _appOpenCooldownMs = 4 * 60 * 60 * 1000;
  static const int _rewardedAdFreeDurationMs = 24 * 60 * 60 * 1000;

  bool get isSupported => _enabled;

  bool get isAdFreeActive {
    final until = prefs.getAdFreeUntilMs();
    return until > DateTime.now().millisecondsSinceEpoch;
  }

  String get adFreeRemainingLabel {
    final diffMs = prefs.getAdFreeUntilMs() - DateTime.now().millisecondsSinceEpoch;
    if (diffMs <= 0) return '';
    final hours = diffMs ~/ (60 * 60 * 1000);
    final mins = (diffMs % (60 * 60 * 1000)) ~/ (60 * 1000);
    if (hours > 0) return 'Aktif ($hours jam $mins mnt lagi)';
    return 'Aktif ($mins menit lagi)';
  }

  bool get shouldShowAds => _enabled && !isAdFreeActive;

  String get bannerUnitId =>
      defaultTargetPlatform == TargetPlatform.iOS ? _iosBanner : _androidBanner;
  String get interstitialUnitId =>
      defaultTargetPlatform == TargetPlatform.iOS ? _iosInterstitial : _androidInterstitial;
  String get appOpenUnitId =>
      defaultTargetPlatform == TargetPlatform.iOS ? _iosAppOpen : _androidAppOpen;
  String get rewardedUnitId =>
      defaultTargetPlatform == TargetPlatform.iOS ? _iosRewarded : _androidRewarded;

  Future<void> initialize() async {
    if (!_enabled || _initialized) return;
    _initialized = true;
    await MobileAds.instance.initialize();
    _preloadInterstitial();
    _preloadRewarded();
  }

  Future<AdSize?> getAdaptiveBannerSize(int widthDp) async {
    if (!_enabled || widthDp <= 0) return null;
    return AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(widthDp);
  }

  BannerAd? createCollapsibleBanner({
    required AdSize size,
    required void Function(BannerAd) onLoaded,
    required void Function() onFailed,
  }) {
    if (!shouldShowAds) return null;
    final ad = BannerAd(
      adUnitId: bannerUnitId,
      size: size,
      request: const AdRequest(extras: {'collapsible': 'bottom'}),
      listener: BannerAdListener(
        onAdLoaded: (ad) => onLoaded(ad as BannerAd),
        onAdFailedToLoad: (ad, _) {
          ad.dispose();
          onFailed();
        },
      ),
    );
    ad.load();
    return ad;
  }

  void _preloadInterstitial() {
    if (!shouldShowAds) return;
    InterstitialAd.load(
      adUnitId: interstitialUnitId,
      request: const AdRequest(),
      adLoadCallback: InterstitialAdLoadCallback(
        onAdLoaded: (ad) => _interstitialAd = ad,
        onAdFailedToLoad: (_) => _interstitialAd = null,
      ),
    );
  }

  void maybeShowInterstitial() {
    if (!shouldShowAds) return;
    final now = DateTime.now().millisecondsSinceEpoch;
    if (_sessionInterstitialCount >= _maxInterstitialsPerSession) return;
    if (now - _lastInterstitialMs < _interstitialCooldownMs) return;

    final ad = _interstitialAd;
    if (ad == null) {
      _preloadInterstitial();
      return;
    }

    ad.fullScreenContentCallback = FullScreenContentCallback(
      onAdDismissedFullScreenContent: (ad) {
        ad.dispose();
        _interstitialAd = null;
        _preloadInterstitial();
      },
      onAdFailedToShowFullScreenContent: (ad, _) {
        ad.dispose();
        _interstitialAd = null;
        _preloadInterstitial();
      },
    );
    _lastInterstitialMs = now;
    _sessionInterstitialCount++;
    _interstitialAd = null;
    ad.show();
  }

  void maybeShowAppOpenOnResume() {
    if (!shouldShowAds || !prefs.isOnboardingDone()) return;
    final now = DateTime.now().millisecondsSinceEpoch;
    if (now - _lastAppOpenMs < _appOpenCooldownMs) return;

    if (_appOpenAd != null) {
      final ad = _appOpenAd!;
      _appOpenAd = null;
      _lastAppOpenMs = now;
      ad.fullScreenContentCallback = FullScreenContentCallback(
        onAdDismissedFullScreenContent: (a) => a.dispose(),
        onAdFailedToShowFullScreenContent: (a, _) => a.dispose(),
      );
      ad.show();
      return;
    }

    AppOpenAd.load(
      adUnitId: appOpenUnitId,
      request: const AdRequest(),
      adLoadCallback: AppOpenAdLoadCallback(
        onAdLoaded: (ad) => _appOpenAd = ad,
        onAdFailedToLoad: (_) => _appOpenAd = null,
      ),
    );
  }

  void _preloadRewarded() {
    if (!_enabled) return;
    RewardedAd.load(
      adUnitId: rewardedUnitId,
      request: const AdRequest(),
      rewardedAdLoadCallback: RewardedAdLoadCallback(
        onAdLoaded: (ad) => _rewardedAd = ad,
        onAdFailedToLoad: (_) => _rewardedAd = null,
      ),
    );
  }

  /// Grants 24h ad-free status after user watches Rewarded Ad (or returns false if unavailable).
  Future<bool> showRewardedAdFree() async {
    if (!_enabled) {
      final until = DateTime.now().millisecondsSinceEpoch + _rewardedAdFreeDurationMs;
      await prefs.setAdFreeUntilMs(until);
      notifyListeners();
      return true;
    }

    final ad = _rewardedAd;
    if (ad == null) {
      _preloadRewarded();
      return false;
    }

    var earned = false;
    _rewardedAd = null;
    await ad.show(
      onUserEarnedReward: (_, _) {
        earned = true;
      },
    );
    ad.dispose();
    _preloadRewarded();

    if (earned) {
      final until = DateTime.now().millisecondsSinceEpoch + _rewardedAdFreeDurationMs;
      await prefs.setAdFreeUntilMs(until);
      notifyListeners();
    }
    return earned;
  }

  @override
  void dispose() {
    _interstitialAd?.dispose();
    _appOpenAd?.dispose();
    _rewardedAd?.dispose();
    super.dispose();
  }
}
