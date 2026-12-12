'use strict';

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { TollGraph, RATE_KEYS } = require('../toll_graph.js');

const ROOT = path.resolve(__dirname, '..');
const NETWORK_PATH = path.join(ROOT, 'data', 'toll_network.json');
const TARIFF_JS_PATH = path.join(ROOT, 'data', 'tariff_data.js');
const ANDROID_ASSETS_DIR = path.join(ROOT, 'app', 'src', 'main', 'assets');

function md5File(filePath) {
    return crypto.createHash('md5').update(fs.readFileSync(filePath)).digest('hex');
}

function buildJunctionEquivalenceClasses(network) {
    const jAdj = new Map();
    for (const [a, b] of network.junctions || []) {
        if (!jAdj.has(a)) jAdj.set(a, []);
        if (!jAdj.has(b)) jAdj.set(b, []);
        jAdj.get(a).push(b);
        jAdj.get(b).push(a);
    }

    const eqMap = new Map();
    const classes = [];
    let classId = 0;

    for (const node of jAdj.keys()) {
        if (eqMap.has(node)) continue;
        const group = [];
        const queue = [node];
        eqMap.set(node, classId);
        while (queue.length > 0) {
            const curr = queue.shift();
            group.push(curr);
            for (const nb of (jAdj.get(curr) || [])) {
                if (!eqMap.has(nb)) {
                    eqMap.set(nb, classId);
                    queue.push(nb);
                }
            }
        }
        classes.push(group);
        classId++;
    }

    return { eqMap, classes };
}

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

console.log('Running TarifTol.id Automated Accuracy & Integrity Suite...\n');

const network = JSON.parse(fs.readFileSync(NETWORK_PATH, 'utf8'));
const graph = TollGraph.fromNetwork(network);

// --- 1. SCHEMA, SYNC & DATA INTEGRITY ---
test('data/tariff_data.js matches data/toll_network.json', () => {
    const sandbox = { window: {} };
    vm.runInNewContext(fs.readFileSync(TARIFF_JS_PATH, 'utf8'), sandbox);
    assert.deepStrictEqual(
        JSON.parse(JSON.stringify(sandbox.window.tollNetwork)),
        network
    );
});

test('All web files match app/src/main/assets/ MD5 hashes', () => {
    const synced = ['index.html', 'style.css', 'app.js', 'toll_graph.js', 'privacy.html', 'data/tariff_data.js'];
    for (const rel of synced) {
        const rootFile = path.join(ROOT, rel);
        const assetFile = path.join(ANDROID_ASSETS_DIR, rel);
        assert.ok(fs.existsSync(assetFile), `Missing Android asset: ${rel}`);
        assert.strictEqual(md5File(rootFile), md5File(assetFile), `Asset out of sync: ${rel}`);
    }
});

test('getPublicGates() exposes no hidden __hub__ nodes and contains Bali Mandara & Ujung Pandang', () => {
    const gates = graph.getPublicGates();
    assert.ok(gates.length >= 150, `Expected >= 150 gates, got ${gates.length}`);
    for (const g of gates) {
        assert.ok(!g.name.startsWith('__hub__'), `Hidden hub leaked: ${g.name}`);
        assert.ok(g.name.trim().length > 0, 'Empty gate name found');
    }
    const names = new Set(gates.map((g) => g.name));
    assert.ok(names.has('Nusa Dua'), 'Missing Bali Mandara gate Nusa Dua');
    assert.ok(names.has('Ngurah Rai'), 'Missing Bali Mandara gate Ngurah Rai');
    assert.ok(names.has('Benoa'), 'Missing Bali Mandara gate Benoa');
    assert.ok(names.has('Ujung Pandang (Makassar Kota)'), 'Missing Ujung Pandang gate');
});

test('Every non-junction edge has strictly positive & monotonic Gol I..V rates', () => {
    for (const [from, edges] of graph.adj.entries()) {
        for (const edge of edges) {
            if (edge.kind === 'junction') {
                for (const k of RATE_KEYS) assert.strictEqual(edge.rates[k], 0);
            } else {
                let prev = 0;
                for (const k of RATE_KEYS) {
                    assert.ok(edge.rates[k] > 0, `Non-positive rate ${k} on ${from} -> ${edge.node}`);
                    assert.ok(edge.rates[k] >= prev, `Non-monotonic rate on ${from} -> ${edge.node}`);
                    prev = edge.rates[k];
                }
            }
        }
    }
});

test('Junction equivalence classes are small physical interchanges (size <= 3)', () => {
    const { classes } = buildJunctionEquivalenceClasses(network);
    assert.ok(classes.length > 0, 'Expected declared junctions');
    for (const group of classes) {
        assert.ok(group.length <= 3, `Junction chain too large (${group.length}): ${group.join(' <-> ')}`);
    }
});

// --- 2. EXHAUSTIVE ZERO-COST SHORTCUT REGRESSION ---
test('Exhaustive check: NO unintended Rp 0 shortest path between distinct public gates', () => {
    const { eqMap } = buildJunctionEquivalenceClasses(network);
    const clusters = graph.getClusters();
    let checkedPairs = 0;

    for (const cluster of clusters) {
        for (let i = 0; i < cluster.length; i++) {
            for (let j = i + 1; j < cluster.length; j++) {
                const a = cluster[i];
                const b = cluster[j];
                const res = graph.getShortestPath(a, b);
                assert.ok(res && !res.error, `Expected path within cluster for ${a} -> ${b}`);
                checkedPairs++;

                const sameJunctionGroup = eqMap.has(a) && eqMap.get(a) === eqMap.get(b);
                if (res.totalRates['Gol I'] === 0) {
                    assert.ok(
                        sameJunctionGroup,
                        `Unintended Rp 0 shortcut detected between "${a}" and "${b}" (path: ${res.path.join(' -> ')})`
                    );
                }
            }
        }
    }
    assert.ok(checkedPairs > 5000, `Expected > 5000 intra-cluster pairs checked, got ${checkedPairs}`);
});

// --- 3. 38 POPULAR ROUTE SPOT-CHECKS ---
const routeChecks = [
    // Jabodetabek
    { from: 'Cawang', to: 'Pluit', gol1: 11000, gol2: 16500, gol4: 19000 },
    { from: 'Cawang', to: 'Ciawi', gol1: 7500, gol2: 12000, gol4: 17000 },
    { from: 'Cawang', to: 'Cimanggis', gol1: 7500, gol2: 12000, gol4: 17000 },
    { from: 'Cawang', to: 'Sentul Selatan', gol1: 7500, gol2: 12000, gol4: 17000 },
    { from: 'Cawang', to: 'Bandara Soekarno-Hatta', gol1: 19500, gol2: 28000, gol4: 31500 },
    { from: 'Pluit', to: 'Bandara Soekarno-Hatta', gol1: 8500, gol2: 11500, gol4: 12500 },
    { from: 'Pondok Pinang', to: 'Rorotan', gol1: 17000, gol2: 25000, gol4: 33500 },
    { from: 'Cawang', to: 'Simpang Semplak', gol1: 22500, gol2: 34500, gol4: 47000 },
    { from: 'Cawang', to: 'Limo', gol1: 22500, gol2: 35000, gol4: 47500 },
    { from: 'Jakarta IC', to: 'Cibitung', gol1: 9500, gol2: 14000, gol4: 19000 },
    { from: 'Jakarta IC', to: 'Karawang Barat', gol1: 16500, gol2: 24500, gol4: 32500 },
    { from: 'Jakarta IC', to: 'Cikampek', gol1: 27000, gol2: 40500, gol4: 54000 },

    // Jakarta - Bandung
    { from: 'Sadang', to: 'SS Padalarang', gol1: 37000, gol2: 62500, gol4: 90500 },
    { from: 'Padalarang', to: 'Cileunyi', gol1: 10000, gol2: 17500, gol4: 23500 },
    { from: 'Jakarta IC', to: 'Pasteur', gol1: 75500, gol2: 122500, gol4: 172500 },
    { from: 'Jakarta IC', to: 'Cileunyi', gol1: 82500, gol2: 135000, gol4: 189000 },
    { from: 'Jakarta IC', to: 'Soreang', gol1: 85500, gol2: 138500, gol4: 192500 },

    // Trans Jawa & Star-Topology Regression
    { from: 'Cikupa', to: 'Merak', gol1: 58000, gol2: 91000, gol4: 117500 },
    { from: 'Balaraja Timur', to: 'Serang Timur', gol1: 31500, gol2: 49500, gol4: 64000 },
    { from: 'Merak', to: 'Cikampek', gol1: 104500, gol2: 160500, gol4: 207000 },
    { from: 'Kalijati', to: 'Subang', gol1: 17000, gol2: 28000, gol4: 35000 },
    { from: 'Subang', to: 'Palimanan', gol1: 84000, gol2: 138500, gol4: 174000 },
    { from: 'Cikampek Utama', to: 'Palimanan', gol1: 132000, gol2: 217500, gol4: 273000 },
    { from: 'Semarang/Kalikangkung', to: 'Banyumanik', gol1: 6000, gol2: 9000, gol4: 12000 },
    { from: 'Ungaran', to: 'Salatiga', gol1: 36500, gol2: 54500, gol4: 72500 },
    { from: 'Jakarta IC', to: 'Warugunung', gol1: 929500, gol2: 1432500, gol4: 1894500 },
    { from: 'Bandar', to: 'Warugunung', gol1: 98500, gol2: 163500, gol4: 217500 },
    { from: 'Bandar', to: 'Jombang', gol1: 20000, gol2: 33500, gol4: 40000 },
    { from: 'Bandar', to: 'Mojokerto Barat', gol1: 47000, gol2: 79000, gol4: 94000 },
    { from: 'Warugunung', to: 'Driyorejo', gol1: 15000, gol2: 24500, gol4: 37000 },
    { from: 'Gempol', to: 'Grati', gol1: 48500, gol2: 73000, gol4: 97000 },
    { from: 'Grati', to: 'Gending', gol1: 52000, gol2: 78000, gol4: 104000 },
    { from: 'Dupak', to: 'Waru', gol1: 6000, gol2: 9000, gol4: 12000 },
    { from: 'Porong', to: 'Kejapanan', gol1: 6000, gol2: 9000, gol4: 12000 },
    { from: 'Gempol', to: 'Pandaan', gol1: 14500, gol2: 23500, gol4: 29500 },
    { from: 'Waru', to: 'Malang', gol1: 72000, gol2: 111000, gol4: 145500 },
    { from: 'Junction Walantaka', to: 'SS Cikeusal', gol1: 13000, gol2: 19000, gol4: 25500 },

    // Bali, Sumatera, Sulawesi, Kalimantan
    { from: 'Nusa Dua', to: 'Ngurah Rai', gol1: 14000, gol2: 21000, gol4: 28000 },
    { from: 'Nusa Dua', to: 'Benoa', gol1: 14000, gol2: 21000, gol4: 28000 },
    { from: 'Bakauheni Selatan', to: 'Palembang', gol1: 495000, gol2: 743000, gol4: 990500 },
    { from: 'Belawan', to: 'Tebing Tinggi', gol1: 69000, gol2: 105500, gol4: 143000 },
    { from: 'Ujung Pandang (Makassar Kota)', to: 'Mandai', gol1: 22000, gol2: 34500, gol4: 49000 },
    { from: 'Manado', to: 'Bitung', gol1: 49000, gol2: 74000, gol4: 98500 },
    { from: 'Manggar', to: 'Simpang Jembatan Mahkota 2', gol1: 146500, gol2: 219500, gol4: 293500 }
];

for (const tc of routeChecks) {
    test(`Route ${tc.from} -> ${tc.to} == Rp ${tc.gol1}`, () => {
        const res = graph.getShortestPath(tc.from, tc.to);
        assert.ok(res && !res.error, `Expected valid route for ${tc.from} -> ${tc.to}`);
        assert.strictEqual(res.totalRates['Gol I'], tc.gol1, 'Gol I mismatch');
        assert.strictEqual(res.totalRates['Gol II'], tc.gol2, 'Gol II mismatch');
        assert.strictEqual(res.totalRates['Gol III'], tc.gol2, 'Gol III mismatch');
        assert.strictEqual(res.totalRates['Gol IV'], tc.gol4, 'Gol IV mismatch');
        assert.strictEqual(res.totalRates['Gol V'], tc.gol4, 'Gol V mismatch');

        // Verify breakdown sums match totalRates and no hidden hubs leaked
        assert.ok(res.breakdown.length >= 1, 'Breakdown should not be empty');
        const breakdownSum = res.breakdown.reduce((acc, b) => acc + b.rates['Gol I'], 0);
        assert.strictEqual(breakdownSum, tc.gol1, 'Breakdown sum must equal total Gol I');
        for (const node of res.path) {
            assert.ok(!node.startsWith('__hub__'), `Hidden hub leaked into path: ${node}`);
        }

        // Verify bidirectional symmetry
        const rev = graph.getShortestPath(tc.to, tc.from);
        assert.ok(rev && !rev.error, `Expected reverse route for ${tc.to} -> ${tc.from}`);
        assert.strictEqual(rev.totalRates['Gol I'], tc.gol1, 'Reverse Gol I symmetry mismatch');
    });
}

// --- 4. EDGE CASES & ISOLATION ---
test('Open-system self-loop works for Bandara Soetta & Bali Mandara', () => {
    const soetta = graph.getShortestPath('Bandara Soekarno-Hatta', 'Bandara Soekarno-Hatta');
    assert.strictEqual(soetta.totalRates['Gol I'], 8500);
    const bali = graph.getShortestPath('Nusa Dua', 'Nusa Dua');
    assert.strictEqual(bali.totalRates['Gol I'], 14000);
});

test('Closed-system same gate returns SAME_GATE error', () => {
    const same = graph.getShortestPath('Subang', 'Subang');
    assert.deepStrictEqual(same, { error: 'SAME_GATE' });
});

test('Cross-island routes return null (Java <-> Sumatera / Bali)', () => {
    assert.strictEqual(graph.getShortestPath('Jakarta IC', 'Bakauheni Selatan'), null);
    assert.strictEqual(graph.getShortestPath('Jakarta IC', 'Nusa Dua'), null);
    assert.strictEqual(graph.getShortestPath('Palembang', 'Manggar'), null);
});

// --- 5. BROWSER SCRIPT LOAD SMOKE TEST ---
test('Browser script load order (data/tariff_data.js -> toll_graph.js -> app.js) initializes cleanly', () => {
    const mockEls = {};
    const makeEl = (id) => {
        if (!mockEls[id]) {
            mockEls[id] = {
                id,
                textContent: '',
                innerText: '',
                innerHTML: '',
                value: '',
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
        }
        return mockEls[id];
    };

    const sandbox = {
        console,
        Intl,
        setTimeout,
        document: {
            body: { style: {} },
            documentElement: { style: {} },
            getElementById: makeEl,
            querySelector: () => makeEl('__container'),
            createElement: () => makeEl(`__dyn_${Math.random()}`)
        }
    };
    sandbox.window = sandbox;

    const ctx = vm.createContext(sandbox);
    vm.runInContext(fs.readFileSync(TARIFF_JS_PATH, 'utf8'), ctx);
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'toll_graph.js'), 'utf8'), ctx);
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8'), ctx);

    assert.strictEqual(vm.runInContext('Boolean(graph)', ctx), true, 'graph should be initialized');
    assert.ok(vm.runInContext('publicGates.length', ctx) >= 150, 'publicGates should be populated');
    assert.ok(
        mockEls['data-version-note'].textContent.includes('2026-03-10'),
        'data-version-note should display metadata lastUpdated'
    );

    // Simulate selecting origin & destination via UI handlers
    sandbox.openSearchModal('origin');
    sandbox.selectGate('Jakarta IC');
    sandbox.openSearchModal('destination');
    sandbox.selectGate('Cileunyi');

    assert.strictEqual(mockEls['price-gol-1'].textContent, '82.500');
    assert.strictEqual(mockEls['price-gol-2'].textContent, 'Rp 135.000');
    assert.ok(!mockEls['result-area'].classList.contains('hidden'));
    assert.ok(!mockEls['route-breakdown'].classList.contains('hidden'));
});

// --- 6. GEO COORDINATES & KM DISTANCE INTEGRITY ---
function haversineKm(a, b) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const sLat = Math.sin(dLat / 2);
    const sLng = Math.sin(dLng / 2);
    const h = sLat * sLat + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sLng * sLng;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

test('Every public gate has valid Indonesian gateCoords { lat, lng }', () => {
    const gates = graph.getPublicGates();
    assert.ok(network.gateCoords && typeof network.gateCoords === 'object', 'Missing gateCoords map');
    for (const g of gates) {
        const coord = network.gateCoords[g.name];
        assert.ok(coord && typeof coord === 'object', `Missing gateCoords for "${g.name}"`);
        assert.ok(Number.isFinite(coord.lat) && coord.lat >= -11 && coord.lat <= 6, `Invalid lat for "${g.name}": ${coord.lat}`);
        assert.ok(Number.isFinite(coord.lng) && coord.lng >= 95 && coord.lng <= 141, `Invalid lng for "${g.name}": ${coord.lng}`);
    }
});

test('All declared junctions connect gates within 15 km physical proximity', () => {
    for (const [a, b] of network.junctions || []) {
        const ca = network.gateCoords[a];
        const cb = network.gateCoords[b];
        const dist = haversineKm(ca, cb);
        assert.ok(dist <= 15, `Junction ${a} <-> ${b} too far (${dist.toFixed(1)} km)`);
    }
});

test('All closedCorridors have monotonically increasing km distances and pointToPointSegments have km > 0', () => {
    for (const cor of network.closedCorridors || []) {
        const stops = cor.cumulativeStops || [];
        assert.strictEqual(stops[0].km, 0, `Corridor ${cor.id} first stop km must be 0`);
        let prev = 0;
        for (let i = 1; i < stops.length; i++) {
            const k = stops[i].km;
            assert.ok(typeof k === 'number' && Number.isFinite(k) && k > prev, `Non-increasing km in ${cor.id} at ${stops[i].gate}`);
            prev = k;
        }
    }
    for (const seg of network.pointToPointSegments || []) {
        assert.ok(typeof seg.km === 'number' && Number.isFinite(seg.km) && seg.km > 0, `Invalid km on P2P segment ${seg.id}`);
    }
});

console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
