'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const TARIFF_JS_PATH = path.join(ROOT, 'data', 'tariff_data.js');
const TOLL_GRAPH_PATH = path.join(ROOT, 'toll_graph.js');
const APP_JS_PATH = path.join(ROOT, 'app.js');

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

function createEnv(options = {}) {
    const storageStore = new Map(options.initialStorage || []);
    const mockEls = {};
    const makeEl = (id) => {
        if (!mockEls[id]) {
            const el = {
                id,
                textContent: '',
                innerText: '',
                _innerHTML: '',
                value: '',
                disabled: false,
                attrs: {},
                style: {},
                classList: {
                    set: new Set(),
                    add(c) { this.set.add(c); },
                    remove(c) { this.set.delete(c); },
                    contains(c) { return this.set.has(c); }
                },
                children: [],
                appendChild(c) { this.children.push(c); },
                setAttribute(k, v) { this.attrs[k] = String(v); },
                removeAttribute(k) { delete this.attrs[k]; },
                focus() {}
            };
            Object.defineProperty(el, 'innerHTML', {
                get() { return this._innerHTML; },
                set(v) {
                    this._innerHTML = v;
                    if (v === '') this.children = [];
                }
            });
            mockEls[id] = el;
        }
        return mockEls[id];
    };

    const clipboardWrites = [];
    const bridgeLog = { bannerCalls: [], onboardingDoneCount: 0, rewardedCalls: 0 };

    const sandbox = {
        console,
        Intl,
        setTimeout: (fn) => { if (options.immediateTimers && typeof fn === 'function') fn(); return 1; },
        clearTimeout,
        Date,
        URLSearchParams: globalThis.URLSearchParams,
        AbortController: globalThis.AbortController,
        TARIFTOL_TODAY_ISO: options.todayIso || '2026-12-12',
        location: options.search ? { search: options.search } : undefined,
        localStorage: {
            getItem: (k) => (storageStore.has(k) ? storageStore.get(k) : null),
            setItem: (k, v) => storageStore.set(k, String(v)),
            removeItem: (k) => storageStore.delete(k)
        },
        navigator: {
            clipboard: {
                writeText: (txt) => {
                    clipboardWrites.push(txt);
                    return Promise.resolve();
                }
            }
        },
        document: {
            body: { style: {} },
            documentElement: { style: {} },
            getElementById: makeEl,
            querySelector: () => makeEl('__container'),
            createElement: () => makeEl(`__dyn_${Math.random()}`)
        }
    };
    sandbox.window = sandbox;
    if (options.withAndroid) {
        sandbox.Android = {
            setBannerVisible: (v) => { bridgeLog.bannerCalls.push(Boolean(v)); },
            notifyOnboardingDone: () => { bridgeLog.onboardingDoneCount++; },
            showRewardedAdFree: () => { bridgeLog.rewardedCalls++; },
            getAdFreeUntil: () => options.nativeAdFreeUntil || 0
        };
    }

    // Match initial HTML classes
    makeEl('onboarding-modal').classList.add('hidden');
    makeEl('onboarding-step-2').classList.add('hidden');
    makeEl('search-modal').classList.add('hidden');
    makeEl('alert-modal').classList.add('hidden');
    makeEl('result-area').classList.add('hidden');
    makeEl('tab-panel-routes').classList.add('hidden');
    makeEl('tab-panel-info').classList.add('hidden');

    const ctx = vm.createContext(sandbox);
    vm.runInContext(fs.readFileSync(TARIFF_JS_PATH, 'utf8'), ctx);
    vm.runInContext(fs.readFileSync(TOLL_GRAPH_PATH, 'utf8'), ctx);
    vm.runInContext(fs.readFileSync(APP_JS_PATH, 'utf8'), ctx);

    return { ctx, mockEls, storageStore, clipboardWrites, bridgeLog };
}

console.log('Running v2.4.0 Highway Utility, 3-Tab & Monetization Tests...\n');

// 1. First-run onboarding lifecycle + returning user bypass + native banner ToS guard
test('First-run onboarding hides banner, persists class & trip mode, and skips on reload', () => {
    const first = createEnv({ withAndroid: true, immediateTimers: true });
    assert.ok(!first.mockEls['onboarding-modal'].classList.contains('hidden'), 'Onboarding should show on first run');
    assert.strictEqual(first.bridgeLog.bannerCalls[first.bridgeLog.bannerCalls.length - 1], false,
        'Banner must be hidden during onboarding to comply with AdMob ToS');

    first.ctx.nextOnboardingStep();
    assert.ok(first.mockEls['onboarding-step-1'].classList.contains('hidden'));
    assert.ok(!first.mockEls['onboarding-step-2'].classList.contains('hidden'));

    first.ctx.selectOnboardingClass('Gol II');
    first.ctx.selectOnboardingTrip('roundtrip');
    first.ctx.completeOnboarding();

    assert.ok(first.mockEls['onboarding-modal'].classList.contains('hidden'));
    assert.ok(first.bridgeLog.onboardingDoneCount >= 1, 'Android.notifyOnboardingDone() should be called');
    assert.strictEqual(first.bridgeLog.bannerCalls[first.bridgeLog.bannerCalls.length - 1], true,
        'Banner should become visible after onboarding closes on main screen');

    const returning = createEnv({ initialStorage: first.storageStore.entries(), withAndroid: true, immediateTimers: true });
    assert.ok(returning.mockEls['onboarding-modal'].classList.contains('hidden'));
    assert.strictEqual(returning.mockEls['header-class-btn'].textContent, 'Gol II');
    assert.ok(returning.mockEls['trip-roundtrip-btn'].classList.contains('active'));
    assert.strictEqual(returning.bridgeLog.bannerCalls[returning.bridgeLog.bannerCalls.length - 1], true);
});

// 2. Skip onboarding & deep link bypass
test('skipOnboarding() and deep-link URL bypass onboarding cleanly', () => {
    const env = createEnv({ withAndroid: true });
    env.ctx.skipOnboarding();
    assert.ok(env.mockEls['onboarding-modal'].classList.contains('hidden'));
    assert.strictEqual(env.storageStore.get('tariftol_onboarding_done_v1'), '1');

    const deep = createEnv({ search: '?origin=Jakarta%20IC&destination=Pasteur' });
    assert.ok(deep.mockEls['onboarding-modal'].classList.contains('hidden'));
    assert.strictEqual(deep.mockEls['price-gol-1'].textContent, '75.500');
});

// 3. Vehicle class selection syncs hero card, info tab chips, breakdown, and share text
test('setSelectedVehicleClass("Gol II") updates hero price, breakdown, Info tab chips, and share text', () => {
    const env = createEnv({ todayIso: '2026-12-12', initialStorage: [['tariftol_onboarding_done_v1', '1']] });
    env.ctx.openSearchModal('origin');
    env.ctx.selectGate('Jakarta IC');
    env.ctx.openSearchModal('destination');
    env.ctx.selectGate('Cileunyi');

    env.ctx.setSelectedVehicleClass('Gol II', true);

    assert.strictEqual(env.mockEls['hero-golongan-badge'].textContent, 'Golongan II');
    assert.strictEqual(env.mockEls['hero-price-alt'].textContent, '135.000');
    assert.strictEqual(env.mockEls['price-gol-1'].textContent, '82.500');
    assert.strictEqual(env.mockEls['price-gol-2'].textContent, 'Rp 135.000');
    assert.ok(env.mockEls['info-class-2'].classList.contains('active'), 'Info tab chip should sync active state');
    assert.ok(env.ctx.formatShareText().includes('Gol II (Pilihan): Rp 135.000'));
});

// 4. 3-Tab navigation + Directory filter + 1-tap selection + Back handling
test('3-tab navigation switches panels, filters Routes Directory, applies route to Calc, and Back returns to Calc', () => {
    const env = createEnv({ initialStorage: [['tariftol_onboarding_done_v1', '1']] });

    env.ctx.switchTab('routes');
    assert.ok(env.mockEls['tab-panel-calc'].classList.contains('hidden'));
    assert.ok(!env.mockEls['tab-panel-routes'].classList.contains('hidden'));
    assert.ok(env.mockEls['tab-btn-routes'].classList.contains('active'));
    assert.ok(env.mockEls['routes-directory-list'].children.length >= 15, 'Directory should list curated routes');

    env.ctx.setDirectoryRegionFilter('Sumatera');
    assert.strictEqual(env.mockEls['routes-directory-list'].children.length, 3, 'Expected 3 Sumatera curated routes');

    env.ctx.applyDirectoryRoute('Bakauheni Selatan', 'Palembang');
    assert.ok(!env.mockEls['tab-panel-calc'].classList.contains('hidden'), 'Selecting directory route switches back to Calc');
    assert.strictEqual(env.mockEls['price-gol-1'].textContent, '495.000');

    env.ctx.switchTab('info');
    assert.ok(!env.mockEls['tab-panel-info'].classList.contains('hidden'));
    assert.strictEqual(env.ctx.handleAndroidBack(), true, 'Back on Info tab should return to Calc tab');
    assert.ok(!env.mockEls['tab-panel-calc'].classList.contains('hidden'));
    assert.strictEqual(env.ctx.handleAndroidBack(), false, 'Back on Calc tab should return false');
});

// 5. Modal ToS banner hiding + Region filter chips
test('Search modal hides native AdMob banner while open and filters gates by region cleanly', () => {
    const env = createEnv({
        withAndroid: true,
        immediateTimers: true,
        initialStorage: [['tariftol_onboarding_done_v1', '1']]
    });
    const getTitles = () => env.mockEls['gate-list'].children.map((it) => it.children[0].children[0].textContent);

    env.ctx.openSearchModal('origin');
    assert.strictEqual(env.bridgeLog.bannerCalls[env.bridgeLog.bannerCalls.length - 1], false,
        'Banner must hide when search modal opens');

    env.ctx.setRegionFilter('Sumatera');
    assert.ok(getTitles().includes('Bakauheni Selatan'));
    assert.ok(!getTitles().includes('Jakarta IC'));

    env.ctx.closeSearchModal();
    assert.strictEqual(env.bridgeLog.bannerCalls[env.bridgeLog.bannerCalls.length - 1], true,
        'Banner restores when search modal closes');
});

// 6. Rewarded Ad-Free 24h bridge & UI state
test('Rewarded Ad-Free 24h invokes native bridge, updates Info card, and keeps banner disabled', () => {
    const env = createEnv({
        withAndroid: true,
        immediateTimers: true,
        initialStorage: [['tariftol_onboarding_done_v1', '1']]
    });

    env.ctx.requestRewardedAdFree();
    assert.strictEqual(env.bridgeLog.rewardedCalls, 1, 'Expected Android.showRewardedAdFree() invocation');

    const futureExpiry = Date.now() + 24 * 60 * 60 * 1000;
    env.ctx.onAdFreeStatusChanged(futureExpiry);

    assert.ok(env.mockEls['adfree-card'].classList.contains('active'));
    assert.strictEqual(env.mockEls['adfree-status-badge'].textContent, 'Mode Bebas Iklan Aktif');
    assert.strictEqual(env.mockEls['rewarded-adfree-btn'].disabled, true);
    assert.strictEqual(env.bridgeLog.bannerCalls[env.bridgeLog.bannerCalls.length - 1], false,
        'Banner must stay hidden when 24h Ad-Free mode is active');
});

// 7. Quick popular routes compute live prices
test('Quick popular routes render live graph prices and apply in one tap', () => {
    const env = createEnv({ initialStorage: [['tariftol_onboarding_done_v1', '1']] });
    const chips = env.mockEls['quick-routes-list'].children;
    assert.strictEqual(chips.length, 4);
    assert.strictEqual(chips[0].children[1].textContent, 'Rp 75.500');
});

// 8. Visual bug fixes & antislop hygiene checks
test('Visual fixes (.gate-item flex-shrink, .onboard-halo split, bottom nav, styles.xml) and antislop checks hold', () => {
    const filesToCheckNoEmDash = [
        path.join(ROOT, 'index.html'),
        path.join(ROOT, 'app.js'),
        path.join(ROOT, 'privacy.html'),
        path.join(ROOT, 'rute', 'index.html'),
        path.join(ROOT, 'rute', 'jakarta-bandung.html')
    ];
    for (const filePath of filesToCheckNoEmDash) {
        const content = fs.readFileSync(filePath, 'utf8');
        assert.ok(!content.includes('—'), `Found forbidden em dash in ${path.relative(ROOT, filePath)}`);
    }

    const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    assert.ok(indexHtml.includes('<button type="button" class="custom-select-trigger" id="gerbang-asal-trigger"'));
    assert.ok(indexHtml.includes('<nav id="bottom-nav" class="bottom-nav"'));
    assert.ok(indexHtml.includes('id="tab-btn-calc"') && indexHtml.includes('id="tab-btn-routes"') && indexHtml.includes('id="tab-btn-info"'));

    const styleCss = fs.readFileSync(path.join(ROOT, 'style.css'), 'utf8');
    assert.ok(styleCss.includes('prefers-reduced-motion: reduce'));
    assert.ok(styleCss.includes(':focus-visible'));
    assert.ok(styleCss.includes('.gate-item') && /flex-shrink:\s*0/.test(styleCss),
        'Expected flex-shrink: 0 preventing clipped gate rows');
    assert.ok(!styleCss.includes('.onboard-feature-row span {'),
        'Must not override flex centering on .onboard-halo');
    assert.ok(styleCss.includes('.brand-text strong'), 'Header strong logo rule must be styled for privacy/SEO pages');

    const launcherJava = fs.readFileSync(
        path.join(ROOT, 'app', 'src', 'main', 'java', 'io', 'github', 'monliev', 'twa', 'LauncherActivity.java'),
        'utf8'
    );
    assert.ok(launcherJava.includes('THEME_BG_COLOR = 0xFFFFFFFF'));
    assert.ok(launcherJava.includes('setAppearanceLightStatusBars(true)'));
    assert.ok(!launcherJava.includes('ca-app-pub-'), 'LauncherActivity.java must not hardcode AdMob IDs');
});

console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
