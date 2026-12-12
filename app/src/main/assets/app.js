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
        const metaText = gate.region && segText
            ? `${gate.region} • ${segText}`
            : (gate.region || segText);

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

function triggerShare() {
    if (window.Android && window.Android.shareScreenshot) {
        const oldBodyPad = document.body.style.paddingBottom;
        const oldBodyMinH = document.body.style.minHeight;
        const oldHtmlMinH = document.documentElement.style.minHeight;

        document.body.style.paddingBottom = '0px';
        document.body.style.minHeight = 'auto';
        document.documentElement.style.minHeight = 'auto';
        document.body.style.height = 'auto';
        document.documentElement.style.height = 'auto';

        setTimeout(() => {
            const container = document.querySelector('.app-container');
            const realHeight = container.offsetHeight + 10;

            window.Android.shareScreenshot(realHeight);

            setTimeout(() => {
                document.body.style.paddingBottom = oldBodyPad;
                document.body.style.minHeight = oldBodyMinH;
                document.documentElement.style.minHeight = oldHtmlMinH;
            }, 500);
        }, 800);
        return;
    }

    const shareText = formatShareText();
    if (!shareText) {
        alert('Pilih gerbang asal dan tujuan terlebih dahulu.');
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
