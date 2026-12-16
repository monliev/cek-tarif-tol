'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const NETWORK_PATH = path.join(ROOT, 'data', 'toll_network.json');
const TARIFF_JS_PATH = path.join(ROOT, 'data', 'tariff_data.js');
const TOLL_GRAPH_PATH = path.join(ROOT, 'toll_graph.js');
const APP_JS_PATH = path.join(ROOT, 'app.js');
const RELEASE_WF_PATH = path.join(ROOT, '.github', 'workflows', 'release.yml');

let passed = 0;
let failed = 0;
const asyncTests = [];

function test(name, fn) {
    asyncTests.push({ name, fn });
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
    const androidCalls = { interstitials: 0, screenshots: [] };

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
        fetch: options.fetchImpl,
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
            showInterstitial: () => { androidCalls.interstitials++; },
            shareScreenshot: (h) => { androidCalls.screenshots.push(h); }
        };
    }

    const ctx = vm.createContext(sandbox);
    // Match initial HTML class="modal hidden" for modals in DOM
    makeEl('search-modal').classList.add('hidden');
    makeEl('alert-modal').classList.add('hidden');
    vm.runInContext(fs.readFileSync(TARIFF_JS_PATH, 'utf8'), ctx);
    vm.runInContext(fs.readFileSync(TOLL_GRAPH_PATH, 'utf8'), ctx);
    vm.runInContext(fs.readFileSync(APP_JS_PATH, 'utf8'), ctx);

    return { ctx, sandbox, mockEls, storageStore, clipboardWrites, androidCalls };
}

// --- 1. RELEASE WORKFLOW ---
test('.github/workflows/release.yml validates secrets, runs npm test, and cleans up keystore', () => {
    assert.ok(fs.existsSync(RELEASE_WF_PATH), 'Missing .github/workflows/release.yml');
    const wf = fs.readFileSync(RELEASE_WF_PATH, 'utf8');
    for (const secret of [
        'KEYSTORE_BASE64',
        'SIGNING_STORE_PASSWORD',
        'SIGNING_KEY_ALIAS',
        'SIGNING_KEY_PASSWORD',
        'ADMOB_APP_ID',
        'ADMOB_BANNER_ID',
        'ADMOB_INTERSTITIAL_ID',
        'ADMOB_APP_OPEN_ID',
        'ADMOB_REWARDED_ID'
    ]) {
        assert.ok(wf.includes(secret), `Missing secret ${secret} in release.yml`);
    }
    assert.ok(wf.includes('npm test'), 'release.yml must run npm test');
    assert.ok(wf.includes('runner.temp'), 'Keystore should be decoded into runner.temp');
    assert.ok(wf.includes('if: always()'), 'Keystore cleanup must run always()');
    assert.ok(wf.includes('bundleRelease') && wf.includes('assembleRelease'), 'Missing release build targets');
});

// --- 2. TOGGLE SEKALI JALAN / PULANG-PERGI (2x) ---
test('setTripMode() toggles 1x and 2x PP prices without firing interstitial ad and updates share text', async () => {
    const env = createEnv({ withAndroid: true });

    env.ctx.openSearchModal('origin');
    env.ctx.selectGate('Jakarta IC');
    env.ctx.openSearchModal('destination');
    env.ctx.selectGate('Cileunyi');

    assert.strictEqual(env.mockEls['price-gol-1'].textContent, '82.500');
    assert.strictEqual(env.mockEls['price-gol-2'].textContent, 'Rp 135.000');

    env.ctx.setTripMode('roundtrip');
    assert.strictEqual(env.mockEls['price-gol-1'].textContent, '165.000');
    assert.strictEqual(env.mockEls['price-gol-2'].textContent, 'Rp 270.000');
    assert.strictEqual(env.androidCalls.interstitials, 0, 'Toggling trip mode must not trigger interstitial');
    assert.ok(env.mockEls['trip-roundtrip-btn'].classList.contains('active'));
    assert.ok(!env.mockEls['trip-oneway-btn'].classList.contains('active'));

    // Test share text in web mode reflects PP 2x
    const webEnv = createEnv();
    webEnv.ctx.openSearchModal('origin');
    webEnv.ctx.selectGate('Jakarta IC');
    webEnv.ctx.openSearchModal('destination');
    webEnv.ctx.selectGate('Cileunyi');
    webEnv.ctx.setTripMode('roundtrip');
    webEnv.ctx.triggerShare();
    await new Promise((r) => setTimeout(r, 10));
    assert.strictEqual(webEnv.clipboardWrites.length, 1);
    assert.ok(webEnv.clipboardWrites[0].includes('Pulang-Pergi 2×'));
    assert.ok(webEnv.clipboardWrites[0].includes('Rp 165.000'));
});

// --- 3. SEASONAL BANNER & DISCOUNT ESTIMATE (OTA) ---
test('Seasonal banner renders only during active date window and persists dismissal per id', () => {
    const activeEnv = createEnv({ todayIso: '2026-12-12' });
    assert.ok(!activeEnv.mockEls['seasonal-banner'].classList.contains('hidden'), 'Banner should show during Nataru window');

    activeEnv.ctx.dismissSeasonalBanner('nataru-2026');
    assert.ok(activeEnv.mockEls['seasonal-banner'].classList.contains('hidden'), 'Banner should hide after dismiss');
    assert.strictEqual(activeEnv.storageStore.get('tariftol_dismissed_banner_v1'), 'nataru-2026');

    const beforeEnv = createEnv({ todayIso: '2026-11-01' });
    assert.ok(beforeEnv.mockEls['seasonal-banner'].classList.contains('hidden'), 'Banner must stay hidden before startDate');

    const afterEnv = createEnv({ todayIso: '2027-01-10' });
    assert.ok(afterEnv.mockEls['seasonal-banner'].classList.contains('hidden'), 'Banner must stay hidden after endDate');
});

test('OTA update with new seasonalBanner id + discountPercent displays new banner and discounted Gol I estimate', async () => {
    const baseNetwork = JSON.parse(fs.readFileSync(NETWORK_PATH, 'utf8'));
    const mudikNetwork = JSON.parse(JSON.stringify(baseNetwork));
    mudikNetwork.metadata.version = '2.2.0';
    mudikNetwork.metadata.lastUpdated = '2027-03-20';
    mudikNetwork.seasonalBanner = {
        enabled: true,
        id: 'mudik-2027',
        badge: 'Diskon Mudik',
        title: 'Diskon Tarif Tol Mudik 20%',
        message: 'Berlaku di ruas Trans Jawa tertentu.',
        discountPercent: 20,
        startDate: '2027-03-20',
        endDate: '2027-04-10',
        linkUrl: 'https://bpjt.pu.go.id/',
        linkLabel: 'Detail'
    };

    let calls = 0;
    const env = createEnv({
        todayIso: '2027-03-25',
        initialStorage: [['tariftol_dismissed_banner_v1', 'nataru-2026']],
        fetchImpl: async () => {
            calls++;
            return {
                ok: true,
                status: 200,
                json: async () => (calls === 1 ? baseNetwork : mudikNetwork)
            };
        }
    });

    await new Promise((r) => setTimeout(r, 10));
    env.ctx.openSearchModal('origin');
    env.ctx.selectGate('Jakarta IC');
    env.ctx.openSearchModal('destination');
    env.ctx.selectGate('Cileunyi');
    assert.ok(env.mockEls['discount-estimate'].classList.contains('hidden'));

    const res = await env.ctx.checkRemoteUpdate(true);
    assert.strictEqual(res.status, 'updated');
    assert.ok(!env.mockEls['seasonal-banner'].classList.contains('hidden'), 'New mudik banner should override old dismissed id');
    assert.ok(!env.mockEls['discount-estimate'].classList.contains('hidden'));
    assert.ok(env.mockEls['discount-estimate'].textContent.includes('Rp 66.000'), '20% off 82.500 = 66.000');
});

// --- 4. URL QUERY PRE-FILL ---
test('URL query params (?origin=...&destination=...&trip=pp) pre-fill calculator in roundtrip mode', () => {
    const env = createEnv({ search: '?origin=Jakarta%20IC&destination=Pasteur&trip=pp' });
    assert.strictEqual(env.mockEls['label-asal'].textContent, 'Jakarta IC');
    assert.strictEqual(env.mockEls['label-tujuan'].textContent, 'Pasteur');
    assert.strictEqual(env.mockEls['price-gol-1'].textContent, '151.000');
    assert.ok(env.mockEls['trip-roundtrip-btn'].classList.contains('active'));
});

// --- 5. SEO STATIC ROUTE PAGES ---
test('SEO generator outputs >= 35 route pages, rute/index.html, sitemap.xml, robots.txt, and stays out of APK assets', () => {
    const ruteDir = path.join(ROOT, 'rute');
    assert.ok(fs.existsSync(path.join(ruteDir, 'index.html')), 'Missing rute/index.html');
    assert.ok(fs.existsSync(path.join(ROOT, 'sitemap.xml')), 'Missing sitemap.xml');
    assert.ok(fs.existsSync(path.join(ROOT, 'robots.txt')), 'Missing robots.txt');
    assert.ok(!fs.existsSync(path.join(ROOT, 'app', 'src', 'main', 'assets', 'rute')), 'SEO pages must not bloat Android assets');

    const htmlFiles = fs.readdirSync(ruteDir).filter((f) => f.endsWith('.html') && f !== 'index.html');
    assert.ok(htmlFiles.length >= 35, `Expected >= 35 route pages, found ${htmlFiles.length}`);

    const jktBdg = fs.readFileSync(path.join(ruteDir, 'jakarta-bandung.html'), 'utf8');
    assert.ok(jktBdg.includes('Rp 75.500'), 'jakarta-bandung.html must include Rp 75.500');
    assert.ok(jktBdg.includes('FAQPage'), 'jakarta-bandung.html must include FAQPage JSON-LD');
    assert.ok(jktBdg.includes('../index.html?origin=Jakarta%20IC&amp;destination=Pasteur'), 'Missing deep link to calculator');

    const jktSby = fs.readFileSync(path.join(ruteDir, 'jakarta-surabaya.html'), 'utf8');
    assert.ok(jktSby.includes('Rp 929.500'), 'jakarta-surabaya.html must include Rp 929.500');

    const pkd = fs.readFileSync(path.join(ruteDir, 'pekanbaru-dumai.html'), 'utf8');
    assert.ok(pkd.includes('Rp 171.500'), 'pekanbaru-dumai.html must include Rp 171.500');

    const countVisibleWords = (html) => html
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&[a-z0-9#]+;/gi, ' ')
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;

    for (const [slug, content] of [['jakarta-surabaya.html', jktSby], ['pekanbaru-dumai.html', pkd]]) {
        const words = countVisibleWords(content);
        assert.ok(words >= 400, `${slug} expected >= 400 visible words, got ${words}`);
        assert.ok(content.includes('<svg'), `${slug} missing inline SVG schematic`);
        assert.ok(content.includes('Skema Jalur Tol'), `${slug} missing Skema Jalur Tol`);
        assert.ok(content.includes('Simulasi Ongkos Jalan'), `${slug} missing Simulasi Ongkos Jalan`);
        assert.ok(content.includes('Pertanyaan yang Sering Diajukan'), `${slug} missing visible FAQ section`);
        assert.ok(!content.includes('—'), `${slug} contains forbidden em dash`);
    }

    const sumatera = fs.readFileSync(path.join(ruteDir, 'bakauheni-palembang.html'), 'utf8');
    assert.ok(sumatera.includes('Rp 495.000'), 'bakauheni-palembang.html must include Rp 495.000');

    const bali = fs.readFileSync(path.join(ruteDir, 'bali-mandara.html'), 'utf8');
    assert.ok(bali.includes('Rp 14.000'), 'bali-mandara.html must include Rp 14.000');

    const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
    assert.ok(sitemap.includes('https://monliev.github.io/cek-tarif-tol/rute/jakarta-bandung.html'));
});

// --- 6. ANDROID BACK MODAL HANDLER ---
test('window.handleAndroidBack() closes alert modal, then search modal, then returns false', () => {
    const env = createEnv();
    assert.strictEqual(env.ctx.handleAndroidBack(), false);

    env.ctx.openSearchModal('origin');
    assert.ok(!env.mockEls['search-modal'].classList.contains('hidden'));
    assert.strictEqual(env.ctx.handleAndroidBack(), true);
    assert.ok(env.mockEls['search-modal'].classList.contains('hidden'));

    env.ctx.openSearchModal('origin');
    env.ctx.alert('Test Alert');
    assert.ok(!env.mockEls['alert-modal'].classList.contains('hidden'));
    assert.strictEqual(env.ctx.handleAndroidBack(), true);
    assert.ok(env.mockEls['alert-modal'].classList.contains('hidden'));
    assert.ok(!env.mockEls['search-modal'].classList.contains('hidden'), 'Only top-most modal should close first');
    assert.strictEqual(env.ctx.handleAndroidBack(), true);
    assert.ok(env.mockEls['search-modal'].classList.contains('hidden'));
    assert.strictEqual(env.ctx.handleAndroidBack(), false);
});

// --- 7. CITY ALIASES & ROUTE PILL ---
test('City search aliases find non-obvious BPJT gates and update result-route-pill', () => {
    const env = createEnv();

    const getTitles = () => env.mockEls['gate-list'].children.map((it) => it.children[0].children[0].textContent);

    env.ctx.openSearchModal('origin');
    env.ctx.renderGateList('Bandung');
    assert.ok(getTitles().includes('Pasteur'), 'Searching "Bandung" should include Pasteur');

    env.ctx.renderGateList('Jogja');
    assert.ok(getTitles().includes('Prambanan'), 'Searching "Jogja" should include Prambanan');

    env.ctx.renderGateList('Lampung');
    assert.ok(getTitles().includes('Bakauheni Selatan'), 'Searching "Lampung" should include Bakauheni Selatan');

    env.ctx.renderGateList('Kertosono');
    assert.ok(getTitles().includes('Bandar'), 'Searching "Kertosono" should include Bandar');

    env.ctx.selectGate('Bandar');
    env.ctx.openSearchModal('destination');
    env.ctx.selectGate('Warugunung');
    assert.strictEqual(env.mockEls['result-route-pill'].textContent, 'Bandar → Warugunung');
});

(async () => {
    console.log('Running v2.1 Features, SEO & Release Workflow Tests...\n');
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
