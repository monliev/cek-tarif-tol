'use strict';

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function extraWebSeoCss() {
    return `
        /* Editorial Highway Design System (inspired by design/read-DESIGN.md + Indonesian Toll Signage) */
        body { padding: 0; background: #FFFFFF; color: #1A1A1A; }
        .app-container { max-width: 1120px; padding: 28px 20px 48px; }
        .seo-layout { display: grid; grid-template-columns: 1fr; gap: 32px; align-items: start; }
        @media (min-width: 940px) { .seo-layout.has-sidebar { grid-template-columns: minmax(0, 1fr) 296px; gap: 40px; } }
        .seo-card { background: transparent; border: none; border-radius: 0; padding: 0; color: #1A1A1A; }
        .seo-sidebar { display: flex; flex-direction: column; gap: 20px; }
        @media (min-width: 940px) { .seo-sidebar { position: sticky; top: 76px; } }
        .seo-side-block { border-top: 2px solid #1A1A1A; padding-top: 12px; }
        .seo-side-block.emergency { border-top-color: #B91C1C; background: #FEF2F2; border: 1px solid #FECACA; border-top: 3px solid #B91C1C; border-radius: 8px; padding: 14px; }
        .seo-side-label { font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: #6B6963; margin-bottom: 10px; display: block; }
        .seo-toc-list { display: flex; flex-direction: column; border-left: 1px solid #E5E7EB; }
        .seo-toc-link { display: block; padding: 6px 0 6px 12px; font-size: 13px; font-weight: 600; color: #4B5563; text-decoration: none; border-left: 2px solid transparent; margin-left: -1px; }
        .seo-toc-link:hover { color: #046A38; border-left-color: #046A38; }
        .seo-cc-list { display: flex; flex-direction: column; gap: 10px; }
        .seo-cc-item { display: flex; flex-direction: column; gap: 2px; padding-bottom: 9px; border-bottom: 1px solid #FECACA; }
        .seo-cc-item:last-child { padding-bottom: 0; border-bottom: none; }
        .seo-cc-op { font-size: 12.5px; font-weight: 800; color: #1A1A1A; line-height: 1.35; }
        .seo-cc-seg { font-size: 11.5px; color: #6B6963; line-height: 1.35; }
        .seo-cc-phone { display: inline-flex; align-items: center; gap: 6px; margin-top: 3px; font-size: 13.5px; font-weight: 800; color: #B91C1C; text-decoration: none; font-variant-numeric: tabular-nums; }
        .seo-cc-phone:hover { text-decoration: underline; }
        .seo-breadcrumb { font-size: 12.5px; color: #6B6963; margin-bottom: 10px; font-weight: 600; }
        .seo-breadcrumb a { color: #1A1A1A; text-decoration: none; font-weight: 700; }
        .seo-breadcrumb a:hover { color: #046A38; text-decoration: underline; }
        .seo-region-tag { display: inline-block; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; color: #046A38; background: transparent; padding: 0; border-radius: 0; margin-bottom: 6px; }
        .seo-title { font-size: clamp(24px, 3vw, 32px); font-weight: 800; color: #1A1A1A; margin-bottom: 12px; line-height: 1.18; letter-spacing: -0.025em; }
        .seo-lead { font-size: 15px; color: #2D2D2A; line-height: 1.68; margin-bottom: 18px; font-weight: 500; }
        .seo-answer-box { background: #F8FAF9; border: 1px solid #DCE7E1; border-left: 4px solid #046A38; border-radius: 8px; padding: 14px 16px; margin: 14px 0 20px; font-size: 14.5px; line-height: 1.65; color: #1A1A1A; }
        .seo-answer-box strong { color: #046A38; }
        /* Unified Horizontal Toll Signboard Tariff Strip (replaces 4 AI dashboard cards) */
        .seo-facts { display: grid; grid-template-columns: repeat(2, 1fr); border: 1px solid #E5E7EB; border-top: 3px solid #046A38; border-radius: 8px; background: #FAFAFA; margin-bottom: 24px; overflow: hidden; }
        @media (min-width: 640px) { .seo-facts { grid-template-columns: repeat(4, 1fr); } }
        .seo-fact { background: transparent; border: none; border-right: 1px solid #E5E7EB; border-bottom: 1px solid #E5E7EB; border-radius: 0; padding: 14px 15px; }
        .seo-fact:nth-child(2n) { border-right: none; }
        @media (min-width: 640px) { .seo-fact { border-bottom: none; border-right: 1px solid #E5E7EB; } .seo-fact:nth-child(2n) { border-right: 1px solid #E5E7EB; } .seo-fact:last-child { border-right: none; } }
        .seo-fact-label { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #6B6963; margin-bottom: 5px; }
        .seo-fact-val { font-size: 17px; font-weight: 800; color: #1A1A1A; font-variant-numeric: tabular-nums; letter-spacing: -0.015em; }
        .seo-fact-val.primary { color: #046A38; }
        .seo-section-title { font-size: 18px; font-weight: 800; color: #1A1A1A; margin: 30px 0 12px; padding-top: 18px; border-top: 1px solid #E5E7EB; letter-spacing: -0.015em; }
        .seo-section-title.no-rule { border-top: none; padding-top: 0; margin-top: 12px; }
        .seo-table-wrap { background: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 8px; padding: 0; margin: 12px 0 20px; overflow-x: auto; }
        .seo-table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
        .seo-table th, .seo-table td { border-bottom: 1px solid #F1F5F9; padding: 11px 14px; text-align: left; vertical-align: top; }
        .seo-table tr:last-child td { border-bottom: none; }
        .seo-table th { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #6B6963; font-weight: 800; background: #FAFAFA; border-bottom: 1px solid #E5E7EB; }
        .seo-table td.num { text-align: right; font-weight: 800; color: #1A1A1A; white-space: nowrap; font-variant-numeric: tabular-nums; }
        .seo-subdesc { display: block; font-size: 11.5px; color: #6B6963; font-weight: 500; margin-top: 2px; }
        /* Vertical Journey Timeline for Route Breakdown */
        .seo-timeline { border-left: 2px solid #D1D5DB; margin: 14px 0 22px 10px; padding-left: 20px; display: flex; flex-direction: column; gap: 14px; }
        .seo-tl-item { position: relative; display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding-bottom: 12px; border-bottom: 1px dashed #E5E7EB; }
        .seo-tl-item:last-child { border-bottom: none; padding-bottom: 0; }
        .seo-tl-item::before { content: ''; position: absolute; left: -26px; top: 5px; width: 10px; height: 10px; border-radius: 50%; background: #FFFFFF; border: 2.5px solid #046A38; }
        .seo-tl-seg { font-size: 14px; font-weight: 800; color: #1A1A1A; line-height: 1.35; }
        .seo-tl-seg a { color: #1A1A1A; text-decoration: underline; text-decoration-color: #CBD5E1; text-underline-offset: 3px; }
        .seo-tl-seg a:hover { color: #046A38; text-decoration-color: #046A38; }
        .seo-tl-meta { font-size: 12px; color: #6B6963; margin-top: 2px; }
        .seo-tl-price { font-size: 14px; font-weight: 800; color: #046A38; white-space: nowrap; font-variant-numeric: tabular-nums; }
        .seo-prose-box { background: transparent; border: none; border-radius: 0; padding: 0; margin: 10px 0 18px; font-size: 14.5px; line-height: 1.72; color: #2D2D2A; }
        .seo-prose-box p { margin: 0 0 12px; }
        .seo-prose-box p:last-child { margin-bottom: 0; }
        .seo-prose-box ul, .seo-prose-box ol { margin: 8px 0 12px; padding-left: 20px; }
        .seo-prose-box li { margin-bottom: 7px; }
        .seo-jump-links { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0 16px; }
        @media (min-width: 940px) { .seo-jump-links.mobile-toc-only { display: none; } }
        .seo-jump-pill { display: inline-flex; align-items: center; min-height: 32px; padding: 4px 10px; border-radius: 6px; background: #FAFAFA; border: 1px solid #E5E7EB; color: #1A1A1A; text-decoration: none; font-size: 12px; font-weight: 700; }
        .seo-jump-pill:hover { background: #F0F7F3; border-color: #046A38; color: #046A38; }
        .seo-callout { border-radius: 8px; padding: 14px 16px; margin: 14px 0 18px; font-size: 13.5px; line-height: 1.65; }
        .seo-callout.warn { background: #FEF2F2; border: 1px solid #FECACA; border-left: 4px solid #B91C1C; color: #7F1D1D; }
        .seo-callout.tip { background: #F0F7F3; border: 1px solid #CDE4D8; border-left: 4px solid #046A38; color: #14532D; }
        .seo-callout.info { background: #F8FAFC; border: 1px solid #CBD5E1; border-left: 4px solid #0B57D0; color: #1E3A8A; }
        .seo-callout strong.callout-title { display: block; font-size: 14px; font-weight: 800; margin-bottom: 4px; }
        .seo-emergency-hero { display: flex; flex-direction: column; gap: 10px; background: #FEF2F2; border: 1px solid #FECACA; border-left: 4px solid #B91C1C; border-radius: 8px; padding: 16px 18px; margin: 14px 0 20px; }
        .seo-emergency-num { font-size: 30px; font-weight: 800; color: #991B1B; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
        .seo-call-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 9px 18px; border-radius: 8px; background: #B91C1C; color: #FFFFFF !important; text-decoration: none; font-size: 14px; font-weight: 800; }
        .seo-call-btn:hover { background: #991B1B; }
        .seo-cta { display: flex; align-items: center; justify-content: center; min-height: 44px; text-align: center; background: #1A1A1A; color: #FFFFFF !important; text-decoration: none; font-weight: 800; font-size: 14px; padding: 10px 16px; border-radius: 8px; margin: 10px 0 8px; box-shadow: none; }
        .seo-cta:hover { background: #046A38; }
        .seo-cta-secondary { display: flex; align-items: center; justify-content: center; min-height: 42px; text-align: center; background: #FFFFFF; border: 1px solid #CBD5E1; color: #1A1A1A !important; text-decoration: none; font-weight: 700; font-size: 13.5px; padding: 9px 16px; border-radius: 8px; margin-bottom: 10px; }
        .seo-cta-secondary:hover { border-color: #1A1A1A; background: #FAFAFA; }
        .seo-aff-box { background: #FAFAFA; border: 1px solid #E5E7EB; border-radius: 8px; padding: 16px; margin: 22px 0; }
        .seo-aff-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 12px; flex-wrap: wrap; }
        .seo-aff-title { font-size: 15px; font-weight: 800; color: #1A1A1A; margin: 0; }
        .seo-aff-tag { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #9A3412; }
        .seo-aff-grid { display: grid; grid-template-columns: 1fr; gap: 10px; }
        @media (min-width: 560px) { .seo-aff-grid { grid-template-columns: repeat(2, 1fr); } }
        .seo-aff-item { display: flex; flex-direction: column; justify-content: space-between; gap: 8px; background: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 8px; padding: 12px 13px; }
        .seo-aff-badge { display: inline-block; align-self: flex-start; font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #6B6963; }
        .seo-aff-name { font-size: 13.5px; font-weight: 800; color: #1A1A1A; line-height: 1.35; }
        .seo-aff-desc { font-size: 12.5px; color: #4B5563; line-height: 1.5; margin: 0; }
        .seo-aff-link { display: inline-flex; align-items: center; justify-content: center; min-height: 36px; padding: 6px 12px; border-radius: 6px; background: #C2410C; color: #FFFFFF !important; text-decoration: none; font-size: 12.5px; font-weight: 800; margin-top: 2px; }
        .seo-aff-link:hover { background: #9A3412; }
        .seo-aff-disclosure { margin: 10px 0 0; font-size: 11px; color: #6B6963; line-height: 1.5; }
        .seo-guide-grid { display: grid; grid-template-columns: 1fr; gap: 12px; margin: 14px 0 20px; }
        @media (min-width: 680px) { .seo-guide-grid { grid-template-columns: repeat(3, 1fr); } }
        .seo-guide-card { display: block; background: #FAFAFA; border: 1px solid #E5E7EB; border-radius: 8px; padding: 14px 15px; text-decoration: none; color: #1A1A1A; }
        .seo-guide-card:hover { background: #F0F7F3; border-color: #046A38; }
        .seo-guide-card strong { display: block; font-size: 14.5px; font-weight: 800; color: #1A1A1A; margin-bottom: 5px; }
        .seo-guide-card span { display: block; font-size: 12.5px; color: #4B5563; line-height: 1.5; }
        .seo-badge-row { display: inline-flex; gap: 5px; flex-wrap: wrap; }
        .seo-mini-badge { display: inline-block; font-size: 10.5px; font-weight: 700; padding: 2px 7px; border-radius: 4px; background: #F1F5F9; color: #1E293B; }
        .seo-mini-badge.ev { background: #ECFDF5; color: #065F46; }
        .seo-mini-badge.warn { background: #FEF3C7; color: #92400E; }
        .seo-faq-list { display: flex; flex-direction: column; border-top: 1px solid #E5E7EB; margin: 10px 0 22px; }
        .seo-faq-details { background: transparent; border: none; border-bottom: 1px solid #E5E7EB; border-radius: 0; padding: 12px 2px; }
        .seo-faq-summary { font-size: 14px; font-weight: 800; color: #1A1A1A; list-style: none; display: flex; align-items: center; justify-content: space-between; gap: 10px; cursor: pointer; }
        .seo-faq-summary::-webkit-details-marker { display: none; }
        .seo-faq-chevron { font-size: 13px; color: #6B6963; flex-shrink: 0; transition: transform 0.2s ease; }
        .seo-faq-details[open] .seo-faq-chevron { transform: rotate(180deg); }
        .seo-faq-details .seo-faq-a { font-size: 13.5px; color: #4B5563; line-height: 1.65; margin: 8px 0 0; }
        .seo-map-wrap { position: relative; border-radius: 8px; overflow: hidden; border: 1px solid #D1D5DB; background: #F8FAFC; min-height: 290px; }
        .seo-map-canvas { width: 100%; height: 320px; position: relative; z-index: 1; }
        @media (min-width: 720px) { .seo-map-canvas { height: 380px; } }
        .seo-map-caption { margin-top: 8px; font-size: 12px; color: #6B6963; line-height: 1.55; padding: 4px 0; }
        .seo-filter-input { width: 100%; min-height: 42px; padding: 9px 13px; border-radius: 8px; border: 1px solid #CBD5E1; background: #FFFFFF; color: #1A1A1A; font-size: 13.5px; font-weight: 600; margin-bottom: 10px; }
        .seo-related { display: flex; flex-direction: column; border-top: 1px solid #E5E7EB; }
        .seo-related a { display: flex; justify-content: space-between; align-items: center; min-height: 44px; padding: 9px 4px; background: transparent; border: none; border-bottom: 1px solid #F1F5F9; border-radius: 0; text-decoration: none; color: #1A1A1A; font-size: 13.5px; font-weight: 700; }
        .seo-related a:hover { color: #046A38; background: #FAFAFA; }
        .seo-related span.seo-rel-price { color: #046A38; font-size: 13.5px; font-weight: 800; line-height: 1.25; white-space: nowrap; margin-left: 10px; font-variant-numeric: tabular-nums; }
        .seo-app-promo { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; background: #1A1A1A; color: #FFFFFF; border-radius: 8px; padding: 16px 18px; margin: 22px 0 8px; }
        .seo-app-promo strong { display: block; font-size: 15px; font-weight: 800; margin-bottom: 3px; }
        .seo-app-promo span { display: block; font-size: 12.5px; color: #CBD5E1; line-height: 1.45; }
        .seo-app-promo a { display: inline-flex; align-items: center; justify-content: center; min-height: 38px; padding: 7px 15px; border-radius: 6px; background: #046A38; color: #FFFFFF !important; text-decoration: none; font-size: 13px; font-weight: 800; white-space: nowrap; }
        .seo-app-promo a:hover { background: #03542C; }
    `;
}

function renderWebHeader(prefix, activeSection, affiliates, siteConfig) {
    const p = prefix || '';
    const cta = (affiliates && affiliates.headerCta) || {
        label: 'Beli e-Money',
        url: 'https://shopee.co.id/search?keyword=kartu+emoney+mandiri+etoll',
        ariaLabel: 'Beli kartu e-Money di Shopee'
    };
    const navItems = [
        { id: 'calc', label: 'Kalkulator', href: `${p}index.html` },
        { id: 'rute', label: 'Rute Populer', href: `${p}rute/index.html` },
        { id: 'ruas', label: 'Ruas Tol', href: `${p}ruas/index.html` },
        { id: 'panduan', label: 'Panduan Tol', href: `${p}panduan/index.html` },
        { id: 'restarea', label: 'Rest Area & SPKLU', href: `${p}panduan/rest-area-spklu.html` },
        { id: 'tentang', label: 'Tentang', href: `${p}tentang.html` }
    ];

    const navHtml = navItems.map((item) => {
        const cls = item.id === activeSection ? 'web-nav-item active' : 'web-nav-item';
        const current = item.id === activeSection ? ' aria-current="page"' : '';
        return `<a href="${escapeHtml(item.href)}" class="${cls}"${current}>${escapeHtml(item.label)}</a>`;
    }).join('');

    return `
    <header class="web-navbar" aria-label="Navigasi situs ${escapeHtml(siteConfig.brandName)}">
        <div class="web-navbar-inner">
            <a href="${escapeHtml(p)}index.html" class="web-brand" aria-label="Beranda ${escapeHtml(siteConfig.brandName)}">
                <span class="brand-mark" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M6 20L9 4M18 20L15 4M12 6V9M12 12V15M12 18V20" stroke="white" stroke-width="2.2" stroke-linecap="round" />
                    </svg>
                </span>
                <span class="web-brand-copy">
                    <strong>TarifTol<span class="dot">.</span>id</strong>
                    <small>Portal Tarif &amp; Panduan Tol Indonesia</small>
                </span>
            </a>

            <nav class="web-nav-links" aria-label="Menu utama web">
                ${navHtml}
            </nav>

            <div class="web-nav-ctas">
                <a href="${escapeHtml(cta.url)}" class="web-cta-aff" target="_blank" rel="sponsored noopener noreferrer" aria-label="${escapeHtml(cta.ariaLabel)}">${escapeHtml(cta.label)}</a>
                <a href="${escapeHtml(p)}panduan/darurat-derek-tol.html" class="web-cta-emergency">Darurat ${escapeHtml(siteConfig.emergencyPhone || '14080')}</a>
            </div>
        </div>
    </header>`;
}

function renderWebFooter(prefix, siteConfig) {
    const p = prefix || '';
    const bpjtUrl = siteConfig.bpjtUrl || 'https://bpjt.pu.go.id/info-tarif-dan-golongan/';
    return `
    <footer class="web-footer">
        <div class="web-footer-inner">
            <div class="web-footer-brand">
                <strong>TarifTol<span class="dot">.</span>id</strong>
                <p>Kalkulator tarif tol lintas ruas dan panduan pengendara independen Indonesia. Sumber tarif resmi: <a href="${escapeHtml(bpjtUrl)}" target="_blank" rel="noopener noreferrer">BPJT Kementerian PU</a>. Bukan situs resmi BPJT atau operator jalan tol.</p>
            </div>
            <div class="web-footer-col">
                <h4>Jelajahi</h4>
                <a href="${escapeHtml(p)}index.html">Kalkulator Tarif Tol</a>
                <a href="${escapeHtml(p)}rute/index.html">Daftar Rute Populer</a>
                <a href="${escapeHtml(p)}ruas/index.html">Direktori Ruas Tol</a>
                <a href="${escapeHtml(p)}panduan/index.html">Panduan Pengendara Tol</a>
                <a href="${escapeHtml(p)}panduan/rest-area-spklu.html">Rest Area &amp; SPKLU EV</a>
            </div>
            <div class="web-footer-col">
                <h4>Bantuan &amp; Legal</h4>
                <a href="${escapeHtml(p)}panduan/darurat-derek-tol.html">Darurat &amp; Derek 14080</a>
                <a href="${escapeHtml(p)}tentang.html">Tentang TarifTol.id</a>
                <a href="${escapeHtml(p)}kontak.html">Kontak &amp; Koreksi Tarif</a>
                <a href="${escapeHtml(p)}privacy.html">Kebijakan Privasi</a>
            </div>
        </div>
    </footer>`;
}

function renderAppPromoCard(prefix) {
    const p = prefix || '';
    return `
        <aside class="seo-app-promo" aria-label="Gunakan kalkulator offline TarifTol.id">
            <div>
                <strong>Cek Tarif Tol Tanpa Sinyal di Perjalanan</strong>
                <span>Buka kalkulator interaktif TarifTol.id untuk hitung lintas semua gerbang, cek saldo e-Toll, dan akses nomor darurat 14080 secara offline.</span>
            </div>
            <a href="${escapeHtml(p)}index.html">Buka Kalkulator &rarr;</a>
        </aside>`;
}

function renderCallCentersSidebarBox(callCentersData, segmentNames, prefix) {
    if (!callCentersData || !Array.isArray(callCentersData.operators)) return '';
    const matched = [];
    const seen = new Set();
    for (const op of callCentersData.operators) {
        const hits = (op.matchSegments || []).some((kw) =>
            (segmentNames || []).some((seg) => String(seg).toLowerCase().includes(kw.toLowerCase()))
        );
        if (hits && !seen.has(op.id)) {
            seen.add(op.id);
            matched.push(op);
        }
    }
    const list = matched.length > 0 ? matched.slice(0, 4) : [callCentersData.operators[0]];
    const itemsHtml = list.map((op) => `
        <div class="seo-cc-item">
            <span class="seo-cc-op">${escapeHtml(op.operator)}</span>
            <span class="seo-cc-seg">${escapeHtml(op.segmentsLabel)}</span>
            <a href="tel:${escapeHtml(op.tel)}" class="seo-cc-phone">Hubungi ${escapeHtml(op.phone)}</a>
            ${op.altPhone ? `<span class="seo-cc-seg">Alternatif: ${escapeHtml(op.altPhone)}</span>` : ''}
        </div>`).join('');

    return `
        <div class="seo-side-block emergency">
            <span class="seo-side-label" style="color:#991B1B;">Call Center Darurat Ruas Ini</span>
            <div class="seo-cc-list">${itemsHtml}</div>
            <a href="${escapeHtml(prefix)}panduan/darurat-derek-tol.html" style="display:inline-block;margin-top:10px;font-size:12px;font-weight:800;color:#991B1B;text-decoration:none;">Lihat semua kontak BUJT &rarr;</a>
        </div>`;
}

function renderInteractiveOsmMap({ sectionId = 'peta-rute', heading, points, polyline, captionHtml, fallbackSvg }) {
    if ((!Array.isArray(points) || points.length === 0) && !fallbackSvg) return '';
    const mapId = `${sectionId}-canvas`;
    const pointsAttr = escapeHtml(JSON.stringify(points || []));
    const polyAttr = Array.isArray(polyline) && polyline.length >= 2 ? escapeHtml(JSON.stringify(polyline)) : '';

    const mapScript = Array.isArray(points) && points.length >= 2 ? `
            <script>
            (function(){
                var el = document.getElementById('${mapId}');
                if (!el) return;
                var loaded = false;
                function initMap() {
                    if (loaded) return;
                    loaded = true;
                    var pts = [];
                    var polyPts = [];
                    try { pts = JSON.parse(el.getAttribute('data-points') || '[]'); } catch (e) { return; }
                    try { polyPts = JSON.parse(el.getAttribute('data-polyline') || '[]'); } catch (e) { polyPts = []; }
                    if (pts.length < 2) return;
                    var link = document.createElement('link');
                    link.rel = 'stylesheet';
                    link.href = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css';
                    document.head.appendChild(link);
                    var script = document.createElement('script');
                    script.src = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js';
                    script.onload = function() {
                        if (typeof window.L === 'undefined') return;
                        el.innerHTML = '';
                        var map = L.map(el, { scrollWheelZoom: false });
                        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
                            maxZoom: 18,
                            attribution: '&copy; OpenStreetMap'
                        }).addTo(map);
                        L.control.scale({ imperial: false, maxWidth: 110 }).addTo(map);
                        var latlngs = (polyPts && polyPts.length >= 2)
                            ? polyPts
                            : pts.map(function(p){ return [p.lat, p.lng]; });
                        var poly = L.polyline(latlngs, { color: '#0B57D0', weight: 5, opacity: 0.92, lineJoin: 'round' }).addTo(map);
                        var pinIcon = function(bg) {
                            return L.divIcon({
                                className: '',
                                html: '<div style="width:16px;height:16px;border-radius:50%;background:' + bg + ';border:3px solid #FFFFFF;box-shadow:0 2px 6px rgba(15,23,42,0.35);"></div>',
                                iconSize: [16, 16],
                                iconAnchor: [8, 8]
                            });
                        };
                        pts.forEach(function(p, idx){
                            var isStart = idx === 0;
                            var isEnd = idx === pts.length - 1;
                            var marker;
                            if (isStart || isEnd) {
                                marker = L.marker([p.lat, p.lng], { icon: pinIcon(isStart ? '#0B57D0' : '#047857') }).addTo(map);
                            } else {
                                marker = L.circleMarker([p.lat, p.lng], {
                                    radius: 5.5,
                                    color: '#FFFFFF',
                                    weight: 2.2,
                                    fillColor: '#2563EB',
                                    fillOpacity: 1
                                }).addTo(map);
                            }
                            var label = isStart ? 'Masuk: ' + p.name : (isEnd ? 'Keluar: ' + p.name : p.name);
                            marker.bindTooltip(label, { direction: 'top', offset: [0, -8] });
                        });
                        map.fitBounds(poly.getBounds(), { padding: [36, 36], maxZoom: 13 });
                    };
                    document.head.appendChild(script);
                }
                if ('IntersectionObserver' in window) {
                    var obs = new IntersectionObserver(function(entries){
                        if (entries[0] && entries[0].isIntersecting) {
                            obs.disconnect();
                            initMap();
                        }
                    }, { rootMargin: '240px' });
                    obs.observe(el);
                } else {
                    initMap();
                }
            })();
            </script>` : '';

    return `
            <section id="${escapeHtml(sectionId)}" class="seo-svg-box" aria-label="${escapeHtml(heading)}">
                <h2 class="seo-section-title" style="margin-top:4px;">${escapeHtml(heading)}</h2>
                <div class="seo-map-wrap">
                    <div id="${mapId}" class="seo-map-canvas" data-points="${pointsAttr}" data-polyline="${polyAttr}">${fallbackSvg || ''}</div>
                </div>
                <div class="seo-map-caption">${captionHtml}</div>
                ${mapScript}
            </section>`;
}

function renderAffiliateBlock(affiliates, category, heading, maxItems = 4) {
    if (!affiliates || !Array.isArray(affiliates.products)) return '';
    const matching = affiliates.products
        .filter((p) => !category || (Array.isArray(p.category) && p.category.includes(category)))
        .slice(0, maxItems);
    if (matching.length === 0) return '';

    const cards = matching.map((item) => `
        <article class="seo-aff-item">
            <div>
                <span class="seo-aff-badge">${escapeHtml(item.badge)}</span>
                <h3 class="seo-aff-name" style="margin:6px 0 4px;">${escapeHtml(item.name)}</h3>
                <p class="seo-aff-desc">${escapeHtml(item.desc)}</p>
            </div>
            <a href="${escapeHtml(item.url)}" class="seo-aff-link" target="_blank" rel="sponsored noopener noreferrer">${escapeHtml(item.cta || 'Cek di Shopee')} &rarr;</a>
        </article>`).join('');

    return `
        <section id="perlengkapan" class="seo-aff-box" aria-label="${escapeHtml(heading)}">
            <div class="seo-aff-header">
                <h2 class="seo-aff-title">${escapeHtml(heading)}</h2>
                <span class="seo-aff-tag">Rekomendasi Shopee</span>
            </div>
            <div class="seo-aff-grid">${cards}</div>
            <p class="seo-aff-disclosure">${escapeHtml(affiliates.disclosure || '')}</p>
        </section>`;
}

function renderCorridorRestAreas(restAreasData, segmentNames, prefix) {
    if (!restAreasData || !Array.isArray(restAreasData.corridors) || !Array.isArray(segmentNames)) return '';
    const matched = [];
    for (const cor of restAreasData.corridors) {
        const hits = (cor.matchSegments || []).some((kw) =>
            segmentNames.some((seg) => String(seg).toLowerCase().includes(kw.toLowerCase()))
        );
        if (hits) matched.push(cor);
    }
    if (matched.length === 0) return '';

    const rows = matched.slice(0, 3).flatMap((cor) =>
        cor.spots.slice(0, 3).map((spot) => `
            <tr>
                <td><strong>${escapeHtml(spot.km)}</strong><span class="seo-subdesc">${escapeHtml(cor.corridor)}</span></td>
                <td><span class="seo-badge-row"><span class="seo-mini-badge">Tipe ${escapeHtml(spot.type)}</span>${spot.spbu ? '<span class="seo-mini-badge warn">SPBU</span>' : ''}${spot.spklu ? '<span class="seo-mini-badge ev">SPKLU EV</span>' : ''}</span></td>
                <td><span class="seo-subdesc" style="margin-top:0;color:#0F172A;">${escapeHtml(spot.note)}</span></td>
            </tr>`)
    ).join('');

    return `
        <section id="rest-area" aria-label="Rest Area dan SPKLU di sepanjang rute">
            <h2 class="seo-section-title">Rest Area &amp; SPKLU EV Sepanjang Koridor Ini</h2>
            <div class="seo-table-wrap">
                <table class="seo-table">
                    <thead>
                        <tr>
                            <th>Lokasi KM</th>
                            <th>Tipe &amp; Fasilitas</th>
                            <th>Catatan Arah</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>
            <p style="font-size:12.5px; color:#475569; margin:-8px 0 14px;">
                Ingin tahu beda Tipe A/B/C serta kode Jalur A vs B? Baca <a href="${escapeHtml(prefix)}panduan/rest-area-spklu.html" style="color:#0B57D0;font-weight:800;">Panduan Lengkap Rest Area &amp; SPKLU EV &rarr;</a>
            </p>
        </section>`;
}

function wrapStaticPage({ title, desc, canonical, prefix, activeSection, sharedCss, siteConfig, affiliates, schemas, mainHtml }) {
    const schemaScripts = (schemas || [])
        .map((s) => `    <script type="application/ld+json">${JSON.stringify(s)}</script>`)
        .join('\n');

    return `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(desc)}">
    <link rel="canonical" href="${escapeHtml(canonical)}">
    <meta property="og:type" content="article">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(desc)}">
    <meta property="og:url" content="${escapeHtml(canonical)}">
    <link rel="stylesheet" href="${escapeHtml(prefix)}style.css">
    <link rel="icon" type="image/png" href="${escapeHtml(prefix)}assets/icon-192.png">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">
    <style>${sharedCss}</style>
${schemaScripts}
</head>
<body>
    ${renderWebHeader(prefix, activeSection, affiliates, siteConfig)}
    <div class="app-container">
        <main class="seo-card">
            ${mainHtml}
            ${renderAppPromoCard(prefix)}
        </main>
    </div>
    ${renderWebFooter(prefix, siteConfig)}
</body>
</html>
`;
}

function makeFaqSchema(items) {
    return {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: items.map((x) => ({
            '@type': 'Question',
            name: x.q,
            acceptedAnswer: { '@type': 'Answer', text: x.a }
        }))
    };
}

function makeBreadcrumbSchema(baseUrl, trail) {
    return {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: trail.map((t, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: t.name,
            item: t.path.startsWith('http') ? t.path : `${baseUrl}${t.path}`
        }))
    };
}

function renderFaqSection(items) {
    const html = items.map((item, idx) => `
        <details class="seo-faq-details"${idx === 0 ? ' open' : ''}>
            <summary class="seo-faq-summary"><span>${escapeHtml(item.q)}</span><span class="seo-faq-chevron" aria-hidden="true">&#9662;</span></summary>
            <p class="seo-faq-a">${escapeHtml(item.a)}</p>
        </details>`).join('');
    return `
        <h2 id="faq" class="seo-section-title">Pertanyaan yang Sering Diajukan</h2>
        <section class="seo-faq-list" aria-label="FAQ">${html}</section>`;
}

function renderPanduanIndex({ baseUrl, sharedCss, siteConfig, affiliates, metadata }) {
    const canonical = `${baseUrl}/panduan/`;
    const breadcrumb = makeBreadcrumbSchema(baseUrl, [
        { name: 'Beranda', path: '/' },
        { name: 'Panduan Pengendara Tol', path: '/panduan/' }
    ]);

    const mainHtml = `
        <nav class="seo-breadcrumb" aria-label="Breadcrumb">
            <a href="../index.html">Kalkulator</a> &rsaquo; Panduan Pengendara
        </nav>
        <span class="seo-region-tag">Pusat Panduan Tol Indonesia</span>
        <h1 class="seo-title">Panduan Praktis Pengendara Jalan Tol Indonesia</h1>
        <p class="seo-lead">
            Kumpulan panduan lapangan untuk pengemudi pemula maupun perjalanan jauh antar kota: mulai dari tata cara tap e-Toll tanpa kena denda, panggilan derek gratis resmi 14080, hingga tipe Rest Area dan lokasi SPKLU mobil listrik.
        </p>

        <div class="seo-guide-grid">
            <a href="pertama-kali-masuk-tol.html" class="seo-guide-card">
                <strong>1. Panduan Pertama Kali Masuk Tol</strong>
                <span>Cara tap e-Toll (terbuka vs tertutup), arti rambu lajur kiri/kanan, batas kecepatan ETLE 80/100 km/jam, dan bahaya salah kartu (denda 2x tarif terjauh).</span>
            </a>
            <a href="darurat-derek-tol.html" class="seo-guide-card">
                <strong>2. Info Darurat &amp; Derek Tol Resmi (14080)</strong>
                <span>Daftar Call Center Jasa Marga, Hutama Karya, Astra Tol, prosedur aman saat mogok di bahu jalan, serta cara membedakan derek gratis resmi vs derek liar.</span>
            </a>
            <a href="rest-area-spklu.html" class="seo-guide-card">
                <strong>3. Panduan Tipe Rest Area (A, B, C) &amp; SPKLU EV</strong>
                <span>Beda fasilitas Rest Area Tipe A, B, dan C, arti kode Jalur A vs Jalur B, serta daftar titik Rest Area lengkap dengan SPBU dan SPKLU EV.</span>
            </a>
        </div>

        <a class="seo-cta" href="../index.html">Hitung Tarif Tol Perjalanan Anda</a>
        <a class="seo-cta-secondary" href="../rute/index.html">Lihat Daftar Tarif Rute Populer</a>

        ${renderAffiliateBlock(affiliates, 'etoll', 'Perlengkapan Wajib Sebelum Masuk Tol', 4)}

        <p class="data-version-note">Diperbarui ${escapeHtml(metadata.lastUpdated)} • Referensi regulasi BPJT &amp; operator tol Indonesia</p>
    `;

    return wrapStaticPage({
        title: 'Panduan Pengendara Jalan Tol Indonesia: e-Toll, ETLE, Derek 14080 & Rest Area | TarifTol.id',
        desc: 'Panduan lengkap masuk jalan tol Indonesia: cara tap e-Toll, batas kecepatan ETLE, call center derek resmi 14080, tipe Rest Area A/B/C, dan lokasi SPKLU EV.',
        canonical,
        prefix: '../',
        activeSection: 'panduan',
        sharedCss,
        siteConfig,
        affiliates,
        schemas: [breadcrumb],
        mainHtml
    });
}

function renderGuidePertamaKali({ baseUrl, sharedCss, siteConfig, affiliates, metadata }) {
    const canonical = `${baseUrl}/panduan/pertama-kali-masuk-tol.html`;
    const faqs = [
        {
            q: 'Apakah 1 kartu e-Toll bisa dipakai untuk 2 mobil sekaligus di belakang saya?',
            a: 'Tidak boleh pada sistem transaksi tertutup. Sistem mencatat nomor kartu saat tap masuk; jika kartu yang sama dipakai mobil lain atau ditukar saat keluar, transaksi gagal terbaca dan dapat dikenai denda 2x tarif terjauh.'
        },
        {
            q: 'Berapa batas kecepatan maksimum dan minimum di jalan tol Indonesia?',
            a: 'Tol dalam kota umumnya 60–80 km/jam, sedangkan tol antar kota (seperti Trans Jawa dan Trans Sumatera) 60–100 km/jam. Kamera ETLE otomatis menilang kendaraan yang melampaui batas maksimal (misal di atas 100 km/jam atau 120 km/jam sesuai toleransi ruas).'
        },
        {
            q: 'Apa yang harus dilakukan jika saldo e-Toll kurang saat sudah di gardu keluar?',
            a: 'Jangan mundur atau berpindah lajur. Tekan tombol bantuan di gardu atau panggil petugas tol, lakukan top-up melalui aplikasi mobile banking (NFC) di tempat, atau ikuti arahan petugas ke gardu pembayaran/top-up terdekat.'
        },
        {
            q: 'Apa bedanya sistem tol terbuka dan sistem tol tertutup?',
            a: 'Pada sistem terbuka (contoh: Tol Dalam Kota Jakarta, Jagorawi, JORR), Anda hanya tap 1 kali saat masuk dan langsung terpotong tarif flat. Pada sistem tertutup (contoh: Cipali, Cipularang, Trans Jawa), Anda tap saat masuk (saldo belum terpotong) dan tap lagi saat keluar dengan kartu yang sama untuk membayar sesuai jarak tempuh.'
        }
    ];

    const breadcrumb = makeBreadcrumbSchema(baseUrl, [
        { name: 'Beranda', path: '/' },
        { name: 'Panduan', path: '/panduan/' },
        { name: 'Pertama Kali Masuk Tol', path: '/panduan/pertama-kali-masuk-tol.html' }
    ]);

    const mainHtml = `
        <nav class="seo-breadcrumb" aria-label="Breadcrumb">
            <a href="../index.html">Kalkulator</a> &rsaquo; <a href="index.html">Panduan</a> &rsaquo; Pertama Kali Masuk Tol
        </nav>
        <span class="seo-region-tag">Panduan Pemula</span>
        <h1 class="seo-title">Panduan Pertama Kali Masuk Tol: Tap e-Toll, Lajur, ETLE &amp; Hindari Denda 2x</h1>
        <p class="seo-lead">
            Baru pertama kali menyetir masuk jalan tol? Pahami 4 aturan dasar ini agar perjalanan aman, lancar di gardu transaksi, tidak terkena tilang elektronik (ETLE), dan terhindar dari denda salah kartu 2x tarif terjauh.
        </p>

        <nav class="seo-jump-links" aria-label="Navigasi bagian panduan">
            <a class="seo-jump-pill" href="#cara-tap">Cara Tap e-Toll</a>
            <a class="seo-jump-pill" href="#rambu-lajur">Aturan Lajur</a>
            <a class="seo-jump-pill" href="#batas-kecepatan">Batas Kecepatan ETLE</a>
            <a class="seo-jump-pill" href="#denda-salah-kartu">Bahaya Salah Kartu</a>
            <a class="seo-jump-pill" href="#faq">FAQ</a>
        </nav>

        <h2 id="cara-tap" class="seo-section-title">1. Cara Tap Kartu e-Toll (Sistem Terbuka vs Tertutup)</h2>
        <div class="seo-prose-box">
            <p>Semua gerbang tol di Indonesia hanya menerima pembayaran non-tunai (Mandiri e-Money, BCA Flazz, BRI Brizzi, BNI TapCash). Pastikan saldo mencukupi sebelum masuk tol dengan mengecek estimasi di <a href="../index.html" style="color:#0B57D0;font-weight:800;">Kalkulator TarifTol.id</a>.</p>
            <ul>
                <li><strong>Posisi mobil di gardu:</strong> Dekatkan sisi pengemudi ke mesin <em>reader</em> (atau gunakan tongkat e-Toll/tongtol), berhenti sempurna, lalu tempelkan kartu selama 1–2 detik hingga layar menampilkan saldo/tarif dan palang terbuka penuh.</li>
                <li><strong>Sistem Terbuka (1x Tap):</strong> Berlaku di tol perkotaan (contoh: Tol Dalam Kota Jakarta, JORR, Jagorawi). Saldo langsung terpotong tarif rata (<em>flat</em>) saat Anda tap di gerbang masuk.</li>
                <li><strong>Sistem Tertutup (2x Tap):</strong> Berlaku di tol jarak jauh (contoh: Jakarta–Cikampek, Cipularang, Cipali, Trans Jawa, Trans Sumatera). Saat tap masuk, saldo belum terpotong karena sistem merekam lokasi gerbang asal. Tarif baru dipotong sesuai jarak saat Anda tap di gerbang keluar.</li>
            </ul>
        </div>

        <h2 id="rambu-lajur" class="seo-section-title">2. Arti Rambu Lajur Kiri, Tengah, Kanan &amp; Bahu Jalan</h2>
        <div class="seo-table-wrap">
            <table class="seo-table">
                <thead>
                    <tr>
                        <th>Lajur Jalan Tol</th>
                        <th>Peruntukan Resmi</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong>Bahu Jalan (Paling Kiri)</strong></td>
                        <td><strong>Hanya untuk keadaan darurat</strong> (mogok, ban pecah, kendaraan darurat/ambulans). Dilarang keras dipakai menyalip dari kiri atau berhenti istirahat.</td>
                    </tr>
                    <tr>
                        <td><strong>Lajur 1 (Kiri)</strong></td>
                        <td>Untuk kendaraan berkecepatan lebih rendah, truk/bus besar, atau persiapan keluar di <em>exit</em> tol berikutnya.</td>
                    </tr>
                    <tr>
                        <td><strong>Lajur Tengah</strong></td>
                        <td>Lajur utama melaju konstan bagi kendaraan pribadi dengan kecepatan normal sesuai rambu.</td>
                    </tr>
                    <tr>
                        <td><strong>Lajur Paling Kanan</strong></td>
                        <td><strong>Khusus untuk mendahului</strong> kendaraan di sebelah kiri. Setelah selesai menyalip, segera kembali ke lajur tengah/kiri (jangan menjadi <em>lane hogger</em>).</td>
                    </tr>
                </tbody>
            </table>
        </div>
        <div class="seo-callout tip">
            <strong class="callout-title">Tips Membaca Papan Penunjuk Hijau vs Biru</strong>
            Papan penunjuk arah berwarna <strong>Hijau</strong> menunjukkan jalan tol/kota tujuan utama di depan, sedangkan papan <strong>Biru</strong> menandakan perintah/lajur wajib atau akses keluar tertentu. Mulai pindah ke lajur kiri minimal 1 km sebelum gerbang keluar (exit) Anda.
        </div>

        <h2 id="batas-kecepatan" class="seo-section-title">3. Aturan Batas Kecepatan &amp; Kamera ETLE (80 / 100 km/jam)</h2>
        <div class="seo-prose-box">
            <p>Sesuai PP No. 79 Tahun 2013 tentang Jaringan Lalu Lintas dan Angkutan Jalan serta pengawasan kamera tilang elektronik (<strong>ETLE / Speed Cam</strong>) Korlantas Polri &amp; Jasa Marga:</p>
            <ul>
                <li><strong>Tol Dalam Kota / Perkotaan:</strong> Kecepatan minimum <strong>60 km/jam</strong> dan maksimum <strong>80 km/jam</strong>.</li>
                <li><strong>Tol Antar Kota (Trans Jawa, Cipali, Trans Sumatera, dll.):</strong> Kecepatan minimum <strong>60 km/jam</strong> dan maksimum <strong>100 km/jam</strong>.</li>
                <li><strong>Saat hujan deras:</strong> Turunkan kecepatan ke 60–70 km/jam untuk mencegah <em>aquaplaning</em> (ban selip di atas genangan air) dan jaga jarak aman minimal 3 detik dengan kendaraan di depan.</li>
            </ul>
        </div>

        <h2 id="denda-salah-kartu" class="seo-section-title">4. Bahaya Salah Kartu &amp; Aturan Denda 2x Tarif Terjauh</h2>
        <div class="seo-callout warn">
            <strong class="callout-title">Wajib Pakai 1 Kartu yang Sama dari Masuk hingga Keluar!</strong>
            Pada ruas sistem tertutup, mengganti kartu e-Toll di tengah perjalanan, kartu rusak/tidak terbaca catatan gerbang masuknya, atau putar balik tidak resmi membuat sistem menganggap asal gerbang tidak tercatat. Sesuai PP Jalan Tol, pengemudi dapat dikenai <strong>denda sebesar 2x (dua kali) tarif jarak terjauh pada ruas tersebut</strong>.
        </div>
        <div class="seo-prose-box">
            <ul>
                <li><strong>Jangan tukar kartu saat top-up:</strong> Jika saldo kurang di tengah perjalanan, isi ulang kartu yang sama lewat NFC HP atau minimarket rest area—jangan pindah memakai kartu lain milik penumpang.</li>
                <li><strong>Siapkan saldo cadangan:</strong> Biasakan isi saldo e-Toll minimal <strong>Rp 50.000 lebih tinggi</strong> dari hasil estimasi kalkulator tarif tol.</li>
            </ul>
        </div>

        <a class="seo-cta" href="../index.html">Cek Estimasi Tarif Tol &amp; Saldo Minimal Sekarang</a>

        ${renderAffiliateBlock(affiliates, 'etoll', 'Perlengkapan Bantu Pemula di Gerbang Tol', 4)}

        ${renderFaqSection(faqs)}

        <h2 class="seo-section-title">Panduan Terkait Lainnya</h2>
        <div class="seo-related">
            <a href="darurat-derek-tol.html"><span>Info Darurat &amp; Derek Gratis Resmi Tol (14080)</span><span class="seo-rel-price">Baca &rarr;</span></a>
            <a href="rest-area-spklu.html"><span>Panduan Tipe Rest Area (A, B, C) &amp; Lokasi SPKLU EV</span><span class="seo-rel-price">Baca &rarr;</span></a>
            <a href="../rute/index.html"><span>Daftar Tarif Tol Rute Populer Indonesia</span><span class="seo-rel-price">Lihat &rarr;</span></a>
        </div>
        <p class="data-version-note" style="margin-top:14px;">Diperbarui ${escapeHtml(metadata.lastUpdated)}</p>
    `;

    return wrapStaticPage({
        title: 'Panduan Pertama Kali Masuk Tol: Cara Tap e-Toll, Lajur, ETLE 80/100 & Denda 2x | TarifTol.id',
        desc: 'Panduan lengkap pemula masuk jalan tol Indonesia: cara tap e-Toll sistem terbuka/tertutup, arti lajur kiri/kanan, batas kecepatan ETLE 80/100 km/jam, dan bahaya salah kartu denda 2x tarif terjauh.',
        canonical,
        prefix: '../',
        activeSection: 'panduan',
        sharedCss,
        siteConfig,
        affiliates,
        schemas: [breadcrumb, makeFaqSchema(faqs)],
        mainHtml
    });
}

function renderGuideDaruratDerek({ baseUrl, sharedCss, siteConfig, affiliates, callCentersData, metadata }) {
    const canonical = `${baseUrl}/panduan/darurat-derek-tol.html`;
    const faqs = [
        {
            q: 'Apakah layanan derek resmi di jalan tol benar-benar gratis?',
            a: 'Ya, penderekan oleh armada resmi operator tol umumnya GRATIS mulai dari lokasi mogok di dalam tol hingga gerbang tol keluar terdekat, pool derek resmi, atau tempat aman dalam radius sekitar 1 km dari exit tol (tergantung kebijakan tiap BUJT). Jika Anda meminta diantar lebih jauh ke bengkel tertentu, baru dikenakan tarif resmi per kilometer yang dilengkapi kuitansi.'
        },
        {
            q: 'Nomor apa yang harus dihubungi pertama kali jika mogok di tol Trans Jawa atau Jabodetabek?',
            a: 'Untuk ruas Jasa Marga hubungi One Call Center 14080 (24 jam). Untuk ruas non-Jasa Marga seperti Cipali (0260-7600-600), Tangerang-Merak (0800-1777-879), atau Trans Sumatera Hutama Karya (150700), hubungi call center BUJT pengelola ruas terkait sesuai tabel di halaman ini.'
        },
        {
            q: 'Bagaimana jika ada mobil derek datang duluan padahal saya belum menelepon 14080?',
            a: 'Waspadai derek liar. Jangan langsung setuju diderek. Tanyakan identitas petugas, konfirmasi nomor lambung armada ke Call Center 14080 atau operator ruas setempat, dan tolak dengan tegas jika mereka memaksa tanpa surat tugas/tarif resmi.'
        },
        {
            q: 'Bagaimana jika kehabisan BBM di tengah jalan tol jauh dari rest area?',
            a: 'Tepikan kendaraan di bahu jalan kiri dengan aman, nyalakan hazard dan pasang segitiga pengaman, lalu hubungi Pertamina Delivery Service 135 atau Call Center pengelola ruas tol setempat.'
        }
    ];

    const breadcrumb = makeBreadcrumbSchema(baseUrl, [
        { name: 'Beranda', path: '/' },
        { name: 'Panduan', path: '/panduan/' },
        { name: 'Info Darurat & Derek Tol Resmi', path: '/panduan/darurat-derek-tol.html' }
    ]);

    const nationalRows = ((callCentersData && callCentersData.national) || []).map((n) => `
        <tr>
            <td><strong>${escapeHtml(n.name)}</strong><span class="seo-subdesc">${escapeHtml(n.note)}</span></td>
            <td class="num"><a href="tel:${escapeHtml(n.tel)}" style="color:#B91C1C;text-decoration:none;">${escapeHtml(n.phone)}</a></td>
        </tr>`).join('');

    const operatorRows = ((callCentersData && callCentersData.operators) || []).map((op) => `
        <tr>
            <td><strong>${escapeHtml(op.operator)}</strong><span class="seo-subdesc">${escapeHtml(op.region)}</span></td>
            <td>${escapeHtml(op.segmentsLabel)}</td>
            <td class="num"><a href="tel:${escapeHtml(op.tel)}" style="color:#B91C1C;text-decoration:none;">${escapeHtml(op.phone)}</a>${op.altPhone ? `<span class="seo-subdesc">${escapeHtml(op.altPhone)}</span>` : ''}</td>
        </tr>`).join('');

    const mainHtml = `
        <nav class="seo-breadcrumb" aria-label="Breadcrumb">
            <a href="../index.html">Kalkulator</a> &rsaquo; <a href="index.html">Panduan</a> &rsaquo; Darurat &amp; Derek Tol
        </nav>
        <span class="seo-region-tag" style="color:#B91C1C;">Bantuan Darurat 24 Jam</span>
        <h1 class="seo-title">Info Darurat &amp; Call Center Derek Tol Resmi per Ruas BUJT</h1>
        <p class="seo-lead">
            Setiap ruas jalan tol di Indonesia dikelola oleh Badan Usaha Jalan Tol (BUJT) yang berbeda. Simpan daftar nomor call center resmi tiap ruas ini agar cepat mendapat layanan <strong>derek gratis resmi</strong> dan terhindar dari derek liar.
        </p>

        <section class="seo-emergency-hero" aria-label="Panggilan Cepat 14080">
            <div>
                <div style="font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;color:#991B1B;">One Call Center Jasa Marga (24 Jam) &bull; Trans Sumatera: 150700</div>
                <div class="seo-emergency-num">14080</div>
                <p style="font-size:13.5px;color:#7F1D1D;margin:4px 0 0;line-height:1.5;">
                    Siapkan 3 info saat menelepon: <strong>Nama Ruas Tol</strong>, <strong>Patok KM</strong> (papan putih/hijau di pinggir jalan), dan <strong>Arah Jalur (A / B)</strong>.
                </p>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
                <a href="tel:14080" class="seo-call-btn">Hubungi 14080 (Jasa Marga)</a>
                <a href="tel:150700" class="seo-call-btn" style="background:#1A1A1A;">Hubungi 150700 (Trans Sumatera)</a>
            </div>
        </section>

        <nav class="seo-jump-links" aria-label="Navigasi bagian darurat">
            <a class="seo-jump-pill" href="#kontak-operator">Call Center per Ruas BUJT</a>
            <a class="seo-jump-pill" href="#kontak-nasional">Darurat Nasional &amp; BBM 135</a>
            <a class="seo-jump-pill" href="#derek-resmi-vs-liar">Derek Resmi vs Liar</a>
            <a class="seo-jump-pill" href="#prosedur-aman">Prosedur Aman Bahu Jalan</a>
            <a class="seo-jump-pill" href="#faq">FAQ</a>
        </nav>

        <h2 id="kontak-operator" class="seo-section-title">1. Daftar Call Center Resmi per Ruas &amp; Pengelola (BUJT)</h2>
        <input type="search" id="cc-filter-input" class="seo-filter-input" placeholder="Cari ruas atau operator (contoh: Cipali, Merak, Terpeka, Solo, Palindra)..." aria-label="Cari nomor call center ruas tol">
        <div class="seo-table-wrap">
            <table class="seo-table" id="cc-operator-table">
                <thead>
                    <tr>
                        <th>Pengelola (BUJT)</th>
                        <th>Cakupan Ruas Tol</th>
                        <th style="text-align:right;">Call Center</th>
                    </tr>
                </thead>
                <tbody>${operatorRows}</tbody>
            </table>
        </div>
        <script>
        (function(){
            var inp = document.getElementById('cc-filter-input');
            var tbl = document.getElementById('cc-operator-table');
            if (!inp || !tbl) return;
            inp.addEventListener('input', function(){
                var q = (inp.value || '').toLowerCase().trim();
                var trs = tbl.querySelectorAll('tbody tr');
                for (var i = 0; i < trs.length; i++) {
                    trs[i].style.display = !q || trs[i].textContent.toLowerCase().indexOf(q) !== -1 ? '' : 'none';
                }
            });
        })();
        </script>

        <h2 id="kontak-nasional" class="seo-section-title">2. Nomor Darurat Nasional, BBM 135 &amp; Pengaduan BPJT</h2>
        <div class="seo-table-wrap">
            <table class="seo-table">
                <thead>
                    <tr>
                        <th>Layanan Darurat</th>
                        <th style="text-align:right;">Nomor</th>
                    </tr>
                </thead>
                <tbody>${nationalRows}</tbody>
            </table>
        </div>

        <h2 id="derek-resmi-vs-liar" class="seo-section-title">3. Cara Membedakan Derek Gratis Resmi vs Derek Liar</h2>
        <div class="seo-table-wrap">
            <table class="seo-table">
                <thead>
                    <tr>
                        <th>Aspek</th>
                        <th>Derek Resmi Operator Tol</th>
                        <th>Derek Liar (Waspada!)</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong>Biaya</strong></td>
                        <td><strong>GRATIS</strong> hingga gerbang tol terdekat / pool derek resmi. Jika lanjut ke bengkel luar, tarif resmi transparan + kuitansi resmi.</td>
                        <td>Langsung menagih biaya tinggi (sering jutaan rupiah) tanpa tarif baku dan tanpa kuitansi resmi BUJT.</td>
                    </tr>
                    <tr>
                        <td><strong>Identitas Armada</strong></td>
                        <td>Memakai livery/logo resmi operator (Jasa Marga, Astra Tol, Hutama Karya), nomor lambung jelas, dan lampu rotator standar.</td>
                        <td>Kendaraan polosan/tidak berlogo operator tol atau memakai stiker menyerupai instansi tanpa nomor lambung resmi.</td>
                    </tr>
                    <tr>
                        <td><strong>Cara Kedatangan</strong></td>
                        <td>Datang setelah terhubung lewat Call Center resmi / petugas patroli tol, petugas berseragam &amp; membawa surat tugas.</td>
                        <td>Sering tiba-tiba muncul sendiri di bahu jalan lalu mendesak cepat-cepat menaikkan mobil sebelum petugas resmi datang.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div class="seo-callout warn">
            <strong class="callout-title">Hak Anda Saat Didatangi Derek Tidak Resmi</strong>
            Anda berhak menolak derek yang tidak terkonfirmasi oleh Call Center pengelola tol. Jika merasa diintimidasi di bahu jalan, tetap berada di tempat aman, kunci pintu kendaraan, rekam pelat nomornya, dan segera hubungi <strong>14080</strong>, <strong>150700</strong>, atau <strong>Polisi 110</strong>.
        </div>

        <h2 id="prosedur-aman" class="seo-section-title">4. Prosedur Aman Saat Kendaraan Mogok di Jalan Tol</h2>
        <div class="seo-prose-box">
            <ol>
                <li><strong>Nyalakan lampu hazard</strong> dan tepikan kendaraan sepenuhnya ke bahu jalan kiri (jangan menyisakan bodi mobil di lajur 1).</li>
                <li><strong>Pasang segitiga pengaman reflektif</strong> sekitar 30–50 meter di belakang kendaraan agar pengemudi lain sempat menghindar.</li>
                <li><strong>Evakuasi penumpang ke balik pagar pembatas (guardrail):</strong> Jangan berdiri di belakang mobil atau duduk di dalam kabin karena risiko tabrak belakang di bahu jalan sangat tinggi.</li>
                <li><strong>Catat Patok KM &amp; hubungi Call Center ruas:</strong> Lihat papan patok kilometer di pinggir jalan (misal <code>KM 102+400 A</code>) agar armada patroli dan derek resmi cepat menemukan lokasi Anda.</li>
            </ol>
        </div>

        ${renderAffiliateBlock(affiliates, 'emergency', 'Perlengkapan Wajib Siaga Darurat di Bagasi Mobil', 4)}

        ${renderFaqSection(faqs)}

        <h2 class="seo-section-title">Panduan &amp; Alat Lainnya</h2>
        <div class="seo-related">
            <a href="pertama-kali-masuk-tol.html"><span>Panduan Pertama Kali Masuk Tol (e-Toll &amp; ETLE)</span><span class="seo-rel-price">Baca &rarr;</span></a>
            <a href="rest-area-spklu.html"><span>Panduan Tipe Rest Area (A, B, C) &amp; Lokasi SPKLU EV</span><span class="seo-rel-price">Baca &rarr;</span></a>
            <a href="../index.html"><span>Buka Kalkulator Tarif Tol Indonesia</span><span class="seo-rel-price">Hitung &rarr;</span></a>
        </div>
        <p class="data-version-note" style="margin-top:14px;">Diperbarui ${escapeHtml(metadata.lastUpdated)}</p>
    `;

    return wrapStaticPage({
        title: 'Daftar Call Center Jalan Tol per Ruas (BUJT) & Derek Gratis Resmi 14080 | TarifTol.id',
        desc: 'Daftar lengkap nomor Call Center resmi tiap ruas jalan tol Indonesia (Jasa Marga 14080, Hutama Karya 150700, Astra Tol Cipali, Merak, Trans Jawa), Pertamina 135, dan cara bedakan derek resmi vs derek liar.',
        canonical,
        prefix: '../',
        activeSection: 'panduan',
        sharedCss,
        siteConfig,
        affiliates,
        schemas: [breadcrumb, makeFaqSchema(faqs)],
        mainHtml
    });
}

function renderGuideRestArea({ baseUrl, sharedCss, siteConfig, affiliates, restAreasData }) {
    const canonical = `${baseUrl}/panduan/rest-area-spklu.html`;
    const faqs = [
        {
            q: 'Apa perbedaan utama Rest Area Tipe A, Tipe B, dan Tipe C?',
            a: 'Tipe A paling lengkap (luas minimal 6 ha, tersedia SPBU, banyak titik dilengkapi SPKLU EV, restoran, klinik, bengkel). Tipe B fasilitas menengah tanpa SPBU permanen (toilet, musala, minimarket, pujasera). Tipe C adalah rest area fungsional yang hanya dibuka saat puncak mudik/libur panjang.'
        },
        {
            q: 'Apa arti huruf A dan B di belakang nomor KM Rest Area (misal KM 57A vs KM 62B)?',
            a: 'Huruf A berarti Jalur A (arah menjauh dari Jakarta / menuju arah Timur di Trans Jawa), sedangkan huruf B berarti Jalur B (arah balik menuju Jakarta / arah Barat).'
        },
        {
            q: 'Bagaimana cara mengecek ketersediaan charger SPKLU EV sebelum masuk rest area?',
            a: 'Gunakan aplikasi PLN Mobile (menu Electric Vehicle / SPKLU) sebelum perjalanan untuk memantau tipe konektor (AC/DC Fast Charging CCS2/CHAdeMO), daya kW, dan status antrean di rest area tujuan.'
        }
    ];

    const breadcrumb = makeBreadcrumbSchema(baseUrl, [
        { name: 'Beranda', path: '/' },
        { name: 'Panduan', path: '/panduan/' },
        { name: 'Tipe Rest Area & SPKLU EV', path: '/panduan/rest-area-spklu.html' }
    ]);

    const typesHtml = (restAreasData.types || []).map((t) => `
        <article class="seo-faq-item">
            <h3 class="seo-faq-q">${escapeHtml(t.name)} <span class="seo-mini-badge" style="margin-left:6px;">${escapeHtml(t.minArea)}</span></h3>
            <ul style="margin:6px 0 0;padding-left:18px;font-size:13px;color:#475569;line-height:1.6;">
                ${t.facilities.map((f) => `<li style="margin-bottom:4px;">${escapeHtml(f)}</li>`).join('')}
            </ul>
        </article>`).join('');

    const corridorsHtml = (restAreasData.corridors || []).map((cor) => {
        const rows = cor.spots.map((s) => `
            <tr>
                <td><strong>${escapeHtml(s.km)}</strong><span class="seo-subdesc">Jalur ${escapeHtml(s.dir)}</span></td>
                <td><span class="seo-badge-row"><span class="seo-mini-badge">Tipe ${escapeHtml(s.type)}</span>${s.spbu ? '<span class="seo-mini-badge warn">SPBU</span>' : ''}${s.spklu ? '<span class="seo-mini-badge ev">SPKLU EV</span>' : ''}</span></td>
                <td><span class="seo-subdesc" style="margin-top:0;color:#0F172A;">${escapeHtml(s.note)}</span></td>
            </tr>`).join('');
        return `
            <h3 class="seo-section-title" style="font-size:14.5px;margin-top:16px;">${escapeHtml(cor.corridor)} <span class="seo-mini-badge">${escapeHtml(cor.region)}</span></h3>
            <div class="seo-table-wrap">
                <table class="seo-table">
                    <thead>
                        <tr>
                            <th>Lokasi KM</th>
                            <th>Fasilitas</th>
                            <th>Keterangan</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>`;
    }).join('');

    const mainHtml = `
        <nav class="seo-breadcrumb" aria-label="Breadcrumb">
            <a href="../index.html">Kalkulator</a> &rsaquo; <a href="index.html">Panduan</a> &rsaquo; Rest Area &amp; SPKLU EV
        </nav>
        <span class="seo-region-tag">Panduan Istirahat &amp; EV</span>
        <h1 class="seo-title">Panduan Tipe Rest Area (A, B, C), Arah Jalur A/B &amp; Daftar SPKLU EV di Jalan Tol</h1>
        <p class="seo-lead">
            Istirahat setiap 2–3 jam berkendara sangat penting mencegah <em>microsleep</em>. Pahami beda <strong>Rest Area Tipe A, B, dan C</strong>, arti kode arah <strong>Jalur A &amp; B</strong>, serta daftar titik strategis yang menyediakan <strong>SPBU dan SPKLU kendaraan listrik (EV)</strong>.
        </p>

        <nav class="seo-jump-links" aria-label="Navigasi bagian rest area">
            <a class="seo-jump-pill" href="#tipe-rest-area">Tipe A, B, C</a>
            <a class="seo-jump-pill" href="#arah-jalur">Arti Jalur A vs B</a>
            <a class="seo-jump-pill" href="#daftar-spklu">Daftar Rest Area &amp; SPKLU</a>
            <a class="seo-jump-pill" href="#tips-ev">Tips Mobil Listrik</a>
            <a class="seo-jump-pill" href="#faq">FAQ</a>
        </nav>

        <h2 id="tipe-rest-area" class="seo-section-title">1. Perbedaan Rest Area Tipe A, B, dan C</h2>
        <div class="seo-faq-list">${typesHtml}</div>

        <h2 id="arah-jalur" class="seo-section-title">2. Jangan Salah Arah: Arti Kode Jalur A vs Jalur B</h2>
        <div class="seo-callout info">
            <strong class="callout-title">Cara Cepat Mengingat Kode KM Rest Area</strong>
            <ul style="margin:6px 0 0;padding-left:18px;">
                <li style="margin-bottom:4px;"><strong>${escapeHtml(restAreasData.directions.A)}</strong></li>
                <li><strong>${escapeHtml(restAreasData.directions.B)}</strong></li>
            </ul>
        </div>

        <h2 id="daftar-spklu" class="seo-section-title">3. Daftar Titik Rest Area Utama &amp; SPKLU EV per Koridor</h2>
        <p style="font-size:13px;color:#475569;margin-bottom:8px;">
            Daftar berikut merangkum titik istirahat utama yang populer untuk pengisian BBM maupun pengisian daya mobil listrik (SPKLU). Ketersediaan mesin SPKLU dapat bertambah sewaktu-waktu oleh PLN &amp; BUJT.
        </p>
        ${corridorsHtml}

        <h2 id="tips-ev" class="seo-section-title">4. Tips Perjalanan Jauh Mobil Listrik (EV) di Jalan Tol</h2>
        <div class="seo-prose-box">
            <ul>
                <li><strong>Rencanakan isi daya di batas baterai 25–30%:</strong> Jangan menunggu baterai di bawah 10% agar tetap punya cadangan jika SPKLU di satu rest area sedang antre penuh.</li>
                <li><strong>Isi hingga 80% saat antre padat:</strong> Pengisian DC Fast Charging dari 20% ke 80% jauh lebih cepat dibanding 80% ke 100%, sekaligus membantu mengurangi antrean pengguna EV lain.</li>
                <li><strong>Cek status real-time di PLN Mobile:</strong> Pastikan tipe soket (CCS2 / AC Type 2) dan daya charger (50 kW – 200 kW Ultra Fast) aktif sebelum masuk rest area.</li>
            </ul>
        </div>

        <a class="seo-cta" href="../index.html">Hitung Tarif Tol Rute Perjalanan Anda</a>

        ${renderAffiliateBlock(affiliates, 'ev_restarea', 'Perlengkapan Nyaman untuk Perjalanan Jauh & Rest Area', 4)}

        ${renderFaqSection(faqs)}

        <h2 class="seo-section-title">Panduan Lainnya</h2>
        <div class="seo-related">
            <a href="pertama-kali-masuk-tol.html"><span>Panduan Pertama Kali Masuk Tol (Tap e-Toll &amp; ETLE)</span><span class="seo-rel-price">Baca &rarr;</span></a>
            <a href="darurat-derek-tol.html"><span>Info Darurat &amp; Derek Gratis Resmi (14080)</span><span class="seo-rel-price">Baca &rarr;</span></a>
            <a href="../rute/index.html"><span>Direktori Tarif Rute Tol Populer</span><span class="seo-rel-price">Lihat &rarr;</span></a>
        </div>
        <p class="data-version-note" style="margin-top:14px;">${escapeHtml(restAreasData.metadata.sourceNote)} • Diperbarui ${escapeHtml(restAreasData.metadata.lastUpdated)}</p>
    `;

    return wrapStaticPage({
        title: 'Panduan Tipe Rest Area (A, B, C), Jalur A/B & Lokasi SPKLU EV di Jalan Tol | TarifTol.id',
        desc: 'Kenali perbedaan Rest Area Tipe A, B, dan C, arti kode Jalur A vs Jalur B, serta daftar titik Rest Area lengkap dengan SPBU dan SPKLU kendaraan listrik (EV) di Trans Jawa dan Trans Sumatera.',
        canonical,
        prefix: '../',
        activeSection: 'restarea',
        sharedCss,
        siteConfig,
        affiliates,
        schemas: [breadcrumb, makeFaqSchema(faqs)],
        mainHtml
    });
}

function renderTentangPage({ baseUrl, sharedCss, siteConfig, affiliates, metadata, routeCount }) {
    const canonical = `${baseUrl}/tentang.html`;
    const breadcrumb = makeBreadcrumbSchema(baseUrl, [
        { name: 'Beranda', path: '/' },
        { name: 'Tentang TarifTol.id', path: '/tentang.html' }
    ]);

    const mainHtml = `
        <nav class="seo-breadcrumb" aria-label="Breadcrumb">
            <a href="index.html">Kalkulator</a> &rsaquo; Tentang Kami
        </nav>
        <span class="seo-region-tag">Profil Layanan</span>
        <h1 class="seo-title">Tentang TarifTol.id</h1>
        <p class="seo-lead">
            <strong>TarifTol.id</strong> adalah kalkulator tarif jalan tol lintas ruas dan pusat panduan praktis pengendara di Indonesia yang dirancang ringan, cepat, serta dapat digunakan secara <em>offline</em> melalui Web PWA dan aplikasi Android.
        </p>

        <h2 class="seo-section-title">Bagaimana Tarif Dihitung?</h2>
        <div class="seo-prose-box">
            <p>Berbeda dari tabel manual per ruas, TarifTol.id memodelkan jaringan jalan tol Indonesia—mulai dari Jabodetabek, Trans Jawa, Trans Sumatera, Bali, Kalimantan, hingga Sulawesi—sebagai graf antar gerbang yang terhubung melalui titik pertemuan fisik (<em>junction</em>).</p>
            <ul>
                <li><strong>Akumulasi otomatis antar operator:</strong> Cukup pilih gerbang masuk dan gerbang keluar, sistem otomatis menjumlahkan tarif ruas sistem terbuka, sistem tertutup, hingga koridor penghubung untuk Golongan I sampai V.</li>
                <li><strong>Sumber data terbuka:</strong> Seluruh tarif disusun dan diverifikasi berkala berdasarkan publikasi resmi <a href="${escapeHtml(siteConfig.bpjtUrl)}" target="_blank" rel="noopener noreferrer" style="color:#0B57D0;font-weight:800;">BPJT Kementerian PU</a> serta pengumuman penyesuaian tarif Badan Usaha Jalan Tol (BUJT).</li>
                <li><strong>Cakupan konten saat ini:</strong> Kalkulator interaktif lintas semua gerbang aktif, ${routeCount} halaman rincian rute populer, serta panduan keselamatan &amp; darurat jalan tol.</li>
            </ul>
        </div>

        <h2 class="seo-section-title">Independensi &amp; Transparansi</h2>
        <div class="seo-prose-box">
            <p>TarifTol.id adalah proyek independen dan <strong>bukan aplikasi atau situs resmi</strong> dari Badan Pengatur Jalan Tol (BPJT), Kementerian Pekerjaan Umum, Jasa Marga, Hutama Karya, maupun operator jalan tol lainnya.</p>
            <p>Untuk menjaga layanan tetap gratis bagi seluruh pengendara, kami dapat menampilkan iklan (Google AdMob pada aplikasi Android dan Google AdSense pada halaman web) serta tautan rekomendasi perlengkapan perjalanan Shopee Affiliate pada sebagian halaman panduan/rute web.</p>
        </div>

        <a class="seo-cta" href="index.html">Mulai Hitung Tarif Tol</a>
        <a class="seo-cta-secondary" href="kontak.html">Hubungi Kami / Laporkan Koreksi Tarif</a>
        <p class="data-version-note">Data jaringan tol versi ${escapeHtml(metadata.version)} • Diperbarui ${escapeHtml(metadata.lastUpdated)}</p>
    `;

    return wrapStaticPage({
        title: 'Tentang TarifTol.id - Metodologi Data & Profil Layanan',
        desc: 'Mengenal TarifTol.id, cara kerja kalkulator tarif tol lintas ruas Indonesia, sumber data resmi BPJT, dan komitmen independensi layanan.',
        canonical,
        prefix: '',
        activeSection: 'tentang',
        sharedCss,
        siteConfig,
        affiliates,
        schemas: [breadcrumb],
        mainHtml
    });
}

function renderKontakPage({ baseUrl, sharedCss, siteConfig, affiliates }) {
    const canonical = `${baseUrl}/kontak.html`;
    const breadcrumb = makeBreadcrumbSchema(baseUrl, [
        { name: 'Beranda', path: '/' },
        { name: 'Kontak', path: '/kontak.html' }
    ]);

    const mainHtml = `
        <nav class="seo-breadcrumb" aria-label="Breadcrumb">
            <a href="index.html">Kalkulator</a> &rsaquo; Kontak
        </nav>
        <span class="seo-region-tag">Layanan Pengguna</span>
        <h1 class="seo-title">Kontak &amp; Laporan Koreksi Tarif Tol</h1>
        <p class="seo-lead">
            Menemukan penyesuaian tarif tol terbaru yang belum ter-update, gerbang tol baru yang baru diresmikan, atau ingin memberikan masukan untuk pengembangan TarifTol.id? Silakan hubungi kami melalui saluran di bawah.
        </p>

        <div class="seo-prose-box">
            <p><strong>Email Resmi Pengelola:</strong><br>
            <a href="mailto:${escapeHtml(siteConfig.contactEmail)}" style="color:#0B57D0;font-weight:800;font-size:15px;">${escapeHtml(siteConfig.contactEmail)}</a></p>
            <p><strong>Pelaporan Teknis / Data Terbuka (GitHub):</strong><br>
            <a href="${escapeHtml(siteConfig.repoUrl)}/issues" target="_blank" rel="noopener noreferrer" style="color:#0B57D0;font-weight:800;">Buka Issue di GitHub Repository &rarr;</a></p>
            <p style="margin-bottom:0;">Agar koreksi tarif cepat diproses, sertakan nama <strong>gerbang asal</strong>, <strong>gerbang tujuan</strong>, <strong>golongan kendaraan</strong>, serta foto struk/tautan pengumuman resmi operator tol atau BPJT.</p>
        </div>

        <div class="seo-callout warn">
            <strong class="callout-title">Butuh Bantuan Darurat di Jalan Tol (Mogok / Kecelakaan)?</strong>
            Kami bukan operator jalan tol. Untuk bantuan derek resmi atau kondisi darurat 24 jam, segera hubungi <strong>Call Center Jasa Marga 14080</strong> atau baca <a href="panduan/darurat-derek-tol.html" style="color:#991B1B;font-weight:800;">Daftar Kontak Darurat Operator Tol &rarr;</a>.
        </div>

        <a class="seo-cta" href="index.html">Kembali ke Kalkulator Tarif Tol</a>
    `;

    return wrapStaticPage({
        title: 'Kontak & Laporan Koreksi Tarif | TarifTol.id',
        desc: 'Hubungi pengelola TarifTol.id untuk pelaporan penyesuaian tarif tol terbaru, saran fitur, atau pertanyaan terkait kebijakan privasi.',
        canonical,
        prefix: '',
        activeSection: 'tentang',
        sharedCss,
        siteConfig,
        affiliates,
        schemas: [breadcrumb],
        mainHtml
    });
}

module.exports = {
    extraWebSeoCss,
    renderWebHeader,
    renderWebFooter,
    renderAppPromoCard,
    renderCallCentersSidebarBox,
    renderInteractiveOsmMap,
    renderAffiliateBlock,
    renderCorridorRestAreas,
    renderFaqSection,
    renderPanduanIndex,
    renderGuidePertamaKali,
    renderGuideDaruratDerek,
    renderGuideRestArea,
    renderTentangPage,
    renderKontakPage
};
