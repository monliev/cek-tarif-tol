package io.github.monliev.twa;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.util.DisplayMetrics;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.LinearLayout;
import android.widget.Toast;

import androidx.annotation.Keep;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.core.content.FileProvider;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.webkit.WebViewAssetLoader;

import com.google.ads.mediation.admob.AdMobAdapter;
import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdListener;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdSize;
import com.google.android.gms.ads.AdView;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.appopen.AppOpenAd;
import com.google.android.gms.ads.interstitial.InterstitialAd;
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.util.Date;

public class LauncherActivity extends Activity {

    private static final String ASSET_HOST = "appassets.androidplatform.net";
    private static final String START_URL = "https://" + ASSET_HOST + "/assets/index.html";
    private static final int THEME_BG_COLOR = 0xFFFFFFFF;
    private static final int AD_DIVIDER_COLOR = 0xFFE2E8F0;
    private static final int MAX_BASE64_IMAGE_CHARS = 10_000_000;

    private static final String PREFS_NAME = "tariftol_monetization_prefs";
    private static final String KEY_AD_FREE_UNTIL = "ad_free_until";
    private static final String KEY_ONBOARDING_DONE = "onboarding_done";
    private static final String KEY_LAST_APP_OPEN = "last_app_open_shown";

    private static final long AD_FREE_DURATION_MS = 24L * 60L * 60L * 1000L;
    private static final long INTERSTITIAL_MIN_INTERVAL_MS = 90_000L;
    private static final int MAX_INTERSTITIALS_PER_SESSION = 2;
    private static final long APP_OPEN_COOLDOWN_MS = 4L * 60L * 60L * 1000L;
    private static final long APP_OPEN_MAX_AGE_MS = 4L * 60L * 60L * 1000L;

    private WebView webView;
    private LinearLayout adContainer;
    private AdView adView;
    private InterstitialAd mInterstitialAd;
    private AppOpenAd mAppOpenAd;
    private RewardedAd mRewardedAd;
    private SharedPreferences prefs;

    private boolean bannerRequestedVisible = false;
    private boolean bannerLoaded = false;
    private boolean isShowingFullscreenAd = false;
    private boolean suppressNextAppOpen = false;
    private boolean wasStopped = false;
    private int interstitialsShownThisSession = 0;
    private long lastInterstitialShownMs = 0L;
    private long appOpenLoadedMs = 0L;
    private boolean isLoadingAppOpen = false;
    private boolean isLoadingRewarded = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);

        getWindow().getDecorView().setBackgroundColor(THEME_BG_COLOR);
        getWindow().setStatusBarColor(THEME_BG_COLOR);
        getWindow().setNavigationBarColor(THEME_BG_COLOR);
        WindowInsetsControllerCompat insetsController =
                WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        if (insetsController != null) {
            insetsController.setAppearanceLightStatusBars(true);
            insetsController.setAppearanceLightNavigationBars(true);
        }

        LinearLayout mainLayout = new LinearLayout(this);
        mainLayout.setOrientation(LinearLayout.VERTICAL);
        mainLayout.setBackgroundColor(THEME_BG_COLOR);
        mainLayout.setLayoutParams(new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT));

        ViewCompat.setOnApplyWindowInsetsListener(mainLayout, (v, windowInsets) -> {
            Insets insets = windowInsets.getInsets(
                    WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            v.setPadding(insets.left, insets.top, insets.right, insets.bottom);
            return WindowInsetsCompat.CONSUMED;
        });

        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);

        final WebViewAssetLoader assetLoader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setGeolocationEnabled(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);

        webView.setWebViewClient(new WebViewClient() {
            @Nullable
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return assetLoader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri == null) return true;

                if ("https".equalsIgnoreCase(uri.getScheme()) && ASSET_HOST.equals(uri.getHost())) {
                    return false;
                }

                String scheme = uri.getScheme();
                if ("tel".equalsIgnoreCase(scheme)) {
                    try {
                        suppressNextAppOpen = true;
                        startActivity(new Intent(Intent.ACTION_DIAL, uri));
                    } catch (ActivityNotFoundException ignored) {
                    }
                    return true;
                }
                if ("mailto".equalsIgnoreCase(scheme)
                        || "http".equalsIgnoreCase(scheme)
                        || "https".equalsIgnoreCase(scheme)) {
                    try {
                        suppressNextAppOpen = true;
                        startActivity(new Intent(Intent.ACTION_VIEW, uri));
                    } catch (ActivityNotFoundException ignored) {
                    }
                    return true;
                }

                return true;
            }
        });

        webView.setWebChromeClient(new WebChromeClient());
        webView.addJavascriptInterface(new WebAppInterface(this), "Android");
        webView.setBackgroundColor(THEME_BG_COLOR);
        webView.loadUrl(START_URL);

        LinearLayout.LayoutParams webParams = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, 0, 1.0f);
        mainLayout.addView(webView, webParams);

        // Collapsible Anchored Adaptive Banner wrapped in an isolated container
        adContainer = new LinearLayout(this);
        adContainer.setOrientation(LinearLayout.VERTICAL);
        adContainer.setBackgroundColor(THEME_BG_COLOR);
        adContainer.setVisibility(View.GONE);

        float density = getResources().getDisplayMetrics().density;
        int dividerHeightPx = Math.max(1, (int) density);
        View divider = new View(this);
        divider.setBackgroundColor(AD_DIVIDER_COLOR);
        adContainer.addView(divider, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, dividerHeightPx));

        adView = new AdView(this);
        adView.setAdSize(getAdaptiveBannerSize());
        adView.setAdUnitId(BuildConfig.ADMOB_BANNER_ID);
        adView.setAdListener(new AdListener() {
            @Override
            public void onAdLoaded() {
                bannerLoaded = true;
                updateBannerVisibility();
            }

            @Override
            public void onAdFailedToLoad(@NonNull LoadAdError loadAdError) {
                bannerLoaded = false;
                updateBannerVisibility();
            }
        });

        LinearLayout.LayoutParams adViewParams = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        adViewParams.gravity = Gravity.CENTER_HORIZONTAL;
        adViewParams.topMargin = Math.max(2, (int) (4 * density));
        adContainer.addView(adView, adViewParams);

        mainLayout.addView(adContainer, new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        setContentView(mainLayout);

        MobileAds.initialize(this, initializationStatus -> {
            if (!isAdFreeActive()) {
                loadBannerAd();
                loadInterstitialAd();
                loadAppOpenAd();
            }
            loadRewardedAd();
        });
    }

    private boolean isAdFreeActive() {
        return prefs != null && System.currentTimeMillis() < prefs.getLong(KEY_AD_FREE_UNTIL, 0L);
    }

    private long getAdFreeUntilMs() {
        return prefs != null ? prefs.getLong(KEY_AD_FREE_UNTIL, 0L) : 0L;
    }

    private AdSize getAdaptiveBannerSize() {
        DisplayMetrics outMetrics = getResources().getDisplayMetrics();
        float density = outMetrics.density > 0 ? outMetrics.density : 1.0f;
        int adWidthDp = Math.max(320, (int) (outMetrics.widthPixels / density));
        return AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(this, adWidthDp);
    }

    private void loadBannerAd() {
        if (adView == null || isAdFreeActive()) return;
        Bundle extras = new Bundle();
        extras.putString("collapsible", "bottom");
        AdRequest adRequest = new AdRequest.Builder()
                .addNetworkExtrasBundle(AdMobAdapter.class, extras)
                .build();
        adView.loadAd(adRequest);
    }

    private void updateBannerVisibility() {
        runOnUiThread(() -> {
            if (adContainer == null) return;
            boolean shouldShow = bannerRequestedVisible && bannerLoaded && !isAdFreeActive();
            adContainer.setVisibility(shouldShow ? View.VISIBLE : View.GONE);
        });
    }

    @Override
    protected void onStart() {
        super.onStart();
        if (wasStopped) {
            wasStopped = false;
            maybeShowAppOpenAd();
        }
    }

    @Override
    protected void onStop() {
        super.onStop();
        wasStopped = true;
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (adView != null && !isAdFreeActive()) adView.resume();
        if (webView != null) webView.onResume();
        updateBannerVisibility();
    }

    @Override
    protected void onPause() {
        if (adView != null) adView.pause();
        if (webView != null) webView.onPause();
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        if (adView != null) {
            adView.destroy();
            adView = null;
        }
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    private boolean isAppOpenAdAvailable() {
        return mAppOpenAd != null && (new Date().getTime() - appOpenLoadedMs) < APP_OPEN_MAX_AGE_MS;
    }

    private void loadAppOpenAd() {
        if (isLoadingAppOpen || isAppOpenAdAvailable()) return;
        String adUnitId = BuildConfig.ADMOB_APP_OPEN_ID;
        if (adUnitId == null || adUnitId.isEmpty()) return;

        isLoadingAppOpen = true;
        AdRequest request = new AdRequest.Builder().build();
        AppOpenAd.load(this, adUnitId, request, new AppOpenAd.AppOpenAdLoadCallback() {
            @Override
            public void onAdLoaded(@NonNull AppOpenAd ad) {
                mAppOpenAd = ad;
                appOpenLoadedMs = new Date().getTime();
                isLoadingAppOpen = false;
            }

            @Override
            public void onAdFailedToLoad(@NonNull LoadAdError loadAdError) {
                mAppOpenAd = null;
                isLoadingAppOpen = false;
            }
        });
    }

    private void maybeShowAppOpenAd() {
        if (suppressNextAppOpen) {
            suppressNextAppOpen = false;
            return;
        }
        if (isShowingFullscreenAd || isAdFreeActive() || !bannerRequestedVisible) {
            return;
        }
        if (prefs == null || !prefs.getBoolean(KEY_ONBOARDING_DONE, false)) {
            return;
        }
        long now = System.currentTimeMillis();
        long lastShown = prefs.getLong(KEY_LAST_APP_OPEN, 0L);
        if ((now - lastShown) < APP_OPEN_COOLDOWN_MS) {
            return;
        }
        if (!isAppOpenAdAvailable()) {
            loadAppOpenAd();
            return;
        }

        isShowingFullscreenAd = true;
        mAppOpenAd.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override
            public void onAdDismissedFullScreenContent() {
                mAppOpenAd = null;
                isShowingFullscreenAd = false;
                loadAppOpenAd();
            }

            @Override
            public void onAdFailedToShowFullScreenContent(@NonNull AdError adError) {
                mAppOpenAd = null;
                isShowingFullscreenAd = false;
                loadAppOpenAd();
            }

            @Override
            public void onAdShowedFullScreenContent() {
                prefs.edit().putLong(KEY_LAST_APP_OPEN, System.currentTimeMillis()).apply();
            }
        });
        mAppOpenAd.show(this);
    }

    private void loadInterstitialAd() {
        if (isAdFreeActive()) return;
        String adUnitId = BuildConfig.ADMOB_INTERSTITIAL_ID;
        if (adUnitId == null || adUnitId.isEmpty()) return;

        AdRequest adRequest = new AdRequest.Builder().build();
        InterstitialAd.load(this, adUnitId, adRequest,
                new InterstitialAdLoadCallback() {
                    @Override
                    public void onAdLoaded(@NonNull InterstitialAd interstitialAd) {
                        mInterstitialAd = interstitialAd;
                        mInterstitialAd.setFullScreenContentCallback(new FullScreenContentCallback() {
                            @Override
                            public void onAdDismissedFullScreenContent() {
                                mInterstitialAd = null;
                                isShowingFullscreenAd = false;
                                loadInterstitialAd();
                            }

                            @Override
                            public void onAdFailedToShowFullScreenContent(@NonNull AdError adError) {
                                mInterstitialAd = null;
                                isShowingFullscreenAd = false;
                            }

                            @Override
                            public void onAdShowedFullScreenContent() {
                                isShowingFullscreenAd = true;
                                interstitialsShownThisSession++;
                                lastInterstitialShownMs = System.currentTimeMillis();
                            }
                        });
                    }

                    @Override
                    public void onAdFailedToLoad(@NonNull LoadAdError loadAdError) {
                        mInterstitialAd = null;
                    }
                });
    }

    private void showInterstitial() {
        runOnUiThread(() -> {
            if (isShowingFullscreenAd || isAdFreeActive() || !bannerRequestedVisible) {
                return;
            }
            if (interstitialsShownThisSession >= MAX_INTERSTITIALS_PER_SESSION) {
                return;
            }
            long now = System.currentTimeMillis();
            if (lastInterstitialShownMs > 0L && (now - lastInterstitialShownMs) < INTERSTITIAL_MIN_INTERVAL_MS) {
                return;
            }
            if (mInterstitialAd != null) {
                mInterstitialAd.show(LauncherActivity.this);
            } else {
                loadInterstitialAd();
            }
        });
    }

    private void loadRewardedAd() {
        if (isLoadingRewarded || mRewardedAd != null) return;
        String adUnitId = BuildConfig.ADMOB_REWARDED_ID;
        if (adUnitId == null || adUnitId.isEmpty()) return;

        isLoadingRewarded = true;
        RewardedAd.load(this, adUnitId, new AdRequest.Builder().build(), new RewardedAdLoadCallback() {
            @Override
            public void onAdLoaded(@NonNull RewardedAd rewardedAd) {
                mRewardedAd = rewardedAd;
                isLoadingRewarded = false;
            }

            @Override
            public void onAdFailedToLoad(@NonNull LoadAdError loadAdError) {
                mRewardedAd = null;
                isLoadingRewarded = false;
            }
        });
    }

    private void showRewardedAdFree() {
        runOnUiThread(() -> {
            if (isShowingFullscreenAd) return;
            String adUnitId = BuildConfig.ADMOB_REWARDED_ID;
            if (adUnitId == null || adUnitId.isEmpty()) {
                Toast.makeText(getApplicationContext(), "Fitur bebas iklan belum tersedia di build ini", Toast.LENGTH_SHORT).show();
                return;
            }
            if (mRewardedAd == null) {
                Toast.makeText(getApplicationContext(), "Menyiapkan video, coba beberapa detik lagi", Toast.LENGTH_SHORT).show();
                loadRewardedAd();
                return;
            }

            isShowingFullscreenAd = true;
            mRewardedAd.setFullScreenContentCallback(new FullScreenContentCallback() {
                @Override
                public void onAdDismissedFullScreenContent() {
                    mRewardedAd = null;
                    isShowingFullscreenAd = false;
                    loadRewardedAd();
                }

                @Override
                public void onAdFailedToShowFullScreenContent(@NonNull AdError adError) {
                    mRewardedAd = null;
                    isShowingFullscreenAd = false;
                    loadRewardedAd();
                    Toast.makeText(getApplicationContext(), "Gagal memutar video, coba lagi", Toast.LENGTH_SHORT).show();
                }
            });

            mRewardedAd.show(LauncherActivity.this, rewardItem -> {
                long until = System.currentTimeMillis() + AD_FREE_DURATION_MS;
                if (prefs != null) {
                    prefs.edit().putLong(KEY_AD_FREE_UNTIL, until).apply();
                }
                updateBannerVisibility();
                if (webView != null) {
                    webView.evaluateJavascript(
                            "if(typeof window.onAdFreeStatusChanged==='function'){window.onAdFreeStatusChanged(" + until + ");}",
                            null);
                }
                Toast.makeText(getApplicationContext(), "Mode bebas iklan aktif 24 jam!", Toast.LENGTH_SHORT).show();
            });
        });
    }

    private void shareImageBase64(String base64DataUrl, String caption) {
        if (base64DataUrl == null || base64DataUrl.isEmpty() || base64DataUrl.length() > MAX_BASE64_IMAGE_CHARS) {
            runOnUiThread(() -> Toast.makeText(getApplicationContext(), "Gagal membuat kartu tarif", Toast.LENGTH_SHORT).show());
            return;
        }

        try {
            int commaIdx = base64DataUrl.indexOf(',');
            String rawBase64 = commaIdx >= 0 ? base64DataUrl.substring(commaIdx + 1) : base64DataUrl;
            byte[] pngBytes = Base64.decode(rawBase64, Base64.DEFAULT);

            File cachePath = new File(getCacheDir(), "images");
            if (!cachePath.exists()) cachePath.mkdirs();
            File newFile = new File(cachePath, "tarif_tol_share_card.png");
            try (FileOutputStream stream = new FileOutputStream(newFile)) {
                stream.write(pngBytes);
            }

            Uri contentUri = FileProvider.getUriForFile(
                    LauncherActivity.this,
                    getApplicationContext().getPackageName() + ".fileprovider",
                    newFile);

            String shareText = (caption != null && !caption.trim().isEmpty())
                    ? caption
                    : "Cek tarif tol lengkap di aplikasi TarifTol.id!";

            runOnUiThread(() -> {
                if (contentUri == null) {
                    Toast.makeText(getApplicationContext(), "Gagal membagikan kartu tarif", Toast.LENGTH_SHORT).show();
                    return;
                }
                suppressNextAppOpen = true;
                Intent shareIntent = new Intent(Intent.ACTION_SEND);
                shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                shareIntent.setType("image/png");
                shareIntent.putExtra(Intent.EXTRA_STREAM, contentUri);
                shareIntent.putExtra(Intent.EXTRA_TEXT, shareText);
                startActivity(Intent.createChooser(shareIntent, "Bagikan Kartu Tarif Via"));
            });
        } catch (IOException | RuntimeException e) {
            runOnUiThread(() -> Toast.makeText(getApplicationContext(), "Gagal membagikan kartu tarif", Toast.LENGTH_SHORT).show());
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null) {
            webView.evaluateJavascript(
                    "(function(){ return typeof window.handleAndroidBack === 'function' && window.handleAndroidBack(); })()",
                    value -> {
                        if ("true".equals(value)) {
                            return;
                        }
                        if (webView != null && webView.canGoBack()) {
                            webView.goBack();
                        } else {
                            LauncherActivity.super.onBackPressed();
                        }
                    });
        } else {
            super.onBackPressed();
        }
    }

    public class WebAppInterface {
        Context mContext;

        WebAppInterface(Context c) {
            mContext = c;
        }

        @Keep
        @JavascriptInterface
        public void showInterstitial() {
            LauncherActivity.this.showInterstitial();
        }

        @Keep
        @JavascriptInterface
        public void setBannerVisible(boolean visible) {
            LauncherActivity.this.bannerRequestedVisible = visible;
            LauncherActivity.this.updateBannerVisibility();
        }

        @Keep
        @JavascriptInterface
        public void notifyOnboardingDone() {
            if (prefs != null) {
                prefs.edit().putBoolean(KEY_ONBOARDING_DONE, true).apply();
            }
        }

        @Keep
        @JavascriptInterface
        public void showRewardedAdFree() {
            LauncherActivity.this.showRewardedAdFree();
        }

        @Keep
        @JavascriptInterface
        public long getAdFreeUntil() {
            return LauncherActivity.this.getAdFreeUntilMs();
        }

        @Keep
        @JavascriptInterface
        public void shareImageBase64(String base64DataUrl, String caption) {
            LauncherActivity.this.shareImageBase64(base64DataUrl, caption);
        }
    }
}
