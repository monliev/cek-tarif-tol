// Toll routing logic is provided by toll_graph.js (window.TollGraph)
// Canonical network data is loaded from data/tariff_data.js (window.tollNetwork)

const RECENT_STORAGE_KEY = 'tariftol_recent_routes_v1';
const MAX_RECENT_ROUTES = 5;
const OTA_CACHE_KEY = 'tariftol_network_cache_v2';
const OTA_LAST_CHECK_KEY = 'tariftol_ota_last_check_v2';
const DISMISSED_BANNER_KEY = 'tariftol_dismissed_banner_v1';
const ONBOARDING_DONE_KEY = 'tariftol_onboarding_done_v1';
const DEFAULT_CLASS_KEY = 'tariftol_default_class_v1';
const DEFAULT_TRIP_KEY = 'tariftol_default_trip_v1';
const AD_FREE_UNTIL_KEY = 'tariftol_adfree_until_v1';
const OTA_INTERVAL_MS = 6 * 60 * 60 * 1000;
const DEFAULT_REMOTE_URL = 'https://tariftol.monliev.my.id/data/toll_network.json';

const VEHICLE_CLASSES = {
    'Gol I': {
        key: 'Gol I',
        badge: 'Golongan I',
        shortLabel: 'Gol I',
        desc: 'Sedan, Jip, Pick Up, Minibus, Bus',
        tileId: 'tile-btn-gol-1',
        onboardId: 'onboard-class-1',
        infoId: 'info-class-1'
    },
    'Gol II': {
        key: 'Gol II',
        badge: 'Golongan II',
        shortLabel: 'Gol II',
        desc: 'Truk dengan 2 gandar',
        tileId: 'tile-btn-gol-2',
        onboardId: 'onboard-class-2',
        infoId: 'info-class-2'
    },
    'Gol III': {
        key: 'Gol III',
        badge: 'Golongan III',
        shortLabel: 'Gol III',
        desc: 'Truk dengan 3 gandar',
        tileId: 'tile-btn-gol-3',
        onboardId: 'onboard-class-3',
        infoId: 'info-class-3'
    },
    'Gol IV': {
        key: 'Gol IV',
        badge: 'Golongan IV',
        shortLabel: 'Gol IV',
        desc: 'Truk dengan 4 gandar',
        tileId: 'tile-btn-gol-4',
        onboardId: 'onboard-class-4',
        infoId: 'info-class-4'
    },
    'Gol V': {
        key: 'Gol V',
        badge: 'Golongan V',
        shortLabel: 'Gol V',
        desc: 'Truk dengan 5 gandar atau lebih',
        tileId: 'tile-btn-gol-5',
        onboardId: 'onboard-class-5',
        infoId: 'info-class-5'
    }
};

const VEHICLE_CLASS_ORDER = ['Gol I', 'Gol II', 'Gol III', 'Gol IV', 'Gol V'];

const QUICK_ROUTES = [
    { origin: 'Jakarta IC', destination: 'Pasteur', label: 'Jakarta ke Bandung' },
    { origin: 'Jakarta IC', destination: 'Semarang/Kalikangkung', label: 'Jakarta ke Semarang' },
    { origin: 'Jakarta IC', destination: 'Warugunung', label: 'Jakarta ke Surabaya' },
    { origin: 'Bakauheni Selatan', destination: 'Palembang', label: 'Bakauheni ke Palembang' }
];

const DIRECTORY_ROUTES = [
    { origin: 'Jakarta IC', destination: 'Pasteur', label: 'Jakarta ke Bandung (Pasteur)', category: 'Trans Jawa' },
    { origin: 'Jakarta IC', destination: 'Cileunyi', label: 'Jakarta ke Cileunyi', category: 'Trans Jawa' },
    { origin: 'Jakarta IC', destination: 'Cikampek', label: 'Jakarta ke Cikampek', category: 'Trans Jawa' },
    { origin: 'Jakarta IC', destination: 'Palimanan', label: 'Jakarta ke Cirebon (Palimanan)', category: 'Trans Jawa' },
    { origin: 'Jakarta IC', destination: 'Semarang/Kalikangkung', label: 'Jakarta ke Semarang', category: 'Trans Jawa' },
    { origin: 'Jakarta IC', destination: 'Kartasura', label: 'Jakarta ke Solo (Kartasura)', category: 'Trans Jawa' },
    { origin: 'Jakarta IC', destination: 'Prambanan', label: 'Jakarta ke Yogyakarta (Prambanan)', category: 'Trans Jawa' },
    { origin: 'Jakarta IC', destination: 'Warugunung', label: 'Jakarta ke Surabaya', category: 'Trans Jawa' },
    { origin: 'Jakarta IC', destination: 'Malang', label: 'Jakarta ke Malang', category: 'Trans Jawa' },
    { origin: 'Tomang', destination: 'Merak', label: 'Jakarta (Tomang) ke Merak', category: 'Trans Jawa' },
    { origin: 'Banyumanik', destination: 'Warugunung', label: 'Semarang ke Surabaya', category: 'Trans Jawa' },
    { origin: 'Waru', destination: 'Malang', label: 'Surabaya ke Malang', category: 'Trans Jawa' },
    { origin: 'Cawang', destination: 'Bogor', label: 'Jakarta ke Bogor', category: 'Jabodetabek' },
    { origin: 'Cawang', destination: 'Bandara Soekarno-Hatta', label: 'Jakarta ke Bandara Soetta', category: 'Jabodetabek' },
    { origin: 'Cawang', destination: 'Pluit', label: 'Dalam Kota (Cawang - Pluit)', category: 'Jabodetabek' },
    { origin: 'Pondok Pinang', destination: 'Rorotan', label: 'JORR (Pondok Pinang - Rorotan)', category: 'Jabodetabek' },
    { origin: 'Bakauheni Selatan', destination: 'Palembang', label: 'Bakauheni ke Palembang', category: 'Sumatera' },
    { origin: 'Belawan', destination: 'Tebing Tinggi', label: 'Medan ke Tebing Tinggi', category: 'Sumatera' },
    { origin: 'Pekanbaru', destination: 'Dumai', label: 'Pekanbaru ke Dumai', category: 'Sumatera' },
    { origin: 'Nusa Dua', destination: 'Benoa', label: 'Tol Bali Mandara', category: 'Lainnya' },
    { origin: 'Ujung Pandang (Makassar Kota)', destination: 'Mandai', label: 'Makassar ke Bandara Hasanuddin', category: 'Lainnya' },
    { origin: 'Manggar', destination: 'Simpang Jembatan Mahkota 2', label: 'Balikpapan ke Samarinda', category: 'Lainnya' }
];

const REGION_CHIPS = [
    { key: 'ALL', id: 'region-chip-all' },
    { key: 'Trans Jawa', id: 'region-chip-trans-jawa' },
    { key: 'Jabodetabek', id: 'region-chip-jabodetabek' },
    { key: 'Sumatera', id: 'region-chip-sumatera' },
    { key: 'Lainnya', id: 'region-chip-lainnya' }
];

const DIR_REGION_CHIPS = [
    { key: 'ALL', id: 'dir-chip-all' },
    { key: 'Trans Jawa', id: 'dir-chip-trans-jawa' },
    { key: 'Jabodetabek', id: 'dir-chip-jabodetabek' },
    { key: 'Sumatera', id: 'dir-chip-sumatera' },
    { key: 'Lainnya', id: 'dir-chip-lainnya' }
];

const TAB_CONFIG = {
    calc: { panelId: 'tab-panel-calc', btnId: 'tab-btn-calc' },
    routes: { panelId: 'tab-panel-routes', btnId: 'tab-btn-routes' },
    info: { panelId: 'tab-panel-info', btnId: 'tab-btn-info' }
};

let graph = null;
let publicGates = [];

// UI Elements
const splashScreenEl = document.getElementById('splash-screen');
const onboardingModalEl = document.getElementById('onboarding-modal');
const onboardingStep1El = document.getElementById('onboarding-step-1');
const onboardingStep2El = document.getElementById('onboarding-step-2');
const onboardDot1El = document.getElementById('onboard-dot-1');
const onboardDot2El = document.getElementById('onboard-dot-2');
const onboardTripOnewayBtn = document.getElementById('onboard-trip-oneway');
const onboardTripRoundtripBtn = document.getElementById('onboard-trip-roundtrip');
const infoTripOnewayBtn = document.getElementById('info-trip-oneway');
const infoTripRoundtripBtn = document.getElementById('info-trip-roundtrip');
const headerClassBtn = document.getElementById('header-class-btn');

const labelAsal = document.getElementById('label-asal');
const labelTujuan = document.getElementById('label-tujuan');
const resultArea = document.getElementById('result-area');
const emptyState = document.getElementById('empty-state');
const quickRoutesListEl = document.getElementById('quick-routes-list');
const routesDirectoryListEl = document.getElementById('routes-directory-list');
const routesRecentWrapEl = document.getElementById('routes-recent-wrap');
const routeBreakdownEl = document.getElementById('route-breakdown');
const dataVersionNoteEl = document.getElementById('data-version-note');
const infoVersionNoteEl = document.getElementById('info-version-note');
const otaRefreshBtn = document.getElementById('ota-refresh-btn');
const recentRoutesEl = document.getElementById('recent-routes');
const seasonalBannerEl = document.getElementById('seasonal-banner');
const discountEstimateEl = document.getElementById('discount-estimate');
const tripOnewayBtn = document.getElementById('trip-oneway-btn');
const tripRoundtripBtn = document.getElementById('trip-roundtrip-btn');
const resultRoutePillEl = document.getElementById('result-route-pill');
const heroGolonganBadgeEl = document.getElementById('hero-golongan-badge');
const heroVehicleDescEl = document.getElementById('hero-vehicle-desc');
const priceGol1El = document.getElementById('price-gol-1');
const heroPriceAltEl = document.getElementById('hero-price-alt');
const tilePriceGol1El = document.getElementById('tile-price-gol-1');

const adfreeCardEl = document.getElementById('adfree-card');
const adfreeStatusBadgeEl = document.getElementById('adfree-status-badge');
const adfreeDescEl = document.getElementById('adfree-desc');
const rewardedAdfreeBtn = document.getElementById('rewarded-adfree-btn');

// Modal Elements
const searchModal = document.getElementById('search-modal');
const modalTitle = document.getElementById('modal-title');
const searchInput = document.getElementById('gate-search-input');
const searchClearBtn = document.getElementById('gate-search-clear');
const gateList = document.getElementById('gate-list');

// State
let activeTab = 'calc';
let selectedOrigin = '';
let selectedDestination = '';
let currentMode = ''; // 'origin' or 'destination'
let tripMode = 'oneway'; // 'oneway' | 'roundtrip'
let selectedVehicleClass = 'Gol I';
let activeRegionFilter = 'ALL';
let directoryRegionFilter = 'ALL';
let lastResult = null;
let otaSourceLabel = '';
let splashDismissed = false;
let onboardingStep = 1;
let onboardingReopened = false;
let onboardingDraftClass = 'Gol I';
let onboardingDraftTrip = 'oneway';
let adFreeUntilMs = 0;

// Monetization / Smart Interstitial State
let calcCount = 0;
let shareTriggeredRecently = false;
const AD_INTERVAL = 2;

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

function prefersReducedMotion() {
    try {
        return typeof window !== 'undefined'
            && typeof window.matchMedia === 'function'
            && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

// --- ANDROID ADMOB BRIDGE HELPERS ---
function isAdFreeActive() {
    return Date.now() < adFreeUntilMs;
}

function syncNativeBannerVisibility() {
    const alertModal = document.getElementById('alert-modal');
    const onboardingOpen = onboardingModalEl && onboardingModalEl.classList && !onboardingModalEl.classList.contains('hidden');
    const searchOpen = searchModal && searchModal.classList && !searchModal.classList.contains('hidden');
    const alertOpen = alertModal && alertModal.classList && !alertModal.classList.contains('hidden');
    const visible = splashDismissed && !onboardingOpen && !searchOpen && !alertOpen && !isAdFreeActive();

    if (window.Android && typeof window.Android.setBannerVisible === 'function') {
        window.Android.setBannerVisible(visible);
    }
}

function notifyNativeOnboardingDone() {
    if (window.Android && typeof window.Android.notifyOnboardingDone === 'function') {
        window.Android.notifyOnboardingDone();
    }
}

function initAdFreeStatus() {
    let storedUntil = parseInt(safeGetStorage(AD_FREE_UNTIL_KEY) || '0', 10) || 0;
    if (window.Android && typeof window.Android.getAdFreeUntil === 'function') {
        const nativeUntil = Number(window.Android.getAdFreeUntil()) || 0;
        if (nativeUntil > storedUntil) storedUntil = nativeUntil;
    }
    adFreeUntilMs = storedUntil;
    updateAdFreeUI();
}

function updateAdFreeUI() {
    if (!adfreeCardEl || !adfreeStatusBadgeEl || !adfreeDescEl || !rewardedAdfreeBtn) return;

    if (isAdFreeActive()) {
        const remainingMs = Math.max(0, adFreeUntilMs - Date.now());
        const remainingHours = Math.max(1, Math.ceil(remainingMs / (60 * 60 * 1000)));
        if (adfreeCardEl.classList) adfreeCardEl.classList.add('active');
        adfreeStatusBadgeEl.textContent = 'Mode Bebas Iklan Aktif';
        adfreeDescEl.textContent = `Banner dan iklan jeda dinonaktifkan sekitar ${remainingHours} jam lagi.`;
        rewardedAdfreeBtn.textContent = 'Sudah Aktif (Bebas Iklan)';
        rewardedAdfreeBtn.disabled = true;
    } else {
        if (adfreeCardEl.classList) adfreeCardEl.classList.remove('active');
        adfreeStatusBadgeEl.textContent = 'Bebas Iklan 24 Jam';
        adfreeDescEl.textContent = 'Tonton 1 video singkat untuk mematikan banner dan iklan jeda selama 24 jam penuh.';
        rewardedAdfreeBtn.textContent = 'Tonton Video & Aktifkan 24 Jam';
        rewardedAdfreeBtn.disabled = false;
    }
}

window.onAdFreeStatusChanged = function (expiresAtMs) {
    adFreeUntilMs = Number(expiresAtMs) || 0;
    if (adFreeUntilMs > 0) {
        safeSetStorage(AD_FREE_UNTIL_KEY, String(adFreeUntilMs));
    }
    updateAdFreeUI();
    syncNativeBannerVisibility();
};

function requestRewardedAdFree() {
    if (isAdFreeActive()) {
        updateAdFreeUI();
        return;
    }
    if (window.Android && typeof window.Android.showRewardedAdFree === 'function') {
        window.Android.showRewardedAdFree();
        return;
    }
    alert('Fitur Bebas Iklan 24 Jam dengan video Rewarded tersedia di aplikasi Android TarifTol.id.');
}

// --- CUSTOM ALERT & DIALOG HELPERS ---
window.alert = function (message) {
    const modal = document.getElementById('alert-modal');
    const body = document.getElementById('alert-message');
    if (modal && body) {
        body.innerText = message;
        modal.classList.remove('hidden');
        syncNativeBannerVisibility();
    } else {
        console.log('Alert Modal Not Found:', message);
    }
};

window.closeAlert = function () {
    const modal = document.getElementById('alert-modal');
    if (modal) modal.classList.add('hidden');
    syncNativeBannerVisibility();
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
    if (onboardingModalEl && onboardingModalEl.classList && !onboardingModalEl.classList.contains('hidden')) {
        if (onboardingStep === 2) {
            showOnboardingStep(1);
            return true;
        }
        if (onboardingReopened) {
            closeOnboardingOverlay();
            return true;
        }
    }
    if (activeTab !== 'calc') {
        switchTab('calc');
        return true;
    }
    return false;
};

window.onerror = function (message) {
    console.error(message);
    return false;
};

// --- SPLASH SCREEN ---
function dismissSplashScreen() {
    if (!splashScreenEl || !splashScreenEl.classList) {
        splashDismissed = true;
        syncNativeBannerVisibility();
        return;
    }
    if (prefersReducedMotion()) {
        splashScreenEl.classList.add('hidden');
        splashDismissed = true;
        syncNativeBannerVisibility();
        return;
    }
    setTimeout(() => {
        splashScreenEl.classList.add('splash-leaving');
        setTimeout(() => {
            splashScreenEl.classList.add('hidden');
            splashDismissed = true;
            syncNativeBannerVisibility();
        }, 260);
    }, 320);
}

// --- TAB NAVIGATION (3 REAL TABS) ---
function switchTab(tabName) {
    const targetKey = TAB_CONFIG[tabName] ? tabName : 'calc';
    activeTab = targetKey;

    Object.keys(TAB_CONFIG).forEach((key) => {
        const cfg = TAB_CONFIG[key];
        const panelEl = document.getElementById(cfg.panelId);
        const btnEl = document.getElementById(cfg.btnId);
        const isActive = key === activeTab;

        if (panelEl && panelEl.classList) {
            if (isActive) panelEl.classList.remove('hidden');
            else panelEl.classList.add('hidden');
        }
        if (btnEl && btnEl.classList) {
            if (isActive) {
                btnEl.classList.add('active');
                if (typeof btnEl.setAttribute === 'function') btnEl.setAttribute('aria-current', 'page');
            } else {
                btnEl.classList.remove('active');
                if (typeof btnEl.removeAttribute === 'function') btnEl.removeAttribute('aria-current');
            }
        }
    });

    if (activeTab === 'routes') {
        renderRoutesDirectory();
    } else if (activeTab === 'info') {
        updateAdFreeUI();
    }
}

// --- ONBOARDING (COMPACT FIRST-RUN ONLY, SKIPPABLE) ---
function showOnboardingStep(step) {
    onboardingStep = step === 2 ? 2 : 1;
    if (onboardingStep1El) {
        if (onboardingStep === 1) onboardingStep1El.classList.remove('hidden');
        else onboardingStep1El.classList.add('hidden');
    }
    if (onboardingStep2El) {
        if (onboardingStep === 2) onboardingStep2El.classList.remove('hidden');
        else onboardingStep2El.classList.add('hidden');
    }
    if (onboardDot1El) {
        if (onboardingStep === 1) onboardDot1El.classList.add('active');
        else onboardDot1El.classList.remove('active');
    }
    if (onboardDot2El) {
        if (onboardingStep === 2) onboardDot2El.classList.add('active');
        else onboardDot2El.classList.remove('active');
    }
}

function syncOnboardingDraftUI() {
    VEHICLE_CLASS_ORDER.forEach((cls) => {
        const meta = VEHICLE_CLASSES[cls];
        const btn = document.getElementById(meta.onboardId);
        if (!btn || !btn.classList) return;
        if (cls === onboardingDraftClass) btn.classList.add('active');
        else btn.classList.remove('active');
    });

    if (onboardTripOnewayBtn) {
        if (onboardingDraftTrip === 'oneway') onboardTripOnewayBtn.classList.add('active');
        else onboardTripOnewayBtn.classList.remove('active');
    }
    if (onboardTripRoundtripBtn) {
        if (onboardingDraftTrip === 'roundtrip') onboardTripRoundtripBtn.classList.add('active');
        else onboardTripRoundtripBtn.classList.remove('active');
    }
}

function openOnboardingOverlay(reopened = false, initialStep = 1) {
    onboardingReopened = Boolean(reopened);
    onboardingDraftClass = selectedVehicleClass;
    onboardingDraftTrip = tripMode;
    syncOnboardingDraftUI();
    showOnboardingStep(initialStep);
    if (onboardingModalEl && onboardingModalEl.classList) {
        onboardingModalEl.classList.remove('hidden');
    }
    syncNativeBannerVisibility();
}

function closeOnboardingOverlay() {
    onboardingReopened = false;
    if (onboardingModalEl && onboardingModalEl.classList) {
        onboardingModalEl.classList.add('hidden');
    }
    syncNativeBannerVisibility();
}

function isAndroidAppEnv() {
    if (typeof window !== 'undefined' && window.Android) return true;
    if (typeof location !== 'undefined' && location && location.hostname === 'appassets.androidplatform.net') return true;
    return false;
}

function initOnboarding(hasDeepLink) {
    if (hasDeepLink || !isAndroidAppEnv()) {
        notifyNativeOnboardingDone();
        closeOnboardingOverlay();
        return;
    }
    const done = safeGetStorage(ONBOARDING_DONE_KEY) === '1';
    if (done) {
        notifyNativeOnboardingDone();
        closeOnboardingOverlay();
        return;
    }
    openOnboardingOverlay(false, 1);
}

function nextOnboardingStep() {
    showOnboardingStep(2);
}

function prevOnboardingStep() {
    showOnboardingStep(1);
}

function selectOnboardingClass(cls) {
    if (!VEHICLE_CLASSES[cls]) return;
    onboardingDraftClass = cls;
    syncOnboardingDraftUI();
}

function selectOnboardingTrip(mode) {
    onboardingDraftTrip = mode === 'roundtrip' ? 'roundtrip' : 'oneway';
    syncOnboardingDraftUI();
}

function skipOnboarding() {
    safeSetStorage(ONBOARDING_DONE_KEY, '1');
    notifyNativeOnboardingDone();
    closeOnboardingOverlay();
}

function completeOnboarding() {
    safeSetStorage(ONBOARDING_DONE_KEY, '1');
    safeSetStorage(DEFAULT_CLASS_KEY, onboardingDraftClass);
    safeSetStorage(DEFAULT_TRIP_KEY, onboardingDraftTrip);
    notifyNativeOnboardingDone();
    setSelectedVehicleClass(onboardingDraftClass, true);
    setTripMode(onboardingDraftTrip, true);
    closeOnboardingOverlay();
}

function reopenOnboarding() {
    openOnboardingOverlay(true, 1);
}

// --- VEHICLE CLASS SELECTION ---
function setSelectedVehicleClass(cls, persist = true) {
    selectedVehicleClass = VEHICLE_CLASSES[cls] ? cls : 'Gol I';
    if (persist) {
        safeSetStorage(DEFAULT_CLASS_KEY, selectedVehicleClass);
    }

    const meta = VEHICLE_CLASSES[selectedVehicleClass];
    if (headerClassBtn) {
        headerClassBtn.textContent = meta.shortLabel;
    }
    if (heroGolonganBadgeEl) {
        heroGolonganBadgeEl.textContent = meta.badge;
    }
    if (heroVehicleDescEl) {
        heroVehicleDescEl.textContent = meta.desc;
    }

    VEHICLE_CLASS_ORDER.forEach((key) => {
        const classMeta = VEHICLE_CLASSES[key];
        const tileBtn = document.getElementById(classMeta.tileId);
        if (tileBtn && tileBtn.classList) {
            if (key === selectedVehicleClass) tileBtn.classList.add('hidden');
            else tileBtn.classList.remove('hidden');
        }
        const infoBtn = document.getElementById(classMeta.infoId);
        if (infoBtn && infoBtn.classList) {
            if (key === selectedVehicleClass) infoBtn.classList.add('active');
            else infoBtn.classList.remove('active');
        }
        const webChipId = classMeta.infoId.replace('info-class-', 'web-class-');
        const webChip = document.getElementById(webChipId);
        if (webChip && webChip.classList) {
            if (key === selectedVehicleClass) webChip.classList.add('active');
            else webChip.classList.remove('active');
        }
    });

    if (lastResult) {
        updatePriceUI(lastResult.totalRates);
        renderDiscountEstimate(lastResult.totalRates);
        renderBreakdown(lastResult.breakdown);
        renderTripMetricsAndTools(lastResult);
    }
    renderQuickRoutes();
    renderRoutesDirectory();
    renderRecentRoutes();
}

function cycleVehicleClass() {
    const idx = VEHICLE_CLASS_ORDER.indexOf(selectedVehicleClass);
    const nextIdx = (idx + 1) % VEHICLE_CLASS_ORDER.length;
    setSelectedVehicleClass(VEHICLE_CLASS_ORDER[nextIdx], true);
}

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

        const savedClass = safeGetStorage(DEFAULT_CLASS_KEY);
        if (savedClass && VEHICLE_CLASSES[savedClass]) {
            selectedVehicleClass = savedClass;
        }
        const savedTrip = safeGetStorage(DEFAULT_TRIP_KEY);
        if (savedTrip === 'roundtrip' || savedTrip === 'oneway') {
            tripMode = savedTrip;
        }

        initAdFreeStatus();
        setSelectedVehicleClass(selectedVehicleClass, false);
        setTripMode(tripMode, false);
        updateVersionNote();
        renderSeasonalBanner();
        renderQuickRoutes();
        renderRoutesDirectory();
        renderRecentRoutes();

        const hasDeepLink = applyInitialQueryParams();
        initOnboarding(hasDeepLink);
        checkRemoteUpdate(false);
        bindGlobalInteractions();
        dismissSplashScreen();
    } catch (err) {
        console.error('Initialization Error:', err);
        dismissSplashScreen();
        alert('Gagal memuat aplikasi: ' + err.message);
    }
}

function bindGlobalInteractions() {
    if (typeof document.addEventListener !== 'function') return;

    document.addEventListener('keydown', (e) => {
        if (e && e.key === 'Escape') {
            window.handleAndroidBack();
        }
    });

    if (searchModal && typeof searchModal.addEventListener === 'function') {
        searchModal.addEventListener('click', (e) => {
            if (e && e.target === searchModal) {
                closeSearchModal();
            }
        });
    }

    const alertModal = document.getElementById('alert-modal');
    if (alertModal && typeof alertModal.addEventListener === 'function') {
        alertModal.addEventListener('click', (e) => {
            if (e && e.target === alertModal) {
                window.closeAlert();
            }
        });
    }
}

function updateVersionNote(extraStatus = '') {
    if (!graph || !graph.metadata) return;
    const { lastUpdated, source } = graph.metadata;
    const suffix = extraStatus || otaSourceLabel;
    const text = lastUpdated
        ? (source ? `Data tarif per ${lastUpdated}${suffix} • ${source}` : `Data tarif per ${lastUpdated}${suffix}`)
        : '';
    if (dataVersionNoteEl && text) {
        dataVersionNoteEl.textContent = text;
    }
    if (infoVersionNoteEl && text) {
        infoVersionNoteEl.textContent = text;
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
    if (typeof closeBtn.setAttribute === 'function') {
        closeBtn.setAttribute('aria-label', 'Tutup pengumuman musiman');
    }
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

    const clsKey = VEHICLE_CLASSES[selectedVehicleClass] ? selectedVehicleClass : 'Gol I';
    const baseRate = rates[clsKey] * getTripMultiplier();
    const discounted = Math.round(baseRate * (100 - pct) / 100);
    discountEstimateEl.textContent = `Estimasi jika diskon ${pct}% (${clsKey}): Rp ${formatIDR(discounted)}`;
    discountEstimateEl.classList.remove('hidden');
}

// --- TRIP MODE (ONEWAY 1x / ROUNDTRIP 2x) ---
function getTripMultiplier() {
    return tripMode === 'roundtrip' ? 2 : 1;
}

function setTripMode(mode, persist = false) {
    tripMode = mode === 'roundtrip' ? 'roundtrip' : 'oneway';
    if (persist) {
        safeSetStorage(DEFAULT_TRIP_KEY, tripMode);
    }

    const pairs = [
        [tripOnewayBtn, tripRoundtripBtn],
        [infoTripOnewayBtn, infoTripRoundtripBtn]
    ];
    pairs.forEach(([oneBtn, roundBtn]) => {
        if (oneBtn && oneBtn.classList) {
            if (tripMode === 'oneway') oneBtn.classList.add('active');
            else oneBtn.classList.remove('active');
        }
        if (roundBtn && roundBtn.classList) {
            if (tripMode === 'roundtrip') roundBtn.classList.add('active');
            else roundBtn.classList.remove('active');
        }
    });

    if (lastResult) {
        updatePriceUI(lastResult.totalRates);
        renderDiscountEstimate(lastResult.totalRates);
        renderBreakdown(lastResult.breakdown);
        renderTripMetricsAndTools(lastResult);
    }
}

// --- URL QUERY PRE-FILL ---
function applyInitialQueryParams() {
    if (typeof location === 'undefined' || !location || !location.search || typeof URLSearchParams !== 'function') {
        return false;
    }
    try {
        const params = new URLSearchParams(location.search);
        const trip = (params.get('trip') || '').toLowerCase();
        if (trip === 'pp' || trip === 'roundtrip') {
            setTripMode('roundtrip');
        }

        const origin = params.get('origin');
        const destination = params.get('destination');
        if (!origin || !destination || !graph) return false;

        const originMeta = graph.gateMeta.get(origin);
        const destMeta = graph.gateMeta.get(destination);
        if (!originMeta || originMeta.hidden || !destMeta || destMeta.hidden) return false;

        selectedOrigin = origin;
        selectedDestination = destination;
        updateTriggerLabel(labelAsal, origin, 'Pilih gerbang asal');
        updateTriggerLabel(labelTujuan, destination, 'Pilih gerbang tujuan');
        calculateAndShowRate({ silent: true });
        return true;
    } catch (e) {
        return false;
    }
}

// --- QUICK ROUTES & DIRECTORY TAB ---
function renderQuickRoutes() {
    if (!quickRoutesListEl || !graph) return;
    quickRoutesListEl.innerHTML = '';

    const clsKey = VEHICLE_CLASSES[selectedVehicleClass] ? selectedVehicleClass : 'Gol I';

    QUICK_ROUTES.forEach((item) => {
        const res = graph.getShortestPath(item.origin, item.destination);
        if (!res || res.error || !res.totalRates) return;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quick-route-chip';
        btn.onclick = () => applyQuickRoute(item.origin, item.destination);

        const left = document.createElement('span');
        const nameEl = document.createElement('span');
        nameEl.className = 'quick-route-name';
        nameEl.textContent = item.label;
        const subEl = document.createElement('span');
        subEl.className = 'quick-route-sub';
        subEl.textContent = `${item.origin} → ${item.destination}`;
        left.appendChild(nameEl);
        left.appendChild(subEl);

        const priceEl = document.createElement('span');
        priceEl.className = 'quick-route-price';
        priceEl.textContent = `Rp ${formatIDR(res.totalRates[clsKey])}`;

        btn.appendChild(left);
        btn.appendChild(priceEl);
        quickRoutesListEl.appendChild(btn);
    });
}

function setDirectoryRegionFilter(region) {
    directoryRegionFilter = region || 'ALL';
    DIR_REGION_CHIPS.forEach((chip) => {
        const el = document.getElementById(chip.id);
        if (!el || !el.classList) return;
        if (chip.key === directoryRegionFilter) el.classList.add('active');
        else el.classList.remove('active');
    });
    renderRoutesDirectory();
}

function renderRoutesDirectory() {
    if (!routesDirectoryListEl || !graph) return;
    routesDirectoryListEl.innerHTML = '';

    const clsKey = VEHICLE_CLASSES[selectedVehicleClass] ? selectedVehicleClass : 'Gol I';
    const items = directoryRegionFilter === 'ALL'
        ? DIRECTORY_ROUTES
        : DIRECTORY_ROUTES.filter((r) => r.category === directoryRegionFilter);

    items.forEach((item) => {
        const res = graph.getShortestPath(item.origin, item.destination);
        if (!res || res.error || !res.totalRates) return;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quick-route-chip';
        btn.onclick = () => applyDirectoryRoute(item.origin, item.destination);

        const left = document.createElement('span');
        const nameEl = document.createElement('span');
        nameEl.className = 'quick-route-name';
        nameEl.textContent = item.label;
        const subEl = document.createElement('span');
        subEl.className = 'quick-route-sub';
        subEl.textContent = `${item.origin} → ${item.destination} • ${res.breakdown.length} ruas`;
        left.appendChild(nameEl);
        left.appendChild(subEl);

        const priceEl = document.createElement('span');
        priceEl.className = 'quick-route-price';
        priceEl.textContent = `Rp ${formatIDR(res.totalRates[clsKey])}`;

        btn.appendChild(left);
        btn.appendChild(priceEl);
        routesDirectoryListEl.appendChild(btn);
    });
}

function applyQuickRoute(origin, destination) {
    selectedOrigin = origin;
    selectedDestination = destination;
    updateTriggerLabel(labelAsal, selectedOrigin, 'Pilih gerbang asal');
    updateTriggerLabel(labelTujuan, selectedDestination, 'Pilih gerbang tujuan');
    calculateAndShowRate();
}

function applyDirectoryRoute(origin, destination) {
    switchTab('calc');
    applyQuickRoute(origin, destination);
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
            renderQuickRoutes();
            renderRoutesDirectory();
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
            alert('Data tarif sudah versi lokal terbaru (offline atau gagal cek server).');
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
        el.style.fontWeight = '800';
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

    updateTriggerLabel(labelAsal, selectedOrigin, 'Pilih gerbang asal');
    updateTriggerLabel(labelTujuan, selectedDestination, 'Pilih gerbang tujuan');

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

function saveRecentRoute(origin, destination, rates) {
    const existing = loadRecentRoutes().filter(
        (item) => !(item.origin === origin && item.destination === destination)
    );
    const entry = {
        origin,
        destination,
        gol1: rates['Gol I'],
        rates
    };
    existing.unshift(entry);
    const trimmed = existing.slice(0, MAX_RECENT_ROUTES);
    safeSetStorage(RECENT_STORAGE_KEY, JSON.stringify(trimmed));
    renderRecentRoutes();
}

function applyRecentRoute(origin, destination) {
    switchTab('calc');
    selectedOrigin = origin;
    selectedDestination = destination;
    updateTriggerLabel(labelAsal, selectedOrigin, 'Pilih gerbang asal');
    updateTriggerLabel(labelTujuan, selectedDestination, 'Pilih gerbang tujuan');
    calculateAndShowRate();
}

function clearRecentRoutes() {
    safeRemoveStorage(RECENT_STORAGE_KEY);
    renderRecentRoutes();
}

function buildRecentContainer(containerEl, recent, clsKey) {
    containerEl.innerHTML = '';
    if (recent.length === 0) {
        containerEl.classList.add('hidden');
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
    containerEl.appendChild(header);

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

        const displayVal = (item.rates && item.rates[clsKey]) ? item.rates[clsKey] : item.gol1;
        const priceEl = document.createElement('span');
        priceEl.className = 'recent-chip-price';
        priceEl.textContent = `Rp ${formatIDR(displayVal)}`;
        btn.appendChild(priceEl);

        list.appendChild(btn);
    });

    containerEl.appendChild(list);
    containerEl.classList.remove('hidden');
}

function renderRecentRoutes() {
    const recent = loadRecentRoutes();
    const clsKey = VEHICLE_CLASSES[selectedVehicleClass] ? selectedVehicleClass : 'Gol I';

    if (recentRoutesEl) {
        buildRecentContainer(recentRoutesEl, recent, clsKey);
    }
    if (routesRecentWrapEl) {
        buildRecentContainer(routesRecentWrapEl, recent, clsKey);
    }
}

// --- MODAL, REGION CHIPS & SEARCH LOGIC ---
function matchesRegionFilter(gate, region) {
    if (!region || region === 'ALL') return true;
    const reg = gate.region || '';
    if (region === 'Trans Jawa') {
        return reg === 'Trans Jawa'
            || reg === 'Jawa Barat'
            || reg === 'Jawa Tengah'
            || reg === 'Jawa Tengah / DIY'
            || reg === 'Jawa Timur'
            || reg === 'Banten';
    }
    if (region === 'Jabodetabek') {
        return reg === 'Jabodetabek';
    }
    if (region === 'Sumatera') {
        return reg === 'Trans Sumatera';
    }
    if (region === 'Lainnya') {
        return reg === 'Bali' || reg === 'Sulawesi' || reg === 'Kalimantan';
    }
    return true;
}

function setRegionFilter(region) {
    activeRegionFilter = region || 'ALL';
    REGION_CHIPS.forEach((chip) => {
        const el = document.getElementById(chip.id);
        if (!el || !el.classList) return;
        if (chip.key === activeRegionFilter) el.classList.add('active');
        else el.classList.remove('active');
    });
    renderGateList(searchInput ? searchInput.value : '');
}

function clearGateSearch() {
    if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
    }
    if (searchClearBtn && searchClearBtn.classList) {
        searchClearBtn.classList.add('hidden');
    }
    renderGateList('');
}

function openSearchModal(mode) {
    currentMode = mode;
    modalTitle.textContent = mode === 'origin' ? 'Pilih Gerbang Asal' : 'Pilih Gerbang Tujuan';
    if (searchInput) searchInput.value = '';
    if (searchClearBtn && searchClearBtn.classList) {
        searchClearBtn.classList.add('hidden');
    }
    setRegionFilter('ALL');
    searchModal.classList.remove('hidden');
    syncNativeBannerVisibility();
    if (searchInput) searchInput.focus();
}

function closeSearchModal() {
    searchModal.classList.add('hidden');
    syncNativeBannerVisibility();
}

function renderGateList(filterText = '') {
    gateList.innerHTML = '';
    const query = filterText.trim().toLowerCase();

    if (searchClearBtn && searchClearBtn.classList) {
        if (query.length > 0) searchClearBtn.classList.remove('hidden');
        else searchClearBtn.classList.add('hidden');
    }

    const filtered = publicGates.filter((gate) => {
        if (!matchesRegionFilter(gate, activeRegionFilter)) return false;
        if (!query) return true;
        if (gate.name.toLowerCase().includes(query)) return true;
        if (gate.alias && gate.alias.toLowerCase().includes(query)) return true;
        if (gate.region && gate.region.toLowerCase().includes(query)) return true;
        return gate.segments.some((seg) => seg.toLowerCase().includes(query));
    });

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
        empty.textContent = 'Gerbang tidak ditemukan. Coba ubah kata kunci atau pilih wilayah Semua.';
        gateList.appendChild(empty);
        return;
    }

    filtered.forEach((gate) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'gate-item';

        if ((currentMode === 'origin' && gate.name === selectedOrigin) ||
            (currentMode === 'destination' && gate.name === selectedDestination)) {
            btn.classList.add('selected');
        }

        const headerEl = document.createElement('span');
        headerEl.className = 'gate-item-header';

        const titleEl = document.createElement('span');
        titleEl.className = 'gate-item-title';
        titleEl.textContent = gate.name;
        headerEl.appendChild(titleEl);

        if (reachable && reachable.size > 0 && !reachable.has(gate.name)) {
            const badgeEl = document.createElement('span');
            badgeEl.className = 'gate-item-badge';
            badgeEl.textContent = 'Jaringan lain';
            headerEl.appendChild(badgeEl);
        }

        btn.appendChild(headerEl);

        const segText = gate.segments.join(', ');
        const metaParts = [];
        if (gate.alias) metaParts.push(gate.alias);
        if (gate.region) metaParts.push(gate.region);
        if (segText) metaParts.push(segText);
        const metaText = metaParts.join(' • ');

        if (metaText) {
            const metaEl = document.createElement('span');
            metaEl.className = 'gate-item-meta';
            metaEl.textContent = metaText;
            btn.appendChild(metaEl);
        }

        btn.onclick = () => selectGate(gate.name);
        gateList.appendChild(btn);
    });
}

function filterGates() {
    renderGateList(searchInput.value);
}

function selectGate(gateName) {
    if (currentMode === 'origin') {
        selectedOrigin = gateName;
        updateTriggerLabel(labelAsal, gateName, 'Pilih gerbang asal');
    } else {
        selectedDestination = gateName;
        updateTriggerLabel(labelTujuan, gateName, 'Pilih gerbang tujuan');
    }

    closeSearchModal();
    calculateAndShowRate();
}

// --- ANDROID BRIDGE & SHARE ---
function triggerInterstitial() {
    if (isAdFreeActive()) return;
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
    const clsKey = VEHICLE_CLASSES[selectedVehicleClass] ? selectedVehicleClass : 'Gol I';

    const kmLine = lastResult.totalKm > 0
        ? `Estimasi jarak: ~${formatKmNumber(lastResult.totalKm * mult)} km (${typeof TollGraph !== 'undefined' && TollGraph.formatDurationRange ? TollGraph.formatDurationRange(lastResult.totalKm * mult) : lastResult.durationText})`
        : '';

    if (clsKey === 'Gol I') {
        return [
            `Tarif Tol ${selectedOrigin} → ${selectedDestination}${modeLabel}`,
            `Gol I: Rp ${formatIDR(r['Gol I'] * mult)}`,
            `Gol II/III: Rp ${formatIDR(r['Gol II'] * mult)}`,
            `Gol IV/V: Rp ${formatIDR(r['Gol IV'] * mult)}`,
            kmLine,
            'Cek di TarifTol.id'
        ].filter(Boolean).join('\n');
    }

    return [
        `Tarif Tol ${selectedOrigin} → ${selectedDestination}${modeLabel}`,
        `${clsKey} (Pilihan): Rp ${formatIDR(r[clsKey] * mult)}`,
        `Gol I: Rp ${formatIDR(r['Gol I'] * mult)}`,
        `Gol II/III: Rp ${formatIDR(r['Gol II'] * mult)}`,
        `Gol IV/V: Rp ${formatIDR(r['Gol IV'] * mult)}`,
        kmLine,
        'Cek di TarifTol.id'
    ].filter(Boolean).join('\n');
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
    const clsKey = VEHICLE_CLASSES[selectedVehicleClass] ? selectedVehicleClass : 'Gol I';
    const clsMeta = VEHICLE_CLASSES[clsKey];
    const otherKeys = VEHICLE_CLASS_ORDER.filter((k) => k !== clsKey);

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

    // Cool highway background
    ctx.fillStyle = '#F4F6F8';
    ctx.fillRect(0, 0, width, height);

    // Header
    ctx.fillStyle = '#0F172A';
    ctx.font = '800 42px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('TarifTol.id', pad + 8, 86);

    const badgeText = mult === 2 ? 'PULANG-PERGI (2×)' : 'SEKALI JALAN (1×)';
    ctx.font = '800 22px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
    const badgeW = ctx.measureText(badgeText).width + 36;
    drawRoundedRect(ctx, width - pad - badgeW, 64, badgeW, 44, 22);
    ctx.fillStyle = '#0B57D0';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(badgeText, width - pad - badgeW + 18, 87);

    // Main white surface card
    const cardY = 136;
    const cardH = height - cardY - 110;
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();

    // Route title
    let y = cardY + 52;
    ctx.fillStyle = '#475569';
    ctx.font = '800 21px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
    ctx.fillText('RUTE PERJALANAN', cardX + 36, y);

    y += 42;
    ctx.fillStyle = '#0F172A';
    ctx.font = '800 34px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
    ctx.fillText(fitCanvasText(ctx, `${selectedOrigin} → ${selectedDestination}`, cardW - 72), cardX + 36, y);

    // Selected Class Highway Blue Hero Card
    y += 38;
    const heroH = 200;
    drawRoundedRect(ctx, cardX + 36, y, cardW - 72, heroH, 24);
    ctx.fillStyle = '#0B57D0';
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = '800 22px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
    ctx.fillText(clsMeta.badge.toUpperCase(), cardX + 68, y + 48);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 62px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
    ctx.fillText(`Rp ${formatIDR(r[clsKey] * mult)}`, cardX + 68, y + 120);

    ctx.fillStyle = 'rgba(255,255,255,0.90)';
    ctx.font = '600 20px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
    ctx.fillText(clsMeta.desc, cardX + 68, y + 168);

    y += heroH + 20;

    if (hasDiscount) {
        const discVal = Math.round((r[clsKey] * mult) * (100 - pct) / 100);
        drawRoundedRect(ctx, cardX + 36, y, cardW - 72, 48, 14);
        ctx.fillStyle = '#ECFDF5';
        ctx.fill();
        ctx.fillStyle = '#14532D';
        ctx.font = '800 22px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
        ctx.fillText(`Estimasi jika diskon ${pct}% (${clsKey}): Rp ${formatIDR(discVal)}`, cardX + 56, y + 25);
        y += 66;
    }

    // Other 4 Classes in Highway Concrete 2x2 Grid
    const boxW = (cardW - 72 - 16) / 2;
    const boxH = 88;
    otherKeys.forEach((k, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const bx = cardX + 36 + col * (boxW + 16);
        const by = y + row * (boxH + 14);
        drawRoundedRect(ctx, bx, by, boxW, boxH, 18);
        ctx.fillStyle = '#F4F6F8';
        ctx.fill();

        ctx.fillStyle = '#475569';
        ctx.font = '800 20px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
        ctx.fillText(VEHICLE_CLASSES[k].badge, bx + 20, by + 30);

        ctx.fillStyle = '#0F172A';
        ctx.font = '800 26px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
        ctx.fillText(`Rp ${formatIDR(r[k] * mult)}`, bx + 20, by + 62);
    });

    y += 2 * boxH + 34;

    // Breakdown list
    if (rows.length > 0) {
        drawRoundedRect(ctx, cardX + 36, y, cardW - 72, breakdownH - 16, 18);
        ctx.fillStyle = '#F4F6F8';
        ctx.fill();

        ctx.fillStyle = '#475569';
        ctx.font = '800 20px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
        ctx.fillText(`RINCIAN PER RUAS (${rawBreakdown.length} RUAS • ${clsKey.toUpperCase()})`, cardX + 60, y + 36);

        let ry = y + 72;
        rows.forEach((item) => {
            ctx.fillStyle = '#0F172A';
            ctx.font = '700 22px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
            ctx.fillText(fitCanvasText(ctx, item.segment, cardW - 310), cardX + 60, ry);

            if (item.rates) {
                const priceTxt = `Rp ${formatIDR(item.rates[clsKey] * mult)}`;
                ctx.fillStyle = '#0842A0';
                ctx.font = '800 22px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
                const pw = ctx.measureText(priceTxt).width;
                ctx.fillText(priceTxt, cardX + cardW - 60 - pw, ry);
            }
            ry += rowH;
        });
    }

    // Footer metadata
    const lastUpdated = (graph && graph.metadata && graph.metadata.lastUpdated) || '2026-03-01';
    ctx.fillStyle = '#475569';
    ctx.font = '700 22px "Plus Jakarta Sans", -apple-system, Roboto, sans-serif';
    ctx.fillText(`Data BPJT per ${lastUpdated} • tariftol.monliev.my.id`, pad + 8, height - 56);

    return canvas.toDataURL('image/png');
}

function triggerShare() {
    if (!lastResult || !selectedOrigin || !selectedDestination) {
        alert('Pilih gerbang asal dan tujuan terlebih dahulu.');
        return;
    }

    const shareText = formatShareText();
    shareTriggeredRecently = true;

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
        renderTripMetricsAndTools(result);
        showResult();

        if (!options.silent) {
            saveRecentRoute(selectedOrigin, selectedDestination, result.totalRates);
            calcCount++;
            if (shareTriggeredRecently || (calcCount >= AD_INTERVAL && calcCount % AD_INTERVAL === 0)) {
                shareTriggeredRecently = false;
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
    const clsKey = VEHICLE_CLASSES[selectedVehicleClass] ? selectedVehicleClass : 'Gol I';
    const title = document.createElement('div');
    title.className = 'breakdown-title';
    title.textContent = mult === 2
        ? `Rincian Rute (${breakdown.length} ruas • ${clsKey} • Pulang-Pergi 2×)`
        : `Rincian Rute (${breakdown.length} ruas • ${clsKey})`;
    routeBreakdownEl.appendChild(title);

    breakdown.forEach((item, index) => {
        const row = document.createElement('div');
        row.className = 'breakdown-row';

        const left = document.createElement('div');
        left.className = 'breakdown-left';

        const idxEl = document.createElement('span');
        idxEl.className = 'breakdown-index';
        idxEl.textContent = String(index + 1);
        left.appendChild(idxEl);

        const textWrap = document.createElement('div');
        const segEl = document.createElement('div');
        segEl.className = 'breakdown-segment';
        segEl.textContent = item.segment;
        textWrap.appendChild(segEl);

        if (item.from && item.to) {
            const gatesEl = document.createElement('div');
            gatesEl.className = 'breakdown-gates';
            const baseGateText = item.from === item.to
                ? `${item.from} (Sistem Terbuka)`
                : `${item.from} → ${item.to}`;
            const kmSuffix = item.km > 0 ? ` • ~${formatKmNumber(item.km * mult)} km` : '';
            gatesEl.textContent = baseGateText + kmSuffix;
            textWrap.appendChild(gatesEl);
        }
        left.appendChild(textWrap);

        const priceEl = document.createElement('div');
        priceEl.className = 'breakdown-price';
        priceEl.textContent = 'Rp ' + formatIDR(item.rates[clsKey] * mult);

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

    const gol1Text = formatIDR(rates['Gol I'] * mult);
    if (priceGol1El) priceGol1El.textContent = gol1Text;
    if (tilePriceGol1El) tilePriceGol1El.textContent = 'Rp ' + gol1Text;

    const p2 = document.getElementById('price-gol-2');
    const p3 = document.getElementById('price-gol-3');
    const p4 = document.getElementById('price-gol-4');
    const p5 = document.getElementById('price-gol-5');
    if (p2) p2.textContent = 'Rp ' + formatIDR(rates['Gol II'] * mult);
    if (p3) p3.textContent = 'Rp ' + formatIDR(rates['Gol III'] * mult);
    if (p4) p4.textContent = 'Rp ' + formatIDR(rates['Gol IV'] * mult);
    if (p5) p5.textContent = 'Rp ' + formatIDR(rates['Gol V'] * mult);

    const clsKey = VEHICLE_CLASSES[selectedVehicleClass] ? selectedVehicleClass : 'Gol I';
    if (clsKey === 'Gol I') {
        if (priceGol1El && priceGol1El.classList) priceGol1El.classList.remove('hidden');
        if (heroPriceAltEl && heroPriceAltEl.classList) heroPriceAltEl.classList.add('hidden');
    } else {
        if (priceGol1El && priceGol1El.classList) priceGol1El.classList.add('hidden');
        if (heroPriceAltEl) {
            heroPriceAltEl.textContent = formatIDR(rates[clsKey] * mult);
            if (heroPriceAltEl.classList) heroPriceAltEl.classList.remove('hidden');
        }
    }
}

function formatKmNumber(km) {
    if (!Number.isFinite(km) || km <= 0) return '0';
    return Number(km.toFixed(1)).toLocaleString('id-ID');
}

function renderTripMetricsAndTools(result) {
    const metricsEl = document.getElementById('hero-trip-metrics');
    const toolsBox = document.getElementById('trip-tools-box');
    const bbmBox = document.getElementById('bbm-estimate-box');
    const mult = getTripMultiplier();
    const clsKey = VEHICLE_CLASSES[selectedVehicleClass] ? selectedVehicleClass : 'Gol I';

    if (!result) {
        if (metricsEl && metricsEl.classList) metricsEl.classList.add('hidden');
        if (toolsBox && toolsBox.classList) toolsBox.classList.add('hidden');
        return;
    }

    const effectiveKm = result.totalKm > 0 ? Math.round(result.totalKm * mult * 10) / 10 : 0;
    const duration = effectiveKm > 0 && typeof TollGraph !== 'undefined' && TollGraph.formatDurationRange
        ? TollGraph.formatDurationRange(effectiveKm)
        : (result.durationText || '');

    if (metricsEl) {
        if (effectiveKm > 0) {
            metricsEl.textContent = `~${formatKmNumber(effectiveKm)} km • ${duration}`;
            if (metricsEl.classList) metricsEl.classList.remove('hidden');
        } else {
            metricsEl.textContent = `${result.breakdown.length} ruas • ${duration}`;
            if (metricsEl.classList) metricsEl.classList.remove('hidden');
        }
    }

    if (toolsBox && toolsBox.classList) {
        toolsBox.classList.remove('hidden');
    }

    if (bbmBox) {
        const tollCost = result.totalRates[clsKey] * mult;
        const liters = effectiveKm > 0 ? Math.max(1, Math.round((effectiveKm / 12) * 10) / 10) : 0;
        const fuel90 = Math.round((liters * 10000) / 1000) * 1000;
        const fuel92 = Math.round((liters * 13000) / 1000) * 1000;
        const totalEst = tollCost + fuel90;

        bbmBox.innerHTML = '';
        const appendBbmRow = (label, value, isTotal = false) => {
            const row = document.createElement('div');
            row.className = isTotal ? 'bbm-row total' : 'bbm-row';
            const span = document.createElement('span');
            span.textContent = label;
            const strong = document.createElement('strong');
            strong.textContent = value;
            row.appendChild(span);
            row.appendChild(strong);
            bbmBox.appendChild(row);
        };

        if (effectiveKm > 0) {
            appendBbmRow(`Estimasi BBM (~${formatKmNumber(liters)} L, 1:12 km/L)`, `RON 90: Rp ${formatIDR(fuel90)}`);
            appendBbmRow('Alternatif RON 92 (Rp 13.000/L)', `Rp ${formatIDR(fuel92)}`);
            appendBbmRow(`Total Tol (${clsKey}) + BBM RON 90`, `Rp ${formatIDR(totalEst)}`, true);
        } else {
            appendBbmRow(`Total Tarif Tol (${clsKey})`, `Rp ${formatIDR(tollCost)}`, true);
        }
    }

    evaluateEtollBalance();
}

function evaluateEtollBalance() {
    const inputEl = document.getElementById('etoll-balance-input');
    const statusEl = document.getElementById('etoll-balance-status');
    if (!statusEl || !lastResult) return;

    const mult = getTripMultiplier();
    const clsKey = VEHICLE_CLASSES[selectedVehicleClass] ? selectedVehicleClass : 'Gol I';
    const required = lastResult.totalRates[clsKey] * mult;
    const rawVal = inputEl ? String(inputEl.value || '').replace(/[^0-9]/g, '') : '';

    if (statusEl.classList) {
        statusEl.classList.remove('ok');
        statusEl.classList.remove('short');
    }

    if (!rawVal) {
        const recommended = Math.ceil((required + 50000) / 10000) * 10000;
        statusEl.textContent = `Tarif ${clsKey}: Rp ${formatIDR(required)}. Disarankan saldo aman minimal Rp ${formatIDR(recommended)}.`;
        return;
    }

    const balance = Number(rawVal);
    const diff = balance - required;
    if (diff >= 0) {
        if (statusEl.classList) statusEl.classList.add('ok');
        statusEl.textContent = `Saldo Cukup! Sisa estimasi setelah transaksi: Rp ${formatIDR(diff)}.`;
    } else {
        const shortage = Math.abs(diff);
        const topupMin = Math.ceil((shortage + 20000) / 10000) * 10000;
        if (statusEl.classList) statusEl.classList.add('short');
        statusEl.textContent = `Saldo Kurang Rp ${formatIDR(shortage)}. Disarankan top-up minimal Rp ${formatIDR(topupMin)} sebelum masuk tol.`;
    }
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
