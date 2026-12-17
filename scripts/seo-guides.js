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
        /* Notion-Inspired Design System (Paper Warmth #F6F5F4 + Pure White #FFFFFF + Single Notion Blue #0075DE) */
        body {
            padding: 0;
            background: #F6F5F4;
            color: #111111;
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            -webkit-font-smoothing: antialiased;
        }
        body, button, input, select, table, a {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        .app-container { max-width: 1120px; padding: 32px 20px 64px; }
        .seo-layout { display: grid; grid-template-columns: 1fr; gap: 24px; align-items: start; }
        @media (min-width: 940px) { .seo-layout.has-sidebar { grid-template-columns: minmax(0, 1fr) 292px; gap: 32px; } }
        .seo-card { background: #FFFFFF; border: 1px solid rgba(0, 0, 0, 0.08); border-radius: 12px; padding: 28px 24px; color: #111111; box-shadow: none; }
        @media (min-width: 720px) { .seo-card { padding: 36px 40px; } }
        .seo-sidebar { display: flex; flex-direction: column; gap: 16px; }
        @media (min-width: 940px) { .seo-sidebar { position: sticky; top: 80px; } }
        .seo-side-block { background: #FFFFFF; border: 1px solid rgba(0, 0, 0, 0.08); border-radius: 12px; padding: 18px; }
        .seo-side-block.emergency { background: #FFFFFF; border: 1px solid rgba(0, 0, 0, 0.08); border-left: 3px solid #F64932; border-radius: 12px; padding: 20px; }
        .seo-side-label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: #757575; margin-bottom: 12px; display: block; }
        .seo-toc-list { display: flex; flex-direction: column; border-left: 1px solid rgba(0, 0, 0, 0.08); }
        .seo-toc-link { display: block; padding: 6px 0 6px 12px; font-size: 13.5px; font-weight: 500; color: #615D59; text-decoration: none; border-left: 2px solid transparent; margin-left: -1px; transition: color 0.15s ease, border-color 0.15s ease; }
        .seo-toc-link:hover { color: #0075DE; border-left-color: #0075DE; }
        .seo-cc-list { display: flex; flex-direction: column; gap: 14px; }
        .seo-cc-item { display: flex; flex-direction: column; gap: 4px; padding-bottom: 14px; border-bottom: 1px solid rgba(0, 0, 0, 0.06); }
        .seo-cc-item:last-child { padding-bottom: 0; border-bottom: none; }
        .seo-cc-op { font-size: 14px; font-weight: 700; color: #000000; line-height: 1.35; }
        .seo-cc-seg { font-size: 12.5px; color: #615D59; line-height: 1.45; }
        .seo-cc-number { font-size: 22px; font-weight: 700; color: #000000; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; margin-top: 4px; line-height: 1.2; }
        .seo-cc-phone { display: inline-flex; align-items: center; justify-content: center; width: 100%; min-height: 38px; margin-top: 6px; padding: 7px 12px; border-radius: 8px; background: #E6F3FE; font-size: 13.5px; font-weight: 600; color: #005BAB !important; text-decoration: none; font-variant-numeric: tabular-nums; transition: background 0.15s ease; }
        .seo-cc-phone:hover { background: #D6E8FD; }
        .seo-breadcrumb { font-size: 13px; color: #757575; margin-bottom: 12px; font-weight: 500; }
        .seo-breadcrumb a { color: #615D59; text-decoration: none; font-weight: 500; }
        .seo-breadcrumb a:hover { color: #000000; text-decoration: underline; }
        .seo-region-tag { display: inline-block; font-size: 12px; font-weight: 500; letter-spacing: 0.02em; color: #615D59; background: #F6F5F4; border: 1px solid rgba(0, 0, 0, 0.08); padding: 2px 8px; border-radius: 4px; margin-bottom: 10px; }
        .seo-title { font-size: clamp(26px, 3.2vw, 36px); font-weight: 700; color: #000000; margin-bottom: 12px; line-height: 1.16; letter-spacing: -0.03em; }
        .seo-lead { font-size: 16px; color: #615D59; line-height: 1.56; margin-bottom: 20px; font-weight: 400; }
        .seo-answer-box { background: #F2F9FF; border: 1px solid rgba(0, 117, 222, 0.14); border-radius: 8px; padding: 16px 18px; margin: 14px 0 22px; font-size: 15px; line-height: 1.6; color: #111111; }
        .seo-answer-box strong { color: #000000; font-weight: 600; }
        /* Clean Notion Key-Metric Strip (4 cells separated by subtle 1px hairlines) */
        .seo-facts { display: grid; grid-template-columns: repeat(2, 1fr); border: 1px solid rgba(0, 0, 0, 0.08); border-radius: 8px; background: #F9F9F8; margin-bottom: 24px; overflow: hidden; }
        @media (min-width: 640px) { .seo-facts { grid-template-columns: repeat(4, 1fr); } }
        .seo-fact { background: transparent; border: none; border-right: 1px solid rgba(0, 0, 0, 0.08); border-bottom: 1px solid rgba(0, 0, 0, 0.08); padding: 14px 16px; }
        .seo-fact:nth-child(2n) { border-right: none; }
        @media (min-width: 640px) { .seo-fact { border-bottom: none; border-right: 1px solid rgba(0, 0, 0, 0.08); } .seo-fact:nth-child(2n) { border-right: 1px solid rgba(0, 0, 0, 0.08); } .seo-fact:last-child { border-right: none; } }
        .seo-fact-label { font-size: 11.5px; font-weight: 500; color: #757575; margin-bottom: 4px; }
        .seo-fact-val { font-size: 17px; font-weight: 700; color: #000000; font-variant-numeric: tabular-nums; letter-spacing: -0.015em; }
        .seo-fact-val.primary { color: #0075DE; }
        .seo-section-title { font-size: 20px; font-weight: 700; color: #000000; margin: 32px 0 12px; padding-top: 22px; border-top: 1px solid rgba(0, 0, 0, 0.08); letter-spacing: -0.02em; }
        .seo-section-title.no-rule { border-top: none; padding-top: 0; margin-top: 12px; }
        .seo-table-wrap { background: #FFFFFF; border: 1px solid rgba(0, 0, 0, 0.08); border-radius: 8px; padding: 0; margin: 12px 0 22px; overflow-x: auto; }
        .seo-table { width: 100%; border-collapse: collapse; font-size: 14px; }
        .seo-table th, .seo-table td { border-bottom: 1px solid rgba(0, 0, 0, 0.06); padding: 11px 14px; text-align: left; vertical-align: top; }
        .seo-table tr:last-child td { border-bottom: none; }
        .seo-table th { font-size: 12px; color: #757575; font-weight: 600; background: #F9F9F8; border-bottom: 1px solid rgba(0, 0, 0, 0.08); }
        .seo-table td.num { text-align: right; font-weight: 600; color: #000000; white-space: nowrap; font-variant-numeric: tabular-nums; }
        .seo-subdesc { display: block; font-size: 12px; color: #615D59; font-weight: 400; margin-top: 2px; }
        /* Clean Vertical Timeline for Route Segments */
        .seo-timeline { border-left: 1px solid rgba(0, 0, 0, 0.14); margin: 14px 0 24px 8px; padding-left: 20px; display: flex; flex-direction: column; gap: 12px; }
        .seo-tl-item { position: relative; display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding-bottom: 12px; border-bottom: 1px solid rgba(0, 0, 0, 0.06); }
        .seo-tl-item:last-child { border-bottom: none; padding-bottom: 0; }
        .seo-tl-item::before { content: ''; position: absolute; left: -25px; top: 6px; width: 9px; height: 9px; border-radius: 50%; background: #FFFFFF; border: 2px solid #0075DE; }
        .seo-tl-seg { font-size: 14px; font-weight: 600; color: #111111; line-height: 1.4; }
        .seo-tl-seg a { color: #111111; text-decoration: underline; text-decoration-color: rgba(0, 0, 0, 0.2); text-underline-offset: 3px; }
        .seo-tl-seg a:hover { color: #0075DE; text-decoration-color: #0075DE; }
        .seo-tl-meta { font-size: 12.5px; color: #615D59; margin-top: 2px; }
        .seo-tl-price { font-size: 14px; font-weight: 600; color: #000000; white-space: nowrap; font-variant-numeric: tabular-nums; }
        .seo-prose-box { background: transparent; border: none; padding: 0; margin: 10px 0 18px; font-size: 15px; line-height: 1.65; color: #31302E; }
        .seo-prose-box p { margin: 0 0 12px; }
        .seo-prose-box p:last-child { margin-bottom: 0; }
        .seo-prose-box ul, .seo-prose-box ol { margin: 8px 0 12px; padding-left: 20px; }
        .seo-prose-box li { margin-bottom: 7px; }
        .seo-jump-links { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0 18px; }
        @media (min-width: 940px) { .seo-jump-links.mobile-toc-only { display: none; } }
        .seo-jump-pill { display: inline-flex; align-items: center; min-height: 30px; padding: 4px 10px; border-radius: 4px; background: #F6F5F4; border: 1px solid rgba(0, 0, 0, 0.08); color: #31302E; text-decoration: none; font-size: 12.5px; font-weight: 500; }
        .seo-jump-pill:hover { background: #E6F3FE; color: #005BAB; border-color: rgba(0, 117, 222, 0.2); }
        /* Notion Callout Blocks (restrained neutral paper tint + hairline) */
        .seo-callout { border-radius: 8px; padding: 14px 16px; margin: 16px 0 20px; font-size: 14px; line-height: 1.6; background: #F9F9F8; border: 1px solid rgba(0, 0, 0, 0.08); color: #31302E; }
        .seo-callout.warn { border-left: 3px solid #F64932; }
        .seo-callout.tip { border-left: 3px solid #0075DE; }
        .seo-callout.info { border-left: 3px solid #0075DE; }
        .seo-callout strong.callout-title { display: block; font-size: 14px; font-weight: 600; color: #000000; margin-bottom: 4px; }
        .seo-emergency-hero { display: flex; flex-direction: column; gap: 12px; background: #F9F9F8; border: 1px solid rgba(0, 0, 0, 0.08); border-left: 3px solid #F64932; border-radius: 8px; padding: 18px 20px; margin: 14px 0 22px; }
        .seo-emergency-num { font-size: 32px; font-weight: 700; color: #000000; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
        /* STRICT NOTION BUTTON SYSTEM: Primary = #0075DE, Secondary = #E6F3FE, Outlined = transparent */
        .seo-cta, .seo-call-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 38px; text-align: center; background: #0075DE; color: #FFFFFF !important; text-decoration: none; font-weight: 500; font-size: 14px; padding: 8px 16px; border-radius: 8px; border: 1px solid transparent; box-shadow: none; transition: background 0.15s ease; }
        .seo-cta { display: flex; width: 100%; margin: 10px 0 8px; }
        .seo-cta:hover, .seo-call-btn:hover { background: #097FE8; }
        .seo-cta-secondary { display: flex; align-items: center; justify-content: center; width: 100%; min-height: 38px; text-align: center; background: #E6F3FE; border: 1px solid transparent; color: #005BAB !important; text-decoration: none; font-weight: 500; font-size: 14px; padding: 8px 16px; border-radius: 8px; margin-bottom: 10px; transition: background 0.15s ease; }
        .seo-cta-secondary:hover { background: #D6E8FD; }
        /* Shopee Affiliate Block: Calm Notion Cards + Secondary Ghost CTA (Zero orange/pink clutter) */
        .seo-aff-box { background: #F9F9F8; border: 1px solid rgba(0, 0, 0, 0.08); border-radius: 12px; padding: 18px; margin: 24px 0; }
        .seo-aff-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 12px; flex-wrap: wrap; }
        .seo-aff-title { font-size: 16px; font-weight: 600; color: #000000; margin: 0; letter-spacing: -0.015em; }
        .seo-aff-tag { font-size: 11.5px; font-weight: 500; color: #757575; }
        .seo-aff-grid { display: grid; grid-template-columns: 1fr; gap: 12px; }
        @media (min-width: 560px) { .seo-aff-grid { grid-template-columns: repeat(2, 1fr); } }
        .seo-aff-item { display: flex; flex-direction: column; justify-content: space-between; gap: 10px; background: #FFFFFF; border: 1px solid rgba(0, 0, 0, 0.08); border-radius: 8px; padding: 14px; }
        .seo-aff-thumb { display: flex; align-items: center; justify-content: center; height: 84px; background: #F6F5F4; border: 1px solid rgba(0, 0, 0, 0.06); border-radius: 6px; margin-bottom: 10px; }
        .seo-guide-thumb { display: inline-flex; align-items: center; justify-content: center; width: 48px; height: 38px; background: #FFFFFF; border: 1px solid rgba(0, 0, 0, 0.08); border-radius: 6px; margin-bottom: 10px; }
        .seo-aff-badge { display: inline-block; align-self: flex-start; font-size: 11px; font-weight: 500; color: #757575; }
        .seo-aff-name { font-size: 14px; font-weight: 600; color: #000000; line-height: 1.35; }
        .seo-aff-desc { font-size: 13px; color: #615D59; line-height: 1.5; margin: 0; }
        .seo-aff-link { display: inline-flex; align-items: center; justify-content: center; min-height: 36px; padding: 6px 12px; border-radius: 8px; background: #E6F3FE; color: #005BAB !important; text-decoration: none; font-size: 13px; font-weight: 500; margin-top: 2px; transition: background 0.15s ease; }
        .seo-aff-link:hover { background: #D6E8FD; }
        .seo-aff-disclosure { margin: 12px 0 0; font-size: 11.5px; color: #757575; line-height: 1.5; }
        .seo-guide-grid { display: grid; grid-template-columns: 1fr; gap: 12px; margin: 14px 0 22px; }
        @media (min-width: 680px) { .seo-guide-grid { grid-template-columns: repeat(3, 1fr); } }
        .seo-guide-card { display: block; background: #F9F9F8; border: 1px solid rgba(0, 0, 0, 0.08); border-radius: 8px; padding: 16px; text-decoration: none; color: #111111; transition: background 0.15s ease, border-color 0.15s ease; }
        .seo-guide-card:hover { background: #FFFFFF; border-color: rgba(0, 0, 0, 0.18); }
        .seo-guide-card strong { display: block; font-size: 14.5px; font-weight: 600; color: #000000; margin-bottom: 5px; }
        .seo-guide-card span { display: block; font-size: 13px; color: #615D59; line-height: 1.5; }
        /* Monochrome Restrained Tags (No rainbow pill clutter) */
        .seo-badge-row { display: inline-flex; gap: 5px; flex-wrap: wrap; }
        .seo-mini-badge { display: inline-block; font-size: 11px; font-weight: 500; padding: 2px 7px; border-radius: 4px; background: #F6F5F4; border: 1px solid rgba(0, 0, 0, 0.08); color: #31302E; }
        .seo-mini-badge.ev { background: #E6F3FE; border-color: rgba(0, 117, 222, 0.16); color: #005BAB; }
        .seo-mini-badge.warn { background: #F6F5F4; border-color: rgba(0, 0, 0, 0.08); color: #31302E; }
        .seo-faq-list { display: flex; flex-direction: column; border-top: 1px solid rgba(0, 0, 0, 0.08); margin: 10px 0 22px; }
        .seo-faq-details { background: transparent; border: none; border-bottom: 1px solid rgba(0, 0, 0, 0.08); padding: 14px 2px; }
        .seo-faq-summary { font-size: 14.5px; font-weight: 600; color: #000000; list-style: none; display: flex; align-items: center; justify-content: space-between; gap: 10px; cursor: pointer; }
        .seo-faq-summary::-webkit-details-marker { display: none; }
        .seo-faq-chevron { font-size: 13px; color: #757575; flex-shrink: 0; transition: transform 0.2s ease; }
        .seo-faq-details[open] .seo-faq-chevron { transform: rotate(180deg); }
        .seo-faq-details .seo-faq-a { font-size: 14px; color: #615D59; line-height: 1.6; margin: 8px 0 0; }
        .seo-map-wrap { position: relative; border-radius: 8px; overflow: hidden; border: 1px solid rgba(0, 0, 0, 0.1); background: #F9F9F8; min-height: 290px; }
        .seo-map-canvas { width: 100%; height: 320px; position: relative; z-index: 1; }
        @media (min-width: 720px) { .seo-map-canvas { height: 380px; } }
        .seo-map-caption { margin-top: 8px; font-size: 12.5px; color: #615D59; line-height: 1.55; padding: 4px 0; }
        .seo-filter-input { width: 100%; min-height: 40px; padding: 8px 12px; border-radius: 6px; border: 1px solid rgba(0, 0, 0, 0.12); background: #FFFFFF; color: #111111; font-size: 14px; font-weight: 400; margin-bottom: 12px; }
        .seo-filter-input:focus { outline: none; border-color: #0075DE; box-shadow: 0 0 0 3px rgba(0, 117, 222, 0.12); }
        .seo-related { display: flex; flex-direction: column; border-top: 1px solid rgba(0, 0, 0, 0.08); }
        .seo-related a { display: flex; justify-content: space-between; align-items: center; min-height: 44px; padding: 10px 6px; background: transparent; border: none; border-bottom: 1px solid rgba(0, 0, 0, 0.06); text-decoration: none; color: #111111; font-size: 14px; font-weight: 500; transition: background 0.15s ease; }
        .seo-related a:hover { background: #F9F9F8; color: #0075DE; }
        .seo-related span.seo-rel-price { color: #615D59; font-size: 13.5px; font-weight: 600; line-height: 1.25; white-space: nowrap; margin-left: 10px; font-variant-numeric: tabular-nums; }
        .seo-app-promo { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; background: #F9F9F8; border: 1px solid rgba(0, 0, 0, 0.08); color: #111111; border-radius: 12px; padding: 18px 20px; margin: 24px 0 8px; }
        .seo-app-promo strong { display: block; font-size: 15px; font-weight: 600; color: #000000; margin-bottom: 3px; }
        .seo-app-promo span { display: block; font-size: 13px; color: #615D59; line-height: 1.5; }
        .seo-app-promo a { display: inline-flex; align-items: center; justify-content: center; min-height: 36px; padding: 7px 14px; border-radius: 8px; background: #0075DE; color: #FFFFFF !important; text-decoration: none; font-size: 13.5px; font-weight: 500; white-space: nowrap; }
        .seo-app-promo a:hover { background: #097FE8; }
        .seo-emergency-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: #F64932; margin-right: 6px; flex-shrink: 0; }
        .seo-editorial-note { margin-top: 18px; padding: 13px 15px; background: #F9F9F8; border: 1px solid rgba(0, 0, 0, 0.08); border-radius: 8px; font-size: 12.5px; line-height: 1.55; color: #615D59; }
        .seo-editorial-note strong { color: #111111; font-weight: 600; }
        .seo-editorial-note a { color: #0075DE; font-weight: 500; text-decoration: none; }
        .seo-editorial-note a:hover { text-decoration: underline; }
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
                <a href="${escapeHtml(p)}panduan/darurat-derek-tol.html" class="web-cta-emergency"><span class="seo-emergency-dot" aria-hidden="true"></span>Darurat ${escapeHtml(siteConfig.emergencyPhone || '14080')}</a>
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

function renderEditorialNote(prefix, metadata, siteConfig) {
    const p = prefix || '';
    const updated = (metadata && metadata.lastUpdated) || '2026-12-16';
    const bpjtUrl = (siteConfig && siteConfig.bpjtUrl) || 'https://bpjt.pu.go.id/info-tarif-dan-golongan/';
    return `
        <aside class="seo-editorial-note" aria-label="Catatan sumber dan verifikasi data">
            <strong>Catatan Sumber &amp; Verifikasi:</strong> Informasi tarif tol, profil ruas, serta kontak darurat pada halaman ini dikompilasi dan diperbarui berkala berdasarkan publikasi resmi <a href="${escapeHtml(bpjtUrl)}" target="_blank" rel="noopener noreferrer">BPJT Kementerian PU</a> serta kanal resmi masing-masing Badan Usaha Jalan Tol (BUJT). Tarif dapat menyesuaikan kebijakan operator sewaktu-waktu. Menemukan pembaruan di lapangan? <a href="${escapeHtml(p)}kontak.html">Laporkan koreksi tarif &rarr;</a> (Data per ${escapeHtml(updated)}).
        </aside>`;
}

function matchCallCenters(callCentersData, segmentNames) {
    if (!callCentersData || !Array.isArray(callCentersData.operators)) return [];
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
    return matched.length > 0 ? matched.slice(0, 4) : [callCentersData.operators[0]];
}

function renderCallCentersSidebarBox(callCentersData, segmentNames, prefix) {
    const list = matchCallCenters(callCentersData, segmentNames);
    if (list.length === 0) return '';
    const itemsHtml = list.map((op) => `
        <div class="seo-cc-item">
            <span class="seo-cc-op">${escapeHtml(op.operator)}</span>
            <span class="seo-cc-seg">${escapeHtml(op.segmentsLabel)}</span>
            <div class="seo-cc-number">${escapeHtml(op.phone)}</div>
            ${op.altPhone ? `<span class="seo-cc-seg">Alternatif: ${escapeHtml(op.altPhone)}</span>` : ''}
            <a href="tel:${escapeHtml(op.tel)}" class="seo-cc-phone">Hubungi ${escapeHtml(op.phone)}</a>
        </div>`).join('');

    return `
        <div class="seo-side-block emergency">
            <span class="seo-side-label"><span class="seo-emergency-dot" aria-hidden="true"></span>Call Center Darurat Ruas Ini</span>
            <div class="seo-cc-list">${itemsHtml}</div>
            <a href="${escapeHtml(prefix)}panduan/darurat-derek-tol.html" style="display:inline-block;margin-top:12px;font-size:12.5px;font-weight:500;color:#0075DE;text-decoration:none;">Lihat semua kontak BUJT &rarr;</a>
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
                        var poly = L.polyline(latlngs, { color: '#0075DE', weight: 5, opacity: 0.92, lineJoin: 'round' }).addTo(map);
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
                                marker = L.marker([p.lat, p.lng], { icon: pinIcon(isStart ? '#0075DE' : '#111111') }).addTo(map);
                            } else {
                                marker = L.circleMarker([p.lat, p.lng], {
                                    radius: 5.5,
                                    color: '#FFFFFF',
                                    weight: 2.2,
                                    fillColor: '#0075DE',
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

function getProductIllustrationSvg(id) {
    const map = {
        'kartu-emoney': `<svg width="64" height="48" viewBox="0 0 64 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="8" y="10" width="44" height="28" rx="4" fill="#FFFFFF" stroke="#111111" stroke-width="1.8"/><rect x="8" y="16" width="44" height="6" fill="#E6F3FE" stroke="#0075DE" stroke-width="1.2"/><rect x="14" y="26" width="10" height="7" rx="1.5" fill="#E6F3FE" stroke="#0075DE" stroke-width="1.4"/><path d="M36 28H46M36 32H43" stroke="#111111" stroke-width="1.6" stroke-linecap="round"/><path d="M54 14C56.5 17 56.5 23 54 26M57.5 11.5C61 16 61 24 57.5 28.5" stroke="#0075DE" stroke-width="1.6" stroke-linecap="round"/></svg>`,
        'tongkat-etoll': `<svg width="64" height="48" viewBox="0 0 64 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M12 40L36 16" stroke="#111111" stroke-width="2.4" stroke-linecap="round"/><path d="M12 40L20 32" stroke="#0075DE" stroke-width="4" stroke-linecap="round"/><rect x="35" y="7" width="18" height="13" rx="2.5" transform="rotate(-12 35 7)" fill="#E6F3FE" stroke="#0075DE" stroke-width="1.8"/><path d="M39 14H48" stroke="#111111" stroke-width="1.5" stroke-linecap="round"/></svg>`,
        'car-charger-fast': `<svg width="64" height="48" viewBox="0 0 64 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="23" y="8" width="18" height="16" rx="3" fill="#FFFFFF" stroke="#111111" stroke-width="1.8"/><path d="M27 24H37L35 38H29L27 24Z" fill="#E6F3FE" stroke="#0075DE" stroke-width="1.8" stroke-linejoin="round"/><circle cx="32" cy="40" r="2" fill="#111111"/><path d="M33 11L29.5 16H33L31 20.5L35 15H31.5L33 11Z" fill="#0075DE"/></svg>`,
        'phone-holder-mobil': `<svg width="64" height="48" viewBox="0 0 64 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="21" y="6" width="22" height="30" rx="3.5" fill="#FFFFFF" stroke="#111111" stroke-width="1.8"/><rect x="24" y="10" width="16" height="20" rx="1.5" fill="#E6F3FE"/><path d="M29 24L32 15L35 24L32 22L29 24Z" fill="#0075DE"/><path d="M17 18H21M43 18H47M32 36V42M24 42H40" stroke="#111111" stroke-width="1.8" stroke-linecap="round"/></svg>`,
        'pompa-ban-portable': `<svg width="64" height="48" viewBox="0 0 64 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="14" y="12" width="24" height="28" rx="3.5" fill="#FFFFFF" stroke="#111111" stroke-width="1.8"/><circle cx="26" cy="22" r="6" fill="#E6F3FE" stroke="#0075DE" stroke-width="1.6"/><path d="M26 22L29.5 19.5" stroke="#111111" stroke-width="1.6" stroke-linecap="round"/><path d="M38 18H46C49 18 50 20 50 23V35C50 37 48 39 46 39H43" stroke="#111111" stroke-width="1.8" stroke-linecap="round"/><path d="M20 33H32" stroke="#111111" stroke-width="1.8" stroke-linecap="round"/></svg>`,
        'jumper-aki-darurat': `<svg width="64" height="48" viewBox="0 0 64 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="12" y="15" width="40" height="24" rx="3" fill="#FFFFFF" stroke="#111111" stroke-width="1.8"/><rect x="17" y="10" width="7" height="5" rx="1" fill="#E6F3FE" stroke="#0075DE" stroke-width="1.5"/><rect x="40" y="10" width="7" height="5" rx="1" fill="#F6F5F4" stroke="#111111" stroke-width="1.5"/><path d="M20.5 23V29M17.5 26H23.5M40.5 26H46.5" stroke="#111111" stroke-width="1.8" stroke-linecap="round"/><path d="M33 21L29.5 27H33L31 33L36 25.5H32.5L33 21Z" fill="#0075DE"/></svg>`,
        'segitiga-pengaman': `<svg width="64" height="48" viewBox="0 0 64 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M32 8L52 39H12L32 8Z" fill="#E6F3FE" stroke="#111111" stroke-width="1.8" stroke-linejoin="round"/><path d="M32 16L44 35H20L32 16Z" fill="#FFFFFF" stroke="#0075DE" stroke-width="1.6" stroke-linejoin="round"/><path d="M32 23V28M32 31V31.5" stroke="#F64932" stroke-width="2" stroke-linecap="round"/></svg>`,
        'bantal-leher-cooler': `<svg width="64" height="48" viewBox="0 0 64 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M20 38C14 35 11 29 11 23C11 13.6 20.4 8 32 8C43.6 8 53 13.6 53 23C53 29 50 35 44 38C40 40 37 36 39 32C41 28 41 21 32 21C23 21 23 28 25 32C27 36 24 40 20 38Z" fill="#E6F3FE" stroke="#111111" stroke-width="1.8" stroke-linejoin="round"/><path d="M23 14C26 12.5 29 12 32 12C35 12 38 12.5 41 14" stroke="#0075DE" stroke-width="1.6" stroke-linecap="round"/></svg>`
    };
    return map[id] || map['kartu-emoney'];
}

function getGuideIllustrationSvg(id) {
    const map = {
        'tol': `<svg width="32" height="24" viewBox="0 0 32 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M7 21L10 3M25 21L22 3M16 5V9M16 12V16M16 19V21" stroke="#111111" stroke-width="1.8" stroke-linecap="round"/><path d="M3 13H29" stroke="#0075DE" stroke-width="1.8" stroke-linecap="round"/></svg>`,
        'derek': `<svg width="32" height="24" viewBox="0 0 32 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="16" cy="12" r="9" fill="#E6F3FE" stroke="#0075DE" stroke-width="1.6"/><path d="M16 7V13M16 16.5V17" stroke="#F64932" stroke-width="2" stroke-linecap="round"/></svg>`,
        'restarea': `<svg width="32" height="24" viewBox="0 0 32 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="6" y="4" width="12" height="16" rx="2" fill="#E6F3FE" stroke="#111111" stroke-width="1.6"/><path d="M18 9H22C23.5 9 24.5 10 24.5 11.5V17.5C24.5 18.5 23.5 19.5 22.5 19.5C21.5 19.5 20.5 18.5 20.5 17.5V14H18" stroke="#111111" stroke-width="1.6" stroke-linecap="round"/><path d="M12.5 7.5L10 12H12.5L11 16L14.5 11H12L12.5 7.5Z" fill="#0075DE"/></svg>`,
        'etoll': getProductIllustrationSvg('kartu-emoney').replace('width="64" height="48"', 'width="34" height="26"'),
        'bbm': getProductIllustrationSvg('pompa-ban-portable').replace('width="64" height="48"', 'width="34" height="26"'),
        'etle': getProductIllustrationSvg('phone-holder-mobil').replace('width="64" height="48"', 'width="34" height="26"'),
        'mbz': `<svg width="32" height="24" viewBox="0 0 32 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M3 15H29M8 15V21M24 15V21" stroke="#111111" stroke-width="1.8" stroke-linecap="round"/><path d="M6 10H26" stroke="#0075DE" stroke-width="2" stroke-linecap="round"/></svg>`
    };
    return map[id] || map.tol;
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
                <div class="seo-aff-thumb">${getProductIllustrationSvg(item.id)}</div>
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
                <td><span class="seo-subdesc" style="margin-top:0;color:#31302E;">${escapeHtml(spot.note)}</span></td>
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
            <p style="font-size:13px; color:#615D59; margin:-8px 0 16px;">
                Ingin tahu beda Tipe A/B/C serta kode Jalur A vs B? Baca <a href="${escapeHtml(prefix)}panduan/rest-area-spklu.html" style="color:#0075DE;font-weight:600;">Panduan Lengkap Rest Area &amp; SPKLU EV &rarr;</a>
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
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>${sharedCss}</style>
${schemaScripts}
</head>
<body>
    ${renderWebHeader(prefix, activeSection, affiliates, siteConfig)}
    <div class="app-container">
        <main class="seo-card">
            ${mainHtml}
            ${renderAppPromoCard(prefix)}
            ${(activeSection === 'panduan' || activeSection === 'restarea') ? renderEditorialNote(prefix, null, siteConfig) : ''}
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
                <span class="seo-guide-thumb">${getGuideIllustrationSvg('tol')}</span>
                <strong>1. Panduan Pertama Kali Masuk Tol</strong>
                <span>Cara tap e-Toll (terbuka vs tertutup), arti rambu lajur kiri/kanan, batas kecepatan ETLE 80/100 km/jam, dan bahaya salah kartu (denda 2x tarif terjauh).</span>
            </a>
            <a href="darurat-derek-tol.html" class="seo-guide-card">
                <span class="seo-guide-thumb">${getGuideIllustrationSvg('derek')}</span>
                <strong>2. Info Darurat &amp; Derek Tol Resmi (14080)</strong>
                <span>Daftar Call Center Jasa Marga, Hutama Karya, Astra Tol, prosedur aman saat mogok di bahu jalan, serta cara membedakan derek gratis resmi vs derek liar.</span>
            </a>
            <a href="rest-area-spklu.html" class="seo-guide-card">
                <span class="seo-guide-thumb">${getGuideIllustrationSvg('restarea')}</span>
                <strong>3. Panduan Tipe Rest Area (A, B, C) &amp; SPKLU EV</strong>
                <span>Beda fasilitas Rest Area Tipe A, B, dan C, arti kode Jalur A vs Jalur B, serta daftar titik Rest Area lengkap dengan SPBU dan SPKLU EV.</span>
            </a>
            <a href="saldo-etoll-kurang.html" class="seo-guide-card">
                <span class="seo-guide-thumb">${getGuideIllustrationSvg('etoll')}</span>
                <strong>4. Solusi Saldo e-Toll Kurang di Gardu Tol</strong>
                <span>Langkah aman saat saldo kurang di gerbang keluar, cara top-up cepat via NFC HP, dan aturan denda 2x tarif terjauh jika tukar kartu.</span>
            </a>
            <a href="habis-bbm-ev-di-tol.html" class="seo-guide-card">
                <span class="seo-guide-thumb">${getGuideIllustrationSvg('bbm')}</span>
                <strong>5. Habis BBM atau Baterai EV di Tol (135)</strong>
                <span>Prosedur menepi aman, layanan Pertamina Delivery Service 135 di jalan tol, serta cara mencari SPKLU dan derek resmi mobil listrik.</span>
            </a>
            <a href="etle-tilang-jalan-tol.html" class="seo-guide-card">
                <span class="seo-guide-thumb">${getGuideIllustrationSvg('etle')}</span>
                <strong>6. Panduan Tilang ETLE &amp; Batas Kecepatan</strong>
                <span>Aturan batas kecepatan 60-100 km/jam, larangan melintas di bahu jalan, kamera WIM truk ODOL, dan cara cek tilang ETLE online.</span>
            </a>
            <a href="tol-layang-mbz-one-way.html" class="seo-guide-card">
                <span class="seo-guide-thumb">${getGuideIllustrationSvg('mbz')}</span>
                <strong>7. Tol Layang MBZ, One Way &amp; Contraflow</strong>
                <span>Aturan melintas di Tol Layang MBZ (tanpa rest area di atas), etika lajur contraflow, serta tips persiapan arus mudik dan libur panjang.</span>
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
            <p>Semua gerbang tol di Indonesia hanya menerima pembayaran non-tunai (Mandiri e-Money, BCA Flazz, BRI Brizzi, BNI TapCash). Pastikan saldo mencukupi sebelum masuk tol dengan mengecek estimasi di <a href="../index.html" style="color:#0075DE;font-weight:600;">Kalkulator TarifTol.id</a>.</p>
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
            <td class="num"><a href="tel:${escapeHtml(n.tel)}" style="color:#0075DE;text-decoration:none;">${escapeHtml(n.phone)}</a></td>
        </tr>`).join('');

    const operatorRows = ((callCentersData && callCentersData.operators) || []).map((op) => `
        <tr>
            <td><strong>${escapeHtml(op.operator)}</strong><span class="seo-subdesc">${escapeHtml(op.region)}</span></td>
            <td>${escapeHtml(op.segmentsLabel)}</td>
            <td class="num"><a href="tel:${escapeHtml(op.tel)}" style="color:#0075DE;text-decoration:none;">${escapeHtml(op.phone)}</a>${op.altPhone ? `<span class="seo-subdesc">${escapeHtml(op.altPhone)}</span>` : ''}</td>
        </tr>`).join('');

    const mainHtml = `
        <nav class="seo-breadcrumb" aria-label="Breadcrumb">
            <a href="../index.html">Kalkulator</a> &rsaquo; <a href="index.html">Panduan</a> &rsaquo; Darurat &amp; Derek Tol
        </nav>
        <span class="seo-region-tag"><span class="seo-emergency-dot" aria-hidden="true"></span>Bantuan Darurat 24 Jam</span>
        <h1 class="seo-title">Info Darurat &amp; Call Center Derek Tol Resmi per Ruas BUJT</h1>
        <p class="seo-lead">
            Setiap ruas jalan tol di Indonesia dikelola oleh Badan Usaha Jalan Tol (BUJT) yang berbeda. Simpan daftar nomor call center resmi tiap ruas ini agar cepat mendapat layanan <strong>derek gratis resmi</strong> dan terhindar dari derek liar.
        </p>

        <section class="seo-emergency-hero" aria-label="Panggilan Cepat 14080">
            <div>
                <div style="font-size:12px;font-weight:600;color:#615D59;">One Call Center Jasa Marga (24 Jam) &bull; Trans Sumatera: 150700</div>
                <div class="seo-emergency-num">14080</div>
                <p style="font-size:13.5px;color:#31302E;margin:4px 0 0;line-height:1.5;">
                    Siapkan 3 info saat menelepon: <strong>Nama Ruas Tol</strong>, <strong>Patok KM</strong> (papan putih/hijau di pinggir jalan), dan <strong>Arah Jalur (A / B)</strong>.
                </p>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
                <a href="tel:14080" class="seo-call-btn">Hubungi 14080 (Jasa Marga)</a>
                <a href="tel:150700" class="seo-cta-secondary" style="width:auto;margin:0;">Hubungi 150700 (Trans Sumatera)</a>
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
                <td><span class="seo-subdesc" style="margin-top:0;color:#31302E;">${escapeHtml(s.note)}</span></td>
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

function renderGuideSaldoEtoll({ baseUrl, sharedCss, siteConfig, affiliates, metadata }) {
    const canonical = `${baseUrl}/panduan/saldo-etoll-kurang.html`;
    const faqs = [
        {
            q: 'Apa yang harus dilakukan jika saldo e-Toll kurang di gerbang tol keluar?',
            a: 'Jangan panik dan jangan memundurkan kendaraan. Tekan tombol bantuan di mesin gardu atau panggil petugas tol, lalu lakukan top-up lewat mobile banking (NFC) di HP atau ikuti arahan petugas ke gardu pembayaran/top-up terdekat.'
        },
        {
            q: 'Apakah boleh meminjam kartu e-Toll mobil di belakang jika saldo kurang?',
            a: 'Tidak boleh pada tol sistem tertutup (seperti Cipali, Cipularang, Trans Jawa, atau Trans Sumatera). Gerbang keluar membaca data gerbang masuk pada kartu yang sama; menukar kartu dapat dianggap pelanggaran dan dikenai denda 2x tarif terjauh.'
        },
        {
            q: 'Apakah saldo e-Toll bisa diisi ulang di Rest Area?',
            a: 'Bisa. Sebagian besar Rest Area Tipe A dan beberapa Tipe B memiliki minimarket, ATM, atau booth isi ulang uang elektronik (e-Money, Flazz, Brizzi, TapCash).'
        }
    ];

    const breadcrumb = makeBreadcrumbSchema(baseUrl, [
        { name: 'Beranda', path: '/' },
        { name: 'Panduan', path: '/panduan/' },
        { name: 'Solusi Saldo e-Toll Kurang', path: '/panduan/saldo-etoll-kurang.html' }
    ]);

    const mainHtml = `
        <nav class="seo-breadcrumb" aria-label="Breadcrumb">
            <a href="../index.html">Kalkulator</a> &rsaquo; <a href="index.html">Panduan</a> &rsaquo; Solusi Saldo e-Toll Kurang
        </nav>
        <span class="seo-region-tag">Pembayaran &amp; Gerbang Tol</span>
        <h1 class="seo-title">Cara Top Up &amp; Solusi Saldo e-Toll Kurang di Gardu Tol</h1>
        <p class="seo-lead">
            Saldo uang elektronik habis tepat saat berada di depan palang gerbang tol keluar bisa membuat panik dan memicu antrean panjang. Ikuti prosedur resmi yang aman berikut agar tidak terkena denda 2x tarif terjauh.
        </p>

        <h2 class="seo-section-title">1. Langkah Darurat Saat Saldo Kurang di Gardu Keluar</h2>
        <div class="seo-prose-box">
            <ol>
                <li><strong>Jangan mundur atau pindah lajur secara mendadak:</strong> Berbahaya bagi kendaraan di belakang dan memicu kemacetan di gerbang tol.</li>
                <li><strong>Tekan tombol bantuan (interkom) atau nyalakan lampu hazard:</strong> Petugas gardu akan datang membantu atau mengarahkan pembayaran.</li>
                <li><strong>Top-up instan lewat HP ber-NFC:</strong> Jika HP Anda mendukung NFC, buka aplikasi mobile banking atau e-commerce, isi saldo, lalu tempelkan kartu e-Money / Flazz / Brizzi / TapCash di belakang bodi HP untuk update saldo sebelum di-tap ulang ke reader gardu.</li>
                <li><strong>Ikuti arahan petugas ke gardu khusus:</strong> Pada sejumlah gerbang utama, petugas dapat membantu proses top-up tunai atau mengarahkan kendaraan menepi sementara setelah gerbang dibuka manual.</li>
            </ol>
        </div>

        <div class="seo-callout warn">
            <strong class="callout-title">Jangan Pernah Menukar Kartu di Gerbang Keluar</strong>
            Pada ruas sistem transaksi tertutup (seperti Jakarta-Cikampek, Cipularang, Cipali, Trans Jawa, dan Trans Sumatera), mesin gardu keluar mencocokkan ID kartu dengan lokasi gerbang masuk. Mengganti kartu di tengah jalan atau meminjam kartu pengendara lain berisiko dikenai <strong>denda 2x tarif terjauh</strong>.
        </div>

        <h2 class="seo-section-title">2. Perbandingan Cara Top Up Uang Elektronik</h2>
        <div class="seo-table-wrap">
            <table class="seo-table">
                <thead>
                    <tr>
                        <th>Kartu</th>
                        <th>Top Up Cepat di Perjalanan</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong>Mandiri e-Money</strong></td>
                        <td>Livin' by Mandiri (NFC), ATM Mandiri, Indomaret / Alfamart di Rest Area, e-wallet</td>
                    </tr>
                    <tr>
                        <td><strong>BCA Flazz</strong></td>
                        <td>BCA Mobile / myBCA (NFC), ATM BCA, minimarket di Rest Area Tipe A</td>
                    </tr>
                    <tr>
                        <td><strong>BRI Brizzi</strong></td>
                        <td>BRImo (NFC), ATM BRI, agen BRILink, minimarket</td>
                    </tr>
                    <tr>
                        <td><strong>BNI TapCash</strong></td>
                        <td>BNI Mobile / wondr (NFC), ATM BNI, minimarket</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <h2 class="seo-section-title">3. Tips Mencegah Saldo Kurang Sebelum Masuk Tol</h2>
        <div class="seo-prose-box">
            <ul>
                <li>Hitung total tarif perjalanan lebih dulu lewat <a href="../index.html" style="color:#0075DE;font-weight:600;">Kalkulator TarifTol.id</a> (tersedia fitur Cek Saldo e-Toll langsung di hasil perhitungan).</li>
                <li>Siapkan saldo cadangan minimal <strong>20% lebih besar</strong> dari tarif resmi untuk berjaga-jaga jika Anda keluar di exit berbeda atau melakukan perjalanan pulang-pergi.</li>
                <li>Bawa 1 kartu cadangan yang sudah terisi saldo sebagai antisipasi kartu utama rusak/gagal terbaca, tetapi gunakan kartu yang konsisten untuk satu perjalanan penuh.</li>
            </ul>
        </div>

        ${renderAffiliateBlock(affiliates, 'etoll', 'Perlengkapan e-Toll & Perjalanan', 4)}

        <h2 id="faq" class="seo-section-title">Pertanyaan yang Sering Diajukan</h2>
        ${renderFaqSection(faqs)}

        <a class="seo-cta" href="../index.html">Cek Total Tarif &amp; Kecukupan Saldo e-Toll</a>
        <p class="data-version-note">Diperbarui ${escapeHtml(metadata.lastUpdated)} • TarifTol.id</p>
    `;

    return wrapStaticPage({
        title: 'Cara Top Up & Solusi Saldo e-Toll Kurang di Gardu Tol | TarifTol.id',
        desc: 'Panduan lengkap mengatasi saldo e-Toll kurang di gerbang tol keluar tanpa kena denda 2x tarif terjauh, cara top-up NFC HP, dan tips persiapan saldo.',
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

function renderGuideHabisBbmEv({ baseUrl, sharedCss, siteConfig, affiliates, metadata }) {
    const canonical = `${baseUrl}/panduan/habis-bbm-ev-di-tol.html`;
    const faqs = [
        {
            q: 'Berapa nomor layanan pesan antar BBM darurat Pertamina di jalan tol?',
            a: 'Hubungi Pertamina Delivery Service di nomor 135. Layanan motoris Pertamina akan mengantarkan BBM (Pertamax / Pertamina Dex) ke lokasi kendaraan Anda selama musim ramai atau melalui koordinasi petugas tol.'
        },
        {
            q: 'Bagaimana jika mobil listrik (EV) kehabisan baterai di tengah jalan tol?',
            a: 'Segera menepi ke bahu jalan kiri, aktifkan lampu hazard, pasang segitiga pengaman, lalu hubungi Call Center operator tol (14080 untuk Jasa Marga atau nomor BUJT ruas terkait) untuk bantuan derek resmi gratis menuju gerbang keluar terdekat atau rest area yang memiliki SPKLU.'
        },
        {
            q: 'Apakah aman membeli bensin eceran di pinggir tol atau lewat pagar pembatas?',
            a: 'Sangat tidak disarankan dan melanggar aturan keselamatan jalan tol. Selalu gunakan layanan resmi 135 atau minta bantuan patroli/derek resmi operator tol ke SPBU terdekat.'
        }
    ];

    const breadcrumb = makeBreadcrumbSchema(baseUrl, [
        { name: 'Beranda', path: '/' },
        { name: 'Panduan', path: '/panduan/' },
        { name: 'Habis BBM atau Baterai EV di Tol', path: '/panduan/habis-bbm-ev-di-tol.html' }
    ]);

    const mainHtml = `
        <nav class="seo-breadcrumb" aria-label="Breadcrumb">
            <a href="../index.html">Kalkulator</a> &rsaquo; <a href="index.html">Panduan</a> &rsaquo; Habis BBM / Baterai EV di Tol
        </nav>
        <span class="seo-region-tag">Darurat Perjalanan</span>
        <h1 class="seo-title">Habis BBM atau Baterai EV di Jalan Tol? Ini Prosedur Resmi 135 &amp; Derek</h1>
        <p class="seo-lead">
            Kehabisan bahan bakar atau daya baterai mobil listrik (EV) di tengah jalan tol berisiko tinggi menimbulkan tabrakan belakang. Pahami langkah menepi yang aman serta nomor resmi Pertamina 135 dan derek operator tol.
        </p>

        <div class="seo-emergency-hero">
            <div>
                <div style="font-size:12px;font-weight:600;color:#615D59;">PERTAMINA DELIVERY SERVICE / DARURAT TOL</div>
                <div class="seo-emergency-num">135 &bull; 14080</div>
                <div style="font-size:13.5px;color:#31302E;">Hubungi <strong>135</strong> untuk BBM darurat, atau <strong>14080</strong> (dan call center BUJT) untuk bantuan derek resmi gratis ke exit/SPBU terdekat.</div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <a href="tel:135" class="seo-call-btn">Hubungi Pertamina 135</a>
                <a href="tel:14080" class="seo-cta-secondary" style="width:auto;margin:0;">Call Center Tol 14080</a>
            </div>
        </div>

        <h2 class="seo-section-title">1. Prosedur Aman Menepi di Jalan Tol</h2>
        <div class="seo-prose-box">
            <ol>
                <li><strong>Segera arahkan ke bahu jalan sebelah kiri:</strong> Manfaatkan momentum laju mobil sebelum mesin benar-benar mati; jangan berhenti di lajur kanan atau lajur tengah.</li>
                <li><strong>Nyalakan lampu hazard &amp; pasang segitiga pengaman:</strong> Letakkan segitiga minimal 30-50 meter di belakang mobil agar pengemudi lain sempat mengerem.</li>
                <li><strong>Penumpang keluar menuju balik pembatas jalan (guardrail):</strong> Jangan menunggu di dalam kabin atau berdiri di belakang mobil pada bahu jalan.</li>
                <li><strong>Catat patok KM &amp; arah jalur (A atau B):</strong> Lihat pelat hijau kecil di bahu/median jalan (misal KM 102+400 Jalur A) untuk dilaporkan ke petugas.</li>
            </ol>
        </div>

        <h2 class="seo-section-title">2. Solusi Khusus Mobil Listrik (EV) di Jalan Tol</h2>
        <div class="seo-prose-box">
            <ul>
                <li><strong>Isi daya sebelum baterai di bawah 20%:</strong> Pada kecepatan tinggi tol (80-100 km/jam), konsumsi baterai EV lebih boros dibanding jalan kota.</li>
                <li><strong>Gunakan Rest Area Tipe A ber-SPKLU:</strong> Lihat daftar lengkap titik charger di <a href="rest-area-spklu.html" style="color:#0075DE;font-weight:600;">Panduan Rest Area &amp; SPKLU EV</a>.</li>
                <li><strong>Wajib derek gendong (flatbed) jika baterai habis total:</strong> Mobil listrik berpenggerak motor permanen tidak boleh ditarik dengan roda penggerak menyentuh aspal agar inverter/motor tidak rusak. Pastikan Anda meminta armada resmi operator atau asuransi yang sesuai.</li>
            </ul>
        </div>

        <h2 id="faq" class="seo-section-title">Pertanyaan yang Sering Diajukan</h2>
        ${renderFaqSection(faqs)}

        <a class="seo-cta" href="darurat-derek-tol.html">Lihat Daftar Lengkap Call Center Operator Tol</a>
        <a class="seo-cta-secondary" href="rest-area-spklu.html">Cek Lokasi Rest Area &amp; SPKLU EV</a>
        <p class="data-version-note">Diperbarui ${escapeHtml(metadata.lastUpdated)} • TarifTol.id</p>
    `;

    return wrapStaticPage({
        title: 'Habis BBM atau Baterai EV di Jalan Tol? Prosedur Resmi 135 & Derek 14080 | TarifTol.id',
        desc: 'Langkah darurat aman jika mobil kehabisan bensin atau baterai EV di tengah jalan tol: hubungi Pertamina 135, derek resmi 14080, dan daftar lokasi SPKLU.',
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

function renderGuideEtleTol({ baseUrl, sharedCss, siteConfig, affiliates, metadata }) {
    const canonical = `${baseUrl}/panduan/etle-tilang-jalan-tol.html`;
    const faqs = [
        {
            q: 'Berapa batas kecepatan yang terkena tilang kamera ETLE di jalan tol?',
            a: 'Pada tol antar kota (Trans Jawa, Cipularang, Trans Sumatera), batas aman kecepatan adalah 60 hingga 100 km/jam. Kamera ETLE umumnya memproses pelanggaran overspeed di atas batas maksimal ruas (seperti >100 km/jam atau >120 km/jam sesuai ketentuan masing-masing ruas) dan tol dalam kota >80 km/jam.'
        },
        {
            q: 'Apakah melaju di bahu jalan tol juga kena tilang ETLE?',
            a: 'Ya. Bahu jalan tol hanya diperuntukkan bagi kendaraan darurat atau kondisi mogok. Kamera ETLE statis maupun mobile sering menindak kendaraan pribadi yang menyalip lewat bahu jalan.'
        },
        {
            q: 'Bagaimana cara mengecek apakah kendaraan terkena tilang ETLE tol?',
            a: 'Kunjungi situs resmi etle-pmj.info atau konfirmasi-etle.polri.go.id dengan memasukkan nomor pelat kendaraan, nomor rangka, dan nomor mesin sesuai STNK.'
        }
    ];

    const breadcrumb = makeBreadcrumbSchema(baseUrl, [
        { name: 'Beranda', path: '/' },
        { name: 'Panduan', path: '/panduan/' },
        { name: 'Panduan Tilang ETLE Jalan Tol', path: '/panduan/etle-tilang-jalan-tol.html' }
    ]);

    const mainHtml = `
        <nav class="seo-breadcrumb" aria-label="Breadcrumb">
            <a href="../index.html">Kalkulator</a> &rsaquo; <a href="index.html">Panduan</a> &rsaquo; Tilang ETLE Jalan Tol
        </nav>
        <span class="seo-region-tag">Aturan &amp; Keselamatan</span>
        <h1 class="seo-title">Panduan Tilang Elektronik (ETLE) Jalan Tol &amp; Batas Kecepatan</h1>
        <p class="seo-lead">
            Kamera ETLE (Electronic Traffic Law Enforcement) dan sensor berat WIM (Weigh In Motion) kini aktif 24 jam di berbagai ruas tol utama Indonesia. Ketahui jenis pelanggaran yang terekam otomatis agar perjalanan bebas tilang.
        </p>

        <h2 class="seo-section-title">1. Batas Kecepatan Resmi Jalan Tol Indonesia</h2>
        <div class="seo-table-wrap">
            <table class="seo-table">
                <thead>
                    <tr>
                        <th>Kategori Ruas Tol</th>
                        <th>Minimal</th>
                        <th>Maksimal</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong>Tol Dalam Kota &amp; Lingkar (JORR)</strong></td>
                        <td>60 km/jam</td>
                        <td>80 km/jam</td>
                    </tr>
                    <tr>
                        <td><strong>Tol Antar Kota (Trans Jawa / Trans Sumatera)</strong></td>
                        <td>60 km/jam</td>
                        <td>100 km/jam</td>
                    </tr>
                    <tr>
                        <td><strong>Tol Layang MBZ (Jakarta-Cikampek Elevated)</strong></td>
                        <td>60 km/jam</td>
                        <td>80 km/jam</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <h2 class="seo-section-title">2. Pelanggaran yang Dipantau Kamera ETLE &amp; WIM</h2>
        <div class="seo-prose-box">
            <ul>
                <li><strong>Overspeed (melebihi batas kecepatan):</strong> Kamera speedcam otomatis memotret pelat nomor kendaraan di atas batas kecepatan ruas.</li>
                <li><strong>Menyalip lewat bahu jalan:</strong> Bahu jalan dilarang keras untuk mendahului karena sering ada kendaraan berhenti darurat.</li>
                <li><strong>Sabuk pengaman &amp; penggunaan HP:</strong> Kamera ETLE di gerbang tol dan jembatan penyeberangan dapat menangkap pengemudi yang tidak memakai sabuk pengaman atau memegang ponsel.</li>
                <li><strong>Truk ODOL (Over Dimension Over Load):</strong> Sensor WIM menimbang beban gandar kendaraan angkutan barang secara otomatis saat melaju.</li>
            </ul>
        </div>

        <h2 class="seo-section-title">3. Cara Cek &amp; Konfirmasi Tilang ETLE</h2>
        <div class="seo-prose-box">
            <p>Jika menerima surat konfirmasi ETLE ke alamat STNK atau ingin mengecek status kendaraan secara mandiri:</p>
            <ol>
                <li>Buka portal resmi konfirmasi ETLE Korlantas Polri.</li>
                <li>Masukkan nomor polisi, nomor rangka, dan nomor mesin kendaraan.</li>
                <li>Lakukan konfirmasi paling lambat sesuai batas hari pada surat pemberitahuan agar STNK tidak terblokir saat perpanjangan pajak tahunan.</li>
            </ol>
        </div>

        <h2 id="faq" class="seo-section-title">Pertanyaan yang Sering Diajukan</h2>
        ${renderFaqSection(faqs)}

        <a class="seo-cta" href="pertama-kali-masuk-tol.html">Baca Panduan Lengkap Pemula Masuk Tol</a>
        <p class="data-version-note">Diperbarui ${escapeHtml(metadata.lastUpdated)} • TarifTol.id</p>
    `;

    return wrapStaticPage({
        title: 'Panduan Tilang Elektronik (ETLE) Jalan Tol & Batas Kecepatan 80/100 km/jam | TarifTol.id',
        desc: 'Aturan kamera ETLE jalan tol Indonesia: batas kecepatan 60-100 km/jam, larangan bahu jalan, sensor truk ODOL, dan cara cek tilang ETLE online.',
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

function renderGuideMbzOneWay({ baseUrl, sharedCss, siteConfig, affiliates, metadata }) {
    const canonical = `${baseUrl}/panduan/tol-layang-mbz-one-way.html`;
    const faqs = [
        {
            q: 'Apakah di Tol Layang MBZ ada Rest Area atau SPBU?',
            a: 'Tidak ada. Sepanjang ±38 km Tol Layang MBZ (Cikunir hingga Karawang Barat KM 48) tidak terdapat rest area maupun SPBU. Pastikan kondisi kendaraan prima, BBM/baterai cukup, dan sudah ke toilet sebelum naik ke tol layang.'
        },
        {
            q: 'Apakah tarif Tol Layang MBZ berbeda dengan Tol Jakarta-Cikampek bawah?',
            a: 'Tidak. Tol Jakarta-Cikampek dan Tol Layang MBZ sudah terintegrasi dalam satu sistem tarif terpadu sehingga biayanya sama.'
        },
        {
            q: 'Apa yang harus diperhatikan saat melintas di lajur Contraflow?',
            a: 'Nyalakan lampu utama (low beam) di siang hari, jaga kecepatan stabil 60-80 km/jam, dilarang mendahului atau keluar dari barisan pembatas kerucut (traffic cone), dan pastikan saldo e-Toll mencukupi sebelum masuk contraflow.'
        }
    ];

    const breadcrumb = makeBreadcrumbSchema(baseUrl, [
        { name: 'Beranda', path: '/' },
        { name: 'Panduan', path: '/panduan/' },
        { name: 'Tol Layang MBZ, One Way & Contraflow', path: '/panduan/tol-layang-mbz-one-way.html' }
    ]);

    const mainHtml = `
        <nav class="seo-breadcrumb" aria-label="Breadcrumb">
            <a href="../index.html">Kalkulator</a> &rsaquo; <a href="index.html">Panduan</a> &rsaquo; Tol Layang MBZ &amp; One Way
        </nav>
        <span class="seo-region-tag">Arus Mudik &amp; Jarak Jauh</span>
        <h1 class="seo-title">Panduan Tol Layang MBZ, Sistem One Way &amp; Contraflow</h1>
        <p class="seo-lead">
            Melintasi Tol Layang Sheikh Mohammed Bin Zayed (MBZ) atau rekayasa lalu lintas One Way dan Contraflow saat libur panjang membutuhkan persiapan berbeda. Simak aturan penting agar perjalanan tetap aman dan lancar.
        </p>

        <h2 class="seo-section-title">1. Aturan Penting Tol Layang MBZ (Jakarta-Cikampek)</h2>
        <div class="seo-prose-box">
            <ul>
                <li><strong>Khusus kendaraan Golongan I non-bus/non-truk:</strong> Kendaraan besar (Golongan II-V dan bus) wajib lewat jalur bawah.</li>
                <li><strong>Tidak ada Rest Area &amp; SPBU di atas:</strong> Jarak Cikunir hingga Karawang Barat sekitar 38 km tanpa pintu keluar di tengah.</li>
                <li><strong>Batas kecepatan maksimal 80 km/jam:</strong> Struktur jalan layang memiliki sambungan ekspansi dan terpaan angin samping yang lebih kuat dibanding jalan tol bawah.</li>
                <li><strong>Tarif terintegrasi:</strong> Tidak ada biaya tambahan saat memilih jalur atas MBZ maupun jalur bawah Jakarta-Cikampek (cek rincian di halaman <a href="../ruas/jakarta-cikampek-terintegrasi-mbz.html" style="color:#0075DE;font-weight:600;">Tol Jakarta-Cikampek MBZ</a>).</li>
            </ul>
        </div>

        <h2 class="seo-section-title">2. Perbedaan Sistem One Way dan Contraflow</h2>
        <div class="seo-table-wrap">
            <table class="seo-table">
                <thead>
                    <tr>
                        <th>Rekayasa</th>
                        <th>Aturan Praktis Pengemudi</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong>One Way (Satu Arah)</strong></td>
                        <td>Seluruh lajur di kedua sisi jalan dipakai satu arah (misal arah Timur saat arus mudik). Pengemudi tetap bisa mampir ke Rest Area di sisi kiri maupun sisi kanan jalur arah tujuan.</td>
                    </tr>
                    <tr>
                        <td><strong>Contraflow</strong></td>
                        <td>Sebagian lajur arah berlawanan dibuka sementara dengan pembatas cone. Pengemudi di lajur contraflow <strong>tidak bisa keluar di exit terdekat atau masuk Rest Area</strong> sampai titik akhir contraflow.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div class="seo-callout tip">
            <strong class="callout-title">Checklist Sebelum Masuk Lajur Contraflow</strong>
            Pastikan BBM/baterai cukup minimal untuk 100 km ke depan, pengemudi tidak mengantuk, lampu utama menyala, dan jangan masuk lajur contraflow jika exit tujuan Anda berada di tengah ruas tersebut.
        </div>

        <h2 id="faq" class="seo-section-title">Pertanyaan yang Sering Diajukan</h2>
        ${renderFaqSection(faqs)}

        <a class="seo-cta" href="../rute/jakarta-surabaya.html">Cek Tarif Jakarta - Surabaya &amp; Trans Jawa</a>
        <a class="seo-cta-secondary" href="../index.html">Buka Kalkulator Tarif Tol</a>
        <p class="data-version-note">Diperbarui ${escapeHtml(metadata.lastUpdated)} • TarifTol.id</p>
    `;

    return wrapStaticPage({
        title: 'Panduan Tol Layang MBZ, Sistem One Way & Contraflow Saat Mudik | TarifTol.id',
        desc: 'Aturan melintas di Tol Layang MBZ (tanpa rest area, batas 80 km/jam), cara aman masuk lajur One Way dan Contraflow saat mudik dan libur panjang.',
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
                <li><strong>Sumber data terbuka:</strong> Seluruh tarif disusun dan diverifikasi berkala berdasarkan publikasi resmi <a href="${escapeHtml(siteConfig.bpjtUrl)}" target="_blank" rel="noopener noreferrer" style="color:#0075DE;font-weight:600;">BPJT Kementerian PU</a> serta pengumuman penyesuaian tarif Badan Usaha Jalan Tol (BUJT).</li>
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
            <a href="mailto:${escapeHtml(siteConfig.contactEmail)}" style="color:#0075DE;font-weight:600;font-size:15px;">${escapeHtml(siteConfig.contactEmail)}</a></p>
            <p><strong>Pelaporan Teknis / Data Terbuka (GitHub):</strong><br>
            <a href="${escapeHtml(siteConfig.repoUrl)}/issues" target="_blank" rel="noopener noreferrer" style="color:#0075DE;font-weight:600;">Buka Issue di GitHub Repository &rarr;</a></p>
            <p style="margin-bottom:0;">Agar koreksi tarif cepat diproses, sertakan nama <strong>gerbang asal</strong>, <strong>gerbang tujuan</strong>, <strong>golongan kendaraan</strong>, serta foto struk/tautan pengumuman resmi operator tol atau BPJT.</p>
        </div>

        <div class="seo-callout warn">
            <strong class="callout-title">Butuh Bantuan Darurat di Jalan Tol (Mogok / Kecelakaan)?</strong>
            Kami bukan operator jalan tol. Untuk bantuan derek resmi atau kondisi darurat 24 jam, segera hubungi <strong>Call Center Jasa Marga 14080</strong> atau baca <a href="panduan/darurat-derek-tol.html" style="color:#0075DE;font-weight:600;">Daftar Kontak Darurat Operator Tol &rarr;</a>.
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
    renderEditorialNote,
    matchCallCenters,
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
};
