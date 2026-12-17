'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITE_CONFIG = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'site_config.json'), 'utf8'));
const BASE_URL = (process.env.SITE_URL || SITE_CONFIG.siteUrl).replace(/\/+$/, '');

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

console.log('Running v2.5 SEO Content, Ruas Directory, Affiliate & Link Integrity Tests...\n');

test('Curated route pages expanded to 60+ routes covering Sumatera, Sulawesi, Kalimantan, Bali, and Java', () => {
    const ruteFiles = fs.readdirSync(path.join(ROOT, 'rute')).filter((f) => f.endsWith('.html') && f !== 'index.html');
    assert.ok(ruteFiles.length >= 60, `Expected >= 60 route pages, got ${ruteFiles.length}`);
    for (const required of [
        'bakauheni-terbanggi-besar.html',
        'palembang-indralaya.html',
        'pekanbaru-bangkinang.html',
        'bengkulu-taba-penanjung.html',
        'sigli-banda-aceh.html',
        'manado-bitung.html',
        'balikpapan-samarinda.html',
        'bali-mandara.html',
        'jakarta-surabaya.html'
    ]) {
        assert.ok(ruteFiles.includes(required), `Missing expected route page: rute/${required}`);
    }
});

test('Ruas directory generates profile pages for all network segments with index.html', () => {
    const ruasDir = path.join(ROOT, 'ruas');
    assert.ok(fs.existsSync(path.join(ruasDir, 'index.html')), 'Missing ruas/index.html');
    const ruasFiles = fs.readdirSync(ruasDir).filter((f) => f.endsWith('.html') && f !== 'index.html');
    assert.ok(ruasFiles.length >= 65, `Expected >= 65 ruas pages, got ${ruasFiles.length}`);
});

test('All 4 panduan pages and trust pages (tentang, kontak) exist with required driver topics', () => {
    const pertama = fs.readFileSync(path.join(ROOT, 'panduan', 'pertama-kali-masuk-tol.html'), 'utf8');
    assert.ok(pertama.includes('ETLE') && pertama.includes('100 km/jam'), 'Missing ETLE speed limit info');
    assert.ok(pertama.includes('2x') && pertama.includes('tarif jarak terjauh'), 'Missing 2x fine warning');

    const darurat = fs.readFileSync(path.join(ROOT, 'panduan', 'darurat-derek-tol.html'), 'utf8');
    assert.ok(darurat.includes('14080') && darurat.includes('tel:14080'), 'Missing 14080 emergency call link');
    assert.ok(darurat.includes('Derek Liar') && darurat.includes('GRATIS'), 'Missing official vs illegal tow guide');

    const restArea = fs.readFileSync(path.join(ROOT, 'panduan', 'rest-area-spklu.html'), 'utf8');
    assert.ok(restArea.includes('Tipe A') && restArea.includes('Tipe B') && restArea.includes('Tipe C'), 'Missing Rest Area types');
    assert.ok(restArea.includes('SPKLU') && restArea.includes('Jalur A') && restArea.includes('Jalur B'), 'Missing SPKLU/Jalur info');

    assert.ok(fs.existsSync(path.join(ROOT, 'panduan', 'index.html')), 'Missing panduan/index.html');
    assert.ok(fs.existsSync(path.join(ROOT, 'tentang.html')), 'Missing tentang.html');
    assert.ok(fs.existsSync(path.join(ROOT, 'kontak.html')), 'Missing kontak.html');
});

test('Zero broken relative internal links and safe rel attributes across all generated SEO HTML pages', () => {
    const htmlFiles = [
        path.join(ROOT, 'tentang.html'),
        path.join(ROOT, 'kontak.html'),
        ...fs.readdirSync(path.join(ROOT, 'panduan')).filter((f) => f.endsWith('.html')).map((f) => path.join(ROOT, 'panduan', f)),
        ...fs.readdirSync(path.join(ROOT, 'rute')).filter((f) => f.endsWith('.html')).map((f) => path.join(ROOT, 'rute', f)),
        ...fs.readdirSync(path.join(ROOT, 'ruas')).filter((f) => f.endsWith('.html')).map((f) => path.join(ROOT, 'ruas', f))
    ];

    const brokenLinks = [];
    const unsafeBlankLinks = [];
    const unsponsoredShopee = [];

    for (const filePath of htmlFiles) {
        const html = fs.readFileSync(filePath, 'utf8');
        const dir = path.dirname(filePath);
        const aTags = html.match(/<a\s+[^>]*>/gi) || [];

        for (const tag of aTags) {
            const hrefMatch = tag.match(/href="([^"]+)"/i);
            if (!hrefMatch) continue;
            const href = hrefMatch[1];

            if (/target="_blank"/i.test(tag)) {
                const relMatch = tag.match(/rel="([^"]+)"/i);
                const relVal = relMatch ? relMatch[1].toLowerCase() : '';
                if (!relVal.includes('noopener') || !relVal.includes('noreferrer')) {
                    unsafeBlankLinks.push(`${path.relative(ROOT, filePath)} -> ${href}`);
                }
            }

            if (/shopee\.co\.id/i.test(href)) {
                const relMatch = tag.match(/rel="([^"]+)"/i);
                const relVal = relMatch ? relMatch[1].toLowerCase() : '';
                if (!relVal.includes('sponsored') || !relVal.includes('noopener')) {
                    unsponsoredShopee.push(`${path.relative(ROOT, filePath)} -> ${href}`);
                }
            }

            if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('#')) {
                continue;
            }
            const cleanRel = href.split('#')[0].split('?')[0];
            if (!cleanRel) continue;
            const resolved = path.resolve(dir, cleanRel);
            if (!fs.existsSync(resolved)) {
                brokenLinks.push(`${path.relative(ROOT, filePath)} -> ${href}`);
            }
        }
    }

    assert.deepStrictEqual(brokenLinks, [], `Broken internal links found:\n${brokenLinks.slice(0, 10).join('\n')}`);
    assert.deepStrictEqual(unsafeBlankLinks, [], `target="_blank" links missing noopener/noreferrer:\n${unsafeBlankLinks.slice(0, 10).join('\n')}`);
    assert.deepStrictEqual(unsponsoredShopee, [], `Shopee links missing rel="sponsored":\n${unsponsoredShopee.slice(0, 10).join('\n')}`);
});

test('sitemap.xml registers rute, ruas, panduan, trust pages and stays consistent with site_config.json', () => {
    const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
    for (const requiredUrl of [
        `${BASE_URL}/`,
        `${BASE_URL}/rute/`,
        `${BASE_URL}/ruas/`,
        `${BASE_URL}/panduan/`,
        `${BASE_URL}/panduan/pertama-kali-masuk-tol.html`,
        `${BASE_URL}/panduan/darurat-derek-tol.html`,
        `${BASE_URL}/panduan/rest-area-spklu.html`,
        `${BASE_URL}/tentang.html`,
        `${BASE_URL}/kontak.html`,
        `${BASE_URL}/privacy.html`
    ]) {
        assert.ok(sitemap.includes(`<loc>${requiredUrl}</loc>`), `Missing URL in sitemap.xml: ${requiredUrl}`);
    }
    const urlCount = (sitemap.match(/<loc>/g) || []).length;
    assert.ok(urlCount >= 135, `Expected >= 135 total URLs in sitemap.xml, got ${urlCount}`);
});

test('Web SEO directories and affiliate data are NOT bundled into Android APK assets', () => {
    const assetsDir = path.join(ROOT, 'app', 'src', 'main', 'assets');
    for (const webOnly of ['rute', 'ruas', 'panduan', 'tentang.html', 'kontak.html', 'data/affiliates.json', 'data/rest_areas.json', 'data/route_geometries.json', 'data/call_centers.json']) {
        assert.ok(!fs.existsSync(path.join(assetsDir, webOnly)), `Web-only asset leaked into Android assets: ${webOnly}`);
    }
});

test('TollGraph computes totalKm, durationText, and per-segment km for calculator routes', () => {
    const { TollGraph } = require(path.join(ROOT, 'toll_graph.js'));
    const network = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'toll_network.json'), 'utf8'));
    const graph = TollGraph.fromNetwork(network);

    const res = graph.getShortestPath('Jakarta IC', 'Warugunung');
    assert.ok(res && !res.error, 'Expected valid Jakarta IC -> Warugunung path');
    assert.ok(typeof res.totalKm === 'number' && res.totalKm > 600, `Expected totalKm > 600, got ${res.totalKm}`);
    assert.ok(typeof res.durationText === 'string' && res.durationText.length > 0, 'Expected non-empty durationText');
    assert.ok(res.breakdown.some((b) => typeof b.km === 'number' && b.km > 0), 'Expected positive km on breakdown segments');
});

test('Calculator HTML and app.js support distance metrics, e-Toll balance check, BBM estimate, and offline 14080 emergency card', () => {
    const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    for (const requiredId of [
        'id="hero-trip-metrics"',
        'id="trip-tools-box"',
        'id="etoll-balance-input"',
        'id="etoll-balance-status"',
        'id="bbm-estimate-box"',
        'id="emergency-info-card"',
        'href="tel:14080"'
    ]) {
        assert.ok(indexHtml.includes(requiredId), `Missing Batch 3 element in index.html: ${requiredId}`);
    }

    const appJs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
    assert.ok(appJs.includes('function renderTripMetricsAndTools('), 'Missing renderTripMetricsAndTools in app.js');
    assert.ok(appJs.includes('function evaluateEtollBalance('), 'Missing evaluateEtollBalance in app.js');

    const bpjtScript = require(path.join(ROOT, 'scripts', 'check-bpjt-updates.js'));
    assert.strictEqual(typeof bpjtScript.stripNoise, 'function');
    assert.strictEqual(typeof bpjtScript.extractTariffMentions, 'function');

    const launcherJava = fs.readFileSync(
        path.join(ROOT, 'app', 'src', 'main', 'java', 'io', 'github', 'monliev', 'twa', 'LauncherActivity.java'),
        'utf8'
    );
    assert.ok(launcherJava.includes('"tel".equalsIgnoreCase(scheme)') && launcherJava.includes('Intent.ACTION_DIAL'),
        'LauncherActivity.java must open tel: links via Intent.ACTION_DIAL without CALL_PHONE permission');
});

test('Generated ruas and rute HTML pages contain zero Rp NaN placeholders', () => {
    for (const dir of ['ruas', 'rute', 'panduan']) {
        const files = fs.readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith('.html'));
        for (const f of files) {
            const html = fs.readFileSync(path.join(ROOT, dir, f), 'utf8');
            assert.ok(!html.includes('Rp NaN') && !html.includes('Rp&nbsp;NaN'), `Found Rp NaN in ${dir}/${f}`);
        }
    }
    for (const newGuide of [
        'panduan/saldo-etoll-kurang.html',
        'panduan/habis-bbm-ev-di-tol.html',
        'panduan/etle-tilang-jalan-tol.html',
        'panduan/tol-layang-mbz-one-way.html'
    ]) {
        assert.ok(fs.existsSync(path.join(ROOT, newGuide)), `Missing new guide page: ${newGuide}`);
    }
    const sampleRuas = fs.readFileSync(path.join(ROOT, 'ruas', 'tangerang-merak.html'), 'utf8');
    assert.ok(sampleRuas.includes('id="darurat-ruas"'), 'Expected #darurat-ruas section in ruas detail page');
});

console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
