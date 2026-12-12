'use strict';

const fs = require('fs');
const path = require('path');
const { TollGraph } = require('../toll_graph.js');

const ROOT = path.resolve(__dirname, '..');
const NETWORK_PATH = path.join(ROOT, 'data', 'toll_network.json');
const GEO_CACHE_PATH = '/tmp/tariftol-geo-cache.json';
const OSRM_CACHE_PATH = '/tmp/tariftol-osrm-cache.json';
const USER_AGENT = 'TarifTol-DataBuilder/1.0 (https://github.com/monliev/cek-tarif-tol)';

// Indonesia bounding box
const ID_BOUNDS = { minLat: -11.0, maxLat: 6.0, minLng: 95.0, maxLng: 141.0 };

// Strict region bounding boxes [minLng, minLat, maxLng, maxLat]
const REGION_BBOX = {
    Jabodetabek: [106.45, -6.75, 107.25, -6.00],
    Banten: [105.80, -6.60, 106.65, -5.85],
    'Jawa Barat': [106.70, -7.25, 108.60, -6.20],
    'Jawa Tengah': [108.70, -7.85, 111.35, -6.40],
    'Jawa Tengah / DIY': [110.00, -8.10, 111.20, -7.25],
    'Jawa Timur': [111.10, -8.40, 114.60, -6.80],
    'Trans Jawa': [105.80, -8.30, 114.60, -5.85],
    'Trans Sumatera': [95.00, -6.00, 106.20, 5.80],
    Bali: [114.40, -8.90, 115.75, -8.00],
    Kalimantan: [108.80, -4.20, 119.00, 4.50],
    Sulawesi: [118.50, -5.80, 125.50, 2.00]
};

const REGION_HINT = {
    Jabodetabek: 'Jakarta Indonesia',
    Banten: 'Banten Indonesia',
    'Jawa Barat': 'Jawa Barat Indonesia',
    'Jawa Tengah': 'Jawa Tengah Indonesia',
    'Jawa Tengah / DIY': 'Jawa Tengah Yogyakarta Indonesia',
    'Jawa Timur': 'Jawa Timur Indonesia',
    'Trans Jawa': 'Jawa Indonesia',
    'Trans Sumatera': 'Sumatera Indonesia',
    Bali: 'Bali Indonesia',
    Kalimantan: 'Kalimantan Timur Indonesia',
    Sulawesi: 'Sulawesi Indonesia'
};

// Curated coordinates for junctions, compound gate names, airports, and tricky OSM matches
const KNOWN_OVERRIDES = {
    'Ancol Timur': { lat: -6.1228, lng: 106.8505 },
    'Antasari': { lat: -6.2981, lng: 106.8037 },
    'Bakauheni Selatan': { lat: -5.8555, lng: 105.7519 },
    'Balaraja Barat': { lat: -6.1972, lng: 106.4258 },
    'Balaraja Timur': { lat: -6.2022, lng: 106.4694 },
    'Bandar': { lat: -7.5714, lng: 112.1422 },
    'Bandara Juanda': { lat: -7.3766, lng: 112.7834 },
    'Bandara Soekarno-Hatta': { lat: -6.1157, lng: 106.6894 },
    'Bangkinang': { lat: 0.3396, lng: 101.0247 },
    'Baros': { lat: -6.8906, lng: 107.5396 },
    'Batang/Pasekaran': { lat: -6.9255, lng: 109.7574 },
    'Benoa': { lat: -8.7469, lng: 115.2094 },
    'Bitung': { lat: -6.2248, lng: 106.5653 },
    'Blang Bintang': { lat: 5.5177, lng: 95.4177 },
    'Bogor': { lat: -6.5976, lng: 106.8091 },
    'Buah Batu': { lat: -6.9669, lng: 107.6382 },
    'Cawang': { lat: -6.2452, lng: 106.8732 },
    'CBD BSD': { lat: -6.3064, lng: 106.6391 },
    'Ciawi': { lat: -6.6531, lng: 106.8462 },
    'Cibitung': { lat: -6.2719, lng: 107.0906 },
    'Cikampek': { lat: -6.4184, lng: 107.4483 },
    'Cikampek Utama': { lat: -6.4193, lng: 107.4601 },
    'Cikande': { lat: -6.1782, lng: 106.3514 },
    'Cikunir': { lat: -6.2588, lng: 106.9574 },
    'Cikupa': { lat: -6.2121, lng: 106.5194 },
    'Cilegon Barat': { lat: -5.9985, lng: 106.0172 },
    'Cilegon Timur': { lat: -6.0268, lng: 106.0772 },
    'Cilincing': { lat: -6.1182, lng: 106.9421 },
    'Cisalak': { lat: -6.3849, lng: 106.8657 },
    'Dupak': { lat: -7.2439, lng: 112.7115 },
    'Gabus': { lat: -6.1984, lng: 107.0581 },
    'Gempol': { lat: -7.5542, lng: 112.6952 },
    'Gending': { lat: -7.7918, lng: 113.3108 },
    'Grati': { lat: -7.7219, lng: 113.0258 },
    'IC Caruban': { lat: -7.5472, lng: 111.6531 },
    'IC Indrapura': { lat: 3.2856, lng: 99.3738 },
    'IC Madiun': { lat: -7.5818, lng: 111.5318 },
    'IC Nganjuk': { lat: -7.5806, lng: 111.9082 },
    'IC Tebing Tinggi': { lat: 3.3189, lng: 99.1394 },
    'Indrapura': { lat: 3.2856, lng: 99.3738 },
    'Jakarta IC': { lat: -6.2471, lng: 106.8794 },
    'Jaka Sampurna': { lat: -6.2484, lng: 106.9686 },
    'Jatiluhur': { lat: -6.5299, lng: 107.4242 },
    'JC Benda': { lat: -6.1128, lng: 106.6889 },
    'Jembatan Tallo': { lat: -5.1184, lng: 119.4494 },
    'Junction Indrapura': { lat: 3.2896, lng: 99.3782 },
    'Junction Walantaka': { lat: -6.1536, lng: 106.2116 },
    'Kalikangkung': { lat: -6.9936, lng: 110.3156 },
    'Kanci': { lat: -6.7745, lng: 108.6094 },
    'Karang Tengah': { lat: -6.2007, lng: 106.7166 },
    'Kartasura': { lat: -7.5413, lng: 110.7289 },
    'Kayu Agung': { lat: -3.3778, lng: 104.8358 },
    'Kebon Bawang': { lat: -6.1169, lng: 106.8891 },
    'Kejapanan': { lat: -7.5515, lng: 112.6951 },
    'Kelapa Gading': { lat: -6.1654, lng: 106.8981 },
    'Kertosono': { lat: -7.5718, lng: 112.1195 },
    'Kopo': { lat: -6.9598, lng: 107.5844 },
    'Kramasan': { lat: -3.0389, lng: 104.7397 },
    'Lebani Gresik': { lat: -7.3679, lng: 112.5673 },
    'Limo': { lat: -6.3738, lng: 106.7745 },
    'Mandai': { lat: -5.0725, lng: 119.5382 },
    'Manggar': { lat: -1.2131, lng: 116.9591 },
    'Merak': { lat: -5.9325, lng: 106.0005 },
    'Mojokerto': { lat: -7.4348, lng: 112.4375 },
    'Mojokerto Barat': { lat: -7.4397, lng: 112.3935 },
    'Nagrak': { lat: -6.3752, lng: 106.9531 },
    'Ngawi': { lat: -7.4281, lng: 111.4314 },
    'Ngawi (Klitik)': { lat: -7.4292, lng: 111.4322 },
    'Ngurah Rai': { lat: -8.7458, lng: 115.1828 },
    'Nusa Dua': { lat: -8.7916, lng: 115.2072 },
    'Padalarang': { lat: -6.8473, lng: 107.4735 },
    'Pakis': { lat: -7.9571, lng: 112.6974 },
    'Palembang': { lat: -3.0332, lng: 104.7454 },
    'Palimanan': { lat: -6.6976, lng: 108.4311 },
    'Pamulutan': { lat: -3.1333, lng: 104.7376 },
    'Pasir Koja': { lat: -6.9504, lng: 107.5681 },
    'Pasteur': { lat: -6.8902, lng: 107.5809 },
    'Pasuruan': { lat: -7.6694, lng: 112.9059 },
    'Pekanbaru': { lat: 0.5855, lng: 101.4112 },
    'Pluit': { lat: -6.1266, lng: 106.7915 },
    'Pondok Aren': { lat: -6.2719, lng: 106.7279 },
    'Pondok Gede': { lat: -6.2591, lng: 106.9255 },
    'Pondok Pinang': { lat: -6.2848, lng: 106.7745 },
    'Porong': { lat: -7.5236, lng: 112.6976 },
    'Prambanan': { lat: -7.7525, lng: 110.5061 },
    'Probolinggo Timur': { lat: -7.8261, lng: 113.2261 },
    'Pulogebang': { lat: -6.2089, lng: 106.9519 },
    'Purwodadi': { lat: -7.7989, lng: 112.7429 },
    'Rorotan': { lat: -6.1394, lng: 106.9542 },
    'Sadang': { lat: -6.4959, lng: 107.4694 },
    'Sawangan': { lat: -6.3976, lng: 106.7834 },
    'Semanggi': { lat: -6.2202, lng: 106.8142 },
    'Semarang Kota': { lat: -6.9935, lng: 110.4222 },
    'Semarang/Kalikangkung': { lat: -6.9934, lng: 110.3168 },
    'Sentul Barat': { lat: -6.5494, lng: 106.8359 },
    'Sentul Selatan': { lat: -6.5646, lng: 106.8458 },
    'Serang Barat': { lat: -6.0919, lng: 106.1408 },
    'Serang Timur': { lat: -6.1167, lng: 106.1835 },
    'Serpong': { lat: -6.3069, lng: 106.6789 },
    'Simpang Jembatan Mahkota 2': { lat: -0.5471, lng: 117.1636 },
    'Simpang Semplak': { lat: -6.5476, lng: 106.7629 },
    'Singosari': { lat: -7.9056, lng: 112.6812 },
    'SS Ciawi': { lat: -6.6584, lng: 106.8456 },
    'SS Cikeas': { lat: -6.3821, lng: 106.9585 },
    'SS Cikeusal': { lat: -6.2356, lng: 106.2156 },
    'SS Dawuan': { lat: -6.4218, lng: 107.4561 },
    'SS Padalarang': { lat: -6.8427, lng: 107.4796 },
    'SS Rangkasbitung': { lat: -6.3452, lng: 106.2371 },
    'SS Tanjung Teja': { lat: -6.2981, lng: 106.2211 },
    'SS Walantaka': { lat: -6.1536, lng: 106.2116 },
    'SS Waru': { lat: -7.3504, lng: 112.7279 },
    'SS Wringinanom': { lat: -7.3765, lng: 112.5492 },
    'Taman Mini': { lat: -6.2948, lng: 106.8809 },
    'Tanah Tinggi': { lat: -6.1687, lng: 106.6479 },
    'Tangerang': { lat: -6.2208, lng: 106.6311 },
    'Tanjung Mulia': { lat: 3.6352, lng: 98.6689 },
    'Tanjung Priok': { lat: -6.1204, lng: 106.8789 },
    'Tegal Timur': { lat: -6.9061, lng: 109.1678 },
    'Telaga Asih': { lat: -6.2654, lng: 107.0938 },
    'Terbanggi Besar': { lat: -4.8726, lng: 105.2229 },
    'Tomang': { lat: -6.1823, lng: 106.7942 },
    'Tongas': { lat: -7.7378, lng: 113.1169 },
    'Ujung Pandang (Makassar Kota)': { lat: -5.1268, lng: 119.4196 },
    'Ulujami': { lat: -6.2591, lng: 106.7621 },
    'Waru': { lat: -7.3497, lng: 112.7289 },
    'Warugunung': { lat: -7.3352, lng: 112.6626 }
};

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function round4(val) {
    return Math.round(val * 10000) / 10000;
}

function round1(val) {
    return Math.round(val * 10) / 10;
}

function haversineKm(a, b) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const sinLat = Math.sin(dLat / 2);
    const sinLng = Math.sin(dLng / 2);
    const h = sinLat * sinLat + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function inBounds(coord, bbox) {
    if (!coord || !Number.isFinite(coord.lat) || !Number.isFinite(coord.lng)) return false;
    if (
        coord.lat < ID_BOUNDS.minLat ||
        coord.lat > ID_BOUNDS.maxLat ||
        coord.lng < ID_BOUNDS.minLng ||
        coord.lng > ID_BOUNDS.maxLng
    ) {
        return false;
    }
    if (!bbox) return true;
    const [minLng, minLat, maxLng, maxLat] = bbox;
    return coord.lng >= minLng && coord.lng <= maxLng && coord.lat >= minLat && coord.lat <= maxLat;
}

function loadJsonCache(filePath) {
    try {
        if (fs.existsSync(filePath)) {
            return JSON.parse(fs.readFileSync(filePath, 'utf8'));
        }
    } catch (_) {
        // Ignore corrupt temp cache
    }
    return {};
}

function saveJsonCache(filePath, cacheObj) {
    fs.writeFileSync(filePath, JSON.stringify(cacheObj, null, 2), 'utf8');
}

async function fetchJson(url) {
    const res = await fetch(url, {
        headers: {
            'User-Agent': USER_AGENT,
            Accept: 'application/json'
        },
        signal: AbortSignal.timeout(15000)
    });
    if (!res.ok) {
        throw new Error(`HTTP ${res.status} from ${url}`);
    }
    return res.json();
}

async function lookupNominatim(query, bbox, cache, bounded) {
    const mode = bounded && bbox ? 'b' : 'u';
    const cacheKey = `nom:${mode}:${query}:${bbox ? bbox.join(',') : 'id'}`;
    if (cache[cacheKey] !== undefined) return cache[cacheKey];

    const params = new URLSearchParams({
        q: query,
        countrycodes: 'id',
        format: 'json',
        limit: '5'
    });
    if (bounded && bbox) {
        const [minLng, minLat, maxLng, maxLat] = bbox;
        params.set('viewbox', `${minLng},${maxLat},${maxLng},${minLat}`);
        params.set('bounded', '1');
    }
    const url = `https://nominatim.openstreetmap.org/search?${params.toString()}`;
    await sleep(1100);

    try {
        const rows = await fetchJson(url);
        let best = null;
        for (const row of Array.isArray(rows) ? rows : []) {
            const lat = parseFloat(row.lat);
            const lng = parseFloat(row.lon);
            const candidate = { lat, lng };
            if (inBounds(candidate, bbox)) {
                best = {
                    lat: round4(lat),
                    lng: round4(lng),
                    source: 'nominatim',
                    label: row.display_name || ''
                };
                break;
            }
        }
        cache[cacheKey] = best;
        saveJsonCache(GEO_CACHE_PATH, cache);
        return best;
    } catch (err) {
        console.warn(`  [nominatim warn] ${query}: ${err.message}`);
        return null;
    }
}

async function resolveGateCoord(gateInfo, cache, state) {
    const name = gateInfo.name;
    if (KNOWN_OVERRIDES[name]) {
        return { ...KNOWN_OVERRIDES[name], source: 'curated' };
    }

    state.nomCount++;
    if (state.nomCount % 15 === 0) {
        console.log(`  [${state.nomCount} Nominatim lookups completed, latest: ${name}]`);
    }

    const bbox = REGION_BBOX[gateInfo.region] || REGION_BBOX['Trans Jawa'];
    const hint = REGION_HINT[gateInfo.region] || 'Indonesia';
    const cleanName = name.replace(/^(IC|SS|JC)\s+/i, '').trim();

    const primaryQuery = `${cleanName}, ${hint}`;
    let hit = await lookupNominatim(primaryQuery, bbox, cache, true);
    if (hit) return hit;

    hit = await lookupNominatim(primaryQuery, bbox, cache, false);
    if (hit) return hit;

    if (gateInfo.alias) {
        const aliasQuery = `${gateInfo.alias.split('/')[0].trim()}, Indonesia`;
        hit = await lookupNominatim(aliasQuery, bbox, cache, false);
        if (hit) return hit;
    }

    return null;
}

async function getOsrmDistanceKm(fromCoord, toCoord, osrmCache) {
    const key = `${fromCoord.lng},${fromCoord.lat};${toCoord.lng},${toCoord.lat}`;
    if (osrmCache[key] !== undefined) return osrmCache[key];

    await sleep(220);
    const url = `https://router.project-osrm.org/route/v1/driving/${key}?overview=false`;
    try {
        const data = await fetchJson(url);
        if (data.code === 'Ok' && Array.isArray(data.routes) && data.routes.length > 0) {
            const km = round1(data.routes[0].distance / 1000);
            osrmCache[key] = km;
            saveJsonCache(OSRM_CACHE_PATH, osrmCache);
            return km;
        }
    } catch (err) {
        console.warn(`  [osrm warn] ${key}: ${err.message}`);
    }
    return null;
}

async function main() {
    const network = JSON.parse(fs.readFileSync(NETWORK_PATH, 'utf8'));
    const graph = TollGraph.fromNetwork(network);
    const publicGates = graph.getPublicGates();

    const geoCache = loadJsonCache(GEO_CACHE_PATH);
    const osrmCache = loadJsonCache(OSRM_CACHE_PATH);

    const gateCoords = {};
    const unresolved = [];
    const outOfRegion = [];

    console.log(`Resolving coordinates for ${publicGates.length} public gates...\n`);
    const lookupState = { nomCount: 0 };
    for (const gateInfo of publicGates) {
        const hit = await resolveGateCoord(gateInfo, geoCache, lookupState);
        if (!hit) {
            unresolved.push(gateInfo);
            continue;
        }
        const bbox = REGION_BBOX[gateInfo.region];
        if (!inBounds(hit, bbox)) {
            outOfRegion.push({ gate: gateInfo.name, region: gateInfo.region, hit });
        }
        gateCoords[gateInfo.name] = {
            lat: round4(hit.lat),
            lng: round4(hit.lng)
        };
    }

    // Validate junction distances (<= 15 km)
    const badJunctions = [];
    for (const [a, b] of network.junctions || []) {
        const ca = gateCoords[a];
        const cb = gateCoords[b];
        if (ca && cb) {
            const d = haversineKm(ca, cb);
            if (d > 15) {
                badJunctions.push({ a, b, km: round1(d) });
            }
        }
    }

    // Validate corridor hop plausibilities before OSRM
    const suspiciousHops = [];
    for (const cor of network.closedCorridors || []) {
        const stops = cor.cumulativeStops || [];
        for (let i = 0; i < stops.length - 1; i++) {
            const ca = gateCoords[stops[i].gate];
            const cb = gateCoords[stops[i + 1].gate];
            if (ca && cb) {
                const d = haversineKm(ca, cb);
                if (d < 0.3 || d > 150) {
                    suspiciousHops.push({ corridor: cor.id, from: stops[i].gate, to: stops[i + 1].gate, km: round1(d) });
                }
            }
        }
    }

    // Validate P2P plausibilities (skip intentional shared-name Bitung on manado-bitung)
    const suspiciousP2P = [];
    for (const seg of network.pointToPointSegments || []) {
        if (seg.id === 'manado-bitung') continue;
        const ca = gateCoords[seg.from];
        const cb = gateCoords[seg.to];
        if (ca && cb) {
            const d = haversineKm(ca, cb);
            if (d < 0.5 || d > 250) {
                suspiciousP2P.push({ id: seg.id, from: seg.from, to: seg.to, km: round1(d) });
            }
        }
    }

    if (unresolved.length || outOfRegion.length || badJunctions.length || suspiciousHops.length || suspiciousP2P.length) {
        console.log('=== VALIDATION ISSUES FOUND ===');
        if (unresolved.length) console.log('Unresolved gates:', unresolved.map((g) => `${g.name} [${g.region}]`));
        if (outOfRegion.length) console.log('Out of region:', outOfRegion);
        if (badJunctions.length) console.log('Bad junctions (>15km):', badJunctions);
        if (suspiciousHops.length) console.log('Suspicious corridor hops:', suspiciousHops);
        if (suspiciousP2P.length) console.log('Suspicious P2P segments:', suspiciousP2P);
        if (unresolved.length > 0 || badJunctions.length > 0 || suspiciousHops.length > 0 || suspiciousP2P.length > 0) {
            process.exitCode = 1;
            return;
        }
    }

    console.log(`All ${Object.keys(gateCoords).length}/${publicGates.length} gates resolved & validated!`);
    console.log('Computing OSRM highway distances (km)...\n');

    let osrmFallbacks = 0;
    for (const cor of network.closedCorridors || []) {
        const stops = cor.cumulativeStops || [];
        let cumKm = 0;
        stops[0].km = 0;
        for (let i = 0; i < stops.length - 1; i++) {
            const ca = gateCoords[stops[i].gate];
            const cb = gateCoords[stops[i + 1].gate];
            let legKm = await getOsrmDistanceKm(ca, cb, osrmCache);
            if (legKm === null || legKm <= 0) {
                legKm = Math.max(0.5, round1(haversineKm(ca, cb) * 1.18));
                osrmFallbacks++;
            }
            cumKm = round1(cumKm + Math.max(0.3, legKm));
            stops[i + 1].km = cumKm;
        }
    }

    const BITUNG_SULAWESI = { lat: 1.445, lng: 125.182 };
    for (const seg of network.pointToPointSegments || []) {
        const ca = gateCoords[seg.from];
        const cb = seg.id === 'manado-bitung' ? BITUNG_SULAWESI : gateCoords[seg.to];
        let segKm = await getOsrmDistanceKm(ca, cb, osrmCache);
        if (segKm === null || segKm <= 0) {
            segKm = Math.max(0.8, round1(haversineKm(ca, cb) * 1.18));
            osrmFallbacks++;
        }
        seg.km = Math.max(0.5, segKm);
    }

    // Sort gateCoords alphabetically in Indonesian locale for deterministic diffs
    const sortedCoords = {};
    for (const key of Object.keys(gateCoords).sort((a, b) => a.localeCompare(b, 'id'))) {
        sortedCoords[key] = gateCoords[key];
    }

    const updatedNetwork = {
        metadata: network.metadata,
        gateAliases: network.gateAliases,
        gateCoords: sortedCoords,
        seasonalBanner: network.seasonalBanner,
        openSegments: network.openSegments,
        closedCorridors: network.closedCorridors,
        pointToPointSegments: network.pointToPointSegments,
        junctions: network.junctions
    };

    fs.writeFileSync(NETWORK_PATH, JSON.stringify(updatedNetwork, null, 2) + '\n', 'utf8');
    console.log(`Updated ${path.relative(ROOT, NETWORK_PATH)} successfully.`);
    console.log(`OSRM fallback legs: ${osrmFallbacks}`);
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
