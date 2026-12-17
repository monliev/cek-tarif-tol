'use strict';

const fs = require('fs');
const path = require('path');
const { TollGraph } = require('../toll_graph.js');
const {
    extraWebSeoCss,
    renderWebHeader,
    renderWebFooter,
    renderAppPromoCard,
    renderEditorialNote,
    renderCallCentersSidebarBox,
    renderInteractiveOsmMap,
    renderAffiliateBlock,
    renderCorridorRestAreas,
    renderFaqSection,
    renderPanduanIndex,
    renderGuidePertamaKali,
    renderGuideDaruratDerek,
    renderGuideRestArea,
    renderGuideSaldoEtoll,
    renderGuideHabisBbmEv,
    renderGuideEtleTol,
    renderGuideMbzOneWay,
    renderTentangPage,
    renderKontakPage
} = require('./seo-guides.js');
const {
    collectAllSegments,
    buildSegmentConnections,
    renderRuasDetailPage,
    renderRuasDirectoryPage
} = require('./seo-ruas.js');

const ROOT = path.resolve(__dirname, '..');
const NETWORK_PATH = path.join(ROOT, 'data', 'toll_network.json');
const SITE_CONFIG_PATH = path.join(ROOT, 'data', 'site_config.json');
const REST_AREAS_PATH = path.join(ROOT, 'data', 'rest_areas.json');
const AFFILIATES_PATH = path.join(ROOT, 'data', 'affiliates.json');
const CALL_CENTERS_PATH = path.join(ROOT, 'data', 'call_centers.json');
const GEOMETRIES_PATH = path.join(ROOT, 'data', 'route_geometries.json');
const RUTE_DIR = path.join(ROOT, 'rute');
const RUAS_DIR = path.join(ROOT, 'ruas');
const PANDUAN_DIR = path.join(ROOT, 'panduan');
const SITEMAP_PATH = path.join(ROOT, 'sitemap.xml');
const ROBOTS_PATH = path.join(ROOT, 'robots.txt');
const LLMS_PATH = path.join(ROOT, 'llms.txt');

const SITE_CONFIG = JSON.parse(fs.readFileSync(SITE_CONFIG_PATH, 'utf8'));
const REST_AREAS = JSON.parse(fs.readFileSync(REST_AREAS_PATH, 'utf8'));
const AFFILIATES = JSON.parse(fs.readFileSync(AFFILIATES_PATH, 'utf8'));
const CALL_CENTERS = JSON.parse(fs.readFileSync(CALL_CENTERS_PATH, 'utf8'));
const ROUTE_GEOMETRIES = fs.existsSync(GEOMETRIES_PATH)
    ? JSON.parse(fs.readFileSync(GEOMETRIES_PATH, 'utf8'))
    : { routes: {}, ruas: {} };
const BASE_URL = (process.env.SITE_URL || SITE_CONFIG.siteUrl || 'https://monliev.github.io/cek-tarif-tol').replace(/\/+$/, '');

const CURATED_ROUTES = [
    { slug: 'jakarta-bandung', title: 'Jakarta ke Bandung (Pasteur)', origin: 'Jakarta IC', destination: 'Pasteur', region: 'Jawa Barat' },
    { slug: 'jakarta-cileunyi', title: 'Jakarta ke Cileunyi (Bandung Timur)', origin: 'Jakarta IC', destination: 'Cileunyi', region: 'Jawa Barat' },
    { slug: 'jakarta-soreang', title: 'Jakarta ke Soreang (Bandung Selatan)', origin: 'Jakarta IC', destination: 'Soreang', region: 'Jawa Barat' },
    { slug: 'jakarta-sumedang', title: 'Jakarta ke Sumedang (Paseh / Cisumdawu)', origin: 'Jakarta IC', destination: 'Paseh', region: 'Jawa Barat' },
    { slug: 'jakarta-cikampek', title: 'Jakarta ke Cikampek', origin: 'Jakarta IC', destination: 'Cikampek', region: 'Trans Jawa' },
    { slug: 'jakarta-subang', title: 'Jakarta ke Subang', origin: 'Jakarta IC', destination: 'Subang', region: 'Trans Jawa' },
    { slug: 'jakarta-cirebon', title: 'Jakarta ke Cirebon (Palimanan)', origin: 'Jakarta IC', destination: 'Palimanan', region: 'Trans Jawa' },
    { slug: 'jakarta-brebes', title: 'Jakarta ke Brebes Timur', origin: 'Jakarta IC', destination: 'Brebes Timur', region: 'Trans Jawa' },
    { slug: 'jakarta-tegal', title: 'Jakarta ke Tegal', origin: 'Jakarta IC', destination: 'Tegal Timur', region: 'Trans Jawa' },
    { slug: 'jakarta-pekalongan', title: 'Jakarta ke Pekalongan', origin: 'Jakarta IC', destination: 'Pekalongan', region: 'Trans Jawa' },
    { slug: 'jakarta-semarang', title: 'Jakarta ke Semarang (Kalikangkung)', origin: 'Jakarta IC', destination: 'Semarang/Kalikangkung', region: 'Trans Jawa' },
    { slug: 'jakarta-salatiga', title: 'Jakarta ke Salatiga', origin: 'Jakarta IC', destination: 'Salatiga', region: 'Trans Jawa' },
    { slug: 'jakarta-solo', title: 'Jakarta ke Solo (Kartasura)', origin: 'Jakarta IC', destination: 'Kartasura', region: 'Trans Jawa' },
    { slug: 'jakarta-yogyakarta', title: 'Jakarta ke Yogyakarta (Prambanan)', origin: 'Jakarta IC', destination: 'Prambanan', region: 'Jawa Tengah / DIY' },
    { slug: 'jakarta-madiun', title: 'Jakarta ke Madiun', origin: 'Jakarta IC', destination: 'IC Madiun', region: 'Trans Jawa' },
    { slug: 'jakarta-surabaya', title: 'Jakarta ke Surabaya (Warugunung)', origin: 'Jakarta IC', destination: 'Warugunung', region: 'Trans Jawa' },
    { slug: 'jakarta-malang', title: 'Jakarta ke Malang', origin: 'Jakarta IC', destination: 'Malang', region: 'Jawa Timur' },
    { slug: 'jakarta-probolinggo', title: 'Jakarta ke Probolinggo', origin: 'Jakarta IC', destination: 'Probolinggo Timur', region: 'Trans Jawa' },
    { slug: 'jakarta-merak', title: 'Jakarta (Tomang) ke Merak', origin: 'Tomang', destination: 'Merak', region: 'Trans Jawa' },
    { slug: 'merak-cikampek', title: 'Merak ke Cikampek', origin: 'Merak', destination: 'Cikampek', region: 'Trans Jawa' },
    { slug: 'merak-bandung', title: 'Merak ke Bandung (Pasteur)', origin: 'Merak', destination: 'Pasteur', region: 'Jawa Barat' },
    { slug: 'merak-semarang', title: 'Merak ke Semarang', origin: 'Merak', destination: 'Semarang/Kalikangkung', region: 'Trans Jawa' },
    { slug: 'merak-surabaya', title: 'Merak ke Surabaya', origin: 'Merak', destination: 'Warugunung', region: 'Trans Jawa' },
    { slug: 'semarang-solo', title: 'Semarang (Banyumanik) ke Solo', origin: 'Banyumanik', destination: 'Kartasura', region: 'Trans Jawa' },
    { slug: 'semarang-yogyakarta', title: 'Semarang ke Yogyakarta (Prambanan)', origin: 'Banyumanik', destination: 'Prambanan', region: 'Jawa Tengah / DIY' },
    { slug: 'semarang-surabaya', title: 'Semarang ke Surabaya', origin: 'Banyumanik', destination: 'Warugunung', region: 'Trans Jawa' },
    { slug: 'solo-surabaya', title: 'Solo ke Surabaya', origin: 'Kartasura', destination: 'Warugunung', region: 'Trans Jawa' },
    { slug: 'bandar-surabaya', title: 'Bandar (Kertosono/Jombang) ke Surabaya (Warugunung)', origin: 'Bandar', destination: 'Warugunung', region: 'Trans Jawa' },
    { slug: 'surabaya-probolinggo', title: 'Surabaya (Waru) ke Probolinggo Timur', origin: 'Waru', destination: 'Probolinggo Timur', region: 'Trans Jawa' },
    { slug: 'bandung-surabaya', title: 'Bandung (Pasteur) ke Surabaya (Warugunung)', origin: 'Pasteur', destination: 'Warugunung', region: 'Trans Jawa' },
    { slug: 'bandung-yogyakarta', title: 'Bandung (Pasteur) ke Yogyakarta (Prambanan)', origin: 'Pasteur', destination: 'Prambanan', region: 'Jawa Tengah / DIY' },
    { slug: 'surabaya-malang', title: 'Surabaya (Waru) ke Malang', origin: 'Waru', destination: 'Malang', region: 'Jawa Timur' },
    { slug: 'jakarta-bogor', title: 'Jakarta (Cawang) ke Bogor', origin: 'Cawang', destination: 'Bogor', region: 'Jabodetabek' },
    { slug: 'jakarta-bandara-soetta', title: 'Jakarta (Cawang) ke Bandara Soekarno-Hatta', origin: 'Cawang', destination: 'Bandara Soekarno-Hatta', region: 'Jabodetabek' },
    { slug: 'jakarta-karawang', title: 'Jakarta ke Karawang Barat', origin: 'Jakarta IC', destination: 'Karawang Barat', region: 'Jabodetabek' },
    { slug: 'jakarta-serang', title: 'Jakarta (Tomang) ke Serang Timur', origin: 'Tomang', destination: 'Serang Timur', region: 'Banten' },
    { slug: 'jakarta-rangkasbitung', title: 'Jakarta (Tomang) ke Rangkasbitung', origin: 'Tomang', destination: 'SS Rangkasbitung', region: 'Banten' },
    { slug: 'cibitung-cilincing', title: 'Cibitung ke Cilincing (Pelabuhan Priok)', origin: 'Cibitung', destination: 'Cilincing', region: 'Jabodetabek' },
    { slug: 'depok-antasari', title: 'Antasari ke Sawangan (Tol Desari)', origin: 'Antasari', destination: 'Sawangan', region: 'Jabodetabek' },
    { slug: 'pondok-aren-serpong', title: 'Pondok Aren ke Serpong (BSD)', origin: 'Pondok Aren', destination: 'Serpong', region: 'Jabodetabek' },
    { slug: 'jakarta-purwakarta', title: 'Jakarta ke Purwakarta (Sadang)', origin: 'Jakarta IC', destination: 'Sadang', region: 'Jawa Barat' },
    { slug: 'jakarta-kertajati', title: 'Jakarta ke Bandara Kertajati (Cipali)', origin: 'Jakarta IC', destination: 'Kertajati', region: 'Jawa Barat' },
    { slug: 'bandung-cirebon', title: 'Bandung (Pasteur) ke Cirebon (Palimanan)', origin: 'Pasteur', destination: 'Palimanan', region: 'Jawa Barat' },
    { slug: 'bandung-semarang', title: 'Bandung (Pasteur) ke Semarang', origin: 'Pasteur', destination: 'Semarang/Kalikangkung', region: 'Trans Jawa' },
    { slug: 'jakarta-nganjuk', title: 'Jakarta ke Nganjuk', origin: 'Jakarta IC', destination: 'IC Nganjuk', region: 'Trans Jawa' },
    { slug: 'jakarta-pasuruan', title: 'Jakarta ke Pasuruan', origin: 'Jakarta IC', destination: 'Pasuruan', region: 'Trans Jawa' },
    { slug: 'semarang-demak', title: 'Semarang (Sayung) ke Demak', origin: 'Sayung', destination: 'Demak', region: 'Jawa Tengah / DIY' },
    { slug: 'semarang-madiun', title: 'Semarang (Banyumanik) ke Madiun', origin: 'Banyumanik', destination: 'IC Madiun', region: 'Trans Jawa' },
    { slug: 'solo-yogyakarta', title: 'Solo (Kartasura) ke Yogyakarta (Prambanan)', origin: 'Kartasura', destination: 'Prambanan', region: 'Jawa Tengah / DIY' },
    { slug: 'surabaya-bandara-juanda', title: 'Surabaya (Waru) ke Bandara Juanda', origin: 'SS Waru', destination: 'Bandara Juanda', region: 'Jawa Timur' },
    { slug: 'surabaya-pasuruan', title: 'Surabaya (Waru) ke Pasuruan', origin: 'Waru', destination: 'Pasuruan', region: 'Jawa Timur' },
    { slug: 'bakauheni-palembang', title: 'Bakauheni ke Palembang', origin: 'Bakauheni Selatan', destination: 'Palembang', region: 'Trans Sumatera' },
    { slug: 'bakauheni-terbanggi-besar', title: 'Bakauheni ke Terbanggi Besar (Lampung)', origin: 'Bakauheni Selatan', destination: 'Terbanggi Besar', region: 'Trans Sumatera' },
    { slug: 'bakauheni-kayu-agung', title: 'Bakauheni ke Kayu Agung (Sumsel)', origin: 'Bakauheni Selatan', destination: 'Kayu Agung', region: 'Trans Sumatera' },
    { slug: 'palembang-indralaya', title: 'Palembang ke Indralaya (Palindra)', origin: 'Palembang', destination: 'Indralaya', region: 'Trans Sumatera' },
    { slug: 'medan-tebing-tinggi', title: 'Medan (Belawan) ke Tebing Tinggi', origin: 'Belawan', destination: 'Tebing Tinggi', region: 'Trans Sumatera' },
    { slug: 'medan-binjai', title: 'Medan (Tanjung Mulia) ke Binjai', origin: 'Tanjung Mulia', destination: 'Binjai', region: 'Trans Sumatera' },
    { slug: 'binjai-stabat', title: 'Binjai ke Stabat (Langsa Seksi 1)', origin: 'Binjai', destination: 'Stabat', region: 'Trans Sumatera' },
    { slug: 'indrapura-kisaran', title: 'Indrapura ke Kisaran (Sumut)', origin: 'Indrapura', destination: 'Kisaran', region: 'Trans Sumatera' },
    { slug: 'pekanbaru-dumai', title: 'Pekanbaru ke Dumai', origin: 'Pekanbaru', destination: 'Dumai', region: 'Trans Sumatera' },
    { slug: 'pekanbaru-bangkinang', title: 'Pekanbaru ke Bangkinang (Riau)', origin: 'Pekanbaru', destination: 'Bangkinang', region: 'Trans Sumatera' },
    { slug: 'bengkulu-taba-penanjung', title: 'Bengkulu ke Taba Penanjung', origin: 'Bengkulu', destination: 'Taba Penanjung', region: 'Trans Sumatera' },
    { slug: 'sigli-banda-aceh', title: 'Sigli (Seulimeum) ke Banda Aceh (Blang Bintang)', origin: 'Seulimeum', destination: 'Blang Bintang', region: 'Trans Sumatera' },
    { slug: 'bali-mandara', title: 'Tol Bali Mandara (Nusa Dua - Benoa)', origin: 'Nusa Dua', destination: 'Benoa', region: 'Bali' },
    { slug: 'makassar-bandara-hasanuddin', title: 'Makassar ke Bandara Sultan Hasanuddin (Mandai)', origin: 'Ujung Pandang (Makassar Kota)', destination: 'Mandai', region: 'Sulawesi' },
    { slug: 'manado-bitung', title: 'Manado ke Bitung (Sulawesi Utara)', origin: 'Manado', destination: 'Bitung', region: 'Sulawesi' },
    { slug: 'balikpapan-samarinda', title: 'Balikpapan ke Samarinda', origin: 'Manggar', destination: 'Simpang Jembatan Mahkota 2', region: 'Kalimantan' }
];

const VEHICLE_CLASSES = [
    { key: 'Gol I', label: 'Gol I', desc: 'Sedan, Jip, Pick Up, Truk Kecil, Bus' },
    { key: 'Gol II', label: 'Gol II', desc: 'Truk dengan 2 gandar' },
    { key: 'Gol III', label: 'Gol III', desc: 'Truk dengan 3 gandar' },
    { key: 'Gol IV', label: 'Gol IV', desc: 'Truk dengan 4 gandar' },
    { key: 'Gol V', label: 'Gol V', desc: 'Truk dengan 5 gandar atau lebih' }
];

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatIDR(num) {
    return new Intl.NumberFormat('id-ID').format(Math.round(num));
}

function formatKm(km) {
    return Number(km.toFixed(1)).toLocaleString('id-ID');
}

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

function formatDurationRange(totalKm) {
    if (!Number.isFinite(totalKm) || totalKm <= 0) return '15 - 25 menit';
    const minMinutes = Math.max(10, Math.round((totalKm / 85) * 60 / 5) * 5);
    const maxMinutes = Math.max(minMinutes + 10, Math.round((totalKm / 65) * 60 / 5) * 5);
    const fmt = (mins) => {
        const h = Math.floor(mins / 60);
        const m = mins % 60;
        if (h === 0) return `${m} menit`;
        if (m === 0) return `${h} jam`;
        return `${h} jam ${m} menit`;
    };
    return `${fmt(minMinutes)} s.d. ${fmt(maxMinutes)}`;
}

function buildSegmentKmResolver(network) {
    const corridorMap = new Map();
    for (const cor of network.closedCorridors || []) {
        const stopKm = new Map();
        for (const s of cor.cumulativeStops || []) {
            stopKm.set(s.gate, typeof s.km === 'number' ? s.km : 0);
        }
        corridorMap.set(cor.name, stopKm);
    }

    const p2pMap = new Map();
    for (const seg of network.pointToPointSegments || []) {
        if (typeof seg.km === 'number' && seg.km > 0) {
            p2pMap.set(seg.name, seg.km);
        }
    }

    const coords = network.gateCoords || {};

    return (item) => {
        if (corridorMap.has(item.segment) && item.from && item.to) {
            const stops = corridorMap.get(item.segment);
            if (stops.has(item.from) && stops.has(item.to)) {
                const diff = Math.abs(stops.get(item.to) - stops.get(item.from));
                if (diff > 0) return Math.round(diff * 10) / 10;
            }
        }
        if (p2pMap.has(item.segment)) {
            return Math.round(p2pMap.get(item.segment) * 10) / 10;
        }
        if (item.from && item.to && item.from !== item.to && coords[item.from] && coords[item.to]) {
            return Math.max(1.0, Math.round(haversineKm(coords[item.from], coords[item.to]) * 1.15 * 10) / 10);
        }
        return 0;
    };
}

function computeRouteMetrics(route, result, network) {
    const resolveSegKm = buildSegmentKmResolver(network);
    const segmentKms = result.breakdown.map((item) => resolveSegKm(item));
    let totalKm = Math.round(segmentKms.reduce((acc, v) => acc + v, 0) * 10) / 10;
    if (totalKm <= 0 && route.origin && route.destination && network.gateCoords) {
        const ca = network.gateCoords[route.origin];
        const cb = network.gateCoords[route.destination];
        if (ca && cb && route.origin !== route.destination) {
            totalKm = Math.max(5.0, Math.round(haversineKm(ca, cb) * 1.18 * 10) / 10);
        }
    }

    const gol1 = result.totalRates['Gol I'];
    const durationText = formatDurationRange(totalKm);
    const recommendedBalance = Math.ceil((gol1 + Math.max(20000, gol1 * 0.2)) / 10000) * 10000;

    // Reference fuel calculation (average 1:12 km/L consumption)
    const liters = totalKm > 0 ? Math.max(0.5, Math.round((totalKm / 12) * 10) / 10) : 0;
    const fuelPertalite = Math.round((liters * 10000) / 500) * 500;
    const fuelPertamax = Math.round((liters * 13000) / 500) * 500;

    return {
        segmentKms,
        totalKm,
        durationText,
        recommendedBalance,
        liters,
        fuelPertalite,
        fuelPertamax,
        totalWithPertalite: gol1 + fuelPertalite,
        totalWithPertamax: gol1 + fuelPertamax
    };
}

function renderRouteSvg(route, result, network) {
    const coords = network.gateCoords || {};
    const points = [];
    for (const name of result.path) {
        if (coords[name]) {
            points.push({ name, lat: coords[name].lat, lng: coords[name].lng });
        }
    }
    if (points.length === 0) return '';

    const width = 600;
    const height = 190;
    const padX = 64;
    const padTop = 44;
    const padBottom = 42;
    const drawW = width - padX * 2;
    const drawH = height - padTop - padBottom;

    let minLng = Infinity;
    let maxLng = -Infinity;
    let minLat = Infinity;
    let maxLat = -Infinity;
    for (const p of points) {
        minLng = Math.min(minLng, p.lng);
        maxLng = Math.max(maxLng, p.lng);
        minLat = Math.min(minLat, p.lat);
        maxLat = Math.max(maxLat, p.lat);
    }

    const spanLng = Math.max(0.04, maxLng - minLng);
    const spanLat = Math.max(0.04, maxLat - minLat);
    const scale = Math.min(drawW / spanLng, drawH / spanLat);
    const offsetX = padX + (drawW - spanLng * scale) / 2;
    const offsetY = padTop + (drawH - spanLat * scale) / 2;

    const proj = points.map((p) => ({
        name: p.name,
        x: Math.round((offsetX + (p.lng - minLng) * scale) * 10) / 10,
        y: Math.round((offsetY + (maxLat - p.lat) * scale) * 10) / 10
    }));

    let pathD = `M ${proj[0].x} ${proj[0].y}`;
    if (proj.length >= 2) {
        for (let i = 0; i < proj.length - 1; i++) {
            const p0 = proj[i];
            const p1 = proj[i + 1];
            const mx = ((p0.x + p1.x) / 2).toFixed(1);
            const my = ((p0.y + p1.y) / 2).toFixed(1);
            if (i === 0) {
                pathD += ` L ${mx} ${my}`;
            } else {
                pathD += ` Q ${p0.x} ${p0.y} ${mx} ${my}`;
            }
        }
        const last = proj[proj.length - 1];
        pathD += ` L ${last.x} ${last.y}`;
    }

    const gridDots = [];
    for (let x = 24; x < width; x += 24) {
        for (let y = 24; y < height; y += 24) {
            gridDots.push(`<circle cx="${x}" cy="${y}" r="1.1" fill="#CBD5E1"/>`);
        }
    }

    const intermediateNodes = proj
        .slice(1, -1)
        .map((p) => `<circle cx="${p.x}" cy="${p.y}" r="4.2" fill="#FFFFFF" stroke="#0075DE" stroke-width="2"/>`)
        .join('');

    const startPt = proj[0];
    const endPt = proj[proj.length - 1];
    const isMostlyVertical = spanLat > spanLng * 1.15;
    const startLabelX = isMostlyVertical ? startPt.x + 14 : startPt.x;
    const endLabelX = isMostlyVertical ? endPt.x + 14 : endPt.x;
    const startLabelY = isMostlyVertical ? startPt.y + 4 : (startPt.y > 54 ? startPt.y - 16 : startPt.y + 22);
    const endLabelY = isMostlyVertical ? endPt.y + 4 : (endPt.y > 54 ? endPt.y - 16 : endPt.y + 22);
    const startAnchor = isMostlyVertical ? 'start' : (startPt.x < 140 ? 'start' : (startPt.x > width - 140 ? 'end' : 'middle'));
    const endAnchor = isMostlyVertical ? 'start' : (endPt.x > width - 140 ? 'end' : (endPt.x < 140 ? 'start' : 'middle'));

    return `
        <svg viewBox="0 0 ${width} ${height}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Skema jalur tol ${escapeHtml(route.origin)} ke ${escapeHtml(route.destination)}" style="display:block; background:#F8FAFC;">
            ${gridDots.join('')}
            ${proj.length >= 2 ? `
                <path d="${pathD}" fill="none" stroke="#0075DE" stroke-opacity="0.16" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="${pathD}" fill="none" stroke="#0075DE" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="${pathD}" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-dasharray="7 6" stroke-linecap="round"/>
            ` : ''}
            ${intermediateNodes}
            <circle cx="${startPt.x}" cy="${startPt.y}" r="9" fill="#0075DE" fill-opacity="0.2"/>
            <circle cx="${startPt.x}" cy="${startPt.y}" r="6.5" fill="#0075DE" stroke="#FFFFFF" stroke-width="2.2"/>
            <circle cx="${endPt.x}" cy="${endPt.y}" r="9" fill="#111111" fill-opacity="0.16"/>
            <circle cx="${endPt.x}" cy="${endPt.y}" r="6.5" fill="#111111" stroke="#FFFFFF" stroke-width="2.2"/>
            <text x="${startLabelX}" y="${startLabelY}" text-anchor="${startAnchor}" font-family="Inter, sans-serif" font-size="11.5" font-weight="700" fill="#0075DE">${escapeHtml(startPt.name)}</text>
            ${proj.length > 1 ? `<text x="${endLabelX}" y="${endLabelY}" text-anchor="${endAnchor}" font-family="Inter, sans-serif" font-size="11.5" font-weight="700" fill="#111111">${escapeHtml(endPt.name)}</text>` : ''}
            <text x="${width - 14}" y="22" text-anchor="end" font-family="Inter, sans-serif" font-size="11" font-weight="700" fill="#615D59">U</text>
        </svg>`;
}

function renderRouteMapSection(route, result, network, svgSchematic) {
    const coords = network.gateCoords || {};
    const points = [];
    const seen = new Set();
    for (const gate of result.path || []) {
        const c = coords[gate];
        if (!c || seen.has(gate)) continue;
        seen.add(gate);
        points.push({ name: gate, lat: Number(c.lat.toFixed(5)), lng: Number(c.lng.toFixed(5)) });
    }
    if (points.length === 0 && !svgSchematic) return '';

    const gateSequence = result.path.map(escapeHtml).join(' &rarr; ');
    const polyline = ROUTE_GEOMETRIES && ROUTE_GEOMETRIES.routes ? ROUTE_GEOMETRIES.routes[route.slug] : null;
    return renderInteractiveOsmMap({
        sectionId: 'peta-rute',
        heading: `Peta & Skema Jalur Tol ${route.origin} ke ${route.destination}`,
        points,
        polyline,
        captionHtml: `<strong>Urutan lintasan gerbang (${result.path.length} titik):</strong> ${gateSequence}<br><span style="font-size:12px;color:#757575;">Titik biru = gerbang masuk, titik hitam = gerbang keluar, garis biru = trase jalan tol (OpenStreetMap).</span>`,
        fallbackSvg: svgSchematic
    });
}

function sharedSeoCss() {
    return extraWebSeoCss();
}

function buildFaqItems(route, result, metrics) {
    const r = result.totalRates;
    const gol1 = formatIDR(r['Gol I']);
    const gol1PP = formatIDR(r['Gol I'] * 2);
    const gol2 = formatIDR(r['Gol II']);
    const gol4 = formatIDR(r['Gol IV']);
    const kmInfo = metrics.totalKm > 0
        ? `Sekitar ${formatKm(metrics.totalKm)} km melalui jalur tol dengan estimasi waktu tempuh normal ${metrics.durationText} pada kecepatan rata-rata 65 hingga 85 km/jam.`
        : `Estimasi waktu tempuh di ruas tol ini berkisar ${metrics.durationText} tergantung kepadatan lalu lintas.`;

    const segSummary = result.breakdown
        .map((b, idx) => `${b.segment}${metrics.segmentKms[idx] > 0 ? ` (~${formatKm(metrics.segmentKms[idx])} km)` : ''}: Rp ${formatIDR(b.rates['Gol I'])}`)
        .join(', ');

    return [
        {
            q: `Berapa tarif tol ${route.origin} ke ${route.destination} untuk Golongan I?`,
            a: `Total tarif tol dari gerbang ${route.origin} menuju ${route.destination} untuk kendaraan Golongan I (sedan, jip, pikap, minibus, dan bus) adalah Rp ${gol1} sekali jalan, atau Rp ${gol1PP} untuk perjalanan pulang-pergi (PP).`
        },
        {
            q: `Berapa jarak tempuh dan estimasi waktu perjalanan tol ${route.origin} ke ${route.destination}?`,
            a: kmInfo
        },
        {
            q: `Berapa ruas tol yang dilewati dari ${route.origin} ke ${route.destination}?`,
            a: `Perjalanan ini melintasi ${result.breakdown.length} ruas tol yang terakumulasi otomatis: ${segSummary}.`
        },
        {
            q: `Berapa tarif tol ${route.origin} ke ${route.destination} untuk kendaraan niaga dan truk (Golongan II sampai V)?`,
            a: `Untuk kendaraan angkutan barang dan truk 2 sampai 3 gandar (Golongan II dan III), tarif sekali jalan adalah Rp ${gol2}. Sedangkan truk besar 4 dan 5 gandar (Golongan IV dan V) dikenakan tarif Rp ${gol4}.`
        },
        {
            q: `Berapa saldo e-Toll yang disarankan sebelum masuk gerbang ${route.origin}?`,
            a: `Disarankan menyiapkan saldo minimal Rp ${formatIDR(metrics.recommendedBalance)} pada kartu Mandiri e-Money, BCA Flazz, BRI Brizzi, atau BNI TapCash agar transaksi di gerbang keluar berjalan lancar dan tidak terkena denda saldo kurang.`
        }
    ];
}

function renderRoutePage(route, result, allComputed, network, segmentSlugMap) {
    const metadata = network.metadata;
    const metrics = computeRouteMetrics(route, result, network);
    const r = result.totalRates;
    const gol1 = formatIDR(r['Gol I']);
    const gol1PP = formatIDR(r['Gol I'] * 2);
    const canonical = `${BASE_URL}/rute/${route.slug}.html`;
    const calcLink = `../index.html?origin=${encodeURIComponent(route.origin)}&destination=${encodeURIComponent(route.destination)}`;
    const calcPPLink = `${calcLink}&trip=pp`;
    const kmBadge = metrics.totalKm > 0 ? ` (~${formatKm(metrics.totalKm)} km)` : '';

    const pageTitle = `Tarif Tol ${route.title} ${metadata.lastUpdated.slice(0, 4)} (Golongan I s.d. V) | TarifTol.id`;
    const metaDesc = `Cek rincian tarif tol ${route.origin} ke ${route.destination} terbaru: Golongan I Rp ${gol1} (PP Rp ${gol1PP})${kmBadge}, lengkap Gol II sampai V, jarak km, simulasi BBM, dan rincian ruas.`;

    const related = allComputed
        .filter((x) => x.route.slug !== route.slug && x.route.region === route.region)
        .concat(allComputed.filter((x) => x.route.slug !== route.slug && x.route.region !== route.region))
        .slice(0, 5);

    const faqs = buildFaqItems(route, result, metrics);
    const faqSchema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: item.a }
        }))
    };

    const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${BASE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Rute Populer', item: `${BASE_URL}/rute/` },
            { '@type': 'ListItem', position: 3, name: route.title, item: canonical }
        ]
    };

    const rowsHtml = VEHICLE_CLASSES.map((cls) => `
        <tr>
            <td><strong>${cls.label}</strong><span class="seo-subdesc">${cls.desc}</span></td>
            <td class="num">Rp ${formatIDR(r[cls.key])}</td>
            <td class="num">Rp ${formatIDR(r[cls.key] * 2)}</td>
        </tr>`).join('');

    const breakdownHtml = result.breakdown.map((item, idx) => {
        const segKm = metrics.segmentKms[idx];
        const gateText = item.from && item.to
            ? (item.from === item.to ? `${item.from} (Sistem Terbuka)` : `${item.from} -> ${item.to}`)
            : item.region;
        const kmText = segKm > 0 ? ` • ~${formatKm(segKm)} km` : '';
        const ruasSlug = segmentSlugMap && segmentSlugMap.get(item.segment);
        const segLabelHtml = ruasSlug
            ? `<a href="../ruas/${escapeHtml(ruasSlug)}.html">${escapeHtml(item.segment)}</a>`
            : escapeHtml(item.segment);
        return `
        <div class="seo-tl-item">
            <div>
                <div class="seo-tl-seg">${segLabelHtml}</div>
                <div class="seo-tl-meta">${escapeHtml(gateText)}${escapeHtml(kmText)}</div>
            </div>
            <div class="seo-tl-price">Rp ${formatIDR(item.rates['Gol I'])}</div>
        </div>`;
    }).join('');

    const relatedHtml = related.map((item) => `
        <a href="${escapeHtml(item.route.slug)}.html">
            <span>${escapeHtml(item.route.title)}</span>
            <span class="seo-rel-price">Rp ${formatIDR(item.result.totalRates['Gol I'])}</span>
        </a>`).join('');

    const faqSectionHtml = renderFaqSection(faqs);
    const svgSchematic = renderRouteSvg(route, result, network);
    const mapSectionHtml = renderRouteMapSection(route, result, network, svgSchematic);
    const segmentNames = result.breakdown.map((b) => b.segment);
    const restAreasHtml = renderCorridorRestAreas(REST_AREAS, segmentNames, '../');
    const affiliateHtml = renderAffiliateBlock(AFFILIATES, 'roadtrip', 'Perlengkapan Perjalanan Tol untuk Rute Ini', 4);
    const callCentersHtml = renderCallCentersSidebarBox(CALL_CENTERS, segmentNames, '../');

    return `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(pageTitle)}</title>
    <meta name="description" content="${escapeHtml(metaDesc)}">
    <link rel="canonical" href="${escapeHtml(canonical)}">
    <meta property="og:type" content="article">
    <meta property="og:title" content="${escapeHtml(pageTitle)}">
    <meta property="og:description" content="${escapeHtml(metaDesc)}">
    <meta property="og:url" content="${escapeHtml(canonical)}">
    <link rel="stylesheet" href="../style.css">
    <link rel="icon" type="image/png" href="../assets/icon-192.png">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>${sharedSeoCss()}</style>
    <script type="application/ld+json">${JSON.stringify(faqSchema)}</script>
    <script type="application/ld+json">${JSON.stringify(breadcrumbSchema)}</script>
</head>
<body>
    ${renderWebHeader('../', 'rute', AFFILIATES, SITE_CONFIG)}
    <div class="app-container">
      <div class="seo-layout has-sidebar">
        <main class="seo-card">
            <nav class="seo-breadcrumb" aria-label="Breadcrumb">
                <a href="../index.html">Kalkulator</a> &rsaquo; <a href="index.html">Rute Populer</a> &rsaquo; ${escapeHtml(route.region)}
            </nav>
            <span class="seo-region-tag">${escapeHtml(route.region)}</span>
            <h1 class="seo-title">Tarif Tol ${escapeHtml(route.title)}</h1>
            <div class="seo-answer-box">
                Tarif tol <strong>${escapeHtml(route.origin)} ke ${escapeHtml(route.destination)}</strong> terbaru untuk kendaraan Golongan I adalah <strong>Rp ${gol1}</strong> sekali jalan (atau <strong>Rp ${gol1PP}</strong> pulang-pergi 2x). Rute ini melintasi <strong>${result.breakdown.length} ruas tol</strong>${metrics.totalKm > 0 ? ` dengan jarak sekitar <strong>${formatKm(metrics.totalKm)} km</strong>` : ''} dan waktu tempuh normal <strong>${escapeHtml(metrics.durationText)}</strong>. Disarankan saldo e-Toll minimal <strong>Rp ${formatIDR(metrics.recommendedBalance)}</strong>.
            </div>

            <nav class="seo-jump-links mobile-toc-only" aria-label="Navigasi cepat halaman rute">
                ${mapSectionHtml ? '<a class="seo-jump-pill" href="#peta-rute">Peta Rute</a>' : ''}
                <a class="seo-jump-pill" href="#tarif-golongan">Tarif Gol I–V</a>
                <a class="seo-jump-pill" href="#rincian-ruas">Rincian Ruas</a>
                <a class="seo-jump-pill" href="#simulasi-bbm">Simulasi BBM</a>
                ${restAreasHtml ? '<a class="seo-jump-pill" href="#rest-area">Rest Area &amp; SPKLU</a>' : ''}
                <a class="seo-jump-pill" href="#faq">FAQ</a>
            </nav>

            <section class="seo-facts" aria-label="Ringkasan perjalanan tol">
                <div class="seo-fact">
                    <div class="seo-fact-label">Tarif Gol I (1x)</div>
                    <div class="seo-fact-val primary">Rp ${gol1}</div>
                </div>
                <div class="seo-fact">
                    <div class="seo-fact-label">Pulang-Pergi (2x)</div>
                    <div class="seo-fact-val">Rp ${gol1PP}</div>
                </div>
                <div class="seo-fact">
                    <div class="seo-fact-label">Jarak &amp; Durasi</div>
                    <div class="seo-fact-val">${metrics.totalKm > 0 ? `~${formatKm(metrics.totalKm)} km` : `${result.breakdown.length} ruas`}</div>
                </div>
                <div class="seo-fact">
                    <div class="seo-fact-label">Saldo Aman e-Toll</div>
                    <div class="seo-fact-val">Rp ${formatIDR(metrics.recommendedBalance)}</div>
                </div>
            </section>

            ${mapSectionHtml}

            <h2 id="tarif-golongan" class="seo-section-title">Daftar Tarif Resmi Golongan I sampai V</h2>
            <div class="seo-table-wrap">
                <table class="seo-table">
                    <thead>
                        <tr>
                            <th>Golongan Kendaraan</th>
                            <th style="text-align:right;">Sekali Jalan</th>
                            <th style="text-align:right;">Pulang-Pergi (2x)</th>
                        </tr>
                    </thead>
                    <tbody>${rowsHtml}
                    </tbody>
                </table>
            </div>

            <h2 id="rincian-ruas" class="seo-section-title">Rincian Per Ruas (${result.breakdown.length} Ruas • Gol I)</h2>
            <div class="seo-timeline">
                ${breakdownHtml}
            </div>

            <h2 id="simulasi-bbm" class="seo-section-title">Simulasi Ongkos Jalan (Tol + Estimasi BBM)</h2>
            <div class="seo-table-wrap">
                <table class="seo-table">
                    <thead>
                        <tr>
                            <th>Komponen Biaya (Mobil 1:12 km/L)</th>
                            <th style="text-align:right;">Sekali Jalan</th>
                            <th style="text-align:right;">Pulang-Pergi</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><strong>Tarif Tol Golongan I</strong><span class="seo-subdesc">Akumulasi ${result.breakdown.length} ruas tol resmi</span></td>
                            <td class="num">Rp ${gol1}</td>
                            <td class="num">Rp ${gol1PP}</td>
                        </tr>
                        <tr>
                            <td><strong>Estimasi BBM RON 90 (~${formatKm(metrics.liters)} liter)</strong><span class="seo-subdesc">Asumsi harga acuan Rp 10.000/liter</span></td>
                            <td class="num">Rp ${formatIDR(metrics.fuelPertalite)}</td>
                            <td class="num">Rp ${formatIDR(metrics.fuelPertalite * 2)}</td>
                        </tr>
                        <tr>
                            <td><strong>Estimasi BBM RON 92 (~${formatKm(metrics.liters)} liter)</strong><span class="seo-subdesc">Asumsi harga acuan Rp 13.000/liter</span></td>
                            <td class="num">Rp ${formatIDR(metrics.fuelPertamax)}</td>
                            <td class="num">Rp ${formatIDR(metrics.fuelPertamax * 2)}</td>
                        </tr>
                        <tr>
                            <td><strong>Total Anggaran Tol + RON 90</strong><span class="seo-subdesc">Perkiraan biaya dasar di jalan tol</span></td>
                            <td class="num">Rp ${formatIDR(metrics.totalWithPertalite)}</td>
                            <td class="num">Rp ${formatIDR(metrics.totalWithPertalite * 2)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <h2 class="seo-section-title">Panduan Persiapan &amp; Pembayaran di Gerbang Tol</h2>
            <div class="seo-prose-box">
                <p>
                    Sebelum masuk ke gerbang tol <strong>${escapeHtml(route.origin)}</strong>, pastikan saldo uang elektronik Anda mencukupi minimal <strong>Rp ${formatIDR(metrics.recommendedBalance)}</strong> untuk satu kali perjalanan. Kartu yang diterima di seluruh gerbang tol Indonesia meliputi Mandiri e-Money, BCA Flazz, BRI Brizzi, dan BNI TapCash.
                </p>
                <ul>
                    <li><strong>Gunakan satu kartu yang sama:</strong> Pada ruas sistem transaksi tertutup atau terintegrasi antar-operator, jangan menukar kartu di tengah perjalanan karena gerbang keluar membaca rekaman gerbang masuk Anda (<a href="../panduan/pertama-kali-masuk-tol.html" style="color:#0075DE;font-weight:600;">baca panduan pemula &amp; aturan denda 2x</a>).</li>
                    <li><strong>Hindari denda saldo kurang:</strong> Kehabisan saldo di gardu tol keluar dapat memperlambat antrean dan pada ruas tertutup berisiko dikenakan tarif terjauh sesuai ketentuan operator jalan tol.</li>
                    <li><strong>Simpan nomor darurat 14080:</strong> Jika mengalami mogok atau ban pecah di perjalanan, gunakan layanan <a href="../panduan/darurat-derek-tol.html" style="color:#0075DE;font-weight:600;">derek gratis resmi operator tol</a> dan waspadai derek liar.</li>
                </ul>
            </div>

            ${restAreasHtml}

            <a class="seo-cta" href="${escapeHtml(calcLink)}">Buka Rute Ini di Kalkulator Interaktif</a>
            <a class="seo-cta-secondary" href="${escapeHtml(calcPPLink)}">Hitung Mode Pulang-Pergi (2x)</a>

            ${affiliateHtml}

            ${faqSectionHtml}

            ${renderAppPromoCard('../')}

            ${renderEditorialNote('../', metadata, SITE_CONFIG)}

            <h2 class="seo-section-title">Rute Tol Populer Lainnya</h2>
            <div class="seo-related">
                ${relatedHtml}
            </div>
        </main>

        <aside class="seo-sidebar" aria-label="Navigasi dan kontak darurat rute">
            <div class="seo-side-block">
                <span class="seo-side-label">Hitung Ulang Rute</span>
                <a class="seo-cta" href="${escapeHtml(calcLink)}">Buka di Kalkulator</a>
                <a class="seo-cta-secondary" href="${escapeHtml(calcPPLink)}">Mode Pulang-Pergi (2x)</a>
            </div>
            ${callCentersHtml}
            <div class="seo-side-block">
                <span class="seo-side-label">Daftar Isi</span>
                <nav class="seo-toc-list" aria-label="Daftar isi halaman rute">
                    ${mapSectionHtml ? '<a class="seo-toc-link" href="#peta-rute">Peta &amp; Skema Jalur</a>' : ''}
                    <a class="seo-toc-link" href="#tarif-golongan">Tarif Golongan I–V</a>
                    <a class="seo-toc-link" href="#rincian-ruas">Rincian Per Ruas</a>
                    <a class="seo-toc-link" href="#simulasi-bbm">Simulasi Tol + BBM</a>
                    ${restAreasHtml ? '<a class="seo-toc-link" href="#rest-area">Rest Area &amp; SPKLU</a>' : ''}
                    <a class="seo-toc-link" href="#perlengkapan">Perlengkapan Perjalanan</a>
                    <a class="seo-toc-link" href="#faq">Pertanyaan Umum (FAQ)</a>
                </nav>
            </div>
        </aside>
      </div>
    </div>
    ${renderWebFooter('../', SITE_CONFIG)}
</body>
</html>
`;
}

function renderDirectoryPage(allComputed, network) {
    const metadata = network.metadata;
    const groups = new Map();
    for (const item of allComputed) {
        const reg = item.route.region;
        if (!groups.has(reg)) groups.set(reg, []);
        groups.get(reg).push(item);
    }

    const sectionsHtml = Array.from(groups.entries()).map(([region, items]) => {
        const links = items.map((item) => {
            const metrics = computeRouteMetrics(item.route, item.result, network);
            const kmText = metrics.totalKm > 0 ? ` (~${formatKm(metrics.totalKm)} km)` : '';
            return `
            <a href="${escapeHtml(item.route.slug)}.html">
                <span>${escapeHtml(item.route.title)}${escapeHtml(kmText)}</span>
                <span class="seo-rel-price">Rp ${formatIDR(item.result.totalRates['Gol I'])}</span>
            </a>`;
        }).join('');
        return `
            <h2 class="seo-section-title">${escapeHtml(region)}</h2>
            <div class="seo-related">${links}</div>`;
    }).join('');

    return `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Daftar Tarif Tol Rute Populer Indonesia ${metadata.lastUpdated.slice(0, 4)} | TarifTol.id</title>
    <meta name="description" content="Kumpulan lengkap tarif tol rute populer di Trans Jawa, Jabodetabek, Jawa Barat, Sumatera, Bali, Sulawesi, dan Kalimantan (Golongan I sampai V) beserta jarak km.">
    <link rel="canonical" href="${BASE_URL}/rute/">
    <link rel="stylesheet" href="../style.css">
    <link rel="icon" type="image/png" href="../assets/icon-192.png">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>${sharedSeoCss()}</style>
</head>
<body>
    ${renderWebHeader('../', 'rute', AFFILIATES, SITE_CONFIG)}
    <div class="app-container">
        <main class="seo-card">
            <nav class="seo-breadcrumb" aria-label="Breadcrumb">
                <a href="../index.html">Kalkulator</a> &rsaquo; Rute Populer
            </nav>
            <h1 class="seo-title">Daftar Tarif Tol Rute Populer (${allComputed.length} Rute)</h1>
            <p class="seo-lead">Pilih rute perjalanan di bawah untuk membuka tabel lengkap Golongan I sampai V, peta jalur tol interaktif, rincian biaya per ruas, estimasi jarak tempuh kilometer, titik Rest Area &amp; SPKLU EV, serta simulasi biaya BBM perjalanan Anda.</p>
            <a class="seo-cta" href="../index.html">Buka Kalkulator Semua Gerbang</a>
            <div class="seo-guide-grid">
                <a href="../panduan/pertama-kali-masuk-tol.html" class="seo-guide-card">
                    <strong>Panduan Pertama Kali Masuk Tol</strong>
                    <span>Cara tap e-Toll, rambu lajur, batas kecepatan ETLE 80/100 km/jam &amp; hindari denda 2x.</span>
                </a>
                <a href="../panduan/darurat-derek-tol.html" class="seo-guide-card">
                    <strong>Info Darurat &amp; Derek Gratis Resmi (14080)</strong>
                    <span>Kontak Call Center operator tol &amp; cara membedakan derek resmi vs derek liar.</span>
                </a>
                <a href="../panduan/rest-area-spklu.html" class="seo-guide-card">
                    <strong>Panduan Tipe Rest Area (A, B, C) &amp; SPKLU EV</strong>
                    <span>Fasilitas tiap tipe TIP, arah Jalur A/B, dan daftar titik pengisian mobil listrik.</span>
                </a>
            </div>
            <div class="seo-prose-box">
                <p><strong>Panduan cepat golongan BPJT:</strong> Golongan I mencakup mobil sedan, jip, pikap, minibus pribadi, dan bus. Golongan II dan III untuk truk angkutan 2 hingga 3 gandar, sedangkan Golongan IV dan V diperuntukkan bagi truk berat 4 dan 5 gandar atau lebih.</p>
            </div>
            ${sectionsHtml}
            <p class="data-version-note" style="margin-top: 18px;">
                Data tarif per ${escapeHtml(metadata.lastUpdated)} • ${escapeHtml(metadata.source)}
            </p>
        </main>
    </div>
    ${renderWebFooter('../', SITE_CONFIG)}
</body>
</html>
`;
}

function renderSitemap(allComputed, allSegments, metadata) {
    const lastmod = metadata.lastUpdated || '2026-03-01';
    const urls = [
        { loc: `${BASE_URL}/`, priority: '1.0' },
        { loc: `${BASE_URL}/rute/`, priority: '0.9' },
        { loc: `${BASE_URL}/ruas/`, priority: '0.9' },
        { loc: `${BASE_URL}/panduan/`, priority: '0.9' },
        { loc: `${BASE_URL}/panduan/pertama-kali-masuk-tol.html`, priority: '0.9' },
        { loc: `${BASE_URL}/panduan/darurat-derek-tol.html`, priority: '0.9' },
        { loc: `${BASE_URL}/panduan/rest-area-spklu.html`, priority: '0.9' },
        { loc: `${BASE_URL}/panduan/saldo-etoll-kurang.html`, priority: '0.8' },
        { loc: `${BASE_URL}/panduan/habis-bbm-ev-di-tol.html`, priority: '0.8' },
        { loc: `${BASE_URL}/panduan/etle-tilang-jalan-tol.html`, priority: '0.8' },
        { loc: `${BASE_URL}/panduan/tol-layang-mbz-one-way.html`, priority: '0.8' },
        { loc: `${BASE_URL}/tentang.html`, priority: '0.5' },
        { loc: `${BASE_URL}/kontak.html`, priority: '0.5' },
        { loc: `${BASE_URL}/privacy.html`, priority: '0.3' },
        ...allComputed.map((item) => ({
            loc: `${BASE_URL}/rute/${item.route.slug}.html`,
            priority: '0.8'
        })),
        ...allSegments.map((seg) => ({
            loc: `${BASE_URL}/ruas/${seg.slug}.html`,
            priority: '0.7'
        }))
    ];

    const entries = urls.map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`).join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

function renderLlmsTxt(allComputed, allSegments, metadata) {
    const topRoutes = allComputed.slice(0, 12)
        .map((item) => `- [Tarif Tol ${item.route.title}](${BASE_URL}/rute/${item.route.slug}.html): Rp ${formatIDR(item.result.totalRates['Gol I'])} (Gol I)`)
        .join('\n');
    const topRuas = allSegments.slice(0, 10)
        .map((seg) => `- [Tol ${seg.name}](${BASE_URL}/ruas/${seg.slug}.html)`)
        .join('\n');

    return `# TarifTol.id

> Kalkulator tarif tol lintas ruas Indonesia (Golongan I-V), profil 70 ruas tol, 67 rute populer, titik Rest Area & SPKLU EV, serta direktori Call Center resmi BUJT. Data dikompilasi dari publikasi resmi BPJT Kementerian PU (https://bpjt.pu.go.id/info-tarif-dan-golongan/) per ${metadata.lastUpdated || '2026-03-10'}.

## Halaman Utama
- [Kalkulator Tarif Tol Interaktif](${BASE_URL}/): Hitung total tarif tol antar 186 gerbang aktif, cek saldo e-Toll, dan estimasi BBM.
- [Direktori 67 Rute Populer](${BASE_URL}/rute/): Rincian tarif rute antar kota Trans Jawa, Jabodetabek, Sumatera, Bali, Kalimantan, dan Sulawesi.
- [Direktori 70 Ruas Tol](${BASE_URL}/ruas/): Profil ruas, daftar gerbang, tarif Gol I-V, dan nomor Call Center BUJT masing-masing ruas.
- [Pusat Panduan Pengendara Tol](${BASE_URL}/panduan/): Panduan pemula, darurat derek 14080, Rest Area/SPKLU, saldo e-Toll, ETLE, dan Tol Layang MBZ.

## Panduan Penting
- [Pertama Kali Masuk Tol](${BASE_URL}/panduan/pertama-kali-masuk-tol.html)
- [Info Darurat & Derek Tol Resmi 14080](${BASE_URL}/panduan/darurat-derek-tol.html)
- [Tipe Rest Area (A, B, C) & SPKLU EV](${BASE_URL}/panduan/rest-area-spklu.html)
- [Solusi Saldo e-Toll Kurang](${BASE_URL}/panduan/saldo-etoll-kurang.html)
- [Habis BBM 135 atau Baterai EV di Tol](${BASE_URL}/panduan/habis-bbm-ev-di-tol.html)
- [Panduan Tilang ETLE & Batas Kecepatan](${BASE_URL}/panduan/etle-tilang-jalan-tol.html)
- [Panduan Tol Layang MBZ, One Way & Contraflow](${BASE_URL}/panduan/tol-layang-mbz-one-way.html)

## Contoh Rute Populer
${topRoutes}

## Contoh Profil Ruas Tol
${topRuas}

## Transparansi & Koreksi
- [Tentang TarifTol.id](${BASE_URL}/tentang.html)
- [Kontak & Laporan Koreksi Tarif](${BASE_URL}/kontak.html)
- [Kebijakan Privasi](${BASE_URL}/privacy.html)
- [Sitemap XML](${BASE_URL}/sitemap.xml)
`;
}

function main() {
    const network = JSON.parse(fs.readFileSync(NETWORK_PATH, 'utf8'));
    const graph = TollGraph.fromNetwork(network);

    const allComputed = CURATED_ROUTES.map((route) => {
        const result = graph.getShortestPath(route.origin, route.destination);
        if (!result || result.error) {
            throw new Error(`Invalid curated SEO route "${route.slug}": ${route.origin} -> ${route.destination}`);
        }
        return { route, result };
    });

    const allSegments = collectAllSegments(network);
    const segmentSlugMap = new Map(allSegments.map((s) => [s.name, s.slug]));
    const segmentConnections = buildSegmentConnections(allSegments, network);

    fs.mkdirSync(RUTE_DIR, { recursive: true });
    for (const entry of fs.readdirSync(RUTE_DIR)) {
        if (entry.endsWith('.html')) {
            fs.unlinkSync(path.join(RUTE_DIR, entry));
        }
    }

    for (const item of allComputed) {
        const html = renderRoutePage(item.route, item.result, allComputed, network, segmentSlugMap);
        fs.writeFileSync(path.join(RUTE_DIR, `${item.route.slug}.html`), html, 'utf8');
    }

    fs.writeFileSync(path.join(RUTE_DIR, 'index.html'), renderDirectoryPage(allComputed, network), 'utf8');

    // Generate static guide pages (panduan/), ruas directory (ruas/), and trust pages (tentang.html, kontak.html)
    const sharedCss = sharedSeoCss();
    const commonCtx = {
        baseUrl: BASE_URL,
        sharedCss,
        siteConfig: SITE_CONFIG,
        affiliates: AFFILIATES,
        restAreasData: REST_AREAS,
        callCentersData: CALL_CENTERS,
        metadata: network.metadata,
        gateCoords: network.gateCoords || {},
        routeGeometries: ROUTE_GEOMETRIES,
        routeCount: allComputed.length
    };

    fs.mkdirSync(RUAS_DIR, { recursive: true });
    for (const entry of fs.readdirSync(RUAS_DIR)) {
        if (entry.endsWith('.html')) {
            fs.unlinkSync(path.join(RUAS_DIR, entry));
        }
    }
    for (const seg of allSegments) {
        const connected = segmentConnections.get(seg.slug) || [];
        const matchingRoutes = allComputed.filter((item) =>
            item.result.breakdown.some((b) => b.segment === seg.name)
        );
        const ruasHtml = renderRuasDetailPage(seg, connected, matchingRoutes, commonCtx);
        fs.writeFileSync(path.join(RUAS_DIR, `${seg.slug}.html`), ruasHtml, 'utf8');
    }
    fs.writeFileSync(path.join(RUAS_DIR, 'index.html'), renderRuasDirectoryPage(allSegments, commonCtx), 'utf8');

    fs.mkdirSync(PANDUAN_DIR, { recursive: true });
    fs.writeFileSync(path.join(PANDUAN_DIR, 'index.html'), renderPanduanIndex(commonCtx), 'utf8');
    fs.writeFileSync(path.join(PANDUAN_DIR, 'pertama-kali-masuk-tol.html'), renderGuidePertamaKali(commonCtx), 'utf8');
    fs.writeFileSync(path.join(PANDUAN_DIR, 'darurat-derek-tol.html'), renderGuideDaruratDerek(commonCtx), 'utf8');
    fs.writeFileSync(path.join(PANDUAN_DIR, 'rest-area-spklu.html'), renderGuideRestArea(commonCtx), 'utf8');
    fs.writeFileSync(path.join(PANDUAN_DIR, 'saldo-etoll-kurang.html'), renderGuideSaldoEtoll(commonCtx), 'utf8');
    fs.writeFileSync(path.join(PANDUAN_DIR, 'habis-bbm-ev-di-tol.html'), renderGuideHabisBbmEv(commonCtx), 'utf8');
    fs.writeFileSync(path.join(PANDUAN_DIR, 'etle-tilang-jalan-tol.html'), renderGuideEtleTol(commonCtx), 'utf8');
    fs.writeFileSync(path.join(PANDUAN_DIR, 'tol-layang-mbz-one-way.html'), renderGuideMbzOneWay(commonCtx), 'utf8');
    fs.writeFileSync(path.join(ROOT, 'tentang.html'), renderTentangPage(commonCtx), 'utf8');
    fs.writeFileSync(path.join(ROOT, 'kontak.html'), renderKontakPage(commonCtx), 'utf8');

    fs.writeFileSync(SITEMAP_PATH, renderSitemap(allComputed, allSegments, network.metadata), 'utf8');
    fs.writeFileSync(ROBOTS_PATH, `User-agent: *\nAllow: /\n\nSitemap: ${BASE_URL}/sitemap.xml\n`, 'utf8');
    fs.writeFileSync(LLMS_PATH, renderLlmsTxt(allComputed, allSegments, network.metadata), 'utf8');

    console.log(`SEO generation complete: ${allComputed.length} route pages + ${allSegments.length} ruas pages + 8 panduan pages + tentang/kontak + sitemap.xml + robots.txt + llms.txt`);
}

if (require.main === module) {
    main();
}

module.exports = { CURATED_ROUTES };
