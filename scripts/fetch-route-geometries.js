'use strict';

/**
 * Build-time OSRM highway geometry fetcher (100% free OpenStreetMap routing).
 * Fetches road-hugging polylines ONCE at build time and caches them in data/route_geometries.json
 * so static rute/*.html and ruas/*.html render exact toll road curves with ZERO runtime API calls.
 */

const fs = require('fs');
const path = require('path');
const { TollGraph } = require('../toll_graph.js');
const { CURATED_ROUTES } = require('./generate-seo-pages.js');
const { collectAllSegments } = require('./seo-ruas.js');

const ROOT = path.resolve(__dirname, '..');
const NETWORK_PATH = path.join(ROOT, 'data', 'toll_network.json');
const OUT_PATH = path.join(ROOT, 'data', 'route_geometries.json');

const OSRM_BASE = 'https://router.project-osrm.org/route/v1/driving';

function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
}

function downsample(coords, maxPoints = 90) {
    if (!Array.isArray(coords) || coords.length <= maxPoints) {
        return coords.map(([lng, lat]) => [Number(lat.toFixed(4)), Number(lng.toFixed(4))]);
    }
    const out = [];
    const step = (coords.length - 1) / (maxPoints - 1);
    for (let i = 0; i < maxPoints; i++) {
        const idx = Math.round(i * step);
        const [lng, lat] = coords[Math.min(coords.length - 1, idx)];
        out.push([Number(lat.toFixed(4)), Number(lng.toFixed(4))]);
    }
    return out;
}

async function fetchOsrmPolyline(points, timeoutMs = 12000) {
    if (!Array.isArray(points) || points.length < 2) return null;
    // OSRM handles up to ~25 waypoints cleanly; sample waypoints if very long
    let waypoints = points;
    if (points.length > 20) {
        waypoints = [];
        const step = (points.length - 1) / 19;
        for (let i = 0; i < 20; i++) {
            waypoints.push(points[Math.round(i * step)]);
        }
    }
    const coordStr = waypoints.map((p) => `${p.lng.toFixed(5)},${p.lat.toFixed(5)}`).join(';');
    const url = `${OSRM_BASE}/${coordStr}?overview=simplified&geometries=geojson&steps=false`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const res = await fetch(url, {
            signal: controller.signal,
            headers: { 'User-Agent': 'TarifTol-BuildGeo/1.0 (+https://tariftol.monliev.my.id)' }
        });
        if (!res.ok) return null;
        const data = await res.json();
        const coords = data && data.routes && data.routes[0] && data.routes[0].geometry && data.routes[0].geometry.coordinates;
        if (!Array.isArray(coords) || coords.length < 2) return null;
        return downsample(coords, 85);
    } catch {
        return null;
    } finally {
        clearTimeout(timer);
    }
}

function resolvePoints(gateNames, gateCoords) {
    const pts = [];
    const seen = new Set();
    for (const g of gateNames) {
        const c = gateCoords[g];
        if (!c || seen.has(g)) continue;
        seen.add(g);
        pts.push({ name: g, lat: c.lat, lng: c.lng });
    }
    return pts;
}

async function main() {
    const force = process.argv.includes('--force');
    const network = JSON.parse(fs.readFileSync(NETWORK_PATH, 'utf8'));
    const graph = TollGraph.fromNetwork(network);
    const gateCoords = network.gateCoords || {};

    const existing = (!force && fs.existsSync(OUT_PATH))
        ? JSON.parse(fs.readFileSync(OUT_PATH, 'utf8'))
        : { routes: {}, ruas: {} };
    if (!existing.routes) existing.routes = {};
    if (!existing.ruas) existing.ruas = {};

    const jobs = [];
    for (const route of CURATED_ROUTES) {
        if (existing.routes[route.slug] && existing.routes[route.slug].length >= 2) continue;
        const result = graph.getShortestPath(route.origin, route.destination);
        if (!result || result.error) continue;
        const pts = resolvePoints(result.path, gateCoords);
        if (pts.length >= 2) jobs.push({ bucket: 'routes', slug: route.slug, pts });
    }

    const allSegments = collectAllSegments(network);
    for (const seg of allSegments) {
        if (existing.ruas[seg.slug] && existing.ruas[seg.slug].length >= 2) continue;
        const pts = resolvePoints(seg.gates, gateCoords);
        if (pts.length >= 2) jobs.push({ bucket: 'ruas', slug: seg.slug, pts });
    }

    console.log(`Fetching OSRM road geometries for ${jobs.length} routes/ruas...`);
    let okCount = 0;
    let failCount = 0;
    const CONCURRENCY = 4;

    for (let i = 0; i < jobs.length; i += CONCURRENCY) {
        const slice = jobs.slice(i, i + CONCURRENCY);
        const results = await Promise.all(slice.map(async (job) => {
            const poly = await fetchOsrmPolyline(job.pts);
            return { job, poly };
        }));
        for (const { job, poly } of results) {
            if (poly) {
                existing[job.bucket][job.slug] = poly;
                okCount++;
            } else {
                failCount++;
            }
        }
        if (i + CONCURRENCY < jobs.length) {
            await sleep(180);
        }
    }

    existing._meta = {
        updatedAt: new Date().toISOString().slice(0, 10),
        source: 'OSRM / OpenStreetMap',
        routeCount: Object.keys(existing.routes).length,
        ruasCount: Object.keys(existing.ruas).length
    };

    fs.writeFileSync(OUT_PATH, JSON.stringify(existing) + '\n', 'utf8');
    console.log(`Done! Saved ${existing._meta.routeCount} routes + ${existing._meta.ruasCount} ruas to data/route_geometries.json (new ok: ${okCount}, fallback: ${failCount}).`);
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
