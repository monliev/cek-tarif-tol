'use strict';

const {
    renderWebHeader,
    renderWebFooter,
    renderAppPromoCard,
    matchCallCenters,
    renderCallCentersSidebarBox,
    renderInteractiveOsmMap,
    renderAffiliateBlock,
    renderCorridorRestAreas,
    renderFaqSection
} = require('./seo-guides.js');

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatIDR(num) {
    const val = Number(num);
    return new Intl.NumberFormat('id-ID').format(Math.round(Number.isFinite(val) ? val : 0));
}

const GOL_KEY_MAP = {
    'Gol I': 'gol1',
    'Gol II': 'gol2',
    'Gol III': 'gol3',
    'Gol IV': 'gol4',
    'Gol V': 'gol5'
};

function getRate(rates, label) {
    if (!rates) return 0;
    const mapped = GOL_KEY_MAP[label];
    const v = rates[label] !== undefined ? rates[label] : (mapped ? rates[mapped] : undefined);
    return typeof v === 'number' && Number.isFinite(v) ? v : 0;
}

function formatKm(km) {
    return Number(km.toFixed(1)).toLocaleString('id-ID');
}

function slugifyRuas(name) {
    return String(name)
        .toLowerCase()
        .replace(/\([^)]*\)/g, (m) => ' ' + m.slice(1, -1) + ' ')
        .replace(/&/g, ' dan ')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .replace(/-{2,}/g, '-');
}

function collectAllSegments(network) {
    const usedSlugs = new Set();
    const makeUniqueSlug = (name) => {
        let base = slugifyRuas(name);
        if (!usedSlugs.has(base)) {
            usedSlugs.add(base);
            return base;
        }
        let n = 2;
        while (usedSlugs.has(`${base}-${n}`)) n++;
        const unique = `${base}-${n}`;
        usedSlugs.add(unique);
        return unique;
    };

    const segments = [];

    for (const seg of network.closedCorridors || []) {
        const stops = seg.cumulativeStops || [];
        const gates = stops.map((s) => s.gate);
        const last = stops[stops.length - 1];
        const first = stops[0];
        const totalKm = last && typeof last.km === 'number' ? Math.max(0, last.km - (first.km || 0)) : 0;
        const maxGol1 = getRate(last && last.rates, 'Gol I');
        const minGol1 = stops.length > 1 ? getRate(stops[1].rates, 'Gol I') : maxGol1;

        segments.push({
            kind: 'closed',
            systemLabel: 'Sistem Tertutup',
            slug: makeUniqueSlug(seg.name),
            name: seg.name,
            region: seg.region || 'Indonesia',
            gates,
            originGate: first ? first.gate : '',
            destGate: last ? last.gate : '',
            totalKm: Math.round(totalKm * 10) / 10,
            minGol1,
            maxGol1,
            fullRates: last ? last.rates : null,
            stops
        });
    }

    for (const seg of network.pointToPointSegments || []) {
        const gates = [seg.from, seg.to].filter(Boolean);
        segments.push({
            kind: 'p2p',
            systemLabel: 'Ruas Langsung (P2P)',
            slug: makeUniqueSlug(seg.name),
            name: seg.name,
            region: seg.region || 'Indonesia',
            gates,
            originGate: seg.from || '',
            destGate: seg.to || '',
            totalKm: typeof seg.km === 'number' ? Math.round(seg.km * 10) / 10 : 0,
            minGol1: getRate(seg.rates, 'Gol I'),
            maxGol1: getRate(seg.rates, 'Gol I'),
            fullRates: seg.rates || null,
            stops: []
        });
    }

    for (const seg of network.openSegments || []) {
        const gates = (seg.gates || []).slice();
        segments.push({
            kind: 'open',
            systemLabel: 'Sistem Terbuka (Flat)',
            slug: makeUniqueSlug(seg.name),
            name: seg.name,
            region: seg.region || 'Indonesia',
            gates,
            originGate: gates[0] || '',
            destGate: gates[gates.length - 1] || gates[0] || '',
            totalKm: typeof seg.km === 'number' ? Math.round(seg.km * 10) / 10 : 0,
            minGol1: getRate(seg.rates, 'Gol I'),
            maxGol1: getRate(seg.rates, 'Gol I'),
            fullRates: seg.rates || null,
            stops: []
        });
    }

    return segments;
}

function buildSegmentConnections(segments, network) {
    // Build gate -> set of equivalent gates via junctions
    const equiv = new Map();
    const link = (a, b) => {
        if (!equiv.has(a)) equiv.set(a, new Set([a]));
        if (!equiv.has(b)) equiv.set(b, new Set([b]));
        equiv.get(a).add(b);
        equiv.get(b).add(a);
    };
    for (const j of network.junctions || []) {
        if (j.a && j.b) link(j.a, j.b);
    }

    const gateToSegs = new Map();
    for (const seg of segments) {
        for (const g of seg.gates) {
            if (!gateToSegs.has(g)) gateToSegs.set(g, new Set());
            gateToSegs.get(g).add(seg);
        }
    }

    const connMap = new Map();
    for (const seg of segments) {
        const connected = new Set();
        for (const g of seg.gates) {
            const neighbors = equiv.get(g) || new Set([g]);
            for (const ng of neighbors) {
                const others = gateToSegs.get(ng);
                if (!others) continue;
                for (const other of others) {
                    if (other.slug !== seg.slug) connected.add(other);
                }
            }
        }
        connMap.set(seg.slug, Array.from(connected));
    }
    return connMap;
}

function renderRuasDetailPage(seg, connectedSegs, matchingRoutes, ctx) {
    const { baseUrl, sharedCss, siteConfig, affiliates, restAreasData, callCentersData, metadata, gateCoords, routeGeometries } = ctx;
    const callCentersHtml = renderCallCentersSidebarBox(callCentersData, [seg.name], '../');
    const matchedOps = matchCallCenters(callCentersData, [seg.name]);
    const primaryOp = matchedOps[0];
    const emergencyBodyHtml = primaryOp
        ? `
            <h2 id="darurat-ruas" class="seo-section-title">Call Center &amp; Derek Gratis Resmi Tol ${escapeHtml(seg.name)}</h2>
            <div class="seo-prose-box">
                <p>Jika kendaraan mengalami mogok, ban pecah, atau kondisi darurat di ruas <strong>${escapeHtml(seg.name)}</strong>, segera menepi di bahu jalan kiri, nyalakan hazard, catat patok KM terdekat, dan hubungi layanan resmi operator:</p>
            </div>
            <div class="seo-table-wrap">
                <table class="seo-table">
                    <thead>
                        <tr>
                            <th>Operator / BUJT</th>
                            <th>Nomor Call Center</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${matchedOps.map((op) => `
                        <tr>
                            <td><strong>${escapeHtml(op.operator)}</strong><span class="seo-subdesc">${escapeHtml(op.segmentsLabel)}</span></td>
                            <td class="num"><a href="tel:${escapeHtml(op.tel)}" style="display:inline-flex;align-items:center;justify-content:center;padding:6px 12px;border-radius:8px;background:#E6F3FE;color:#005BAB;font-size:16px;font-weight:700;text-decoration:none;font-variant-numeric:tabular-nums;">${escapeHtml(op.phone)}</a>${op.altPhone ? `<span class="seo-subdesc">Alt: ${escapeHtml(op.altPhone)}</span>` : ''}</td>
                        </tr>`).join('')}
                    </tbody>
                </table>
            </div>
            <div class="seo-callout info">
                <strong class="callout-title">Derek Resmi Operator Tol GRATIS</strong>
                Layanan derek resmi BUJT mengantar kendaraan gratis hingga gerbang tol keluar terdekat. Waspadai derek liar; baca <a href="../panduan/darurat-derek-tol.html" style="color:#0075DE;font-weight:600;">panduan darurat &amp; daftar kontak lengkap semua ruas &rarr;</a>.
            </div>`
        : '';
    const canonical = `${baseUrl}/ruas/${seg.slug}.html`;
    const year = (metadata.lastUpdated || '2026').slice(0, 4);

    const coords = gateCoords || {};
    const ruasPoints = [];
    const seenPts = new Set();
    for (const g of seg.gates || []) {
        const c = coords[g];
        if (!c || seenPts.has(g)) continue;
        seenPts.add(g);
        ruasPoints.push({ name: g, lat: Number(c.lat.toFixed(5)), lng: Number(c.lng.toFixed(5)) });
    }
    const ruasPolyline = routeGeometries && routeGeometries.ruas ? routeGeometries.ruas[seg.slug] : null;
    const ruasMapHtml = ruasPoints.length >= 2
        ? renderInteractiveOsmMap({
            sectionId: 'peta-ruas',
            heading: `Peta Ruas Tol ${seg.name}`,
            points: ruasPoints,
            polyline: ruasPolyline,
            captionHtml: `<strong>Gerbang pada ruas ini (${ruasPoints.length} titik):</strong> ${ruasPoints.map((p) => escapeHtml(p.name)).join(' &rarr; ')}<br><span style="font-size:11.5px;color:#64748B;">Garis biru = trase jalan tol, titik penanda = gerbang tol (OpenStreetMap).</span>`,
            fallbackSvg: ''
        })
        : '';

    const tariffHeadline = seg.kind === 'closed' && seg.minGol1 !== seg.maxGol1
        ? `Rp ${formatIDR(seg.minGol1)} – Rp ${formatIDR(seg.maxGol1)}`
        : `Rp ${formatIDR(seg.maxGol1)}`;

    const pageTitle = `Tarif & Profil Tol ${seg.name} ${year} (Gol I–V) | TarifTol.id`;
    const ccNote = primaryOp ? `, Call Center ${primaryOp.phone}` : '';
    const metaDesc = `Profil jalan tol ${seg.name} (${seg.region}): ${seg.systemLabel}${seg.totalKm > 0 ? `, ~${formatKm(seg.totalKm)} km` : ''}, tarif Gol I ${tariffHeadline}, daftar gerbang${ccNote}, dan rest area.`;

    const calcLink = seg.originGate && seg.destGate
        ? `../index.html?origin=${encodeURIComponent(seg.originGate)}&destination=${encodeURIComponent(seg.destGate)}`
        : '../index.html';

    const restAreasHtml = renderCorridorRestAreas(restAreasData, [seg.name], '../');
    const affiliateHtml = renderAffiliateBlock(affiliates, 'roadtrip', 'Perlengkapan Perjalanan untuk Ruas Tol Ini', 4);

    let tariffTableHtml = '';
    if (seg.kind === 'closed' && seg.stops.length > 1) {
        const originLabel = seg.stops[0].gate;
        const rows = seg.stops.slice(1).map((st) => `
            <tr>
                <td><strong>${escapeHtml(st.gate)}</strong>${typeof st.km === 'number' ? `<span class="seo-subdesc">~${formatKm(st.km)} km dari ${escapeHtml(originLabel)}</span>` : ''}</td>
                <td class="num">Rp ${formatIDR(getRate(st.rates, 'Gol I'))}</td>
                <td class="num">Rp ${formatIDR(getRate(st.rates, 'Gol II'))}</td>
                <td class="num">Rp ${formatIDR(getRate(st.rates, 'Gol IV'))}</td>
            </tr>`).join('');
        tariffTableHtml = `
            <input type="search" id="ruas-gate-filter" class="seo-filter-input" placeholder="Cari nama gerbang di ruas ini..." aria-label="Filter nama gerbang tol">
            <div class="seo-table-wrap">
                <table class="seo-table" id="ruas-tariff-table">
                    <thead>
                        <tr>
                            <th>Gerbang (dari ${escapeHtml(originLabel)})</th>
                            <th style="text-align:right;">Gol I</th>
                            <th style="text-align:right;">Gol II / III</th>
                            <th style="text-align:right;">Gol IV / V</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>
            <script>
            (function(){
                var inp = document.getElementById('ruas-gate-filter');
                var tbl = document.getElementById('ruas-tariff-table');
                if (!inp || !tbl) return;
                inp.addEventListener('input', function(){
                    var q = (inp.value || '').toLowerCase().trim();
                    var trs = tbl.querySelectorAll('tbody tr');
                    for (var i = 0; i < trs.length; i++) {
                        trs[i].style.display = !q || trs[i].textContent.toLowerCase().indexOf(q) !== -1 ? '' : 'none';
                    }
                });
            })();
            </script>`;
    } else if (seg.fullRates) {
        const classes = [
            { key: 'Gol I', desc: 'Sedan, Jip, Pikap, Minibus, Bus' },
            { key: 'Gol II', desc: 'Truk 2 gandar' },
            { key: 'Gol III', desc: 'Truk 3 gandar' },
            { key: 'Gol IV', desc: 'Truk 4 gandar' },
            { key: 'Gol V', desc: 'Truk 5 gandar atau lebih' }
        ];
        const rows = classes.map((c) => {
            const rate = getRate(seg.fullRates, c.key);
            return `
            <tr>
                <td><strong>${c.key}</strong><span class="seo-subdesc">${c.desc}</span></td>
                <td class="num">Rp ${formatIDR(rate)}</td>
                <td class="num">Rp ${formatIDR(rate * 2)}</td>
            </tr>`;
        }).join('');
        tariffTableHtml = `
            <div class="seo-table-wrap">
                <table class="seo-table">
                    <thead>
                        <tr>
                            <th>Golongan Kendaraan</th>
                            <th style="text-align:right;">Sekali Jalan</th>
                            <th style="text-align:right;">Pulang-Pergi (2x)</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>`;
    }

    const gatesBadges = seg.gates
        .map((g) => `<span class="seo-mini-badge" style="padding:4px 9px;font-size:11.5px;">${escapeHtml(g)}</span>`)
        .join('');

    const connectedHtml = connectedSegs.length > 0
        ? `
            <h2 id="koneksi-ruas" class="seo-section-title">Koneksi Ruas Tol Terhubung (${connectedSegs.length})</h2>
            <div class="seo-related">
                ${connectedSegs.slice(0, 8).map((c) => `
                    <a href="${escapeHtml(c.slug)}.html">
                        <span>${escapeHtml(c.name)}</span>
                        <span class="seo-rel-price">${c.totalKm > 0 ? `~${formatKm(c.totalKm)} km` : escapeHtml(c.region)}</span>
                    </a>`).join('')}
            </div>`
        : '';

    const matchingRoutesHtml = matchingRoutes.length > 0
        ? `
            <h2 class="seo-section-title">Rute Populer yang Melintasi Ruas Ini</h2>
            <div class="seo-related">
                ${matchingRoutes.slice(0, 6).map((item) => `
                    <a href="../rute/${escapeHtml(item.route.slug)}.html">
                        <span>Tarif Tol ${escapeHtml(item.route.title)}</span>
                        <span class="seo-rel-price">Rp ${formatIDR(item.result.totalRates['Gol I'])}</span>
                    </a>`).join('')}
            </div>`
        : '';

    const faqs = [
        {
            q: `Berapa tarif tol ${seg.name} untuk kendaraan Golongan I?`,
            a: `Tarif Golongan I (mobil pribadi, sedan, jip, pikap, bus) pada ruas ${seg.name} adalah ${tariffHeadline} untuk sekali jalan (${seg.systemLabel}).`
        },
        {
            q: `Apakah tol ${seg.name} menggunakan sistem terbuka atau sistem tertutup?`,
            a: `Ruas ${seg.name} beroperasi dengan ${seg.systemLabel}. ${seg.kind === 'open' ? 'Pembayaran dilakukan 1 kali saat tap masuk dengan tarif flat.' : 'Pastikan menggunakan 1 kartu e-Toll yang sama dari gerbang masuk hingga gerbang keluar agar terhindar dari denda 2x tarif terjauh.'}`
        },
        {
            q: `Gerbang tol apa saja yang ada di ruas ${seg.name}?`,
            a: `Gerbang utama pada ruas ini meliputi: ${seg.gates.join(', ')}.`
        },
        ...(primaryOp ? [{
            q: `Berapa nomor call center darurat & derek resmi tol ${seg.name}?`,
            a: `Untuk bantuan darurat atau derek resmi gratis pada ruas ${seg.name}, hubungi ${primaryOp.operator} di ${primaryOp.phone}${primaryOp.altPhone ? ` (alternatif ${primaryOp.altPhone})` : ''}, atau Call Center Jasa Marga 14080.`
        }] : [])
    ];

    const faqSchema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a }
        }))
    };

    const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${baseUrl}/` },
            { '@type': 'ListItem', position: 2, name: 'Direktori Ruas Tol', item: `${baseUrl}/ruas/` },
            { '@type': 'ListItem', position: 3, name: seg.name, item: canonical }
        ]
    };

    const faqSectionHtml = renderFaqSection(faqs);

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
    <style>${sharedCss}</style>
    <script type="application/ld+json">${JSON.stringify(faqSchema)}</script>
    <script type="application/ld+json">${JSON.stringify(breadcrumbSchema)}</script>
</head>
<body>
    ${renderWebHeader('../', 'ruas', affiliates, siteConfig)}
    <div class="app-container">
      <div class="seo-layout has-sidebar">
        <main class="seo-card">
            <nav class="seo-breadcrumb" aria-label="Breadcrumb">
                <a href="../index.html">Kalkulator</a> &rsaquo; <a href="index.html">Ruas Tol</a> &rsaquo; ${escapeHtml(seg.region)}
            </nav>
            <span class="seo-region-tag">${escapeHtml(seg.region)}</span>
            <h1 class="seo-title">Jalan Tol ${escapeHtml(seg.name)}</h1>
            <div class="seo-answer-box">
                Tarif tol <strong>${escapeHtml(seg.name)}</strong> (${escapeHtml(seg.region)}) terbaru untuk kendaraan Golongan I adalah <strong>${tariffHeadline}</strong> dengan sistem transaksi <strong>${escapeHtml(seg.systemLabel)}</strong>${seg.totalKm > 0 ? ` sepanjang sekitar <strong>${formatKm(seg.totalKm)} km</strong>` : ''}, mencakup <strong>${seg.gates.length} gerbang</strong>.
            </div>

            <nav class="seo-jump-links mobile-toc-only" aria-label="Navigasi bagian ruas">
                ${ruasMapHtml ? '<a class="seo-jump-pill" href="#peta-ruas">Peta Ruas</a>' : ''}
                <a class="seo-jump-pill" href="#tarif-ruas">Tarif &amp; Gerbang</a>
                ${emergencyBodyHtml ? '<a class="seo-jump-pill" href="#darurat-ruas">Call Center &amp; Derek</a>' : ''}
                ${connectedSegs.length > 0 ? '<a class="seo-jump-pill" href="#koneksi-ruas">Koneksi Ruas</a>' : ''}
                ${restAreasHtml ? '<a class="seo-jump-pill" href="#rest-area">Rest Area &amp; SPKLU</a>' : ''}
                <a class="seo-jump-pill" href="#faq">FAQ</a>
            </nav>

            <section class="seo-facts" aria-label="Metadata ruas tol">
                <div class="seo-fact">
                    <div class="seo-fact-label">Tarif Gol I</div>
                    <div class="seo-fact-val primary">${tariffHeadline}</div>
                </div>
                <div class="seo-fact">
                    <div class="seo-fact-label">Sistem Transaksi</div>
                    <div class="seo-fact-val">${escapeHtml(seg.systemLabel)}</div>
                </div>
                <div class="seo-fact">
                    <div class="seo-fact-label">Panjang Ruas</div>
                    <div class="seo-fact-val">${seg.totalKm > 0 ? `~${formatKm(seg.totalKm)} km` : 'Koridor Terbuka'}</div>
                </div>
                <div class="seo-fact">
                    <div class="seo-fact-label">Jumlah Gerbang</div>
                    <div class="seo-fact-val">${seg.gates.length} Gerbang</div>
                </div>
            </section>

            ${ruasMapHtml}

            <h2 id="tarif-ruas" class="seo-section-title">Rincian Tarif &amp; Daftar Gerbang</h2>
            ${tariffTableHtml}

            <div class="seo-prose-box">
                <p style="margin-bottom:8px;"><strong>Daftar Gerbang pada Ruas Ini:</strong></p>
                <div class="seo-badge-row" style="gap:6px;">${gatesBadges}</div>
            </div>

            <a class="seo-cta" href="${escapeHtml(calcLink)}">Hitung Rute Lintas Ruas dari ${escapeHtml(seg.originGate || 'Gerbang Ini')}</a>

            ${restAreasHtml}
            ${emergencyBodyHtml}
            ${connectedHtml}
            ${matchingRoutesHtml}
            ${affiliateHtml}

            ${faqSectionHtml}

            <div class="seo-prose-box">
                <p style="margin-bottom:0;"><strong>Referensi Sumber:</strong> Data tarif disusun dari publikasi resmi <a href="${escapeHtml(siteConfig.bpjtUrl)}" target="_blank" rel="noopener noreferrer" style="color:#0075DE;font-weight:600;">BPJT Kementerian PU</a>. Simpan nomor <a href="../panduan/darurat-derek-tol.html" style="color:#0075DE;font-weight:600;">Darurat &amp; Derek Gratis 14080</a> sebelum melintas.</p>
            </div>

            ${renderAppPromoCard('../')}
            <p class="data-version-note" style="margin-top:14px;">Data tarif per ${escapeHtml(metadata.lastUpdated)} • ${escapeHtml(metadata.source)}</p>
        </main>

        <aside class="seo-sidebar" aria-label="Navigasi dan call center ruas">
            <div class="seo-side-block">
                <span class="seo-side-label">Kalkulator Ruas</span>
                <a class="seo-cta" href="${escapeHtml(calcLink)}">Hitung Tarif Ruas Ini</a>
                <a class="seo-cta-secondary" href="index.html">Semua 70 Ruas Tol</a>
            </div>
            ${callCentersHtml}
            <div class="seo-side-block">
                <span class="seo-side-label">Daftar Isi</span>
                <nav class="seo-toc-list" aria-label="Daftar isi profil ruas">
                    ${ruasMapHtml ? '<a class="seo-toc-link" href="#peta-ruas">Peta Ruas Tol</a>' : ''}
                    <a class="seo-toc-link" href="#tarif-ruas">Rincian Tarif &amp; Gerbang</a>
                    ${restAreasHtml ? '<a class="seo-toc-link" href="#rest-area">Rest Area &amp; SPKLU</a>' : ''}
                    ${emergencyBodyHtml ? '<a class="seo-toc-link" href="#darurat-ruas">Call Center &amp; Derek</a>' : ''}
                    ${connectedSegs.length > 0 ? '<a class="seo-toc-link" href="#koneksi-ruas">Koneksi Ruas Terhubung</a>' : ''}
                    <a class="seo-toc-link" href="#perlengkapan">Perlengkapan</a>
                    <a class="seo-toc-link" href="#faq">Pertanyaan Umum (FAQ)</a>
                </nav>
            </div>
        </aside>
      </div>
    </div>
    ${renderWebFooter('../', siteConfig)}
</body>
</html>
`;
}

function renderRuasDirectoryPage(segments, ctx) {
    const { baseUrl, sharedCss, siteConfig, affiliates, metadata } = ctx;
    const canonical = `${baseUrl}/ruas/`;
    const groups = new Map();
    for (const seg of segments) {
        if (!groups.has(seg.region)) groups.set(seg.region, []);
        groups.get(seg.region).push(seg);
    }

    const sectionsHtml = Array.from(groups.entries()).map(([region, items]) => {
        const links = items.map((seg) => {
            const kmInfo = seg.totalKm > 0 ? ` • ~${formatKm(seg.totalKm)} km` : '';
            const priceLabel = seg.kind === 'closed' && seg.minGol1 !== seg.maxGol1
                ? `Rp ${formatIDR(seg.minGol1)}–${formatIDR(seg.maxGol1)}`
                : `Rp ${formatIDR(seg.maxGol1)}`;
            return `
            <a href="${escapeHtml(seg.slug)}.html">
                <span>${escapeHtml(seg.name)}${escapeHtml(kmInfo)}</span>
                <span class="seo-rel-price">${priceLabel}</span>
            </a>`;
        }).join('');
        return `
            <h2 class="seo-section-title">${escapeHtml(region)} (${items.length} ruas)</h2>
            <div class="seo-related">${links}</div>`;
    }).join('');

    const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${baseUrl}/` },
            { '@type': 'ListItem', position: 2, name: 'Direktori Ruas Tol', item: canonical }
        ]
    };

    return `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Direktori Ruas Jalan Tol Indonesia (${segments.length} Ruas) | TarifTol.id</title>
    <meta name="description" content="Daftar lengkap ${segments.length} ruas jalan tol di Indonesia (Trans Jawa, Jabodetabek, Trans Sumatera, Bali, Kalimantan, Sulawesi) beserta panjang km, daftar gerbang, dan tarif Golongan I sampai V.">
    <link rel="canonical" href="${escapeHtml(canonical)}">
    <link rel="stylesheet" href="../style.css">
    <link rel="icon" type="image/png" href="../assets/icon-192.png">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>${sharedCss}</style>
    <script type="application/ld+json">${JSON.stringify(breadcrumbSchema)}</script>
</head>
<body>
    ${renderWebHeader('../', 'ruas', affiliates, siteConfig)}
    <div class="app-container">
        <main class="seo-card">
            <nav class="seo-breadcrumb" aria-label="Breadcrumb">
                <a href="../index.html">Kalkulator</a> &rsaquo; Direktori Ruas Tol
            </nav>
            <span class="seo-region-tag">${segments.length} Ruas Aktif</span>
            <h1 class="seo-title">Direktori Ruas Jalan Tol Indonesia</h1>
            <p class="seo-lead">
                Jelajahi profil tiap ruas jalan tol di Indonesia: sistem transaksi (terbuka/tertutup), panjang kilometer, daftar gerbang, tarif Golongan I–V, koneksi ke ruas terhubung, serta Rest Area &amp; SPKLU EV.
            </p>
            <a class="seo-cta" href="../index.html">Hitung Tarif Lintas Ruas Otomatis</a>
            ${sectionsHtml}
            <p class="data-version-note" style="margin-top:18px;">Data tarif per ${escapeHtml(metadata.lastUpdated)} • ${escapeHtml(metadata.source)}</p>
        </main>
    </div>
    ${renderWebFooter('../', siteConfig)}
</body>
</html>
`;
}

module.exports = {
    collectAllSegments,
    buildSegmentConnections,
    renderRuasDetailPage,
    renderRuasDirectoryPage
};
