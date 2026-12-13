# Changed Files — `CP05-R1 / GHS-SUP-006` (`4080e0b` → `1ce941d` → `43ea93f` → `fb08c40` → `b19a157`, `app v0.5.2`)

## 1. Kode Aplikasi, Aset 3D Studio, & Skrip Pemaketan (`app/` — `43ea93f` + `fb08c40` + `b19a157`)

### File Baru (`app/` & `docs/production/assets_items_v1/`)
- `app/scripts/render_all_lab_item_assets.mjs` — Studio PBR Three.js renderer lokal (**Rp0**) menghasilkan 16 aset WebP beresolusi tinggi + lembar bukti 4×4.
- `app/public/assets/items/item_*.webp` (16 file, total `283.0 KB`) & cermin `docs/production/assets_items_v1/{item_*.webp,ALL_16_ITEMS_PROOF_SHEET.png}` — Aset studio 3D nyata untuk seluruh item Lab Maya (`ITM-001..ITM-016`).
- `app/scripts/package_offline.mjs` — Packager distribusi otomatis membangun & memverifikasi **`Smart_Greenhouse_IoT_Premium_Offline.html`** (`2.39 MB`) dan **`Smart_Greenhouse_IoT_Premium_Offline.zip`** (`1.40 MB`, 5 file bersih + `SHA256SUMS.txt`).
- `app/tests/e2e/record_cp05_r1_walkthrough.mjs` — Perekam video walkthrough end-to-end `S00`–`S13` langsung dari `file://.../Smart_Greenhouse_IoT_Premium_Offline.html` → MP4 (`3.27 MB`).
- *(Dipertahankan dari `4080e0b`–`1ce941d`)*: `app/src/core/learning/materiCatalog.js`, `app/src/core/audio/voiceOverCatalog.js`, `app/src/ui/componentIcons.js`, `app/tests/unit/cp05_r1_learning.test.js`, `app/tests/e2e/cp05_r1.test.mjs`, `app/tests/e2e/offline_file_launch.test.mjs`.

### File Dimodifikasi (`app/`)
- `app/index.html` — Sampul full-bleed 16:9 Master Visual Opsi D (`SMART GREENHOUSE IoT` / `From Manual Farming to Smart Farming` / `KKA — Fase F`), tombol `Layar Penuh` & modal `Daftar Pustaka`, dek 18 slide Materi (`MAT-01..MAT-18`), meter kualitatif Bed A + tangki & tombol skenario 2-kolom di `S04`, tombol audio `↻ Ulangi` / `⏭ Lewati`.
- `app/src/styles.css` — Gaya full-bleed Cover, dek Materi 16:9 zero-scroll, kartu studio 3D PBR item, perbaikan zero-clipping tombol skenario `S04`, animasi kabel berenergi `S09`, animasi aliran paket MQTT `S12`–`S13`, serta `prefers-reduced-motion`.
- `app/src/ui/componentIcons.js` — Peta tunggal terdeduplikasi `ITEM_ASSET_MAP` untuk seluruh 16 aset studio 3D (`decoding="sync"`), factory kartu produk untuk `S02`/`S03`/`S06`/`S07`/`S08` (bebas `.innerHTML`).
- `app/src/core/learning/materiCatalog.js` — Diperluas dari 6 modul menjadi **18 slide visual satu-konsep (`MAT-01..MAT-18`)** dalam 5 bab dengan integrasi seluruh 16 aset studio 3D PBR, diagram konektor SVG animasi, dan 2 mini-simulator interaktif (`MAT-08` Kalibrasi ADC & `MAT-13` Histeresis).
- `app/src/audio/audioManager.js` & `app/src/core/audio/voiceOverCatalog.js` — Audio engine multi-kanal standar HACCP (`32` cue VO runtime + `3` WebAudio feedback chimes, `Ulangi`/`Lewati`/`Suara`, auto-stop antar scene/slide, ambience ducking, nol 404 di `file://`, nol TTS/clone).
- `app/src/core/storage/localSession.js` & `app/src/core/simulation/greenhouseStore.js` — Menaikkan `SNAPSHOT_SCHEMA_VERSION` `6 → 7` (penegakan 18 slide `MAT-01..MAT-18` sebelum praktik, penolakan deterministik `v1..v6`).
- `app/src/ui/iotMonitorStage.js` & `app/src/ui/wiringBoard.js` — Animasi paket `PUB ●→` / `SUB ●→` / `BLOK ✕` (M3) dan kabel berenergi berdasarkan status graf aktual (M2).
- `app/src/main.js` — Integrasi 18 slide Materi, 16 aset studio 3D pada `S02`/`S03`/`S06`/`S07`/`S08`, kontrol `Layar Penuh`, modal `Daftar Pustaka`, `Ulangi`/`Lewati` VO, dan WebAudio chimes.
- `app/vite.config.js` — Plugin `offlineSingleFilePlugin()` otomatis meng-inline seluruh 16 `assets/items/*.webp` (1× per aset) + 3 master Opsi D + SFX WAV + CSS + IIFE JS + hash kriptografis exact `script-src 'self' 'sha256-...'`.
- `app/package.json` — Versi `0.5.2` + skrip `package:offline`, `record:walkthrough`.
- `app/tests/unit/*.test.js` & `app/tests/e2e/*.mjs` — Diperbarui untuk 18 slide Materi, snapshot `v7`, pengecekan 16 aset studio 3D, zero-clipping `S04`, dan pengujian langsung `Smart_Greenhouse_IoT_Premium_Offline.html`.

## 2. Dokumentasi Produksi, Perbandingan Produk, & Bukti (`docs/production/`, `evidence/checkpoints/CP05-R1/`, `CHECKPOINT_REPORTS/`)
- **Dokumen Baru `GHS-SUP-006`:**
  - `docs/production/FILE_INVENTORY_AND_RECONCILIATION.md`
  - `docs/production/PRODUCT_COMPARISON_MATRIX.md`
- **Dokumen Diperbarui Selaras `fb08c40`:**
  - `docs/production/AUDIO_CUE_REGISTER.md` (46 cue / 32 aktif / 3 WebAudio / 0 rekaman)
  - `docs/production/VOICE_OVER_SCRIPT_ID.md` (naskah lengkap 46 cue + peta 9 cue lama)
  - `docs/production/SNAPSHOT_POLICY.md` (`v7`)
  - `docs/production/OFFLINE_DISTRIBUTION.md` (`Smart_Greenhouse_IoT_Premium_Offline.{html,zip}`, exact SHA-256)
  - `docs/production/03_ASSET_REGISTER_P0_P1_P2.md` & `docs/production/ASSET_REGISTER.json` (registrasi 16 aset studio 3D `ITM-001..016` dengan SHA-256)
  - `docs/production/CURRENT_STATUS.md`, `docs/production/CHECKPOINT_REGISTRY.md`, `docs/production/CHECKPOINT_REGISTRY.json`
- **Bukti `evidence/checkpoints/CP05-R1/`:**
  - `REPORT.md`, `TEST_RESULTS.json`, `CHANGED_FILES.md`, `KNOWN_ISSUES.md`
  - `logs/01_unit_test.log` s.d. `logs/12_static_and_integrity.log`
  - `screenshots/before/` (`23836f5`), `screenshots/before_ghs_sup_006/` (`1ce941d`, 20 PNG), `screenshots/after/` (`fb08c40`, 21 PNG)
  - `CP05-R1_walkthrough_S00_S13.mp4` (`3.27 MB`)
  - `CHECKPOINT_REPORTS/CP05-R1-LEARNING-ALIGNMENT-2026-12-13.md`
