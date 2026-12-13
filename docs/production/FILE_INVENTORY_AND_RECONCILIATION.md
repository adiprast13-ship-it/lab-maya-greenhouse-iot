# FILE INVENTORY & DOCUMENT RECONCILIATION — GHS-001 (CP05-R1 / GHS-SUP-006 §3)

**Project:** Lab Maya Smart Greenhouse IoT (`GHS-001`)  
**Workspace:** `/Volumes/ADI/Lab Maya Greenhouse`  
**Branch:** `pilot/ghs-001`  
**Mandate:** `GHS-SUP-006` §3 (Audit & Rekonsiliasi File)  
**Policy:** Zero destructive deletion of user files or approved archives (`CP00`–`CP05`). Inactive legacy assets are already safely isolated in `docs/archive/legacy_pilot_public_assets/` and untracked Owner starter/addendum folders remain untouched.

---

## 1. Single Source of Truth (Sumber Kebenaran Tunggal Produksi)

| Domain | Sumber Kebenaran Aktif (Canonical) | Dokumen Terdahulu yang Digantikan / Diselaraskan |
|---|---|---|
| **Visi, Scope, 6 Misi, 28 Scene (`S00`–`S27`), Rubrik 100 Poin** | [MASTER_PRODUCTION_BLUEPRINT_v1.0.md](file:///Volumes/ADI/Lab%20Maya%20Greenhouse/docs/MASTER_PRODUCTION_BLUEPRINT_v1.0.md) | `01_MANDAT_PRODUKSI.md`, `04_GRANDPLAN_CHECKPOINTS.md`, `Greenhouse_IoT_Starter_v0.1/` (9 scene lama) |
| **Standar Pembelajaran & Transformasi Produk** | [MASTER_LEARNING_STANDARD.md](file:///Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/MASTER_LEARNING_STANDARD.md) (selaras `GHS-SUP-005` & `GHS-SUP-006`) | `Materi_Greenhouse_IoT_Sekolah.docx` (referensi awal), `Greenhouse_IoT_Starter_v0.1/` |
| **Master Visual Terkunci** | [CP02_MASTER_VISUAL_LOCK_OPTION_D.md](file:///Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/CP02_MASTER_VISUAL_LOCK_OPTION_D.md) (Opsi D) | `PAPAN_VISUAL_PEMBUKA.png`, `docs/production/concepts/concept_A/B/C*` |
| **Status Checkpoint & Gate Terkini** | [CURRENT_STATUS.md](file:///Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/CURRENT_STATUS.md) & [CHECKPOINT_REGISTRY.json](file:///Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/CHECKPOINT_REGISTRY.json) | Laporan parsial terdahulu (`Audit_Produksi_GHS-001_1cc8703/`) |
| **Naskah Voice-Over & Cue Register** | [AUDIO_CUE_REGISTER.md](file:///Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/AUDIO_CUE_REGISTER.md) & [VOICE_OVER_SCRIPT_ID.md](file:///Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/VOICE_OVER_SCRIPT_ID.md) (**46 cue**: `S00`, `S01`, `MAT-01..18`, `S03-LOBBY`, `S03..S27`) | `01_NASKAH_DUBBING_ADI.md` (9 file lama `S01–S09`) |
| **Rubrik & Matriks Asesmen** | [ASSESSMENT_RUBRIC.md](file:///Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/ASSESSMENT_RUBRIC.md) & [ASSESSMENT_MATRIX.md](file:///Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/ASSESSMENT_MATRIX.md) (`10/20/15/30/20/5 = 100`) | Skema 10-poin pilot awal di `Starter v0.1` |
| **Aset Aktif & Lisensi** | [ASSET_REGISTER.json](file:///Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/ASSET_REGISTER.json) & [03_ASSET_REGISTER_P0_P1_P2.md](file:///Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/03_ASSET_REGISTER_P0_P1_P2.md) | `00_ASET_UNDUH_DAN_BUAT.md` |
| **Distribusi Offline Pengguna** | [OFFLINE_DISTRIBUTION.md](file:///Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/OFFLINE_DISTRIBUTION.md) + `app/scripts/package_offline.mjs` | Preview server Vite manual saja (`localhost:4173`) |

---

## 2. Klasifikasi Lengkap File & Direktori (`/Volumes/ADI/Lab Maya Greenhouse`)

Status klasifikasi sesuai `GHS-SUP-006 §3`: `ACTIVE` | `REFERENCE` | `LEGACY` | `DUPLICATE` | `GENERATED` | `UNUSED` | `SENSITIVE` | `UNKNOWN`.

### A. Kode Sumber & Aset Aplikasi (`app/`)

| Path | Kelas | Pemeriksaan Penggunaan (Statis / Dinamis) | Keterangan |
|---|---|---|---|
| `app/index.html` | **ACTIVE** | Entry template Vite (`S00`–`S13`, full-bleed Cover, 18-slide Materi, Workspace) | Sumber build produksi |
| `app/vite.config.js` | **ACTIVE** | Build plugin `offlineSingleFilePlugin()` (IIFE + inline CSS/JS/WebP/WAV + SHA-256 CSP) | Menghasilkan single-file Safari-safe |
| `app/package.json`, `app/package-lock.json` | **ACTIVE** | Manifest dependensi (`three`, `vite`, `playwright`) | Biaya Rp0 |
| `app/src/main.js` | **ACTIVE** | Controller UI utama, audio cues, fullscreen, modal, 3D sync | `0` `innerHTML`, QA hook build-gated |
| `app/src/styles.css` | **ACTIVE** | Full-bleed Cover, 16:9 Materi `MAT-01..18`, Workspace zero-scroll, reduced-motion | Di-inline ke `<style>` saat build |
| `app/src/audio/audioManager.js` | **ACTIVE** | Multi-channel audio manager (VO slot CP10, ambience ducking, SFX, WebAudio chimes) | Zero 404 di `file://` |
| `app/src/core/audio/voiceOverCatalog.js` | **ACTIVE** | 32 cue runtime (`S00`, `S01`, `MAT-01..18`, `S03_LOBBY`, `S03_EXPLORE`, `S04..S13`) + 3 feedback cues | Semua `PENDING_OWNER_RECORDING` |
| `app/src/core/learning/materiCatalog.js` | **ACTIVE** | 18 slide visual (`MAT-01..MAT-18`), 5 bab, 16 aset studio 3D PBR WebP + diagram SVG aman DOM + 2 mini-sim (`MAT-08`, `MAT-13`) | `0` `.innerHTML` eksekusi |
| `app/src/core/simulation/greenhouseStore.js` | **ACTIVE** | Single Source of Truth store (`State 0–2`, M1–M3, snapshot schema v7 validator) | `controller.mode === 'NONE'` (CP06 terkunci) |
| `app/src/core/simulation/flowModel.js`, `moistureModel.js` | **ACTIVE** | Derivasi aliran air tunggal & model kelembapan deterministik | Dipakai M1–M3 |
| `app/src/core/clock/virtualClock.js` | **ACTIVE** | Jam simulasi monotonik 1 detik logis | Pause/resume/accelerate deterministik |
| `app/src/core/hardware/{hardwareCatalog,sensorModel,wiringGraph}.js` | **ACTIVE** | Katalog M2 (tanpa spoiler distraktor), model ADC/kalibrasi, graf topologi 10 kabel | Diuji di `cp04_hardware.test.js` |
| `app/src/core/iot/{virtualMqttBroker,dashboardModel}.js` | **ACTIVE** | Virtual broker `mqtt://lab-broker` offline + provenance dashboard QA19 | Diuji di `cp05_iot_mqtt.test.js` |
| `app/src/core/storage/localSession.js` | **ACTIVE** | Persistensi `localStorage` offline (`SNAPSHOT_SCHEMA_VERSION = 7`) | Menolak snapshot lama v1–v6 secara deterministik |
| `app/src/scene/{GreenhouseScene,assetFactory,pbrTextures}.js` | **ACTIVE** | Dunia 3D Option D (melons, daun palmate, tangki, pompa, sakelar, hardware CP04) | WebGL + fallback 2D |
| `app/src/state/pilotState.js`, `app/src/config/denah3d.json` | **ACTIVE** | Kurva kamera masuk pintu C2 & koordinat denah 5,8 m × 8,4 m | Dipakai `GreenhouseScene.js` & `main.js` |
| `app/src/ui/{componentIcons,iotMonitorStage,wiringBoard}.js` | **ACTIVE** | Peta tunggal 16 aset studio 3D WebP (`ITEM_ASSET_MAP`) untuk `S02`/`S03`/`S06`/`S07`/`S08`, inspektor MQTT + animasi aliran paket, papan wiring SVG | `0` `.innerHTML` eksekusi |
| `app/public/assets/items/item_*.webp` (16 file, total `283.0 KB`) | **ACTIVE** | 16 aset studio 3D PBR beresolusi tinggi (`item_greenhouse_exterior`, `item_melon_plant`, `item_soil_states`, `item_manual_switch`, `item_capacitive_sensor`, `item_water_pump_12v`, `item_water_tank`, `item_drip_hose`, `item_esp32_devkit`, `item_mosfet_driver`, `item_power_supply`, `item_control_box`, `item_rgb_lamp`, `item_decor_buzzer`, `item_iot_mqtt_hub`, `item_smart_greenhouse_scaled`) | Di-inline 1× (terdeduplikasi) base64 ke standalone HTML |
| `app/public/assets/bg_greenhouse_exterior_v002.webp` | **ACTIVE** | Dipakai di Cover `S00`, loading overlay, & fallback 2D lobi (`117 KB`) | Di-inline base64 ke standalone HTML |
| `app/public/assets/bg_greenhouse_master_v002.webp` | **ACTIVE** | Dipakai di fallback 2D interior (`190 KB`) | Di-inline base64 ke standalone HTML |
| `app/public/assets/bg_bed_a_closeup_v002.webp` | **ACTIVE** | Dipakai di fallback 2D `S04`/`S10` (`200 KB`) | Di-inline base64 ke standalone HTML |
| `app/public/assets/click_kenney_cc0.wav` | **ACTIVE** | SFX klik CC0 (`16 KB`), dipakai `audioManager.js` | Di-inline base64 ke standalone HTML |
| `app/public/assets/warp_accent_artisticdude_cc0.wav` | **ACTIVE** | SFX transisi pintu CC0 (`52 KB`), dipakai `audioManager.js` | Di-inline base64 ke standalone HTML |
| `app/public/assets/bgm_exploration_kauffman_cc0.m4a` | **ACTIVE** | BGM opsional CC0 (`1.3 MB`), lazy-loaded hanya saat unmuted over HTTP | Sengaja tidak di-inline ke file:// agar ukuran tetap ~2 MB & 0 error 404 |
| `app/scripts/package_offline.mjs` | **ACTIVE** | Packager distribusi `Smart_Greenhouse_IoT_Premium_Offline.{html,zip}` + validator integritas | Dijalankan via `npm run package:offline` |
| `app/scripts/render_*.mjs` (termasuk `render_all_lab_item_assets.mjs`) | **REFERENCE** | Skrip generator aset visual Opsi D (`CP02` & `v002`) dan studio renderer 16 aset item 3D PBR WebP (`Rp0`) | Dipertahankan untuk reproduksibilitas |
| `app/tests/unit/*.test.js` (6 file) | **ACTIVE** | Suite unit test otomatis (31 test) | Dijalankan pada setiap gate |
| `app/tests/e2e/{cp03,cp03_qa_hooks,cp04,cp05,cp05_r1,offline_file_launch,harness,record_*}.mjs` | **ACTIVE** | Suite E2E & perekam video walkthrough Playwright | Diuji pada build produksi terbaru |
| `app/tests/e2e/{cp02,pilot}.test.mjs` | **LEGACY** | Tes historis fase awal pilot (`CP02`/pilot lama) | Disimpan utuh untuk riwayat, digantikan suite CP03–CP05-R1 |
| `app/dist/` | **GENERATED** | Output build Vite (`app/dist/index.html`, gitignored) | Dibangun ulang dari source |
| `app/node_modules/` | **GENERATED** | Dependensi npm lokal (gitignored, tidak masuk paket user) | Tidak pernah didistribusikan ke siswa |

### B. Output Distribusi Pengguna (Generated — Gitignored)

| Path | Kelas | Keterangan |
|---|---|---|
| `Smart_Greenhouse_IoT_Premium_Offline.html` | **GENERATED** | Deliverable utama HTML mandiri (**`2.39 MB`**, `2.505.843` byte) hasil `npm run package:offline`, siap klik ganda Safari/Chrome/Edge/Firefox dengan 16 aset studio 3D + 3 master Opsi D tertanam |
| `Smart_Greenhouse_IoT_Premium_Offline.zip` | **GENERATED** | Deliverable alternatif ZIP bersih deterministik (**`1.40 MB`**, `1.472.559` byte) berisi HTML mandiri + panduan + launcher lokal + `SHA256SUMS.txt` |
| `releases/CP05-R1/` | **GENERATED** | Staging direktori pemaketan bersih (gitignored) |

### C. Dokumentasi Produksi & Arsip (`docs/`, `evidence/`, `CHECKPOINT_REPORTS/`)

| Path | Kelas | Keterangan |
|---|---|---|
| `docs/MASTER_PRODUCTION_BLUEPRINT_v1.0.md` | **ACTIVE** | Dokumen induk produksi terkunci |
| `docs/production/*.md` & `*.json` | **ACTIVE** | Registri, standar pembelajaran, kontrak scene, naskah VO, matriks perbandingan, spesifikasi CP06, ancaman runtime |
| `docs/production/master_visual_D/*_v002.webp`, `docs/production/assets_items_v1/{item_*.webp,ALL_16_ITEMS_PROOF_SHEET.png}` | **REFERENCE** | Master visual sumber Opsi D & 16 aset studio 3D PBR item + contact sheet bukti 4×4 yang disinkronkan ke `app/public/assets/` |
| `docs/production/master_visual_D/*_v001.*`, `docs/production/concepts/*` | **LEGACY** | Konsep perbandingan CP02 A/B/C/D & iterasi v001 (arsip persetujuan historis) |
| `docs/archive/legacy_pilot_public_assets/` | **LEGACY** | Aset pilot awal (`POSTER_FALLBACK`, `THUMBNAIL`, `v001`, `melon_cantaloupe_cc0.glb`) sudah diarsipkan aman di luar `app/public/` |
| `evidence/checkpoints/CP00` .. `CP05` | **REFERENCE** | Arsip bukti checkpoint yang sudah disetujui/diaudit (**IMMUTABLE — `ARCHIVE_DIRTY=0`**) |
| `evidence/checkpoints/CP05-R1/` | **ACTIVE** | Bukti aktif transformasi `CP05-R1` (screenshot before/after, video walkthrough, log, audit Codex) |
| `CHECKPOINT_REPORTS/` | **REFERENCE** | Cermin ringkasan laporan checkpoint untuk tinjauan Owner/Codex |

### D. Berkas Awal Owner di Root Workspace (Untracked — Tidak Diubah / Tidak Dihapus)

| Path | Kelas | Keterangan |
|---|---|---|
| `00_BACA_DULU.md`, `00_ASET_UNDUH_DAN_BUAT.md`, `00_ROSTER_DAN_HANDOFF.md`, `01_MANDAT_PRODUKSI.md`, `02_ROUTING_MODEL_AGY.md`, `03_SKILL_PLUGIN_MANIFEST.md`, `04_GRANDPLAN_CHECKPOINTS.md` | **LEGACY / REFERENCE** | Dokumen paket Starter v0.1 awal Owner — dipertahankan utuh (untracked), digantikan oleh `MASTER_PRODUCTION_BLUEPRINT_v1.0.md` & `GHS-SUP-005/006` |
| `01_NASKAH_DUBBING_ADI.md` | **LEGACY / REFERENCE** | Naskah dubbing 9-cue awal Owner — direkonsiliasi lengkap ke `docs/production/VOICE_OVER_SCRIPT_ID.md` (46 cue) tanpa menghapus file asli |
| `Greenhouse_IoT_Starter_v0.1/`, `Greenhouse_IoT_Starter_v0.1.zip` | **LEGACY / DUPLICATE** | Paket starter awal v0.1 (untracked, tidak dipakai runtime) |
| `Addendum_Greenhouse_IoT_v0.2/`, `Greenhouse_IoT_Addendum_v0.2.zip` | **REFERENCE / DUPLICATE** | Sumber aset CC0 (`click`, `warp`, `bgm`) yang aset aktifnya sudah disalin ke `app/public/assets/` |
| `Audit_Produksi_GHS-001_1cc8703/`, `Audit_Produksi_GHS-001_1cc8703.zip`, `Greenhouse_IoT_Review_CP01_CP02_2aaa568.zip` | **LEGACY** | Bundel arsip tinjauan historis CP01–CP03 |
| `Materi_Greenhouse_IoT_Sekolah.docx`, `PAPAN_VISUAL_PEMBUKA.png` | **REFERENCE** | Referensi pedagogi & komposisi awal Owner (tetap utuh) |
| `.DS_Store` | **UNUSED** | Metadata Finder macOS (gitignored, dikecualikan dari ZIP rilis) |

### E. Pemeriksaan `SENSITIVE` & `UNKNOWN`

- **SENSITIVE:** `0` file kredensial, `.env`, API key, token, data pribadi siswa aktual, atau rekaman pribadi Owner ditemukan di area tracked maupun paket distribusi.
- **UNKNOWN:** `0` file tidak teridentifikasi.

---

## 3. Rekonsiliasi 7 Konflik Dokumen (`GHS-SUP-006 §3`)

| No | Konflik | Keputusan Rekonsiliasi |
|---|---|---|
| 1 | **Starter v0.1 / Addendum v0.2 vs Master Blueprint v1.0** | `MASTER_PRODUCTION_BLUEPRINT_v1.0.md` ditetapkan sebagai acuan utama; aset CC0 & tombol START glassy dari Addendum v0.2 dipertahankan. |
| 2 | **Blueprint v1.0 vs Mandat `GHS-SUP-005` & `GHS-SUP-006`** | Selaras: Blueprint mengunci 6 Misi, 28 Scene (`S00`–`S27`), Opsi D, & rubrik 100 poin; `GHS-SUP-005`/`006` memperkaya `S02` dengan 18 materi visual (`MAT-01..MAT-18`), full-bleed Cover, audio engine multi-kanal, & paket offline mandiri tanpa mengubah ID scene atau bobot rubrik. |
| 3 | **Storyboard Lama (9 Scene) vs Storyboard Baru (28 Scene)** | 28 scene (`S00`–`S27`) dikunci; storyboard 9 scene diarsipkan sebagai `LEGACY`. |
| 4 | **Rubrik Lama Pilot vs Rubrik Baru 100 Poin** | Rubrik `10/20/15/30/20/5 = 100` (`ASSESSMENT_RUBRIC.md`) dikunci; pemisahan skor otomatis vs `REVIEW_REQUIRED` dipertahankan. |
| 5 | **Naskah Dubbing Lama (`01_NASKAH_DUBBING_ADI.md`, 9 file) vs 28 Scene + 18 Materi** | Direkonsiliasi penuh menjadi **46 cue** terstruktur (`MATERI`, `INSTRUKSI_PRAKTIK`, `FEEDBACK`, `EVALUASI`) di `AUDIO_CUE_REGISTER.md` & `VOICE_OVER_SCRIPT_ID.md`, dengan pemetaan eksplisit dari 9 cue lama ke ID baru. |
| 6 | **Konflik Scope Bed B (`S24` / `CP12`) Wajib vs Opsional (`CNF-001`)** | Dicatat transparan sebagai keputusan Owner di Gate `CP05-R1`; `CP12` tetap `LOCKED`. |
| 7 | **Identitas Kelas pada Sampul (`GHS-SUP-006 §6`)** | Sampul memakai **`Koding dan Kecerdasan Artifisial — Fase F`** sesuai dokumen CP BSKAP 2025 tanpa mencantumkan label "Kelas XII" yang belum disetujui. |
