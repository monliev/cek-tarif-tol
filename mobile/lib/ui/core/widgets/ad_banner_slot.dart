import 'package:material_ui/material_ui.dart';
import 'package:google_mobile_ads/google_mobile_ads.dart';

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
  int _lastWidthDp = 0;

  @override
  void initState() {
    super.initState();
    widget.adService.addListener(_onAdStatusChanged);
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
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

  Future<void> _maybeLoadAd() async {
    if (!widget.visible || !widget.adService.shouldShowAds) return;
    final widthDp = MediaQuery.sizeOf(context).width.truncate();
    if (widthDp <= 0 || (_bannerAd != null && _lastWidthDp == widthDp)) return;

    _lastWidthDp = widthDp;
    final size = await widget.adService.getAdaptiveBannerSize(widthDp);
    if (size == null || !mounted || !widget.adService.shouldShowAds) return;

    _bannerAd?.dispose();
    _isLoaded = false;
    _bannerAd = widget.adService.createCollapsibleBanner(
      size: size,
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
      decoration: const BoxDecoration(
        color: AppColors.canvas,
        border: Border(top: BorderSide(color: AppColors.border)),
      ),
      child: SafeArea(
        top: false,
        child: SizedBox(
          width: _bannerAd!.size.width.toDouble(),
          height: _bannerAd!.size.height.toDouble(),
          child: AdWidget(ad: _bannerAd!),
        ),
      ),
    );
  }
}
