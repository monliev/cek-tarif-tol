import 'package:google_mobile_ads/google_mobile_ads.dart';
import 'package:material_ui/material_ui.dart';

import '../../../data/services/ad_service.dart';
import '../theme/app_theme.dart';

class AdBannerSlot extends StatefulWidget {
  const AdBannerSlot({
    super.key,
    required this.adService,
    required this.visible,
  });

  final AdService adService;
  final bool visible;

  @override
  State<AdBannerSlot> createState() => _AdBannerSlotState();
}

class _AdBannerSlotState extends State<AdBannerSlot> {
  BannerAd? _bannerAd;
  bool _isLoaded = false;

  @override
  void initState() {
    super.initState();
    widget.adService.addListener(_onAdStatusChanged);
    _maybeLoadAd();
  }

  @override
  void didUpdateWidget(covariant AdBannerSlot oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.visible && !oldWidget.visible) {
      _maybeLoadAd();
    }
  }

  void _onAdStatusChanged() {
    if (!widget.adService.shouldShowAds && _bannerAd != null) {
      _bannerAd?.dispose();
      _bannerAd = null;
      _isLoaded = false;
    }
    if (mounted) setState(() {});
  }

  void _maybeLoadAd() {
    if (!widget.visible || !widget.adService.shouldShowAds || _bannerAd != null) return;

    _isLoaded = false;
    _bannerAd = widget.adService.createSlimBanner(
      onLoaded: (ad) {
        if (!mounted) {
          ad.dispose();
          return;
        }
        setState(() {
          _bannerAd = ad;
          _isLoaded = true;
        });
      },
      onFailed: () {
        if (!mounted) return;
        setState(() {
          _bannerAd = null;
          _isLoaded = false;
        });
      },
    );
  }

  @override
  void dispose() {
    widget.adService.removeListener(_onAdStatusChanged);
    _bannerAd?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (!widget.visible || !widget.adService.shouldShowAds || !_isLoaded || _bannerAd == null) {
      return const SizedBox.shrink();
    }

    return Container(
      width: double.infinity,
      height: 52,
      alignment: Alignment.center,
      decoration: const BoxDecoration(
        color: AppColors.canvas,
        border: Border(top: BorderSide(color: AppColors.border)),
      ),
      child: SizedBox(
        width: _bannerAd!.size.width.toDouble(),
        height: _bannerAd!.size.height.toDouble(),
        child: AdWidget(ad: _bannerAd!),
      ),
    );
  }
}
