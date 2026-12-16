'use strict';

/**
 * Lightweight BPJT tariff & announcement watcher.
 * Usage:
 *   node scripts/check-bpjt-updates.js          # Check live BPJT pages vs local dataset metadata
 *   node scripts/check-bpjt-updates.js --save   # Update local snapshot hash in data/bpjt_watch_state.json
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const NETWORK_PATH = path.join(ROOT, 'data', 'toll_network.json');
const STATE_PATH = path.join(ROOT, 'data', 'bpjt_watch_state.json');

const WATCH_URLS = [
    { id: 'bpjt_tabel_tarif', url: 'https://bpjt.pu.go.id/tabel-tarif-tol' },
    { id: 'bpjt_info_tarif', url: 'https://bpjt.pu.go.id/info-tarif-dan-golongan/' },
    { id: 'bpjt_berita', url: 'https://bpjt.pu.go.id/berita' }
];

function stripNoise(html) {
    return String(html || '')
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/csrf[-_]?token["']?\s*[:=]\s*["'][^"']+["']/gi, '')
        .replace(/\s+/g, ' ')
        .trim();
}

function extractTariffMentions(html) {
    const clean = stripNoise(html).replace(/<[^>]+>/g, '\n');
    const lines = clean.split('\n').map((l) => l.trim()).filter(Boolean);
    const hits = [];
    const seen = new Set();
    for (const line of lines) {
        if (/(penyesuaian tarif|tarif tol baru|pemberlakuan tarif|berlaku mulai|diskon tarif tol)/i.test(line)) {
            const snippet = line.slice(0, 160);
            if (!seen.has(snippet)) {
                seen.add(snippet);
                hits.push(snippet);
            }
        }
        if (hits.length >= 10) break;
    }
    return hits;
}

async function fetchWithTimeout(url, timeoutMs = 15000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const res = await fetch(url, {
            signal: controller.signal,
            headers: {
                'User-Agent': 'TarifTol-Monitor/1.0 (+https://github.com/monliev/cek-tarif-tol)',
                Accept: 'text/html,application/xhtml+xml'
            }
        });
        const text = await res.text();
        return { ok: res.ok, status: res.status, text };
    } finally {
        clearTimeout(timer);
    }
}

async function main() {
    const saveMode = process.argv.includes('--save');
    const network = JSON.parse(fs.readFileSync(NETWORK_PATH, 'utf8'));
    const prevState = fs.existsSync(STATE_PATH)
        ? JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'))
        : { checkedAt: null, hashes: {} };

    console.log('TarifTol.id BPJT Update Checker');
    console.log(`Local dataset version : ${network.metadata.version} (lastUpdated: ${network.metadata.lastUpdated})`);
    console.log(`Previous watch check  : ${prevState.checkedAt || 'never'}\n`);

    const nextHashes = { ...(prevState.hashes || {}) };
    const changes = [];
    const tariffNews = [];

    for (const target of WATCH_URLS) {
        try {
            const res = await fetchWithTimeout(target.url);
            if (!res.ok) {
                console.log(`  WARN  ${target.id} (${target.url}) -> HTTP ${res.status}`);
                continue;
            }
            const normalized = stripNoise(res.text);
            const hash = crypto.createHash('sha256').update(normalized).digest('hex').slice(0, 16);
            const oldHash = prevState.hashes ? prevState.hashes[target.id] : null;
            const changed = Boolean(oldHash && oldHash !== hash);
            nextHashes[target.id] = hash;

            if (changed) {
                changes.push({ id: target.id, url: target.url, oldHash, hash });
                console.log(`  DIFF  ${target.id} changed (${oldHash} -> ${hash})`);
            } else {
                console.log(`  OK    ${target.id} hash=${hash}${oldHash ? ' (unchanged)' : ' (baseline)'}`);
            }

            const mentions = extractTariffMentions(res.text);
            for (const m of mentions) {
                tariffNews.push(`[${target.id}] ${m}`);
            }
        } catch (err) {
            console.log(`  WARN  ${target.id} fetch failed: ${err.message}`);
        }
    }

    if (tariffNews.length > 0) {
        console.log('\nDetected tariff-related mentions on BPJT pages:');
        for (const item of tariffNews.slice(0, 10)) {
            console.log(`  - ${item}`);
        }
    }

    if (saveMode) {
        const snapshot = {
            checkedAt: new Date().toISOString(),
            datasetLastUpdated: network.metadata.lastUpdated,
            hashes: nextHashes
        };
        fs.writeFileSync(STATE_PATH, JSON.stringify(snapshot, null, 2) + '\n', 'utf8');
        console.log(`\nSaved baseline state to ${path.relative(ROOT, STATE_PATH)}`);
    } else if (changes.length > 0) {
        console.log(`\nAction suggested: ${changes.length} BPJT source page(s) changed. Review official tariff updates and run 'node scripts/check-bpjt-updates.js --save' after verifying.`);
    } else {
        console.log('\nCheck complete.');
    }
}

if (require.main === module) {
    main().catch((err) => {
        console.error(err);
        process.exit(1);
    });
}

module.exports = { stripNoise, extractTariffMentions };
