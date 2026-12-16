# TarifTol.id (`cek-tarif-tol`)

Kalkulator total tarif tol Indonesia (Golongan I–V) berbasis graf antar gerbang tol, tersedia sebagai **Web PWA** dan **Aplikasi Android (WebViewAssetLoader + AdMob)**.

## Arsitektur Data & Aplikasi

- **`data/toll_network.json`** — Sumber kebenaran tunggal (*single source of truth*) berisi ruas sistem terbuka (`openSegments`), koridor sistem tertutup (`closedCorridors`), segmen langsung (`pointToPointSegments`), titik temu fisik (`junctions`), dan banner musiman libur/mudik (`seasonalBanner`).
- **`toll_graph.js`** — Engine graf Dijkstra yang memvalidasi tarif & menghitung rute terpendek beserta rincian biaya per ruas.
- **`scripts/sync-assets.js`** — Memvalidasi `data/toll_network.json`, menghasilkan `data/tariff_data.js`, dan menyalin aset inti web (`index.html`, `style.css`, `app.js`, `toll_graph.js`, `privacy.html`, `data/tariff_data.js`) ke `app/src/main/assets/`.
- **`scripts/generate-seo-pages.js`** — Menghasilkan 36 halaman statis rute populer di `rute/`, `sitemap.xml`, dan `robots.txt` untuk GitHub Pages (tidak dibundel ke dalam APK Android).
- **`app.js` / `index.html` / `sw.js`** — UI web offline-first dengan tombol tukar asal-tujuan (`⇅`), mode **Sekali Jalan (1×) / Pulang-Pergi (2×)**, riwayat 5 rute terakhir, prioritas gerbang terhubung, banner musiman OTA, dan pembaruan tarif jarak jauh (OTA).

## Perintah Pengembangan

```bash
# Validasi data & sinkronisasi aset Web -> Android
npm run sync

# Generate halaman SEO rute populer + sitemap.xml + robots.txt
npm run build:seo

# Jalankan seluruh 5 suite pengujian (akurasi tarif, keamanan repo, kesiapan Android, UX/OTA/PWA, fitur v2.1/SEO/release)
npm test
```

## Build Release Android (Lokal & Cloud CI)

Build `debug` memakai Google AdMob Test IDs secara otomatis (dijalankan di [ci.yml](.github/workflows/ci.yml)).

### Opsi A: Cloud Build via GitHub Actions ([release.yml](.github/workflows/release.yml))
Set 7 **Repository Secrets** di GitHub (*Settings → Secrets and variables → Actions*):
- `KEYSTORE_BASE64` (output `base64 -i upload-keystore.jks`)
- `SIGNING_STORE_PASSWORD`, `SIGNING_KEY_ALIAS`, `SIGNING_KEY_PASSWORD`
- `ADMOB_APP_ID`, `ADMOB_BANNER_ID`, `ADMOB_INTERSTITIAL_ID`

Lalu jalankan workflow **Release Android** secara manual (`workflow_dispatch`) atau push tag `v*.*.*` untuk mengunduh `app-release.aab` / `app-release.apk`.

### Opsi B: Build Lokal
Buat `keystore.properties` (dari `keystore.properties.example`) dan `admob.properties` (dari `admob.properties.example`), lalu jalankan `./gradlew bundleRelease`.

## OTA Update & Halaman SEO via GitHub Pages

Aplikasi mengecek pembaruan tarif & banner musiman dari `https://tariftol.monliev.my.id/data/toll_network.json`. Aktifkan **GitHub Pages** pada branch `main` (folder `/`) dengan custom domain `tariftol.monliev.my.id` agar OTA serta direktori `rute/`, `ruas/`, dan `panduan/` aktif secara publik.
