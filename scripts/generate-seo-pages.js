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

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatIDR(num) {
    return new Intl.NumberFormat('id-ID').format(num);
}

function sharedSeoCss() {
    return `
        body { padding-bottom: 36px; }
        .seo-brand-link { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; color: #0F172A; }
        .seo-card { background: #F4F6F8; border: 1px solid #E2E8F0; border-radius: 24px; padding: 20px 18px; color: #0F172A; }
        .seo-breadcrumb { font-size: 12px; color: #475569; margin-bottom: 12px; font-weight: 600; }
        .seo-breadcrumb a { color: #0B57D0; text-decoration: none; font-weight: 800; }
        .seo-title { font-size: 21px; font-weight: 800; color: #0F172A; margin-bottom: 8px; line-height: 1.25; letter-spacing: -0.02em; }
        .seo-lead { font-size: 14px; color: #0F172A; line-height: 1.55; margin-bottom: 16px; font-weight: 600; }
        .seo-table-wrap { background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 18px; padding: 8px 14px; margin: 14px 0 18px; overflow-x: auto; }
        .seo-table { width: 100%; border-collapse: collapse; font-size: 13px; }
        .seo-table th, .seo-table td { border-bottom: 1px solid #E2E8F0; padding: 10px 6px; text-align: left; }
        .seo-table tr:last-child td { border-bottom: none; }
        .seo-table th { font-size: 10px; text-transform: uppercase; letter-spacing: 0.08em; color: #475569; font-weight: 800; }
        .seo-table td.num { text-align: right; font-weight: 800; color: #0F172A; white-space: nowrap; font-variant-numeric: tabular-nums; }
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

function renderRoutePage(route, result, allComputed, metadata) {
    const r = result.totalRates;
    const gol1 = formatIDR(r['Gol I']);
    const gol1PP = formatIDR(r['Gol I'] * 2);
    const canonical = `${BASE_URL}/rute/${route.slug}.html`;
    const calcLink = `../index.html?origin=${encodeURIComponent(route.origin)}&destination=${encodeURIComponent(route.destination)}`;
    const calcPPLink = `${calcLink}&trip=pp`;

    const pageTitle = `Tarif Tol ${route.title} ${metadata.lastUpdated.slice(0, 4)} (Golongan I s.d. V) | TarifTol.id`;
    const metaDesc = `Cek rincian tarif tol ${route.origin} ke ${route.destination} terbaru: Golongan I Rp ${gol1} (PP Rp ${gol1PP}), lengkap Gol II sampai V dan rincian per ruas.`;

    const related = allComputed
        .filter((x) => x.route.slug !== route.slug && x.route.region === route.region)
        .concat(allComputed.filter((x) => x.route.slug !== route.slug && x.route.region !== route.region))
        .slice(0, 5);

    const faqSchema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
            {
                '@type': 'Question',
                name: `Berapa tarif tol ${route.origin} ke ${route.destination} untuk Golongan I?`,
                acceptedAnswer: {
                    '@type': 'Answer',
                    text: `Total tarif tol dari ${route.origin} menuju ${route.destination} untuk kendaraan Golongan I (sedan, jip, pikap, minibus) adalah Rp ${gol1} sekali jalan, atau Rp ${gol1PP} pulang-pergi (PP).`
                }
            },
            {
                '@type': 'Question',
                name: `Berapa ruas tol yang dilewati dari ${route.origin} ke ${route.destination}?`,
                acceptedAnswer: {
                    '@type': 'Answer',
                    text: `Perjalanan ini melintasi ${result.breakdown.length} ruas tol: ${result.breakdown.map((b) => `${b.segment} (Rp ${formatIDR(b.rates['Gol I'])})`).join(', ')}.`
                }
            }
        ]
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

    const rowsHtml = ['Gol I', 'Gol II', 'Gol III', 'Gol IV', 'Gol V'].map((cls) => `
        <tr>
            <td>${cls}</td>
            <td class="num">Rp ${formatIDR(r[cls])}</td>
            <td class="num">Rp ${formatIDR(r[cls] * 2)}</td>
        </tr>`).join('');

    const breakdownHtml = result.breakdown.map((item) => `
        <div class="breakdown-row">
            <div>
                <div class="breakdown-segment">${escapeHtml(item.segment)}</div>
                ${item.from && item.to ? `<div class="breakdown-gates">${escapeHtml(item.from === item.to ? `${item.from} (Sistem Terbuka)` : `${item.from} → ${item.to}`)}</div>` : ''}
            </div>
            <div class="breakdown-price">Rp ${formatIDR(item.rates['Gol I'])}</div>
        </div>`).join('');

    const relatedHtml = related.map((item) => `
        <a href="${escapeHtml(item.route.slug)}.html">
            <span>${escapeHtml(item.route.title)}</span>
            <span class="price">Rp ${formatIDR(item.result.totalRates['Gol I'])}</span>
        </a>`).join('');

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
            <span class="subtitle">Panduan Rute Populer</span>
        </header>

        <main class="seo-card">
            <nav class="seo-breadcrumb" aria-label="Breadcrumb">
                <a href="../index.html">Kalkulator</a> &rsaquo; <a href="index.html">Rute Populer</a> &rsaquo; ${escapeHtml(route.region)}
            </nav>
            <span class="seo-region-tag">${escapeHtml(route.region)}</span>
            <h1 class="seo-title">Tarif Tol ${escapeHtml(route.title)}</h1>
            <p class="seo-lead">
                Estimasi total tarif tol dari gerbang <strong>${escapeHtml(route.origin)}</strong> ke <strong>${escapeHtml(route.destination)}</strong> untuk Golongan I adalah <strong>Rp ${gol1}</strong> sekali jalan (atau <strong>Rp ${gol1PP}</strong> pulang-pergi).
            </p>

            <div class="seo-table-wrap">
                <table class="seo-table">
                    <thead>
                        <tr>
                            <th>Golongan</th>
                            <th style="text-align:right;">Sekali Jalan</th>
                            <th style="text-align:right;">Pulang-Pergi (2×)</th>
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

            <a class="seo-cta" href="${escapeHtml(calcLink)}">Buka Rute Ini di Kalkulator Interaktif</a>
            <a class="seo-cta-secondary" href="${escapeHtml(calcPPLink)}">Hitung Mode Pulang-Pergi (2×)</a>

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

function renderDirectoryPage(allComputed, metadata) {
    const groups = new Map();
    for (const item of allComputed) {
        const reg = item.route.region;
        if (!groups.has(reg)) groups.set(reg, []);
        groups.get(reg).push(item);
    }

    const sectionsHtml = Array.from(groups.entries()).map(([region, items]) => {
        const links = items.map((item) => `
            <a href="${escapeHtml(item.route.slug)}.html">
                <span>${escapeHtml(item.route.title)}</span>
                <span class="price">Rp ${formatIDR(item.result.totalRates['Gol I'])}</span>
            </a>`).join('');
        return `
            <h2 class="seo-section-title">${escapeHtml(region)}</h2>
            <div class="seo-related">${links}</div>`;
    }).join('');

    return `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Daftar Tarif Tol Rute Populer Indonesia | TarifTol.id</title>
    <meta name="description" content="Kumpulan lengkap tarif tol rute populer di Trans Jawa, Jabodetabek, Jawa Barat, Sumatera, Bali, Sulawesi, dan Kalimantan (Golongan I sampai V).">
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
            <p class="seo-lead">Pilih rute di bawah untuk melihat tarif lengkap Golongan I sampai V, estimasi pulang-pergi (PP), dan rincian biaya per ruas tol.</p>
            <a class="seo-cta" href="../index.html">Buka Kalkulator Semua Gerbang</a>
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
        const html = renderRoutePage(item.route, item.result, allComputed, network.metadata);
        fs.writeFileSync(path.join(RUTE_DIR, `${item.route.slug}.html`), html, 'utf8');
    }

    fs.writeFileSync(path.join(RUTE_DIR, 'index.html'), renderDirectoryPage(allComputed, network.metadata), 'utf8');
    fs.writeFileSync(SITEMAP_PATH, renderSitemap(allComputed, network.metadata), 'utf8');
    fs.writeFileSync(ROBOTS_PATH, `User-agent: *\nAllow: /\n\nSitemap: ${BASE_URL}/sitemap.xml\n`, 'utf8');

    console.log(`SEO generation complete: ${allComputed.length} route pages + rute/index.html + sitemap.xml + robots.txt`);
}

main();
