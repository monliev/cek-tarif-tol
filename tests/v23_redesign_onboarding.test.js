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
    const sandbox = {
        console,
        Intl,
        setTimeout,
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

    // Match initial HTML classes
    makeEl('onboarding-modal').classList.add('hidden');
    makeEl('onboarding-step-2').classList.add('hidden');
    makeEl('search-modal').classList.add('hidden');
    makeEl('alert-modal').classList.add('hidden');
    makeEl('result-area').classList.add('hidden');

    const ctx = vm.createContext(sandbox);
    vm.runInContext(fs.readFileSync(TARIFF_JS_PATH, 'utf8'), ctx);
    vm.runInContext(fs.readFileSync(TOLL_GRAPH_PATH, 'utf8'), ctx);
    vm.runInContext(fs.readFileSync(APP_JS_PATH, 'utf8'), ctx);

    return { ctx, mockEls, storageStore, clipboardWrites };
}

console.log('Running v2.3.0 Ember Pill Redesign & Onboarding Tests...\n');

// 1. First-run onboarding lifecycle + returning user bypass
test('First-run onboarding shows 2 steps, persists vehicle class & trip mode, and skips on reload', () => {
    const first = createEnv();
    assert.ok(!first.mockEls['onboarding-modal'].classList.contains('hidden'), 'Onboarding should show on first run');
    assert.ok(!first.mockEls['onboarding-step-1'].classList.contains('hidden'), 'Step 1 should be visible first');
    assert.ok(first.mockEls['onboarding-step-2'].classList.contains('hidden'), 'Step 2 should start hidden');

    first.ctx.nextOnboardingStep();
    assert.ok(first.mockEls['onboarding-step-1'].classList.contains('hidden'));
    assert.ok(!first.mockEls['onboarding-step-2'].classList.contains('hidden'), 'Step 2 should show after nextOnboardingStep()');

    first.ctx.selectOnboardingClass('Gol II');
    first.ctx.selectOnboardingTrip('roundtrip');
    first.ctx.completeOnboarding();

    assert.ok(first.mockEls['onboarding-modal'].classList.contains('hidden'), 'Onboarding should close after completion');
    assert.strictEqual(first.storageStore.get('tariftol_onboarding_done_v1'), '1');
    assert.strictEqual(first.storageStore.get('tariftol_default_class_v1'), 'Gol II');
    assert.strictEqual(first.storageStore.get('tariftol_default_trip_v1'), 'roundtrip');
    assert.strictEqual(first.mockEls['header-class-btn'].textContent, 'Gol II');

    // Reload with saved storage -> onboarding skipped directly to calculator
    const returning = createEnv({ initialStorage: first.storageStore.entries() });
    assert.ok(returning.mockEls['onboarding-modal'].classList.contains('hidden'), 'Returning users must skip onboarding');
    assert.strictEqual(returning.mockEls['header-class-btn'].textContent, 'Gol II');
    assert.ok(returning.mockEls['trip-roundtrip-btn'].classList.contains('active'));
});

// 2. Skip onboarding
test('skipOnboarding() persists completion flag and closes overlay immediately', () => {
    const env = createEnv();
    assert.ok(!env.mockEls['onboarding-modal'].classList.contains('hidden'));
    env.ctx.skipOnboarding();
    assert.ok(env.mockEls['onboarding-modal'].classList.contains('hidden'));
    assert.strictEqual(env.storageStore.get('tariftol_onboarding_done_v1'), '1');
});

// 3. Deep link bypasses onboarding
test('Deep-link URL (?origin=...&destination=...) bypasses onboarding automatically', () => {
    const env = createEnv({ search: '?origin=Jakarta%20IC&destination=Pasteur' });
    assert.ok(env.mockEls['onboarding-modal'].classList.contains('hidden'), 'Deep link should go straight to result');
    assert.strictEqual(env.mockEls['price-gol-1'].textContent, '75.500');
});

// 4. Vehicle class selection syncs hero card, tiles, breakdown, discount, and share text
test('setSelectedVehicleClass("Gol II") updates hero price, breakdown, discount estimate, and share text while preserving price-gol-1..5', () => {
    const env = createEnv({ todayIso: '2026-12-12', initialStorage: [['tariftol_onboarding_done_v1', '1']] });
    env.ctx.openSearchModal('origin');
    env.ctx.selectGate('Jakarta IC');
    env.ctx.openSearchModal('destination');
    env.ctx.selectGate('Cileunyi');

    env.ctx.setSelectedVehicleClass('Gol II', true);

    assert.strictEqual(env.mockEls['hero-golongan-badge'].textContent, 'Golongan II');
    assert.strictEqual(env.mockEls['hero-price-alt'].textContent, '135.000');
    assert.ok(!env.mockEls['hero-price-alt'].classList.contains('hidden'));
    assert.ok(env.mockEls['price-gol-1'].classList.contains('hidden'));
    assert.strictEqual(env.mockEls['price-gol-1'].textContent, '82.500');
    assert.strictEqual(env.mockEls['price-gol-2'].textContent, 'Rp 135.000');
    assert.ok(!env.mockEls['tile-btn-gol-1'].classList.contains('hidden'));
    assert.ok(env.mockEls['tile-btn-gol-2'].classList.contains('hidden'));

    const breakdownChildren = env.mockEls['route-breakdown'].children;
    assert.ok(breakdownChildren[0].textContent.includes('Gol II'));
    assert.ok(env.ctx.formatShareText().includes('Gol II (Pilihan): Rp 135.000'));
});

// 5. Quick popular routes in empty state compute real live tariffs
test('Quick popular routes render live graph prices and apply in one tap', () => {
    const env = createEnv({ initialStorage: [['tariftol_onboarding_done_v1', '1']] });
    const chips = env.mockEls['quick-routes-list'].children;
    assert.strictEqual(chips.length, 4, 'Expected 4 quick popular routes');
    const firstRoutePrice = chips[0].children[1].textContent;
    assert.strictEqual(firstRoutePrice, 'Rp 75.500');

    env.ctx.applyQuickRoute('Jakarta IC', 'Pasteur');
    assert.strictEqual(env.mockEls['label-asal'].textContent, 'Jakarta IC');
    assert.strictEqual(env.mockEls['label-tujuan'].textContent, 'Pasteur');
    assert.strictEqual(env.mockEls['price-gol-1'].textContent, '75.500');
});

// 6. Region filter chips filter accurately and reset on modal open
test('Region filter chips filter gates cleanly and reset to ALL when opening modal', () => {
    const env = createEnv({ initialStorage: [['tariftol_onboarding_done_v1', '1']] });
    const getTitles = () => env.mockEls['gate-list'].children.map((it) => it.children[0].children[0].textContent);

    env.ctx.openSearchModal('origin');
    env.ctx.setRegionFilter('Sumatera');
    const sumateraGates = getTitles();
    assert.ok(sumateraGates.includes('Bakauheni Selatan'));
    assert.ok(!sumateraGates.includes('Jakarta IC'), 'Java gates must be excluded in Sumatera filter');

    env.ctx.setRegionFilter('Lainnya');
    const otherGates = getTitles();
    assert.ok(otherGates.includes('Nusa Dua'));
    assert.ok(!otherGates.includes('Bakauheni Selatan'));

    // Reopening modal resets to ALL
    env.ctx.openSearchModal('destination');
    assert.ok(env.mockEls['region-chip-all'].classList.contains('active'));
    assert.ok(getTitles().includes('Jakarta IC'));
});

// 7. reopenOnboarding() + handleAndroidBack()
test('reopenOnboarding() opens step 1 and handleAndroidBack() steps back 2->1 and closes reopened overlay', () => {
    const env = createEnv({ initialStorage: [['tariftol_onboarding_done_v1', '1']] });
    assert.ok(env.mockEls['onboarding-modal'].classList.contains('hidden'));
    assert.strictEqual(env.ctx.handleAndroidBack(), false);

    env.ctx.reopenOnboarding();
    assert.ok(!env.mockEls['onboarding-modal'].classList.contains('hidden'));
    env.ctx.nextOnboardingStep();
    assert.ok(!env.mockEls['onboarding-step-2'].classList.contains('hidden'));

    // Step 2 -> Step 1
    assert.strictEqual(env.ctx.handleAndroidBack(), true);
    assert.ok(!env.mockEls['onboarding-step-1'].classList.contains('hidden'));

    // Close reopened onboarding on Step 1
    assert.strictEqual(env.ctx.handleAndroidBack(), true);
    assert.ok(env.mockEls['onboarding-modal'].classList.contains('hidden'));
    assert.strictEqual(env.ctx.handleAndroidBack(), false);
});

// 8. Antislop & Ember Pill hygiene across UI, SEO, and Android files
test('UI, SEO, privacy, and Android wrapper pass antislop hygiene checks (no em dash, native buttons, reduced motion, white launch bg)', () => {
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
    assert.ok(indexHtml.includes('<button type="button" class="custom-select-trigger" id="gerbang-asal-trigger"'),
        'Origin trigger must be a native <button type="button">');
    assert.ok(indexHtml.includes('<button type="button" class="custom-select-trigger" id="gerbang-tujuan-trigger"'),
        'Destination trigger must be a native <button type="button">');
    assert.ok(indexHtml.includes('id="splash-screen"'), 'Missing splash screen element');
    assert.ok(indexHtml.includes('id="onboarding-modal"'), 'Missing onboarding modal element');

    const styleCss = fs.readFileSync(path.join(ROOT, 'style.css'), 'utf8');
    assert.ok(styleCss.includes('prefers-reduced-motion: reduce'), 'Missing prefers-reduced-motion media query in style.css');
    assert.ok(styleCss.includes(':focus-visible'), 'Missing :focus-visible style in style.css');

    const launcherJava = fs.readFileSync(
        path.join(ROOT, 'app', 'src', 'main', 'java', 'io', 'github', 'monliev', 'twa', 'LauncherActivity.java'),
        'utf8'
    );
    assert.ok(launcherJava.includes('THEME_BG_COLOR = 0xFFFFFFFF'), 'Expected white THEME_BG_COLOR matching splash screen');
    assert.ok(launcherJava.includes('setAppearanceLightStatusBars(true)'), 'Expected light status bar icons on white background');
});

console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
