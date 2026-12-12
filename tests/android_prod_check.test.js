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
    assert.ok(launcher.includes('bitmap.recycle()'), 'Missing bitmap.recycle() cleanup');
    assert.ok(launcher.includes('public void showInterstitial()') && launcher.includes('public void shareScreenshot(int jsHeight)'),
        'JS bridge methods must remain intact');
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

console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
