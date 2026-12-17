'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { TollGraph } = require('../toll_graph.js');

const ROOT = path.resolve(__dirname, '..');
const NETWORK_PATH = path.join(ROOT, 'data', 'toll_network.json');
const TARIFF_JS_PATH = path.join(ROOT, 'data', 'tariff_data.js');
const TOLL_GRAPH_PATH = path.join(ROOT, 'toll_graph.js');
const APP_JS_PATH = path.join(ROOT, 'app.js');
const SW_PATH = path.join(ROOT, 'sw.js');

let passed = 0;
let failed = 0;
const asyncTests = [];

function test(name, fn) {
    asyncTests.push({ name, fn });
}

function createMockEnvironment(options = {}) {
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
                style: {},
                classList: {
                    set: new Set(),
                    add(c) { this.set.add(c); },
                    remove(c) { this.set.delete(c); },
                    contains(c) { return this.set.has(c); }
                },
                children: [],
                appendChild(c) { this.children.push(c); },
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
    const androidCalls = { interstitials: 0, shareImages: [] };

    const makeMockCanvas = () => ({
        width: 0,
        height: 0,
        getContext: () => ({
            createLinearGradient: () => ({ addColorStop() {} }),
            fillRect() {},
            beginPath() {},
            moveTo() {},
            lineTo() {},
            quadraticCurveTo() {},
            closePath() {},
            fill() {},
            stroke() {},
            measureText: (t) => ({ width: String(t || '').length * 12 }),
            fillText() {}
        }),
        toDataURL: () => 'data:image/png;base64,MOCK_PNG'
    });

    const sandbox = {
        console,
        Intl,
        setTimeout,
        clearTimeout,
        Date,
        AbortController: globalThis.AbortController,
        localStorage: {
            getItem: (k) => (storageStore.has(k) ? storageStore.get(k) : null),
            setItem: (k, v) => storageStore.set(k, String(v)),
            removeItem: (k) => storageStore.delete(k)
        },
        navigator: options.withNavigator === false ? undefined : {
            clipboard: {
                writeText: (txt) => {
                    clipboardWrites.push(txt);
                    return Promise.resolve();
                }
            }
        },
        fetch: options.fetchImpl,
        document: {
            body: { style: {} },
            documentElement: { style: {} },
            getElementById: makeEl,
            querySelector: () => makeEl('__container'),
            createElement: (tag) => (tag === 'canvas' ? makeMockCanvas() : makeEl(`__dyn_${Math.random()}`))
        }
    };
    sandbox.window = sandbox;
    if (options.withAndroid) {
        sandbox.Android = {
            showInterstitial: () => { androidCalls.interstitials++; },
            shareImageBase64: (dataUrl, caption) => { androidCalls.shareImages.push({ dataUrl, caption }); }
        };
    }

    const ctx = vm.createContext(sandbox);
    vm.runInContext(fs.readFileSync(TARIFF_JS_PATH, 'utf8'), ctx);
    vm.runInContext(fs.readFileSync(TOLL_GRAPH_PATH, 'utf8'), ctx);
    vm.runInContext(fs.readFileSync(APP_JS_PATH, 'utf8'), ctx);

    return { ctx, sandbox, mockEls, storageStore, clipboardWrites, androidCalls };
}

// --- 1. PWA SERVICE WORKER ---
test('sw.js uses tariftol-v6, caches current assets (no tariffs.js), and cleans old caches', () => {
    const sw = fs.readFileSync(SW_PATH, 'utf8');
    assert.ok(sw.includes("const CACHE_NAME = 'tariftol-v6'"), 'Expected tariftol-v6 cache name');
    assert.ok(sw.includes("'./toll_graph.js'"), 'Expected ./toll_graph.js in ASSETS');
    assert.ok(sw.includes("'./data/tariff_data.js'"), 'Expected ./data/tariff_data.js in ASSETS');
    assert.ok(sw.includes("'./privacy.html'"), 'Expected ./privacy.html in ASSETS');
    assert.ok(!sw.includes('tariffs.js'), 'Obsolete tariffs.js reference still in sw.js');
    assert.ok(sw.includes("addEventListener('activate'"), 'Expected activate listener for cache cleanup');
    assert.ok(sw.includes('caches.delete('), 'Expected old cache purge in activate');
});

// --- 2. REACHABLE GATES ---
test('TollGraph.getReachableGates(Jakarta IC) includes Java gates and excludes other islands', () => {
    const network = JSON.parse(fs.readFileSync(NETWORK_PATH, 'utf8'));
    const g = TollGraph.fromNetwork(network);
    const reachable = g.getReachableGates('Jakarta IC');
    assert.ok(reachable.has('Cileunyi'));
    assert.ok(reachable.has('Warugunung'));
    assert.ok(!reachable.has('Nusa Dua'));
    assert.ok(!reachable.has('Bakauheni Selatan'));
});

// --- 3. SWAP ROUTE ---
test('swapGates() swaps origin and destination and recalculates tariff', () => {
    const { ctx, mockEls } = createMockEnvironment();
    ctx.openSearchModal('origin');
    ctx.selectGate('Jakarta IC');
    ctx.openSearchModal('destination');
    ctx.selectGate('Cileunyi');

    assert.strictEqual(mockEls['label-asal'].textContent, 'Jakarta IC');
    assert.strictEqual(mockEls['label-tujuan'].textContent, 'Cileunyi');
    assert.strictEqual(mockEls['price-gol-1'].textContent, '82.500');

    ctx.swapGates();
    assert.strictEqual(mockEls['label-asal'].textContent, 'Cileunyi');
    assert.strictEqual(mockEls['label-tujuan'].textContent, 'Jakarta IC');
    assert.strictEqual(mockEls['price-gol-1'].textContent, '82.500');
});

// --- 4. RECENT SEARCHES ---
test('Recent searches persist, deduplicate, cap at 5, re-apply, and clear', () => {
    const { ctx, mockEls, storageStore } = createMockEnvironment();
    const pairs = [
        ['Cawang', 'Pluit'],
        ['Cawang', 'Ciawi'],
        ['Jakarta IC', 'Cikampek'],
        ['Jakarta IC', 'Pasteur'],
        ['Cikupa', 'Merak'],
        ['Waru', 'Malang'],
        ['Cawang', 'Ciawi'] // duplicate should move to top
    ];

    for (const [o, d] of pairs) {
        ctx.openSearchModal('origin');
        ctx.selectGate(o);
        ctx.openSearchModal('destination');
        ctx.selectGate(d);
    }

    const saved = JSON.parse(storageStore.get('tariftol_recent_routes_v1'));
    assert.strictEqual(saved.length, 5, 'Should cap at 5 recent routes');
    assert.strictEqual(saved[0].origin, 'Cawang');
    assert.strictEqual(saved[0].destination, 'Ciawi');
    assert.ok(!mockEls['recent-routes'].classList.contains('hidden'));

    ctx.applyRecentRoute('Jakarta IC', 'Pasteur');
    assert.strictEqual(mockEls['label-asal'].textContent, 'Jakarta IC');
    assert.strictEqual(mockEls['label-tujuan'].textContent, 'Pasteur');
    assert.strictEqual(mockEls['price-gol-1'].textContent, '75.500');

    ctx.clearRecentRoutes();
    assert.strictEqual(storageStore.has('tariftol_recent_routes_v1'), false);
    assert.ok(mockEls['recent-routes'].classList.contains('hidden'));
});

// --- 5. CONNECTED-GATE PRIORITIZATION ---
test('Destination modal prioritizes reachable Java gates before disconnected islands', () => {
    const { ctx, mockEls } = createMockEnvironment();
    ctx.openSearchModal('origin');
    ctx.selectGate('Jakarta IC');
    ctx.openSearchModal('destination');

    const items = mockEls['gate-list'].children;
    assert.ok(items.length >= 150);

    // Find index of a Java gate (e.g. 'Warugunung') and a Bali gate ('Nusa Dua')
    const getTitle = (item) => item.children[0].children[0].textContent;
    const waruIdx = items.findIndex((it) => getTitle(it) === 'Warugunung');
    const nusaIdx = items.findIndex((it) => getTitle(it) === 'Nusa Dua');
    assert.ok(waruIdx >= 0 && nusaIdx >= 0);
    assert.ok(waruIdx < nusaIdx, `Expected Warugunung (${waruIdx}) before Nusa Dua (${nusaIdx})`);
});

// --- 6. REMOTE OTA UPDATE ---
test('checkRemoteUpdate() applies newer valid network, recalculates silently, and restores from cache on reload', async () => {
    const baseNetwork = JSON.parse(fs.readFileSync(NETWORK_PATH, 'utf8'));
    const newerNetwork = JSON.parse(JSON.stringify(baseNetwork));
    newerNetwork.metadata.version = '2.1.0';
    newerNetwork.metadata.lastUpdated = '2026-04-01';
    const cawangPluitSeg = newerNetwork.openSegments.find((s) => s.id === 'dalam-kota-jakarta');
    cawangPluitSeg.rates = { gol1: 12000, gol2: 18000, gol3: 18000, gol4: 21000, gol5: 21000 };

    let fetchCalls = 0;
    const env = createMockEnvironment({
        withAndroid: true,
        fetchImpl: async () => {
            fetchCalls++;
            // First auto-check during init() sees current version; explicit check receives newer OTA
            const payload = fetchCalls === 1 ? baseNetwork : newerNetwork;
            return {
                ok: true,
                status: 200,
                json: async () => payload
            };
        }
    });

    await new Promise((r) => setTimeout(r, 10));

    env.ctx.openSearchModal('origin');
    env.ctx.selectGate('Cawang');
    env.ctx.openSearchModal('destination');
    env.ctx.selectGate('Pluit');
    assert.strictEqual(env.mockEls['price-gol-1'].textContent, '11.000');

    const res = await env.ctx.checkRemoteUpdate(true);
    assert.strictEqual(res.status, 'updated');
    assert.strictEqual(env.mockEls['price-gol-1'].textContent, '12.000');
    assert.ok(env.mockEls['data-version-note'].textContent.includes('2026-04-01'));
    assert.strictEqual(env.androidCalls.interstitials, 0, 'Silent OTA recalculation must not trigger interstitial');

    // Simulate fresh reload using persisted localStorage cache (offline)
    const reloaded = createMockEnvironment({
        initialStorage: env.storageStore.entries()
    });
    reloaded.ctx.openSearchModal('origin');
    reloaded.ctx.selectGate('Cawang');
    reloaded.ctx.openSearchModal('destination');
    reloaded.ctx.selectGate('Pluit');
    assert.strictEqual(reloaded.mockEls['price-gol-1'].textContent, '12.000');
});

test('checkRemoteUpdate() rejects corrupted remote JSON and older versions safely', async () => {
    const baseNetwork = JSON.parse(fs.readFileSync(NETWORK_PATH, 'utf8'));
    const corrupted = JSON.parse(JSON.stringify(baseNetwork));
    corrupted.metadata.lastUpdated = '2026-05-01';
    corrupted.openSegments[0].rates.gol1 = 0; // invalid!

    const env1 = createMockEnvironment({
        fetchImpl: async () => ({ ok: true, status: 200, json: async () => corrupted })
    });
    const r1 = await env1.ctx.checkRemoteUpdate(false);
    assert.strictEqual(r1.status, 'error');
    assert.strictEqual(env1.storageStore.has('tariftol_network_cache_v2'), false);

    const older = JSON.parse(JSON.stringify(baseNetwork));
    older.metadata.version = '1.0.0';
    older.metadata.lastUpdated = '2025-01-01';
    const env2 = createMockEnvironment({
        fetchImpl: async () => ({ ok: true, status: 200, json: async () => older })
    });
    const r2 = await env2.ctx.checkRemoteUpdate(true);
    assert.strictEqual(r2.status, 'up_to_date');
    assert.strictEqual(env2.storageStore.has('tariftol_network_cache_v2'), false);
});

// --- 7. WEB SHARE FALLBACK & ANDROID BRIDGE ---
test('triggerShare() uses clipboard fallback on web and Android bridge when available', async () => {
    const webEnv = createMockEnvironment();
    webEnv.ctx.openSearchModal('origin');
    webEnv.ctx.selectGate('Cawang');
    webEnv.ctx.openSearchModal('destination');
    webEnv.ctx.selectGate('Pluit');
    webEnv.ctx.triggerShare();
    await new Promise((r) => setTimeout(r, 10));
    assert.strictEqual(webEnv.clipboardWrites.length, 1);
    assert.ok(webEnv.clipboardWrites[0].includes('Cawang → Pluit'));
    assert.ok(webEnv.clipboardWrites[0].includes('Rp 11.000'));

    const androidEnv = createMockEnvironment({ withAndroid: true });
    androidEnv.ctx.openSearchModal('origin');
    androidEnv.ctx.selectGate('Cawang');
    androidEnv.ctx.openSearchModal('destination');
    androidEnv.ctx.selectGate('Pluit');
    androidEnv.ctx.triggerShare();
    assert.strictEqual(androidEnv.androidCalls.shareImages.length, 1);
    assert.ok(androidEnv.androidCalls.shareImages[0].dataUrl.startsWith('data:image/png;base64,'));
    assert.ok(androidEnv.androidCalls.shareImages[0].caption.includes('Cawang → Pluit'));
});

(async () => {
    console.log('Running Tahap 2 UX, OTA & PWA Tests...\n');
    for (const t of asyncTests) {
        try {
            await t.fn();
            passed++;
            console.log(`  PASS  ${t.name}`);
        } catch (err) {
            failed++;
            console.error(`  FAIL  ${t.name}\n        ${err.message}`);
        }
    }
    console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
    if (failed > 0) process.exit(1);
})();
