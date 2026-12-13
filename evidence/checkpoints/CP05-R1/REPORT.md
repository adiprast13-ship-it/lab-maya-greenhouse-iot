# Laporan Checkpoint `CP05-R1` — Product Transformation & Learning Experience Alignment (`GHS-SUP-005` + `GHS-SUP-006`)

- **Proyek:** Lab Maya Smart Greenhouse IoT (`GHS-001`)
- **Mandat:** `GHS-SUP-005` Rev 1.0 + `GHS-SUP-006` (*Mandat Transformasi Produk Lab Maya Smart Greenhouse IoT*) + Umpan Balik Langsung Owner (16 aset studio 3D untuk seluruh item Lab Maya)
- **Branch:** `pilot/ghs-001`
- **Baseline Sebelumnya (`CP05`):** Kode `23836f5` (`app v0.5.0`) / Bukti `8a48a03` *(dipertahankan utuh)*
- **Iterasi Awal `CP05-R1`:** `4080e0b` → `85a2559` → `1ce941d` (`app v0.5.1`, Codex `APPROVE_WITH_NOTES`, `0` S0–S2)
- **Revisi Kode `CP05-R1 / GHS-SUP-006` Diuji (Immutable App Code):** `fb08c40` (`fb08c4014dd90ff187c2577f2ea34edfdba2ccf6`) — `app v0.5.2` *(test-helper commit `b19a157`, `0` perubahan `app/src/`)*
- **Tanggal Eksekusi:** `2026-12-13` (WIB)
- **Biaya Aktual:** **Rp0** (`0` request jaringan eksternal, 100% offline mandiri)
- **Status Gate:** **`READY_FOR_OWNER_APPROVAL`** *(AGY 12/12 PASS + Codex Independent Delta Re-Audit **`APPROVE_WITH_NOTES`** pada `56c52a9`, **`0` S0, `0` S1, `0` S2**; **STOP sebelum `CP06`** — `CP06`–`CP15` tetap `LOCKED`)*

---

## 1. Deliverable Utama Siap Uji Owner (`GHS-SUP-006 §14, §18`)

| Deliverable | Lokasi Absolut (`/Volumes/ADI/Lab Maya Greenhouse/...`) | Ukuran | SHA-256 |
|---|---|---:|---|
| **1. Aplikasi Offline HTML Mandiri (Klik Ganda)** | `/Volumes/ADI/Lab Maya Greenhouse/Smart_Greenhouse_IoT_Premium_Offline.html` | **`2.39 MB`** (`2.505.843` B) | `0125ff9366402e10b05edb5e554655a55b90100a19dc70e1e758e36a41a4bf8a` |
| **2. Paket Offline ZIP Alternatif (User-Only, Reproducible)** | `/Volumes/ADI/Lab Maya Greenhouse/Smart_Greenhouse_IoT_Premium_Offline.zip` | **`1.40 MB`** (`1.472.559` B) | `ed88e8361a67f2d084bb126f8c8fa7026352593a2fe69c2ac34a606fbe326449` |
| **3. Lembar Bukti 16 Aset Item Studio 3D PBR** | `/Volumes/ADI/Lab Maya Greenhouse/docs/production/assets_items_v1/ALL_16_ITEMS_PROOF_SHEET.png` | `16` WebP (`283.0 KB` total) | Lihat `docs/production/ASSET_REGISTER.json` |
| **4. Video Walkthrough End-to-End (`S00`–`S13`)** | `/Volumes/ADI/Lab Maya Greenhouse/evidence/checkpoints/CP05-R1/CP05-R1_walkthrough_S00_S13.mp4` | **`3.27 MB`** (`3.428.775` B) | Direkam langsung dari `file://.../Smart_Greenhouse_IoT_Premium_Offline.html` |

---

## 2. Pemisahan Jujur Indikator Progres (`GHS-SUP-005 §74` & `GHS-SUP-006 §19`)

> **Catatan Kejujuran:** `14/28` scene aktif **BUKAN** berarti `50%` kesiapan rilis akhir. Seluruh dimensi diukur terpisah dengan bukti aktual:

| Indikator Progres | Capaian Aktual Terukur | Metode Pengukuran & Bukti |
|---|---|---|
| **Scene Praktik/Materi Aktif** | **`14/28` scene (`S00`–`S13`) + `18` slide Materi visual (`MAT-01..MAT-18`)** | Terverifikasi E2E penuh (`06`–`10` logs + video MP4 `11`); `S14`–`S27` tetap `LOCKED`. |
| **Checkpoint Disetujui Owner** | **`5` checkpoint (`CP00` PASS, `CP01`, `CP02`, `CP03-R1`, `CP04` APPROVED)** | `CP05` & `CP05-R1` menunggu Owner Approval; `CP06`–`CP15` `LOCKED`. |
| **Bobot Rubrik Aktif** | **`45/100` poin aktif (`39` otomatis M1–M3 + `6` `REVIEW_REQUIRED` M1)** | `55/100` poin (M4 `30`, M5 `20`, M6 `5`) tetap `LOCKED`. |
| **Aset Grafis (`CP09`)** | **3 Master Visual Opsi D `v002` + `16` Aset Item Studio 3D PBR WebP aktif (`ITM-001..016`, `283.0 KB`) tertanam terdeduplikasi di HTML; produksi aset final massal `CP09` (karakter/scene `S14`–`S27`) masih `LOCKED` (`0%` CP09)** | `ASSET_REGISTER.json`, `03_ASSET_REGISTER_P0_P1_P2.md`, `ALL_16_ITEMS_PROOF_SHEET.png`. |
| **Status Audio & Dubbing (`CP10`)** | **`46/46` cue di register & naskah terekonsiliasi (`S00`, `S01`, `MAT-01..MAT-18`, `S03-LOBBY`, `S03..S27`); `32` cue VO runtime aktif + `3` WebAudio feedback cues di `voiceOverCatalog.js`; `0/46` rekaman asli Owner terintegrasi (`PENDING_OWNER_RECORDING`)** | `AUDIO_CUE_REGISTER.md`, `VOICE_OVER_SCRIPT_ID.md`, `audioManager.js`; nol TTS/clone. |
| **Kesiapan Pedagogis (`S00`–`S13`)** | **Selaras `GHS-SUP-005` + `GHS-SUP-006` + benchmark langsung HACCP & Coffeepreneur untuk cakupan `S00`–`S13`** | `PRODUCT_COMPARISON_MATRIX.md`, `FILE_INVENTORY_AND_RECONCILIATION.md`, `LEARNING_ALIGNMENT_MATRIX.md`, `SCENE_LEARNING_CONTRACTS.md`; **uji siswa/guru nyata: `NOT_RUN`**. |
| **Kesiapan Rilis (`CP14`–`CP15`)** | **BELUM SIAP RILIS (`0%` CP14/CP15)** | Masih memerlukan `CP06`–`CP15`, rekaman dubbing Owner, & uji perangkat fisik sekolah Core i3 8 GB. |

---

## 3. Ringkasan Transformasi `CP05-R1 / GHS-SUP-006` (`1ce941d` → `fb08c40`)

1. **Inspeksi Langsung Read-Only Benchmark (`/Volumes/ADI`):** Menjalankan dan menginspeksi langsung **Lab Maya Coffeepreneur** (`cofeepreneur-spa.html`, `0` error, `768/768` zero scroll, WebGL2) dan **Lab Maya HACCP** (`index.html`, `0` error, `1365.34×768` stage 16:9, HUD 4 tombol, multi-kanal `audio.js`) tanpa memodifikasi keduanya (`HACCP_DIRTY=0`). Matriks perbandingan lengkap: `docs/production/PRODUCT_COMPARISON_MATRIX.md`.
2. **Audit & Rekonsiliasi File:** Inventarisasi klasifikasi `ACTIVE | REFERENCE | LEGACY | DUPLICATE | GENERATED | UNUSED | SENSITIVE | UNKNOWN` + rekonsiliasi 7 konflik dokumen pada `docs/production/FILE_INVENTORY_AND_RECONCILIATION.md`.
3. **Transformasi Sampul (`S00`):** Full-bleed 16:9 Master Visual Opsi D dengan emblem judul bersih (`SMART GREENHOUSE IoT` / `From Manual Farming to Smart Farming` / `Koding dan Kecerdasan Artifisial — Fase F`), tombol kanan-atas `Suara` & `Layar Penuh`, serta CTA `Mulai Lab Maya`, `Panduan`, dan `Pustaka`.
4. **Transformasi Materi (`S02` — 18 Slide Visual `MAT-01..MAT-18`) + 16 Aset Studio 3D PBR Item:**
   - Merender **16 aset studio 3D PBR WebP** (`app/scripts/render_all_lab_item_assets.mjs`, Rp0) untuk seluruh item Lab Maya, diverifikasi via lembar bukti 4×4 (`ALL_16_ITEMS_PROOF_SHEET.png`) dan disematkan terdeduplikasi via `ITEM_ASSET_MAP` (`componentIcons.js`, `decoding="sync"`).
   - 18 slide satu-konsep dalam 5 bab + progress bar 18 segmen + navigasi keyboard `←/→` + 2 mini-simulator interaktif (`MAT-08` Kalibrasi ADC & `MAT-13` Histeresis) + penegakan `materiVisited` 18/18 pada snapshot schema **`v7`**.
   - 16 aset studio 3D yang sama tampil konsisten pada `S03` Detail Zona, `S06` Kartu IPO, `S07` Workshop (8 item, nol spoiler distraktor), dan `S08` Baki Instalasi (6 item).
5. **Perbaikan Interaksi, Animasi Engine, & Zero-Clipping (`S04`–`S13`):**
   - Menutup bug pemotongan tombol skenario `S04` pada `1366×768` (meter kualitatif Bed A tanpa `%` sebelum sensor terpasang, meter tangki, tombol skenario 2 kolom — lulus uji geometri zero-clip).
   - Menambahkan animasi paket `PUB ●→` / `SUB ●→` / `BLOK ✕` pada `S12`–`S13`, kabel berenergi pada `S09`, tombol `Layar Penuh`, serta modal `Daftar Pustaka`.
6. **Audio Multi-Kanal Standar HACCP:** `AudioManager` dengan kontrol `↻ Ulangi`, `⏭ Lewati`, `Suara`, auto-stop antar scene/slide, ambience ducking, dan WebAudio chimes (`FB-SUCCESS`, `FB-ERROR`, `FB-MISSION-COMPLETE`), `0` galat 404 saat unmute di `file://`, serta 46 cue naskah terekonsiliasi (`0/46` rekaman Owner, nol TTS/clone).
7. **Pemaketan Offline Mandiri (`app/scripts/package_offline.mjs`):** Menghasilkan `Smart_Greenhouse_IoT_Premium_Offline.html` (`2.39 MB`, hash kriptografis exact `script-src 'self' 'sha256-xAT9rHtiqrLfCN5E3KvHkcxOvv5ixKr4AaYN3PzJrBk='`) & `Smart_Greenhouse_IoT_Premium_Offline.zip` (`1.40 MB`, `1.472.559` B, 5 file bersih + `SHA256SUMS.txt`, **100% reproducible byte-identik** via `TZ=UTC` + normalized `mtime` + `zip -X`).

---

## 4. Bukti Pengujian Builder Self-Test (AGY — `fb08c40`, 12/12 `exit=0`)

| # | Pengujian | Perintah Aktual | Exit | Hasil Aktual (Verbatim Log) | Bukti Log |
|---|---|---|---:|---|---|
| 1 | Unit & Store Integrity (`CP03-R1`–`CP05-R1`, Schema `v7`) | `cd app && npm run test:unit` | `0` | **PASS (`31/31` tes, `106.199167 ms`)** | `logs/01_unit_test.log` |
| 2 | Build QA (`VITE_ENABLE_QA_HOOK=true`) | `cd app && npm run build:qa` | `0` | **PASS (`26` modul, `688 ms`)** | `logs/02_build_qa.log` |
| 3 | E2E QA Lifecycle & GPU Disposal | `TEST_PORT=4174 npm run test:e2e:qa` | `0` | **PASS** (`478 geometries / 20 textures → 0 / 0`, `rebuiltOk: true`) | `logs/03_e2e_qa_hooks.log` |
| 4 | Production Student Build (IIFE + Embedded Assets + SHA-256 CSP) | `cd app && npm run build` | `0` | **PASS** (`26` modul, `642 ms`, CSS `36.21 kB`, JS IIFE `774.74 kB` / `210.88 kB` gzip, `0` warning) | `logs/04_build_prod.log` |
| 5 | Dual Standalone Offline Packager (HTML + Reproducible ZIP) | `cd app && npm run package:offline` (2× run beruntun identik) | `0` | **PASS (`PACKAGED_VERIFIED`, `REPRODUCIBLE_ZIP_MATCH=EXACT_BYTE_IDENTICAL`)** — HTML `2.39 MB` (`2.505.843` B) + ZIP `1.40 MB` (`1.472.559` B, SHA-256 `ed88e836...`, 5 file bersih) | `logs/05_package_offline.log` |
| 6 | **`CP05-R1` Full Multi-Viewport E2E (`S00`–`S13` + 18 Materi + 16 3D Assets + S04 Zero-Clip)** | `TEST_PORT=4175 EVIDENCE_DIR=../evidence/checkpoints/CP05-R1 npm run test:e2e:cp05r1` | `0` | **PASS** — `1366×768`, `1280×720`, `1920×1080` (`32/32` langkah masing-masing, **`0` vertical/horizontal overflow**, zero-clipping S04, 16 aset 3D termuat) + mobile `360×800` `0` horizontal overflow + 21 PNG `after/` | `logs/06_e2e_cp05_r1.log` |
| 7 | Regresi E2E `CP05` (`S11`–`S13`) | `TEST_PORT=4176 ... npm run test:e2e:cp05` | `0` | **PASS** (`publishedCountFinal: 14`, `dashReceivedFinal: 6`, `qa19BrokerOnlyVerified: true`, `0` error) | `logs/07_e2e_cp05_regression.log` |
| 8 | Regresi E2E `CP04` (`S06`–`S10`) | `TEST_PORT=4177 ... npm run test:e2e:cp04` | `0` | **PASS** (`dryAdc: 2785`, `wetAdc: 1776`, `span: 1009`, `bedBIsolated: true`, `0` error) | `logs/08_e2e_cp04_regression.log` |
| 9 | Regresi E2E `CP03-R1` (`S00`–`S05`) | `TEST_PORT=4178 ... npm run test:e2e` | `0` | **PASS** (`productionMutableHookExposed: false`, `warpFrames: 17`, `entryCameraSpanZ: 13.4`, `minDoorDegAtCrossing: 95°`, `reducedMotionEntryMs: 162`, `harnessResilience: PASS`) | `logs/09_e2e_cp03_regression.log` |
| 10 | **Direct Single-File `file://` E2E (`Smart_Greenhouse_IoT_Premium_Offline.html`)** | `EVIDENCE_DIR=../evidence/checkpoints/CP05-R1 npm run test:e2e:offline-file` | `0` | **PASS** (`loneStandaloneHtmlVerified: true`, `webgl3dActiveOverFile: true`, `localStorageResumeOverFile: true`, unmuted audio `0` error, `M1=4`, `M2=20`, `M3=15`, `0` external req) | `logs/10_e2e_offline_file.log` |
| 11 | Walkthrough Video Recording (`S00`–`S13` dari `file://`) | `cd app && npm run record:walkthrough` | `0` | **PASS (`RECORDED`)** — `CP05-R1_walkthrough_S00_S13.mp4` (`3.27 MB`, `3.428.775` B) | `logs/11_walkthrough_video.log` |
| 12 | Static Security / CSP / Embedded Assets / Archive & Sibling Isolation + Fixture `14/14` | Node static check + `validate_fixture.py --all` | `0` | **PASS** — `DIST_QA_HOOK_MATCHES=0`, `SRC_EXEC_INNERHTML_MATCHES=0` (`3` komentar JSDoc), `S07_DISTRAKTOR_MATCHES=0`, `DIST_MODULE_SCRIPT_MATCHES=0`, `DIST_CROSSORIGIN_MATCHES=0`, `DIST_UNSAFE_INLINE_SCRIPT_MATCHES=0`, `DIST_SHA256_SCRIPT_CSP_MATCHES=1`, `EMBEDDED_WEBP_COUNT=22`, `ARCHIVE_DIRTY=0`, `HACCP_DIRTY=0`, Fixture `14/14` PASS | `logs/12_static_and_integrity.log` |

> **Pengujian yang Belum Dijalankan (`NOT_RUN`):** Linux runner E2E, perangkat fisik Windows Intel Core i3 8 GB, browser Firefox & Safari fisik otomatis, perangkat fisik Android/iPhone, uji coba kelas dengan siswa/guru nyata, serta fitur terkunci `CP06`–`CP15`.

---

## 5. Audit Independen Codex (`5da85d9` → `56c52a9` — **`APPROVE_WITH_NOTES`**)

- **Audit Awal `GHS-SUP-006` (`5da85d9`):** Codex memverifikasi lulus penuh kode aplikasi (`fb08c40`), unit `31/31`, build, CSP SHA-256 byte-for-byte, 16 item WebP, adversarial snapshot `v7`, audio governance, & `ffprobe` MP4 (`70,96 s`), dan memberi `HOLD_REWORK_REQUIRED` semata-mata pada 2 S2 distribusi/register (ZIP non-reproducible & SHA-256 `BG-002/004/005` belum di `ASSET_REGISTER.json`). Arsip verbatim: `evidence/checkpoints/CP05-R1/CODEX_CP05_R1_GHS_SUP_006_AUDIT_5da85d9.md`.
- **Delta Re-Audit Final (`56c52a9`):** **`APPROVE_WITH_NOTES`** (**`0` S0, `0` S1, `0` S2**). Codex secara independen memverifikasi: `git diff fb08c40..56c52a9 -- app/src/` kosong, `ARCHIVE_DIRTY=0`, `HACCP_DIRTY=0`, `31/31` unit PASS, build `26` modul (`645 ms`), 2× packaging berjeda 2 detik menghasilkan ZIP **100% byte-identik** (`cmp` exit 0, `1.472.559` B, SHA-256 `ed88e8361a67f2d084bb126f8c8fa7026352593a2fe69c2ac34a606fbe326449`), HTML `2.505.843` B (`0125ff93...`) + CSP SHA-256 cocok persis, **`19/19` aset WebP** (3 Master Opsi D + 16 Studio 3D Item) cocok antara register, disk, & data URI HTML (`0` mismatch), `unzip -l` 5 file + `SHA256SUMS.txt` OK, serta penutupan penuh `S2-1..S2-3` & `S3-1..S3-2`. E2E independen tercatat jujur `NOT_RUN / BLOCKED_SANDBOX_EPERM`. Laporan verbatim: `evidence/checkpoints/CP05-R1/CODEX_CP05_R1_GHS_SUP_006_AUDIT.md` & `CHECKPOINT_REPORTS/CP05-R1-CODEX-GHS-SUP-006-AUDIT-2026-12-13.md`.

---

## 6. Keputusan Eksplisit Owner di Gate `CP05-R1` (`GHS-SUP-005 §80` & `GHS-SUP-006 §19`)

1. **Pengesahan Standar Pembelajaran & Transformasi Produk (`MASTER_LEARNING_STANDARD.md` + 18 Slide Materi + 16 Aset Studio 3D Item).**
2. **Keputusan `CNF-001` (Status Bed B `S24` / `CP12`):** Wajib (World State 5) atau tetap Opsional?
3. **Keputusan `CNF-002` (Runtime `CP06` & Kuis Akhir `CP11`):** Konfirmasi **JavaScript ES Sandbox 100% offline** + status posisi Kuis Akhir CP11 terhadap rubrik `10/20/15/30/20/5 = 100`.
4. **Keputusan `CNF-003` (Register 46 Cue Voice-Over):** Pengesahan naskah **46 cue** (`AUDIO_CUE_REGISTER.md` & `VOICE_OVER_SCRIPT_ID.md`, `0/46` rekaman) untuk sesi rekaman asli Owner di `CP10`.
5. **Persetujuan Gate `CP05` + `CP05-R1` → Membuka `CP06` (*Algorithm & OOP Runtime*):** **STOP di Gate `CP05-R1` menunggu persetujuan Owner.**
