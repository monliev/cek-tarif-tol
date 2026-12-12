'use strict';

const assert = require('assert');
const { execFileSync } = require('child_process');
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

console.log('Running Security & Repository Hygiene Tests...\n');

const trackedFiles = execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' })
    .split(/\r?\n/)
    .filter(Boolean);

test('No keystore, certificate, or local credential files are tracked in Git', () => {
    const forbiddenPatterns = [
        /\.keystore$/i,
        /\.jks$/i,
        /(^|\/)keystore\.properties$/i,
        /(^|\/)local\.properties$/i,
        /\.pem$/i,
        /\.p12$/i,
        /(^|\/)\.env(\.|$)/i
    ];
    const violations = trackedFiles.filter((f) => forbiddenPatterns.some((re) => re.test(f)));
    assert.deepStrictEqual(violations, [], `Tracked secret files found: ${violations.join(', ')}`);
});

test('No APK, AAB, or Gradle build artifacts are tracked in Git', () => {
    const buildPatterns = [
        /\.apk$/i,
        /\.aab$/i,
        /\.idsig$/i,
        /^\.gradle\//,
        /^build\//,
        /^app\/build\//
    ];
    const violations = trackedFiles.filter((f) => buildPatterns.some((re) => re.test(f)));
    assert.deepStrictEqual(violations, [], `Tracked build artifacts found: ${violations.join(', ')}`);
});

test('app/build.gradle has no hardcoded keystore passwords or Supermie1 leak', () => {
    const gradleSrc = fs.readFileSync(path.join(ROOT, 'app', 'build.gradle'), 'utf8');
    assert.ok(!gradleSrc.includes('Supermie1'), 'Found leaked password in app/build.gradle');
    assert.ok(!/storePassword\s+["'][^"']+["']/.test(gradleSrc), 'Found hardcoded storePassword literal');
    assert.ok(!/keyPassword\s+["'][^"']+["']/.test(gradleSrc), 'Found hardcoded keyPassword literal');
    assert.ok(gradleSrc.includes('keystore.properties'), 'Expected keystore.properties lookup');
    assert.ok(gradleSrc.includes('SIGNING_STORE_PASSWORD'), 'Expected env var lookup');
});

test('gradle.properties has no active Windows-specific C:/Users/ java.home path', () => {
    const props = fs.readFileSync(path.join(ROOT, 'gradle.properties'), 'utf8');
    const activeLines = props
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith('#'));
    const windowsJavaHome = activeLines.filter((l) => /org\.gradle\.java\.home\s*=.*C:\//i.test(l));
    assert.deepStrictEqual(windowsJavaHome, [], `Active machine-specific java.home found: ${windowsJavaHome.join(', ')}`);
});

test('keystore.properties.example exists with safe placeholder values', () => {
    const examplePath = path.join(ROOT, 'keystore.properties.example');
    assert.ok(fs.existsSync(examplePath), 'Missing keystore.properties.example');
    const content = fs.readFileSync(examplePath, 'utf8');
    assert.ok(content.includes('storePassword=CHANGE_ME'), 'Expected storePassword=CHANGE_ME placeholder');
    assert.ok(content.includes('keyPassword=CHANGE_ME'), 'Expected keyPassword=CHANGE_ME placeholder');
    assert.ok(!content.includes('Supermie1'), 'Leaked password must not appear in example');
});

test('.gitignore covers signing keys, credentials, and Android build artifacts', () => {
    const gitignore = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8');
    const requiredRules = [
        '*.keystore',
        'keystore.properties',
        'admob.properties',
        'local.properties',
        '*.apk',
        '*.aab',
        'app/build/',
        '.gradle/'
    ];
    for (const rule of requiredRules) {
        assert.ok(gitignore.includes(rule), `Missing .gitignore rule: ${rule}`);
    }
});

test('Obsolete legacy and duplicate data files have been removed', () => {
    const obsolete = [
        'data/tariffs.js',
        'app/src/main/assets/data/tariffs.js',
        'twa-manifest.json',
        'Pages'
    ];
    for (const rel of obsolete) {
        assert.ok(!fs.existsSync(path.join(ROOT, rel)), `Legacy bloat file still exists: ${rel}`);
    }
});

console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
