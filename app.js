// Toll routing logic is provided by toll_graph.js (window.TollGraph)
// Canonical network data is loaded from data/tariff_data.js (window.tollNetwork)

const RECENT_STORAGE_KEY = 'tariftol_recent_routes_v1';
const MAX_RECENT_ROUTES = 5;
const OTA_CACHE_KEY = 'tariftol_network_cache_v2';
const OTA_LAST_CHECK_KEY = 'tariftol_ota_last_check_v2';
const DISMISSED_BANNER_KEY = 'tariftol_dismissed_banner_v1';
const OTA_INTERVAL_MS = 6 * 60 * 60 * 1000;
const DEFAULT_REMOTE_URL = 'https://monliev.github.io/cek-tarif-tol/data/toll_network.json';

let graph = null;
let publicGates = [];

// UI Elements
const labelAsal = document.getElementById('label-asal');
const labelTujuan = document.getElementById('label-tujuan');
const resultArea = document.getElementById('result-area');
const emptyState = document.getElementById('empty-state');
const routeBreakdownEl = document.getElementById('route-breakdown');
const dataVersionNoteEl = document.getElementById('data-version-note');
const otaRefreshBtn = document.getElementById('ota-refresh-btn');
const recentRoutesEl = document.getElementById('recent-routes');
const seasonalBannerEl = document.getElementById('seasonal-banner');
const discountEstimateEl = document.getElementById('discount-estimate');
const tripOnewayBtn = document.getElementById('trip-oneway-btn');
const tripRoundtripBtn = document.getElementById('trip-roundtrip-btn');
const resultRoutePillEl = document.getElementById('result-route-pill');

// Modal Elements
const searchModal = document.getElementById('search-modal');
const modalTitle = document.getElementById('modal-title');
const searchInput = document.getElementById('gate-search-input');
const gateList = document.getElementById('gate-list');

// State
let selectedOrigin = '';
let selectedDestination = '';
let currentMode = ''; // 'origin' or 'destination'
let tripMode = 'oneway'; // 'oneway' | 'roundtrip'
let lastResult = null;
let otaSourceLabel = '';

// Interstitial Counter
let calcCount = 0;
const AD_INTERVAL = 3; // Munculkan iklan setiap 3x klik hitung

const formatIDR = (num) => new Intl.NumberFormat('id-ID').format(num);

// --- SAFE STORAGE HELPERS ---
function safeGetStorage(key) {
    try {
        if (typeof localStorage === 'undefined') return null;
        return localStorage.getItem(key);
    } catch (e) {
        return null;
    }
}

function safeSetStorage(key, value) {
    try {
        if (typeof localStorage === 'undefined') return false;
        localStorage.setItem(key, value);
        return true;
    } catch (e) {
        return false;
    }
}

function safeRemoveStorage(key) {
    try {
        if (typeof localStorage === 'undefined') return false;
        localStorage.removeItem(key);
        return true;
    } catch (e) {
        return false;
    }
}

// --- VERSION COMPARISON HELPERS ---
function compareVersionStrings(a, b) {
    const pa = String(a || '0').split('.').map((n) => parseInt(n, 10) || 0);
    const pb = String(b || '0').split('.').map((n) => parseInt(n, 10) || 0);
    const len = Math.max(pa.length, pb.length);
    for (let i = 0; i < len; i++) {
        const va = pa[i] || 0;
        const vb = pb[i] || 0;
        if (va > vb) return 1;
        if (va < vb) return -1;
    }
    return 0;
}

function isNewerMetadata(candidate, current) {
    if (!candidate || typeof candidate !== 'object') return false;
    const candDate = String(candidate.lastUpdated || '');
    const currDate = String((current && current.lastUpdated) || '');
    if (candDate !== currDate) {
        return candDate > currDate;
    }
    return compareVersionStrings(candidate.version, current && current.version) > 0;
}

// --- CUSTOM ALERT LOGIC ---
window.alert = function (message) {
    const modal = document.getElementById('alert-modal');
    const body = document.getElementById('alert-message');
    if (modal && body) {
        body.innerText = message;
        modal.classList.remove('hidden');
    } else {
        console.log('Alert Modal Not Found:', message);
    }
};

window.closeAlert = function () {
    const modal = document.getElementById('alert-modal');
    if (modal) modal.classList.add('hidden');
};

window.handleAndroidBack = function () {
    const alertModal = document.getElementById('alert-modal');
    if (alertModal && alertModal.classList && !alertModal.classList.contains('hidden')) {
        window.closeAlert();
        return true;
    }
    if (searchModal && searchModal.classList && !searchModal.classList.contains('hidden')) {
        closeSearchModal();
        return true;
    }
    return false;
};

window.onerror = function (message) {
    console.error(message);
    return false;
};

// --- INITIALIZATION ---
function init() {
    try {
        if (!window.TollGraph) {
            throw new Error('TollGraph engine is missing.');
        }
        if (!window.tollNetwork) {
            throw new Error('window.tollNetwork is missing. Script load failed?');
        }

        const bundledGraph = window.TollGraph.fromNetwork(window.tollNetwork);
        graph = bundledGraph;

        const cachedRaw = safeGetStorage(OTA_CACHE_KEY);
        if (cachedRaw) {
            try {
                const cachedNetwork = JSON.parse(cachedRaw);
                const cachedGraph = window.TollGraph.fromNetwork(cachedNetwork);
                if (isNewerMetadata(cachedGraph.metadata, bundledGraph.metadata)) {
                    graph = cachedGraph;
                    otaSourceLabel = ' (OTA)';
                } else {
                    safeRemoveStorage(OTA_CACHE_KEY);
                }
            } catch (cacheErr) {
                safeRemoveStorage(OTA_CACHE_KEY);
            }
        }

        publicGates = graph.getPublicGates();
        updateVersionNote();
        renderSeasonalBanner();
        renderRecentRoutes();
        applyInitialQueryParams();
        checkRemoteUpdate(false);
    } catch (err) {
        console.error('Initialization Error:', err);
        alert('Gagal memuat aplikasi: ' + err.message);
    }
}

function updateVersionNote(extraStatus = '') {
    if (!dataVersionNoteEl || !graph || !graph.metadata) return;
    const { lastUpdated, source } = graph.metadata;
    const suffix = extraStatus || otaSourceLabel;
    if (lastUpdated) {
        dataVersionNoteEl.textContent = source
            ? `Data tarif per ${lastUpdated}${suffix} • ${source}`
            : `Data tarif per ${lastUpdated}${suffix}`;
    }
}

// --- SEASONAL HOLIDAY BANNER & DISCOUNT ESTIMATE ---
function getTodayISODate(now = new Date()) {
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function getEffectiveTodayISO(overrideIso) {
    if (overrideIso) return overrideIso;
    if (typeof window !== 'undefined' && window.TARIFTOL_TODAY_ISO) {
        return String(window.TARIFTOL_TODAY_ISO);
    }
    return getTodayISODate();
}

function isSeasonalBannerActive(banner, todayIso) {
    if (!banner || banner.enabled !== true) return false;
    const today = getEffectiveTodayISO(todayIso);
    if (banner.startDate && today < banner.startDate) return false;
    if (banner.endDate && today > banner.endDate) return false;
    return true;
}

function dismissSeasonalBanner(bannerId) {
    if (bannerId) {
        safeSetStorage(DISMISSED_BANNER_KEY, String(bannerId));
    }
    if (seasonalBannerEl) {
        seasonalBannerEl.innerHTML = '';
        seasonalBannerEl.classList.add('hidden');
    }
}

function renderSeasonalBanner(todayIso) {
    if (!seasonalBannerEl || !graph) return;
    const banner = graph.seasonalBanner;
    seasonalBannerEl.innerHTML = '';

    if (!isSeasonalBannerActive(banner, todayIso)) {
        seasonalBannerEl.classList.add('hidden');
        return;
    }

    if (banner.id && safeGetStorage(DISMISSED_BANNER_KEY) === String(banner.id)) {
        seasonalBannerEl.classList.add('hidden');
        return;
    }

    const top = document.createElement('div');
    top.className = 'seasonal-banner-top';

    const badge = document.createElement('span');
    badge.className = 'seasonal-badge';
    badge.textContent = banner.badge || 'Info Musiman';
    top.appendChild(badge);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'seasonal-close-btn';
    closeBtn.textContent = '✕';
    closeBtn.onclick = () => dismissSeasonalBanner(banner.id);
    top.appendChild(closeBtn);
    seasonalBannerEl.appendChild(top);

    if (banner.title) {
        const titleEl = document.createElement('div');
        titleEl.className = 'seasonal-title';
        titleEl.textContent = banner.title;
        seasonalBannerEl.appendChild(titleEl);
    }

    if (banner.message) {
        const msgEl = document.createElement('div');
        msgEl.className = 'seasonal-msg';
        msgEl.textContent = banner.message;
        seasonalBannerEl.appendChild(msgEl);
    }

    if (banner.linkUrl && /^https?:\/\//i.test(banner.linkUrl)) {
        const linkEl = document.createElement('a');
        linkEl.className = 'seasonal-link';
        linkEl.href = banner.linkUrl;
        linkEl.target = '_blank';
        linkEl.rel = 'noopener noreferrer';
        linkEl.textContent = banner.linkLabel || 'Info Selengkapnya';
        seasonalBannerEl.appendChild(linkEl);
    }

    seasonalBannerEl.classList.remove('hidden');
}

function renderDiscountEstimate(rates, todayIso) {
    if (!discountEstimateEl || !graph || !rates) return;
    const banner = graph.seasonalBanner;
    const pct = banner ? Number(banner.discountPercent) : 0;

    if (!isSeasonalBannerActive(banner, todayIso) || !Number.isFinite(pct) || pct <= 0 || pct >= 100) {
        discountEstimateEl.textContent = '';
        discountEstimateEl.classList.add('hidden');
        return;
    }

    const baseGol1 = rates['Gol I'] * getTripMultiplier();
    const discounted = Math.round(baseGol1 * (100 - pct) / 100);
    discountEstimateEl.textContent = `Estimasi jika diskon ${pct}% (Gol I): Rp ${formatIDR(discounted)}`;
    discountEstimateEl.classList.remove('hidden');
}

// --- TRIP MODE (ONEWAY 1x / ROUNDTRIP 2x) ---
function getTripMultiplier() {
    return tripMode === 'roundtrip' ? 2 : 1;
}

function setTripMode(mode) {
    tripMode = mode === 'roundtrip' ? 'roundtrip' : 'oneway';

    if (tripOnewayBtn) {
        if (tripMode === 'oneway') tripOnewayBtn.classList.add('active');
        else tripOnewayBtn.classList.remove('active');
    }
    if (tripRoundtripBtn) {
        if (tripMode === 'roundtrip') tripRoundtripBtn.classList.add('active');
        else tripRoundtripBtn.classList.remove('active');
    }

    if (lastResult) {
        updatePriceUI(lastResult.totalRates);
        renderDiscountEstimate(lastResult.totalRates);
        renderBreakdown(lastResult.breakdown);
    }
}

// --- URL QUERY PRE-FILL ---
function applyInitialQueryParams() {
    if (typeof location === 'undefined' || !location || !location.search || typeof URLSearchParams !== 'function') {
        return;
    }
    try {
        const params = new URLSearchParams(location.search);
        const trip = (params.get('trip') || '').toLowerCase();
        if (trip === 'pp' || trip === 'roundtrip') {
            setTripMode('roundtrip');
        }

        const origin = params.get('origin');
        const destination = params.get('destination');
        if (!origin || !destination || !graph) return;

        const originMeta = graph.gateMeta.get(origin);
        const destMeta = graph.gateMeta.get(destination);
        if (!originMeta || originMeta.hidden || !destMeta || destMeta.hidden) return;

        selectedOrigin = origin;
        selectedDestination = destination;
        updateTriggerLabel(labelAsal, origin, 'Pilih Gerbang Asal...');
        updateTriggerLabel(labelTujuan, destination, 'Pilih Gerbang Tujuan...');
        calculateAndShowRate({ silent: true });
    } catch (e) {
        // Ignore malformed query strings
    }
}

// --- REMOTE OTA UPDATE ---
async function checkRemoteUpdate(force = false) {
    if (!graph) return { status: 'not_initialized' };
    if (typeof fetch !== 'function') return { status: 'unsupported' };

    if (!force) {
        const lastCheck = parseInt(safeGetStorage(OTA_LAST_CHECK_KEY) || '0', 10);
        if (lastCheck && (Date.now() - lastCheck) < OTA_INTERVAL_MS) {
            return { status: 'throttled' };
        }
    }

    const remoteUrl = (typeof window !== 'undefined' && window.TARIFTOL_REMOTE_URL) || DEFAULT_REMOTE_URL;
    if (otaRefreshBtn && force) {
        otaRefreshBtn.disabled = true;
        otaRefreshBtn.textContent = 'Mengecek...';
    }

    let timeoutId = null;
    try {
        const fetchOptions = { cache: 'no-store' };
        if (typeof AbortController === 'function') {
            const controller = new AbortController();
            fetchOptions.signal = controller.signal;
            timeoutId = setTimeout(() => controller.abort(), 5000);
        }

        const response = await fetch(remoteUrl, fetchOptions);
        if (!response || !response.ok) {
            throw new Error(`HTTP ${response ? response.status : 'error'}`);
        }

        const remoteData = await response.json();
        const nextGraph = window.TollGraph.fromNetwork(remoteData);
        safeSetStorage(OTA_LAST_CHECK_KEY, String(Date.now()));

        if (isNewerMetadata(nextGraph.metadata, graph.metadata)) {
            graph = nextGraph;
            publicGates = graph.getPublicGates();
            otaSourceLabel = ' (Terbaru)';
            safeSetStorage(OTA_CACHE_KEY, JSON.stringify(remoteData));
            updateVersionNote();
            renderSeasonalBanner();
            renderRecentRoutes();

            if (selectedOrigin && selectedDestination) {
                calculateAndShowRate({ silent: true });
            }

            return {
                status: 'updated',
                version: nextGraph.metadata.version,
                lastUpdated: nextGraph.metadata.lastUpdated
            };
        }

        if (force) {
            updateVersionNote(' (Sudah terbaru)');
        }
        return { status: 'up_to_date' };
    } catch (err) {
        if (force) {
            updateVersionNote(' (Versi lokal)');
            alert('Data tarif sudah versi lokal terbaru (offline/gagal cek server).');
        }
        return { status: 'error', message: err.message };
    } finally {
        if (timeoutId) clearTimeout(timeoutId);
        if (otaRefreshBtn && force) {
            otaRefreshBtn.disabled = false;
            otaRefreshBtn.textContent = 'Cek Update';
        }
    }
}

// --- GATE LABEL & SWAP ---
function updateTriggerLabel(el, value, placeholder) {
    if (!el) return;
    if (value) {
        el.textContent = value;
        el.style.color = 'var(--text-main)';
        el.style.fontWeight = '600';
    } else {
        el.textContent = placeholder;
        el.style.color = '';
        el.style.fontWeight = '';
    }
}

function swapGates() {
    if (!selectedOrigin && !selectedDestination) return;

    const prevOrigin = selectedOrigin;
    selectedOrigin = selectedDestination;
    selectedDestination = prevOrigin;

    updateTriggerLabel(labelAsal, selectedOrigin, 'Pilih Gerbang Asal...');
    updateTriggerLabel(labelTujuan, selectedDestination, 'Pilih Gerbang Tujuan...');

    if (selectedOrigin && selectedDestination) {
        calculateAndShowRate();
    } else {
        lastResult = null;
        hideResult();
    }
}

// --- RECENT SEARCHES ---
function loadRecentRoutes() {
    const raw = safeGetStorage(RECENT_STORAGE_KEY);
    if (!raw) return [];
    try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        const validNames = new Set(publicGates.map((g) => g.name));
        return parsed
            .filter((item) => item && validNames.has(item.origin) && validNames.has(item.destination))
            .slice(0, MAX_RECENT_ROUTES);
    } catch (e) {
        return [];
    }
}

function saveRecentRoute(origin, destination, gol1) {
    const existing = loadRecentRoutes().filter(
        (item) => !(item.origin === origin && item.destination === destination)
    );
    existing.unshift({ origin, destination, gol1 });
    const trimmed = existing.slice(0, MAX_RECENT_ROUTES);
    safeSetStorage(RECENT_STORAGE_KEY, JSON.stringify(trimmed));
    renderRecentRoutes();
}

function applyRecentRoute(origin, destination) {
    selectedOrigin = origin;
    selectedDestination = destination;
    updateTriggerLabel(labelAsal, selectedOrigin, 'Pilih Gerbang Asal...');
    updateTriggerLabel(labelTujuan, selectedDestination, 'Pilih Gerbang Tujuan...');
    calculateAndShowRate();
}

function clearRecentRoutes() {
    safeRemoveStorage(RECENT_STORAGE_KEY);
    renderRecentRoutes();
}

function renderRecentRoutes() {
    if (!recentRoutesEl) return;
    const recent = loadRecentRoutes();
    recentRoutesEl.innerHTML = '';

    if (recent.length === 0) {
        recentRoutesEl.classList.add('hidden');
        return;
    }

    const header = document.createElement('div');
    header.className = 'recent-header';

    const title = document.createElement('span');
    title.className = 'recent-title';
    title.textContent = 'Pencarian Terakhir';
    header.appendChild(title);

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'recent-clear-btn';
    clearBtn.textContent = 'Hapus';
    clearBtn.onclick = clearRecentRoutes;
    header.appendChild(clearBtn);
    recentRoutesEl.appendChild(header);

    const list = document.createElement('div');
    list.className = 'recent-list';

    recent.forEach((item) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'recent-chip';
        btn.onclick = () => applyRecentRoute(item.origin, item.destination);

        const routeEl = document.createElement('span');
        routeEl.className = 'recent-chip-route';
        routeEl.textContent = `${item.origin} → ${item.destination}`;
        btn.appendChild(routeEl);

        const priceEl = document.createElement('span');
        priceEl.className = 'recent-chip-price';
        priceEl.textContent = `Rp ${formatIDR(item.gol1)}`;
        btn.appendChild(priceEl);

        list.appendChild(btn);
    });

    recentRoutesEl.appendChild(list);
    recentRoutesEl.classList.remove('hidden');
}

// --- MODAL & SEARCH LOGIC ---
function openSearchModal(mode) {
    currentMode = mode;
    modalTitle.textContent = mode === 'origin' ? 'Pilih Gerbang Asal' : 'Pilih Gerbang Tujuan';
    searchInput.value = '';
    renderGateList();
    searchModal.classList.remove('hidden');
    searchInput.focus();
}

function closeSearchModal() {
    searchModal.classList.add('hidden');
}

function renderGateList(filterText = '') {
    gateList.innerHTML = '';
    const query = filterText.trim().toLowerCase();

    const filtered = query
        ? publicGates.filter((gate) => {
            if (gate.name.toLowerCase().includes(query)) return true;
            if (gate.alias && gate.alias.toLowerCase().includes(query)) return true;
            if (gate.region && gate.region.toLowerCase().includes(query)) return true;
            return gate.segments.some((seg) => seg.toLowerCase().includes(query));
        })
        : [...publicGates];

    const otherGate = currentMode === 'origin' ? selectedDestination : selectedOrigin;
    const reachable = otherGate && graph && typeof graph.getReachableGates === 'function'
        ? graph.getReachableGates(otherGate)
        : null;

    if (reachable && reachable.size > 0) {
        filtered.sort((a, b) => {
            const aReach = reachable.has(a.name) ? 0 : 1;
            const bReach = reachable.has(b.name) ? 0 : 1;
            if (aReach !== bReach) return aReach - bReach;
            return a.name.localeCompare(b.name, 'id');
        });
    }

    if (filtered.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'empty-state';
        empty.textContent = 'Gerbang tidak ditemukan.';
        gateList.appendChild(empty);
        return;
    }

    filtered.forEach((gate) => {
        const div = document.createElement('div');
        div.className = 'gate-item';

        if ((currentMode === 'origin' && gate.name === selectedOrigin) ||
            (currentMode === 'destination' && gate.name === selectedDestination)) {
            div.classList.add('selected');
        }

        const headerEl = document.createElement('div');
        headerEl.className = 'gate-item-header';

        const titleEl = document.createElement('div');
        titleEl.className = 'gate-item-title';
        titleEl.textContent = gate.name;
        headerEl.appendChild(titleEl);

        if (reachable && reachable.size > 0 && !reachable.has(gate.name)) {
            const badgeEl = document.createElement('span');
            badgeEl.className = 'gate-item-badge';
            badgeEl.textContent = 'Jaringan lain';
            headerEl.appendChild(badgeEl);
        }

        div.appendChild(headerEl);

        const segText = gate.segments.join(', ');
        const metaParts = [];
        if (gate.alias) metaParts.push(gate.alias);
        if (gate.region) metaParts.push(gate.region);
        if (segText) metaParts.push(segText);
        const metaText = metaParts.join(' • ');

        if (metaText) {
            const metaEl = document.createElement('div');
            metaEl.className = 'gate-item-meta';
            metaEl.textContent = metaText;
            div.appendChild(metaEl);
        }

        div.onclick = () => selectGate(gate.name);
        gateList.appendChild(div);
    });
}

function filterGates() {
    renderGateList(searchInput.value);
}

function selectGate(gateName) {
    if (currentMode === 'origin') {
        selectedOrigin = gateName;
        updateTriggerLabel(labelAsal, gateName, 'Pilih Gerbang Asal...');
    } else {
        selectedDestination = gateName;
        updateTriggerLabel(labelTujuan, gateName, 'Pilih Gerbang Tujuan...');
    }

    closeSearchModal();
    calculateAndShowRate();
}

// --- ANDROID BRIDGE & SHARE ---
function triggerInterstitial() {
    if (window.Android && window.Android.showInterstitial) {
        window.Android.showInterstitial();
    } else {
        console.log('Native Ad Interstitial Not Found (Running in Browser?)');
    }
}

function formatShareText() {
    if (!lastResult || !selectedOrigin || !selectedDestination) return '';
    const mult = getTripMultiplier();
    const r = lastResult.totalRates;
    const modeLabel = mult === 2 ? ' (Pulang-Pergi 2×)' : '';
    return [
        `Tarif Tol ${selectedOrigin} → ${selectedDestination}${modeLabel}`,
        `Gol I: Rp ${formatIDR(r['Gol I'] * mult)}`,
        `Gol II/III: Rp ${formatIDR(r['Gol II'] * mult)}`,
        `Gol IV/V: Rp ${formatIDR(r['Gol IV'] * mult)}`,
        'Cek di TarifTol.id'
    ].join('\n');
}

function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

function fitCanvasText(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let trimmed = text;
    while (trimmed.length > 1 && ctx.measureText(trimmed + '…').width > maxWidth) {
        trimmed = trimmed.slice(0, -1);
    }
    return trimmed + '…';
}

function renderShareCardDataUrl() {
    if (!lastResult || !selectedOrigin || !selectedDestination) return '';
    const canvas = document.createElement('canvas');
    if (!canvas || typeof canvas.getContext !== 'function') return '';

    const mult = getTripMultiplier();
    const r = lastResult.totalRates;
    const rawBreakdown = Array.isArray(lastResult.breakdown) ? lastResult.breakdown : [];
    const maxRows = 10;
    const rows = rawBreakdown.length > maxRows
        ? [
            ...rawBreakdown.slice(0, maxRows - 1),
            { segment: `+ ${rawBreakdown.length - (maxRows - 1)} ruas tol lainnya`, rates: null }
        ]
        : rawBreakdown;

    const banner = graph && graph.seasonalBanner;
    const pct = banner && isSeasonalBannerActive(banner) ? Number(banner.discountPercent) : 0;
    const hasDiscount = Number.isFinite(pct) && pct > 0 && pct < 100;

    const width = 1080;
    const pad = 44;
    const cardX = pad;
    const cardW = width - pad * 2;
    const rowH = 66;
    const breakdownH = rows.length > 0 ? (74 + rows.length * rowH + 20) : 0;
    const discountH = hasDiscount ? 66 : 0;
    const height = 44 + 100 + 110 + 230 + discountH + 204 + breakdownH + 74 + 44;

    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    // Indigo background
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#1e1b4b');
    bgGrad.addColorStop(1, '#312e81');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Header
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 42px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('TarifTol.id', pad + 8, 86);

    const badgeText = mult === 2 ? 'PULANG-PERGI (2×)' : 'SEKALI JALAN (1×)';
    ctx.font = '700 22px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
    const badgeW = ctx.measureText(badgeText).width + 36;
    drawRoundedRect(ctx, width - pad - badgeW, 64, badgeW, 44, 22);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.fill();
    ctx.fillStyle = '#e0e7ff';
    ctx.fillText(badgeText, width - pad - badgeW + 18, 87);

    // Main white card
    const cardY = 136;
    const cardH = height - cardY - 110;
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 32);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    // Route title
    let y = cardY + 52;
    ctx.fillStyle = '#64748b';
    ctx.font = '700 21px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
    ctx.fillText('RUTE PERJALANAN', cardX + 36, y);

    y += 42;
    ctx.fillStyle = '#1e1b4b';
    ctx.font = '800 34px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
    ctx.fillText(fitCanvasText(ctx, `${selectedOrigin} → ${selectedDestination}`, cardW - 72), cardX + 36, y);

    // Golongan I Hero Card
    y += 38;
    const heroH = 200;
    const heroGrad = ctx.createLinearGradient(cardX + 36, y, cardX + cardW - 36, y + heroH);
    heroGrad.addColorStop(0, '#4F46E5');
    heroGrad.addColorStop(1, '#4338ca');
    drawRoundedRect(ctx, cardX + 36, y, cardW - 72, heroH, 24);
    ctx.fillStyle = heroGrad;
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = '700 22px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
    ctx.fillText('GOLONGAN I (Mobil / Bus)', cardX + 68, y + 48);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 62px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
    ctx.fillText(`Rp ${formatIDR(r['Gol I'] * mult)}`, cardX + 68, y + 122);

    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.font = '500 20px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
    ctx.fillText('Sedan, Jip, Pick Up, Minibus', cardX + 68, y + 168);

    y += heroH + 20;

    if (hasDiscount) {
        const discVal = Math.round((r['Gol I'] * mult) * (100 - pct) / 100);
        drawRoundedRect(ctx, cardX + 36, y, cardW - 72, 48, 12);
        ctx.fillStyle = '#ecfdf5';
        ctx.fill();
        ctx.fillStyle = '#065f46';
        ctx.font = '700 22px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
        ctx.fillText(`Estimasi jika diskon ${pct}%: Rp ${formatIDR(discVal)}`, cardX + 56, y + 25);
        y += 66;
    }

    // Golongan II - V 2x2 grid
    const boxW = (cardW - 72 - 16) / 2;
    const boxH = 88;
    const classes = [
        { label: 'Golongan II', val: r['Gol II'] * mult },
        { label: 'Golongan III', val: r['Gol III'] * mult },
        { label: 'Golongan IV', val: r['Gol IV'] * mult },
        { label: 'Golongan V', val: r['Gol V'] * mult }
    ];
    classes.forEach((c, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const bx = cardX + 36 + col * (boxW + 16);
        const by = y + row * (boxH + 14);
        drawRoundedRect(ctx, bx, by, boxW, boxH, 16);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.font = '600 20px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
        ctx.fillText(c.label, bx + 20, by + 30);

        ctx.fillStyle = '#1e293b';
        ctx.font = '800 26px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
        ctx.fillText(`Rp ${formatIDR(c.val)}`, bx + 20, by + 62);
    });

    y += 2 * boxH + 34;

    // Breakdown list
    if (rows.length > 0) {
        drawRoundedRect(ctx, cardX + 36, y, cardW - 72, breakdownH - 16, 18);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.font = '700 20px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
        ctx.fillText(`RINCIAN PER RUAS (${rawBreakdown.length} RUAS • GOL I)`, cardX + 60, y + 36);

        let ry = y + 72;
        rows.forEach((item) => {
            ctx.fillStyle = '#1e293b';
            ctx.font = '600 22px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
            ctx.fillText(fitCanvasText(ctx, item.segment, cardW - 310), cardX + 60, ry);

            if (item.rates) {
                const priceTxt = `Rp ${formatIDR(item.rates['Gol I'] * mult)}`;
                ctx.fillStyle = '#4F46E5';
                ctx.font = '700 22px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
                const pw = ctx.measureText(priceTxt).width;
                ctx.fillText(priceTxt, cardX + cardW - 60 - pw, ry);
            }
            ry += rowH;
        });
    }

    // Footer metadata
    const lastUpdated = (graph && graph.metadata && graph.metadata.lastUpdated) || '2026-03-01';
    ctx.fillStyle = '#c7d2fe';
    ctx.font = '600 22px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
    ctx.fillText(`Data BPJT per ${lastUpdated} • monliev.github.io/cek-tarif-tol`, pad + 8, height - 56);

    return canvas.toDataURL('image/png');
}

function triggerShare() {
    if (!lastResult || !selectedOrigin || !selectedDestination) {
        alert('Pilih gerbang asal dan tujuan terlebih dahulu.');
        return;
    }

    const shareText = formatShareText();

    if (window.Android && typeof window.Android.shareImageBase64 === 'function') {
        const dataUrl = renderShareCardDataUrl();
        if (dataUrl) {
            window.Android.shareImageBase64(dataUrl, shareText);
        } else {
            alert('Gagal membuat kartu tarif.');
        }
        return;
    }

    const nav = typeof navigator !== 'undefined' ? navigator : null;
    if (nav && typeof nav.share === 'function') {
        nav.share({ title: 'TarifTol.id', text: shareText }).catch(() => {});
        return;
    }

    if (nav && nav.clipboard && typeof nav.clipboard.writeText === 'function') {
        Promise.resolve(nav.clipboard.writeText(shareText))
            .then(() => alert('Ringkasan tarif disalin ke clipboard!'))
            .catch(() => alert(shareText));
        return;
    }

    alert(shareText);
}

// --- RATE CALCULATION & UI ---
function calculateAndShowRate(options = {}) {
    if (!selectedOrigin || !selectedDestination || !graph) return;

    const result = graph.getShortestPath(selectedOrigin, selectedDestination);

    if (result && result.error === 'SAME_GATE') {
        lastResult = null;
        if (!options.silent) {
            alert('Gerbang Asal dan Tujuan tidak boleh sama untuk ruas sistem tertutup.');
        }
        hideResult();
        return;
    }

    if (result) {
        lastResult = result;
        updatePriceUI(result.totalRates);
        renderDiscountEstimate(result.totalRates);
        renderBreakdown(result.breakdown);
        showResult();

        if (!options.silent) {
            saveRecentRoute(selectedOrigin, selectedDestination, result.totalRates['Gol I']);
            calcCount++;
            if (calcCount % AD_INTERVAL === 0) {
                triggerInterstitial();
            }
        }
    } else {
        lastResult = null;
        if (!options.silent) {
            alert('Rute tidak ditemukan antar gerbang ini. Pastikan asal dan tujuan berada dalam jaringan tol yang terhubung.');
        }
        hideResult();
    }
}

function renderBreakdown(breakdown) {
    if (!routeBreakdownEl) return;
    routeBreakdownEl.innerHTML = '';

    if (!Array.isArray(breakdown) || breakdown.length === 0) {
        routeBreakdownEl.classList.add('hidden');
        return;
    }

    const mult = getTripMultiplier();
    const title = document.createElement('div');
    title.className = 'breakdown-title';
    title.textContent = mult === 2
        ? `Rincian Rute (${breakdown.length} ruas • Pulang-Pergi 2×)`
        : `Rincian Rute (${breakdown.length} ruas)`;
    routeBreakdownEl.appendChild(title);

    breakdown.forEach((item) => {
        const row = document.createElement('div');
        row.className = 'breakdown-row';

        const left = document.createElement('div');
        const segEl = document.createElement('div');
        segEl.className = 'breakdown-segment';
        segEl.textContent = item.segment;
        left.appendChild(segEl);

        if (item.from && item.to) {
            const gatesEl = document.createElement('div');
            gatesEl.className = 'breakdown-gates';
            gatesEl.textContent = item.from === item.to
                ? `${item.from} (Sistem Terbuka)`
                : `${item.from} → ${item.to}`;
            left.appendChild(gatesEl);
        }

        const priceEl = document.createElement('div');
        priceEl.className = 'breakdown-price';
        priceEl.textContent = 'Rp ' + formatIDR(item.rates['Gol I'] * mult);

        row.appendChild(left);
        row.appendChild(priceEl);
        routeBreakdownEl.appendChild(row);
    });

    routeBreakdownEl.classList.remove('hidden');
}

function updatePriceUI(rates) {
    const mult = getTripMultiplier();
    if (resultRoutePillEl && selectedOrigin && selectedDestination) {
        resultRoutePillEl.textContent = `${selectedOrigin} → ${selectedDestination}`;
    }
    document.getElementById('price-gol-1').textContent = formatIDR(rates['Gol I'] * mult);
    document.getElementById('price-gol-2').textContent = 'Rp ' + formatIDR(rates['Gol II'] * mult);
    document.getElementById('price-gol-3').textContent = 'Rp ' + formatIDR(rates['Gol III'] * mult);
    document.getElementById('price-gol-4').textContent = 'Rp ' + formatIDR(rates['Gol IV'] * mult);
    document.getElementById('price-gol-5').textContent = 'Rp ' + formatIDR(rates['Gol V'] * mult);
}

function showResult() {
    resultArea.classList.remove('hidden');
    emptyState.classList.add('hidden');
}

function hideResult() {
    resultArea.classList.add('hidden');
    emptyState.classList.remove('hidden');
}

init();
