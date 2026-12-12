# TarifTol.id (`cek-tarif-tol`)

Kalkulator total tarif tol Indonesia (Golongan I–V) berbasis graf antar gerbang tol, tersedia sebagai **Web PWA** dan **Aplikasi Android (WebViewAssetLoader + AdMob)**.

## Arsitektur Data & Aplikasi

- **`data/toll_network.json`** — Sumber kebenaran tunggal (*single source of truth*) berisi ruas sistem terbuka (`openSegments`), koridor sistem tertutup (`closedCorridors`), segmen langsung (`pointToPointSegments`), dan titik temu fisik (`junctions`).
- **`toll_graph.js`** — Engine graf Dijkstra yang memvalidasi tarif & menghitung rute terpendek beserta rincian biaya per ruas.
- **`scripts/sync-assets.js`** — Memvalidasi `data/toll_network.json`, menghasilkan `data/tariff_data.js`, dan menyalin seluruh aset web (`index.html`, `style.css`, `app.js`, `toll_graph.js`, `privacy.html`, `data/tariff_data.js`) ke `app/src/main/assets/`.
- **`app.js` / `index.html` / `sw.js`** — UI web offline-first dengan tombol tukar asal-tujuan (`⇅`), riwayat 5 rute terakhir, prioritas gerbang terhubung, dan pembaruan tarif jarak jauh (OTA) dengan validasi ketat.

## Perintah Pengembangan

```bash
# Validasi data & sinkronisasi aset Web -> Android
npm run sync

# Jalankan seluruh suite pengujian (akurasi tarif, keamanan repo, kesiapan Android, UX/OTA/PWA)
npm test
```

## Konfigurasi Build Release Android

Build `debug` memakai Google AdMob Test IDs secara otomatis. Untuk build `release` (`.apk` / `.aab`), buat dua file lokal berikut di root proyek (keduanya sudah masuk `.gitignore`):

1. **`keystore.properties`** (salin dari `keystore.properties.example`):
   ```properties
   storeFile=path/to/your-upload-keystore.jks
   storePassword=...
   keyAlias=upload
   keyPassword=...
   ```
2. **`admob.properties`** (salin dari `admob.properties.example`):
   ```properties
   admobAppId=ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY
   admobBannerId=ca-app-pub-XXXXXXXXXXXXXXXX/ZZZZZZZZZZ
   admobInterstitialId=ca-app-pub-XXXXXXXXXXXXXXXX/WWWWWWWWWW
   ```

Alternatifnya, seluruh kredensial di atas dapat diberikan melalui environment variables (`SIGNING_*` dan `ADMOB_*`). Build `release` akan otomatis ditolak oleh Gradle jika AdMob ID produksi belum diisi.

## OTA Update via GitHub Pages

Aplikasi mengecek pembaruan tarif dari `https://monliev.github.io/cek-tarif-tol/data/toll_network.json`. Aktifkan **GitHub Pages** pada branch `main` (root `/`) setelah melakukan push agar fitur pembaruan tarif OTA langsung aktif bagi pengguna Web maupun Android.
