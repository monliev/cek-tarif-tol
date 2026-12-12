'use strict';

const fs = require('fs');
const path = require('path');
const { TollGraph } = require('../toll_graph.js');

const ROOT = path.resolve(__dirname, '..');
const NETWORK_PATH = path.join(ROOT, 'data', 'toll_network.json');
const RUTE_DIR = path.join(ROOT, 'rute');
const SITEMAP_PATH = path.join(ROOT, 'sitemap.xml');
const ROBOTS_PATH = path.join(ROOT, 'robots.txt');
const BASE_URL = 'https://monliev.github.io/cek-tarif-tol';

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
    { slug: 'bakauheni-palembang', title: 'Bakauheni ke Palembang', origin: 'Bakauheni Selatan', destination: 'Palembang', region: 'Trans Sumatera' },
    { slug: 'medan-tebing-tinggi', title: 'Medan (Belawan) ke Tebing Tinggi', origin: 'Belawan', destination: 'Tebing Tinggi', region: 'Trans Sumatera' },
    { slug: 'pekanbaru-dumai', title: 'Pekanbaru ke Dumai', origin: 'Pekanbaru', destination: 'Dumai', region: 'Trans Sumatera' },
    { slug: 'bali-mandara', title: 'Tol Bali Mandara (Nusa Dua - Benoa)', origin: 'Nusa Dua', destination: 'Benoa', region: 'Bali' },
    { slug: 'makassar-bandara-hasanuddin', title: 'Makassar ke Bandara Sultan Hasanuddin (Mandai)', origin: 'Ujung Pandang (Makassar Kota)', destination: 'Mandai', region: 'Sulawesi' },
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
        .map((p) => `<circle cx="${p.x}" cy="${p.y}" r="4.2" fill="#FFFFFF" stroke="#0B57D0" stroke-width="2"/>`)
        .join('');

    const startPt = proj[0];
    const endPt = proj[proj.length - 1];
    const startLabelY = startPt.y > 54 ? startPt.y - 16 : startPt.y + 22;
    const endLabelY = endPt.y > 54 ? endPt.y - 16 : endPt.y + 22;
    const startAnchor = startPt.x < 140 ? 'start' : (startPt.x > width - 140 ? 'end' : 'middle');
    const endAnchor = endPt.x > width - 140 ? 'end' : (endPt.x < 140 ? 'start' : 'middle');

    return `
        <svg viewBox="0 0 ${width} ${height}" width="100%" height="auto" role="img" aria-label="Skema jalur tol ${escapeHtml(route.origin)} ke ${escapeHtml(route.destination)}" style="display:block; background:#F8FAFC; border-radius:16px; border:1px solid #E2E8F0;">
            ${gridDots.join('')}
            ${proj.length >= 2 ? `
                <path d="${pathD}" fill="none" stroke="#0B57D0" stroke-opacity="0.16" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="${pathD}" fill="none" stroke="#0B57D0" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="${pathD}" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-dasharray="7 6" stroke-linecap="round"/>
            ` : ''}
            ${intermediateNodes}
            <circle cx="${startPt.x}" cy="${startPt.y}" r="9" fill="#0B57D0" fill-opacity="0.2"/>
            <circle cx="${startPt.x}" cy="${startPt.y}" r="6.5" fill="#0B57D0" stroke="#FFFFFF" stroke-width="2.2"/>
            <circle cx="${endPt.x}" cy="${endPt.y}" r="9" fill="#047857" fill-opacity="0.2"/>
            <circle cx="${endPt.x}" cy="${endPt.y}" r="6.5" fill="#047857" stroke="#FFFFFF" stroke-width="2.2"/>
            <text x="${startPt.x}" y="${startLabelY}" text-anchor="${startAnchor}" font-family="Plus Jakarta Sans, sans-serif" font-size="11.5" font-weight="800" fill="#0842A0">${escapeHtml(startPt.name)}</text>
            ${proj.length > 1 ? `<text x="${endPt.x}" y="${endLabelY}" text-anchor="${endAnchor}" font-family="Plus Jakarta Sans, sans-serif" font-size="11.5" font-weight="800" fill="#047857">${escapeHtml(endPt.name)}</text>` : ''}
            <text x="${width - 14}" y="22" text-anchor="end" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="800" fill="#475569">U</text>
        </svg>`;
}

function sharedSeoCss() {
    return `
        body { padding-bottom: 36px; }
        .seo-brand-link { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; color: #0F172A; }
        .seo-card { background: #F4F6F8; border: 1px solid #E2E8F0; border-radius: 24px; padding: 20px 18px; color: #0F172A; }
        .seo-breadcrumb { font-size: 12px; color: #475569; margin-bottom: 12px; font-weight: 600; }
        .seo-breadcrumb a { color: #0B57D0; text-decoration: none; font-weight: 800; }
        .seo-title { font-size: 21px; font-weight: 800; color: #0F172A; margin-bottom: 8px; line-height: 1.25; letter-spacing: -0.02em; }
        .seo-lead { font-size: 14px; color: #0F172A; line-height: 1.6; margin-bottom: 16px; font-weight: 500; }
        .seo-facts { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-bottom: 16px; }
        .seo-fact { background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; padding: 11px 12px; }
        .seo-fact-label { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #475569; margin-bottom: 4px; }
        .seo-fact-val { font-size: 15px; font-weight: 800; color: #0F172A; font-variant-numeric: tabular-nums; }
        .seo-fact-val.primary { color: #0B57D0; }
        .seo-svg-box { margin: 14px 0 18px; }
        .seo-path-note { margin-top: 8px; font-size: 12px; color: #475569; line-height: 1.5; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 12px; padding: 10px 12px; }
        .seo-table-wrap { background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 18px; padding: 8px 14px; margin: 12px 0 18px; overflow-x: auto; }
        .seo-table { width: 100%; border-collapse: collapse; font-size: 13px; }
        .seo-table th, .seo-table td { border-bottom: 1px solid #E2E8F0; padding: 10px 6px; text-align: left; vertical-align: top; }
        .seo-table tr:last-child td { border-bottom: none; }
        .seo-table th { font-size: 10px; text-transform: uppercase; letter-spacing: 0.08em; color: #475569; font-weight: 800; }
        .seo-table td.num { text-align: right; font-weight: 800; color: #0F172A; white-space: nowrap; font-variant-numeric: tabular-nums; }
        .seo-subdesc { display: block; font-size: 11px; color: #475569; font-weight: 500; margin-top: 2px; }
        .seo-prose-box { background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 16px; padding: 14px 15px; margin: 12px 0 18px; font-size: 13.5px; line-height: 1.65; color: #0F172A; }
        .seo-prose-box p { margin: 0 0 10px; }
        .seo-prose-box p:last-child { margin-bottom: 0; }
        .seo-prose-box ul { margin: 8px 0 0; padding-left: 18px; }
        .seo-prose-box li { margin-bottom: 6px; }
        .seo-faq-list { display: grid; grid-template-columns: 1fr; gap: 10px; margin: 10px 0 18px; }
        .seo-faq-item { background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; padding: 12px 14px; }
        .seo-faq-q { font-size: 13.5px; font-weight: 800; color: #0F172A; margin-bottom: 5px; }
        .seo-faq-a { font-size: 13px; color: #475569; line-height: 1.55; margin: 0; }
        .seo-cta { display: flex; align-items: center; justify-content: center; min-height: 48px; text-align: center; background: #0B57D0; color: #FFFFFF !important; text-decoration: none; font-weight: 800; font-size: 15px; padding: 12px 18px; border-radius: 9999px; margin: 16px 0 10px; box-shadow: 0 10px 22px -6px rgba(11, 87, 208, 0.25); }
        .seo-cta-secondary { display: flex; align-items: center; justify-content: center; min-height: 48px; text-align: center; background: #0F172A; color: #FFFFFF !important; text-decoration: none; font-weight: 800; font-size: 14px; padding: 12px 18px; border-radius: 9999px; margin-bottom: 14px; }
        .seo-section-title { font-size: 16px; font-weight: 800; color: #0F172A; margin: 20px 0 10px; letter-spacing: -0.01em; }
        .seo-related { display: grid; grid-template-columns: 1fr; gap: 8px; }
        .seo-related a { display: flex; justify-content: space-between; align-items: center; min-height: 48px; padding: 10px 14px; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; text-decoration: none; color: #0F172A; font-size: 13px; font-weight: 700; }
        .seo-related a:hover { background: #E8F0FE; border-color: #0B57D0; }
        .seo-related span.price { color: #0842A0; font-weight: 800; white-space: nowrap; margin-left: 8px; font-variant-numeric: tabular-nums; }
        .seo-region-tag { display: inline-block; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; background: #E8F0FE; color: #0842A0; padding: 4px 10px; border-radius: 9999px; margin-bottom: 10px; }
    `;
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

function renderRoutePage(route, result, allComputed, network) {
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
        return `
        <div class="breakdown-row">
            <div>
                <div class="breakdown-segment">${escapeHtml(item.segment)}</div>
                <div class="breakdown-gates">${escapeHtml(gateText)}${escapeHtml(kmText)}</div>
            </div>
            <div class="breakdown-price">Rp ${formatIDR(item.rates['Gol I'])}</div>
        </div>`;
    }).join('');

    const relatedHtml = related.map((item) => `
        <a href="${escapeHtml(item.route.slug)}.html">
            <span>${escapeHtml(item.route.title)}</span>
            <span class="price">Rp ${formatIDR(item.result.totalRates['Gol I'])}</span>
        </a>`).join('');

    const faqHtml = faqs.map((item) => `
        <article class="seo-faq-item">
            <h3 class="seo-faq-q">${escapeHtml(item.q)}</h3>
            <p class="seo-faq-a">${escapeHtml(item.a)}</p>
        </article>`).join('');

    const svgSchematic = renderRouteSvg(route, result, network);
    const gateSequence = result.path.map(escapeHtml).join(' &rarr; ');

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
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">
    <style>${sharedSeoCss()}</style>
    <script type="application/ld+json">${JSON.stringify(faqSchema)}</script>
    <script type="application/ld+json">${JSON.stringify(breadcrumbSchema)}</script>
</head>
<body>
    <div class="app-container">
        <header class="app-header">
            <a href="../index.html" class="seo-brand-link" aria-label="Buka kalkulator TarifTol.id">
                <span class="brand-mark" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M6 20L9 4M18 20L15 4M12 6V9M12 12V15M12 18V20" stroke="white" stroke-width="2.2" stroke-linecap="round" />
                    </svg>
                </span>
                <span class="brand-text">
                    <strong>TarifTol<span class="dot">.</span>id</strong>
                </span>
            </a>
            <span class="subtitle">Panduan Rute &amp; Ongkos Jalan</span>
        </header>

        <main class="seo-card">
            <nav class="seo-breadcrumb" aria-label="Breadcrumb">
                <a href="../index.html">Kalkulator</a> &rsaquo; <a href="index.html">Rute Populer</a> &rsaquo; ${escapeHtml(route.region)}
            </nav>
            <span class="seo-region-tag">${escapeHtml(route.region)}</span>
            <h1 class="seo-title">Tarif Tol ${escapeHtml(route.title)}</h1>
            <p class="seo-lead">
                Estimasi total tarif tol dari gerbang <strong>${escapeHtml(route.origin)}</strong> menuju <strong>${escapeHtml(route.destination)}</strong> untuk kendaraan pribadi Golongan I adalah <strong>Rp ${gol1}</strong> sekali jalan atau <strong>Rp ${gol1PP}</strong> pulang-pergi (PP). Perjalanan tol ini melewati <strong>${result.breakdown.length} ruas</strong> dengan estimasi jarak tempuh ${metrics.totalKm > 0 ? `sekitar <strong>${formatKm(metrics.totalKm)} km</strong>` : 'antar gerbang tol'} dan waktu tempuh normal <strong>${escapeHtml(metrics.durationText)}</strong>.
            </p>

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

            ${svgSchematic ? `
            <section class="seo-svg-box" aria-label="Skema jalur rute tol">
                <h2 class="seo-section-title" style="margin-top:4px;">Skema Jalur Tol ${escapeHtml(route.origin)} ke ${escapeHtml(route.destination)}</h2>
                ${svgSchematic}
                <div class="seo-path-note">
                    <strong>Urutan lintasan gerbang (${result.path.length} titik):</strong> ${gateSequence}
                </div>
            </section>` : ''}

            <h2 class="seo-section-title">Daftar Tarif Resmi Golongan I sampai V</h2>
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

            <div class="route-breakdown" style="background:#FFFFFF; margin-top: 0;">
                <div class="breakdown-title">Rincian Per Ruas (${result.breakdown.length} ruas • Gol I)</div>
                ${breakdownHtml}
            </div>

            <h2 class="seo-section-title">Simulasi Ongkos Jalan (Tol + Estimasi BBM)</h2>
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
                    <li><strong>Gunakan satu kartu yang sama:</strong> Pada ruas sistem transaksi tertutup atau terintegrasi antar-operator, jangan menukar kartu di tengah perjalanan karena gerbang keluar membaca rekaman gerbang masuk Anda.</li>
                    <li><strong>Hindari denda saldo kurang:</strong> Kehabisan saldo di gardu tol keluar dapat memperlambat antrean dan pada ruas tertutup berisiko dikenakan tarif terjauh sesuai ketentuan operator jalan tol.</li>
                    <li><strong>Pantau diskon mudik atau libur nasional:</strong> Pada periode puncak arus mudik Lebaran maupun libur Natal dan Tahun Baru, operator jalan tol sering memberlakukan diskon tarif 10% hingga 20% pada tanggal tertentu sesuai ketetapan BPJT.</li>
                </ul>
            </div>

            <a class="seo-cta" href="${escapeHtml(calcLink)}">Buka Rute Ini di Kalkulator Interaktif</a>
            <a class="seo-cta-secondary" href="${escapeHtml(calcPPLink)}">Hitung Mode Pulang-Pergi (2x)</a>

            <h2 class="seo-section-title">Pertanyaan yang Sering Diajukan</h2>
            <section class="seo-faq-list" aria-label="Pertanyaan yang sering diajukan">
                ${faqHtml}
            </section>

            <p class="data-version-note" style="margin-top: 14px;">
                Data tarif per ${escapeHtml(metadata.lastUpdated)} • ${escapeHtml(metadata.source)}
            </p>

            <h2 class="seo-section-title">Rute Tol Populer Lainnya</h2>
            <div class="seo-related">
                ${relatedHtml}
            </div>
        </main>

        <footer class="app-footer">
            <div class="footer-content">
                <p class="disclaimer">
                    Data dari <a href="https://bpjt.pu.go.id/info-tarif-dan-golongan/" target="_blank">bpjt.pu.go.id</a>.<br>
                    Aplikasi independen, bukan resmi BPJT/Operator.
                </p>
                <div class="legal-links">
                    <a href="../index.html">Beranda</a> &bull;
                    <a href="index.html">Semua Rute</a> &bull;
                    <a href="../privacy.html">Kebijakan Privasi</a>
                </div>
            </div>
        </footer>
    </div>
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
                <span class="price">Rp ${formatIDR(item.result.totalRates['Gol I'])}</span>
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
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">
    <style>${sharedSeoCss()}</style>
</head>
<body>
    <div class="app-container">
        <header class="app-header">
            <a href="../index.html" class="seo-brand-link" aria-label="Buka kalkulator TarifTol.id">
                <span class="brand-mark" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M6 20L9 4M18 20L15 4M12 6V9M12 12V15M12 18V20" stroke="white" stroke-width="2.2" stroke-linecap="round" />
                    </svg>
                </span>
                <span class="brand-text">
                    <strong>TarifTol<span class="dot">.</span>id</strong>
                </span>
            </a>
            <span class="subtitle">Direktori Rute</span>
        </header>

        <main class="seo-card">
            <nav class="seo-breadcrumb" aria-label="Breadcrumb">
                <a href="../index.html">Kalkulator</a> &rsaquo; Rute Populer
            </nav>
            <h1 class="seo-title">Daftar Tarif Tol Rute Populer (${allComputed.length} Rute)</h1>
            <p class="seo-lead">Pilih rute perjalanan di bawah untuk membuka tabel lengkap Golongan I sampai V, skema jalur tol, rincian biaya per ruas, estimasi jarak tempuh kilometer, serta simulasi biaya BBM perjalanan Anda.</p>
            <a class="seo-cta" href="../index.html">Buka Kalkulator Semua Gerbang</a>
            <div class="seo-prose-box">
                <p><strong>Panduan cepat golongan BPJT:</strong> Golongan I mencakup mobil sedan, jip, pikap, minibus pribadi, dan bus. Golongan II dan III untuk truk angkutan 2 hingga 3 gandar, sedangkan Golongan IV dan V diperuntukkan bagi truk berat 4 dan 5 gandar atau lebih.</p>
            </div>
            ${sectionsHtml}
            <p class="data-version-note" style="margin-top: 18px;">
                Data tarif per ${escapeHtml(metadata.lastUpdated)} • ${escapeHtml(metadata.source)}
            </p>
        </main>

        <footer class="app-footer">
            <div class="footer-content">
                <div class="legal-links">
                    <a href="../index.html">Beranda</a> &bull;
                    <a href="../privacy.html">Kebijakan Privasi</a>
                </div>
            </div>
        </footer>
    </div>
</body>
</html>
`;
}

function renderSitemap(allComputed, metadata) {
    const lastmod = metadata.lastUpdated || '2026-03-01';
    const urls = [
        { loc: `${BASE_URL}/`, priority: '1.0' },
        { loc: `${BASE_URL}/rute/`, priority: '0.9' },
        { loc: `${BASE_URL}/privacy.html`, priority: '0.3' },
        ...allComputed.map((item) => ({
            loc: `${BASE_URL}/rute/${item.route.slug}.html`,
            priority: '0.8'
        }))
    ];

    const entries = urls.map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`).join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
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

    fs.mkdirSync(RUTE_DIR, { recursive: true });
    for (const entry of fs.readdirSync(RUTE_DIR)) {
        if (entry.endsWith('.html')) {
            fs.unlinkSync(path.join(RUTE_DIR, entry));
        }
    }

    for (const item of allComputed) {
        const html = renderRoutePage(item.route, item.result, allComputed, network);
        fs.writeFileSync(path.join(RUTE_DIR, `${item.route.slug}.html`), html, 'utf8');
    }

    fs.writeFileSync(path.join(RUTE_DIR, 'index.html'), renderDirectoryPage(allComputed, network), 'utf8');
    fs.writeFileSync(SITEMAP_PATH, renderSitemap(allComputed, network.metadata), 'utf8');
    fs.writeFileSync(ROBOTS_PATH, `User-agent: *\nAllow: /\n\nSitemap: ${BASE_URL}/sitemap.xml\n`, 'utf8');

    console.log(`SEO generation complete: ${allComputed.length} route pages + rute/index.html + sitemap.xml + robots.txt`);
}

main();
