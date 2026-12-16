'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

let passed = 0;
let failed = 0;

function test(name, fn) {
    try {
        fn();
        passed++;
        console.log(`  PASS  ${name}`);
    } catch (err) {
        failed++;
        console.error(`  FAIL  ${name}\n        ${err.message}`);
    }
}

console.log('Running Android Production Readiness Tests...\n');

const rootGradle = fs.readFileSync(path.join(ROOT, 'build.gradle'), 'utf8');
const appGradle = fs.readFileSync(path.join(ROOT, 'app', 'build.gradle'), 'utf8');
const manifest = fs.readFileSync(path.join(ROOT, 'app', 'src', 'main', 'AndroidManifest.xml'), 'utf8');
const launcher = fs.readFileSync(
    path.join(ROOT, 'app', 'src', 'main', 'java', 'io', 'github', 'monliev', 'twa', 'LauncherActivity.java'),
    'utf8'
);
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const gitignore = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8');

test('Root build.gradle uses mavenCentral() and no jcenter()', () => {
    assert.ok(!rootGradle.includes('jcenter('), 'Found deprecated jcenter() in build.gradle');
    const matches = rootGradle.match(/mavenCentral\(\)/g) || [];
    assert.strictEqual(matches.length, 2, 'Expected mavenCentral() in both buildscript and allprojects');
});

test('app/build.gradle removes TWA boilerplate and includes WebViewAssetLoader deps + BuildConfig', () => {
    assert.ok(!appGradle.includes('androidbrowserhelper'), 'Dead androidbrowserhelper dependency still present');
    assert.ok(!appGradle.includes('twaManifest'), 'Dead twaManifest still present');
    assert.ok(!appGradle.includes('generateShorcutsFile'), 'Dead generateShorcutsFile task still present');
    assert.ok(appGradle.includes('buildConfig true'), 'buildFeatures { buildConfig true } must be enabled');
    assert.ok(appGradle.includes('androidx.webkit:webkit:'), 'Missing androidx.webkit:webkit dependency');
    assert.ok(appGradle.includes('androidx.core:core:'), 'Missing androidx.core:core dependency');
    assert.ok(appGradle.includes('androidx.annotation:annotation:'), 'Missing androidx.annotation:annotation dependency');
    assert.ok(appGradle.includes('com.google.android.gms:play-services-ads:'), 'Missing play-services-ads dependency');
});

test('app/build.gradle externalizes AdMob IDs and blocks release builds with Test IDs', () => {
    assert.ok(appGradle.includes('admob.properties'), 'Expected admob.properties support');
    assert.ok(appGradle.includes('ADMOB_APP_ID'), 'Expected ADMOB_APP_ID env support');
    assert.ok(appGradle.includes('manifestPlaceholders = [admobAppId:'), 'Expected admobAppId manifestPlaceholder');
    assert.ok(appGradle.includes('ADMOB_BANNER_ID'), 'Expected ADMOB_BANNER_ID BuildConfig field');
    assert.ok(appGradle.includes('ADMOB_INTERSTITIAL_ID'), 'Expected ADMOB_INTERSTITIAL_ID BuildConfig field');
    assert.ok(appGradle.includes('ADMOB_APP_OPEN_ID'), 'Expected ADMOB_APP_OPEN_ID BuildConfig field');
    assert.ok(appGradle.includes('ADMOB_REWARDED_ID'), 'Expected ADMOB_REWARDED_ID BuildConfig field');
    assert.ok(appGradle.includes('gradle.taskGraph.whenReady'), 'Expected release AdMob guard in taskGraph');
    assert.ok(appGradle.includes('Release build blocked'), 'Expected explicit GradleException for missing prod AdMob IDs');
});

test('AndroidManifest.xml is clean, balanced, and has no TWA leftovers or hardcoded AdMob test ID', () => {
    assert.ok(!manifest.includes('ca-app-pub-3940256099942544'), 'Hardcoded AdMob test ID found in AndroidManifest.xml');
    assert.ok(manifest.includes('${admobAppId}'), 'Expected ${admobAppId} placeholder in AndroidManifest.xml');
    assert.ok(!manifest.includes('POST_NOTIFICATIONS'), 'Unused POST_NOTIFICATIONS permission still present');
    assert.ok(!manifest.includes('androidbrowserhelper'), 'Dead androidbrowserhelper activity still in manifest');
    assert.ok(!manifest.includes('DelegationService'), 'Dead DelegationService still in manifest');
    assert.ok(!manifest.includes('@xml/filepaths'), 'Dead @xml/filepaths still in manifest');

    const providers = manifest.match(/<provider\b/g) || [];
    assert.strictEqual(providers.length, 1, `Expected exactly 1 FileProvider, found ${providers.length}`);
    assert.ok(manifest.includes('@xml/provider_paths'), 'FileProvider must reference @xml/provider_paths');

    // Simple tag balance sanity check
    assert.ok(manifest.trim().startsWith('<manifest ') && manifest.trim().endsWith('</manifest>'));
});

test('Obsolete TWA files have been removed', () => {
    const obsolete = [
        'app/src/main/java/io/github/monliev/twa/DelegationService.java',
        'app/src/main/res/xml/filepaths.xml',
        'app/src/main/res/xml/shortcuts.xml'
    ];
    for (const rel of obsolete) {
        assert.ok(!fs.existsSync(path.join(ROOT, rel)), `Obsolete file still exists: ${rel}`);
    }
});

test('LauncherActivity.java uses WebViewAssetLoader, hardens WebSettings, uses BuildConfig AdMob IDs, and manages lifecycles', () => {
    assert.ok(launcher.includes('WebViewAssetLoader'), 'Missing WebViewAssetLoader');
    assert.ok(launcher.includes('https://" + ASSET_HOST + "/assets/index.html'), 'Missing HTTPS asset loader URL');
    assert.ok(!launcher.includes('file:///android_asset/'), 'Legacy file:///android_asset/ URL still present');
    assert.ok(!launcher.includes('setAllowFileAccessFromFileURLs'), 'Unsafe setAllowFileAccessFromFileURLs still present');
    assert.ok(!launcher.includes('setAllowUniversalAccessFromFileURLs'), 'Unsafe setAllowUniversalAccessFromFileURLs still present');
    assert.ok(launcher.includes('setAllowFileAccess(false)'), 'Expected setAllowFileAccess(false)');
    assert.ok(launcher.includes('setAllowContentAccess(false)'), 'Expected setAllowContentAccess(false)');
    assert.ok(!launcher.includes('ca-app-pub-'), 'Hardcoded ca-app-pub- ID still present in LauncherActivity.java');
    assert.ok(launcher.includes('BuildConfig.ADMOB_BANNER_ID'), 'Expected BuildConfig.ADMOB_BANNER_ID');
    assert.ok(launcher.includes('BuildConfig.ADMOB_INTERSTITIAL_ID'), 'Expected BuildConfig.ADMOB_INTERSTITIAL_ID');
    assert.ok(launcher.includes('adView.pause()') && launcher.includes('adView.resume()') && launcher.includes('adView.destroy()'),
        'Missing AdView lifecycle methods (onPause/onResume/onDestroy)');
    assert.ok(launcher.includes('getCurrentOrientationAnchoredAdaptiveBannerAdSize'),
        'Expected Anchored Adaptive Banner AdMob sizing');
    assert.ok(!launcher.includes('LAYER_TYPE_SOFTWARE'),
        'Fragile WebView LAYER_TYPE_SOFTWARE screenshot hack should be removed');
    assert.ok(launcher.includes('public void showInterstitial()') && launcher.includes('public void shareImageBase64(String base64DataUrl, String caption)'),
        'JS bridge methods must remain intact');
    assert.ok(launcher.includes('public void setBannerVisible(boolean visible)')
        && launcher.includes('public void showRewardedAdFree()')
        && launcher.includes('public void notifyOnboardingDone()'),
        'v2.4 AdMob monetization bridge methods missing');
    assert.ok(launcher.includes('AppOpenAd') && launcher.includes('RewardedAd') && launcher.includes('"collapsible"'),
        'Expected AppOpenAd, RewardedAd, and collapsible banner integration');
    assert.ok(manifest.includes('@style/Theme.TarifTol'), 'AndroidManifest should use light Theme.TarifTol');
    const stylesXmlPath = path.join(ROOT, 'app', 'src', 'main', 'res', 'values', 'styles.xml');
    assert.ok(fs.existsSync(stylesXmlPath), 'Missing app/src/main/res/values/styles.xml');
});

test('index.html guards Service Worker registration against WebViewAssetLoader host', () => {
    assert.ok(indexHtml.includes("location.hostname !== 'appassets.androidplatform.net'"),
        'index.html should skip SW registration inside WebViewAssetLoader');
});

test('.gitignore ignores admob.properties and admob.properties.example exists', () => {
    assert.ok(gitignore.split(/\r?\n/).includes('admob.properties'), 'admob.properties must be in .gitignore');
    const examplePath = path.join(ROOT, 'admob.properties.example');
    assert.ok(fs.existsSync(examplePath), 'Missing admob.properties.example');
    const example = fs.readFileSync(examplePath, 'utf8');
    assert.ok(example.includes('admobAppId=ca-app-pub-'), 'Missing admobAppId template');
    assert.ok(!example.includes('3940256099942544'), 'Do not use test ID as prod example');
});

test('R8/ProGuard keeps @JavascriptInterface and WebAppInterface in release builds', () => {
    const proguardPath = path.join(ROOT, 'app', 'proguard-rules.pro');
    assert.ok(fs.existsSync(proguardPath), 'Missing app/proguard-rules.pro');
    const proguard = fs.readFileSync(proguardPath, 'utf8');
    assert.ok(proguard.includes('@android.webkit.JavascriptInterface'), 'Missing JavascriptInterface keep rule');
    assert.ok(proguard.includes('LauncherActivity$WebAppInterface'), 'Missing WebAppInterface keep rule');
    assert.ok(appGradle.includes("proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'"),
        'app/build.gradle must reference proguard-rules.pro');
    assert.ok(appGradle.includes('shrinkResources true'), 'app/build.gradle should enable shrinkResources');
});

test('AndroidManifest.xml and LauncherActivity.java enforce Android 15 insets, security flags, and Back modal UX', () => {
    assert.ok(manifest.includes('android:allowBackup="false"'), 'AndroidManifest should set allowBackup="false"');
    assert.ok(manifest.includes('android:usesCleartextTraffic="false"'), 'AndroidManifest should set usesCleartextTraffic="false"');
    assert.ok(launcher.includes('ViewCompat.setOnApplyWindowInsetsListener'), 'Missing WindowInsetsCompat listener for Android 15');
    assert.ok(launcher.includes('WindowInsetsCompat.Type.systemBars()'), 'Missing systemBars() inset handling');
    assert.ok(launcher.includes('setWebContentsDebuggingEnabled(BuildConfig.DEBUG)'), 'WebView debugging must be tied to BuildConfig.DEBUG');
    assert.ok(launcher.includes('setGeolocationEnabled(false)'), 'Expected setGeolocationEnabled(false)');
    assert.ok(launcher.includes('@Keep'), 'Expected @Keep on WebAppInterface methods');
    assert.ok(launcher.includes('handleAndroidBack'), 'Expected onBackPressed() to delegate modal closing to handleAndroidBack');
});

test('index.html enforces CSP and privacy.html reflects FileProvider cache & BPJT URL', () => {
    assert.ok(indexHtml.includes('http-equiv="Content-Security-Policy"'), 'Missing Content-Security-Policy meta tag');
    assert.ok(indexHtml.includes("object-src 'none'"), "CSP must include object-src 'none'");
    assert.ok(indexHtml.includes("connect-src 'self' https://tariftol.monliev.my.id"), 'CSP must allow OTA fetch origin');

    const privacyHtml = fs.readFileSync(path.join(ROOT, 'privacy.html'), 'utf8');
    assert.ok(!privacyHtml.includes('Penyimpanan (Storage/File Access)'), 'privacy.html should not claim external storage permission');
    assert.ok(privacyHtml.includes('https://bpjt.pu.go.id/info-tarif-dan-golongan/'), 'privacy.html should link current BPJT URL');
});

console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
