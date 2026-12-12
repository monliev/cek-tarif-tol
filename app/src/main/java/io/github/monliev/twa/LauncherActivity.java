package io.github.monliev.twa;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.net.Uri;
import android.os.Bundle;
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
import androidx.core.view.WindowInsetsCompat;
import androidx.webkit.WebViewAssetLoader;

import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdSize;
import com.google.android.gms.ads.AdView;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.interstitial.InterstitialAd;
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;

public class LauncherActivity extends Activity {

    private static final String ASSET_HOST = "appassets.androidplatform.net";
    private static final String START_URL = "https://" + ASSET_HOST + "/assets/index.html";
    private static final int THEME_BG_COLOR = 0xFF1E1B4B;
    private static final int MAX_SCREENSHOT_HEIGHT_PX = 8192;

    private WebView webView;
    private AdView adView;
    private InterstitialAd mInterstitialAd;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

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

                if (ASSET_HOST.equals(uri.getHost())) {
                    return false;
                }

                String scheme = uri.getScheme();
                if ("mailto".equalsIgnoreCase(scheme)
                        || "http".equalsIgnoreCase(scheme)
                        || "https".equalsIgnoreCase(scheme)) {
                    try {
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

        MobileAds.initialize(this, initializationStatus -> {});

        adView = new AdView(this);
        adView.setAdSize(AdSize.BANNER);
        adView.setAdUnitId(BuildConfig.ADMOB_BANNER_ID);

        LinearLayout.LayoutParams adParams = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        adParams.gravity = Gravity.CENTER_HORIZONTAL;

        mainLayout.addView(adView, adParams);
        adView.loadAd(new AdRequest.Builder().build());

        loadInterstitialAd();

        setContentView(mainLayout);
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (adView != null) adView.resume();
        if (webView != null) webView.onResume();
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

    private void loadInterstitialAd() {
        AdRequest adRequest = new AdRequest.Builder().build();
        InterstitialAd.load(this, BuildConfig.ADMOB_INTERSTITIAL_ID, adRequest,
                new InterstitialAdLoadCallback() {
                    @Override
                    public void onAdLoaded(@NonNull InterstitialAd interstitialAd) {
                        mInterstitialAd = interstitialAd;
                        mInterstitialAd.setFullScreenContentCallback(new FullScreenContentCallback() {
                            @Override
                            public void onAdDismissedFullScreenContent() {
                                mInterstitialAd = null;
                                loadInterstitialAd();
                            }

                            @Override
                            public void onAdFailedToShowFullScreenContent(@NonNull AdError adError) {
                                mInterstitialAd = null;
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
            if (mInterstitialAd != null) {
                mInterstitialAd.show(LauncherActivity.this);
            } else {
                loadInterstitialAd();
            }
        });
    }

    private void takeScreenshotAndShare(int jsContentHeight) {
        runOnUiThread(() -> {
            if (webView == null) return;

            Bitmap bitmap = null;
            int originalHeight = webView.getHeight();
            int originalWidth = webView.getWidth();
            if (originalWidth <= 0 || originalHeight <= 0) return;

            int originalLayerType = webView.getLayerType();
            try {
                float density = getResources().getDisplayMetrics().density;
                int maxAllowedHeight = Math.max(originalHeight, MAX_SCREENSHOT_HEIGHT_PX);
                int finalHeight = Math.min(Math.max((int) (jsContentHeight * density), originalHeight), maxAllowedHeight);

                webView.setLayerType(View.LAYER_TYPE_SOFTWARE, null);
                webView.measure(
                        View.MeasureSpec.makeMeasureSpec(originalWidth, View.MeasureSpec.EXACTLY),
                        View.MeasureSpec.makeMeasureSpec(finalHeight, View.MeasureSpec.EXACTLY)
                );
                webView.layout(0, 0, originalWidth, finalHeight);

                try {
                    bitmap = Bitmap.createBitmap(originalWidth, finalHeight, Bitmap.Config.ARGB_8888);
                    Canvas canvas = new Canvas(bitmap);
                    canvas.drawColor(THEME_BG_COLOR);
                    webView.draw(canvas);
                } catch (OutOfMemoryError oom) {
                    if (bitmap != null) {
                        bitmap.recycle();
                        bitmap = null;
                    }
                    Toast.makeText(getApplicationContext(), "Menggunakan ukuran layar standar", Toast.LENGTH_SHORT).show();
                    webView.measure(
                            View.MeasureSpec.makeMeasureSpec(originalWidth, View.MeasureSpec.EXACTLY),
                            View.MeasureSpec.makeMeasureSpec(originalHeight, View.MeasureSpec.EXACTLY)
                    );
                    webView.layout(0, 0, originalWidth, originalHeight);

                    bitmap = Bitmap.createBitmap(originalWidth, originalHeight, Bitmap.Config.ARGB_8888);
                    Canvas canvas = new Canvas(bitmap);
                    canvas.drawColor(THEME_BG_COLOR);
                    webView.draw(canvas);
                }

                webView.measure(
                        View.MeasureSpec.makeMeasureSpec(originalWidth, View.MeasureSpec.EXACTLY),
                        View.MeasureSpec.makeMeasureSpec(originalHeight, View.MeasureSpec.EXACTLY)
                );
                webView.layout(0, 0, originalWidth, originalHeight);
                webView.setLayerType(originalLayerType, null);
                webView.requestLayout();

                if (bitmap != null) {
                    File cachePath = new File(getCacheDir(), "images");
                    if (!cachePath.exists()) cachePath.mkdirs();
                    File newFile = new File(cachePath, "tarif_tol_screenshot.png");
                    try (FileOutputStream stream = new FileOutputStream(newFile)) {
                        bitmap.compress(Bitmap.CompressFormat.PNG, 100, stream);
                    }

                    Uri contentUri = FileProvider.getUriForFile(
                            LauncherActivity.this,
                            getApplicationContext().getPackageName() + ".fileprovider",
                            newFile);

                    if (contentUri != null) {
                        Intent shareIntent = new Intent(Intent.ACTION_SEND);
                        shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        shareIntent.setType("image/png");
                        shareIntent.putExtra(Intent.EXTRA_STREAM, contentUri);
                        shareIntent.putExtra(Intent.EXTRA_TEXT, "Cek tarif tol lengkap di aplikasi TarifTol.id!");
                        startActivity(Intent.createChooser(shareIntent, "Bagikan Tarif Via"));
                    }
                }
            } catch (IOException | RuntimeException e) {
                webView.layout(0, 0, originalWidth, originalHeight);
                webView.setLayerType(originalLayerType, null);
                webView.requestLayout();
                Toast.makeText(getApplicationContext(), "Gagal membagikan screenshot", Toast.LENGTH_SHORT).show();
            } finally {
                if (bitmap != null && !bitmap.isRecycled()) {
                    bitmap.recycle();
                }
            }
        });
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
        public void shareScreenshot(int jsHeight) {
            LauncherActivity.this.takeScreenshotAndShare(jsHeight);
        }
    }
}
