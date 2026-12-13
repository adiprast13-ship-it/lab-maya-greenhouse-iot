# Laporan Checkpoint `CP05-R1` — Learning Experience & Pedagogical Alignment (`GHS-SUP-005`)

- **Proyek:** Lab Maya Smart Greenhouse IoT (`GHS-001`)
- **Mandat:** `GHS-SUP-005` Rev 1.0 (`HOLD CP06 — LEARNING EXPERIENCE ALIGNMENT`)
- **Branch:** `pilot/ghs-001`
- **Baseline Sebelumnya (`CP05`):** Kode `23836f5` (`app v0.5.0`) / Bukti `8a48a03` *(tidak dihapus/dibatalkan)*
- **Revisi Kode `CP05-R1` Diuji (Immutable):** `85a2559` (`85a255979b5fcecf30be225531d3cf3b4aab932f`) — `app v0.5.1` *(memperluas `4080e0b` dengan dukungan buka langsung offline `file://` pada `app/dist/index.html` sesuai arahan Owner)*
- **Tanggal Eksekusi:** `2026-12-13` (WIB)
- **Biaya Aktual:** **Rp0** (`0` request jaringan eksternal, 100% offline termasuk buka langsung `file://`)
- **Status Gate:** **`READY_FOR_OWNER_APPROVAL`** *(AGY 10/10 PASS termasuk direct `file://` + Codex Delta Re-Audit **`APPROVE_WITH_NOTES`** pada `85a2559`, `0` S0–S2; STOP sebelum `CP06` — `CP06`–`CP15` tetap `LOCKED`)*

---

## 1. Pemisahan Jujur Indikator Progres (`GHS-SUP-005` §74)

> **Catatan Kejujuran:** `14/28` scene aktif **TIDAK** sama dengan `50%` kesiapan produk akhir. Seluruh indikator diukur secara terpisah berdasarkan bukti aktual:

| Indikator Progres | Capaian Aktual Terukur | Metode Pengukuran & Bukti |
|---|---|---|
| **Scene Praktik/Materi Aktif** | **`14/28` scene (`S00`–`S13`) + `6` subscene Materi (`S02-M1..M6`)** | Terverifikasi E2E browser penuh (`cp05_r1.test.mjs`, `cp05.test.mjs`, `cp04.test.mjs`, `cp03.test.mjs`); `S14`–`S27` tetap `LOCKED`. |
| **Checkpoint Disetujui Owner** | **`5` checkpoint (`CP00` PASS, `CP01`, `CP02`, `CP03-R1`, `CP04` APPROVED)** | `CP05` & `CP05-R1` menunggu Owner Approval; `CP06`–`CP15` `LOCKED`. |
| **Bobot Rubrik Aktif** | **`45/100` poin aktif (`39` otomatis M1–M3 + `6` `REVIEW_REQUIRED` M1)** | `55/100` poin (M4 `30`, M5 `20`, M6 `5`) tetap `LOCKED`. |
| **Aset Grafis Final (`CP09`)** | **Master 3D/2D Opsi D v002 + 6 Diagram SVG Materi + 8 Ikon SVG Perangkat aktif; produksi aset final massal `CP09` belum dimulai (`0%` CP09)** | `ASSET_REGISTER.json`; produksi aset final massal tetap terkunci di `CP09`. |
| **Status Audio & Dubbing (`CP10`)** | **`34/34` cue di register & naskah siap (`S00`, `S01`, `S02-M1..M6` [6], `S03-LOBBY`, `S03..S27` [25]); `20` cue aktif di katalog kode `voiceOverCatalog.js` (`18` tampil di UI `S02-M1..M6` & `S03`–`S13` + `2` terdaftar untuk `S00`/`S01`); `0/34` rekaman asli Owner terintegrasi (`PENDING_OWNER_RECORDING`)** | `AUDIO_CUE_REGISTER.md`, `VOICE_OVER_SCRIPT_ID.md`, `voiceOverCatalog.js`; nol TTS/clone. |
| **Kesiapan Pedagogis (`S00`–`S13`)** | **Selaras `GHS-SUP-005` untuk cakupan `S00`–`S13`** *(Materi 16 topik sebelum praktik, S07 bebas spoiler, 7-pertanyaan audit selesai, pemetaan verbatim BSKAP KKA 2025)* | `LEARNING_ALIGNMENT_MATRIX.md`, `SCENE_LEARNING_CONTRACTS.md`, `VISUAL_AUDIT_REPORT.md`; **uji coba fisik dengan siswa/guru nyata: `NOT_RUN`**. |
| **Kesiapan Rilis (`CP14`–`CP15`)** | **BELUM SIAP RILIS (`0%` CP14/CP15)** | Masih memerlukan `CP06`–`CP15` termasuk uji perangkat fisik Intel Core i3 8 GB & Owner Final Acceptance. |

---

## 2. Pekerjaan yang Benar-Benar Selesai, Berjalan, & Belum Dimulai (§74)

### A. Benar-Benar Selesai dalam Ruang Lingkup `CP05-R1`
1. **Inventarisasi & Konsolidasi 4 Benchmark:** Baseline kode `23836f5`, BSKAP KKA Fase F 2025 (ekstrak verbatim hlm. 16–17 & 46–48), `Lab_Maya_HACCP_K3` (read-only), `PourLatte-Replica` (read-only), dan *Ruang Murid Kemendikdasmen* (dengan keterbatasan akses dicatat jujur).
2. **Audit Visual & Pedagogis BEFORE (`23836f5`, 16 PNG) → Perbaikan (`4080e0b`) → Verifikasi AFTER (19 PNG):**
   - `GAP-01` CLOSED: 6 modul Materi visual SVG terpaginasi (`S02-M1..S02-M6`, 16 topik §7) dengan penegakan alur di store (`acceptBriefing()`) + snapshot schema v6 + tombol dock **Materi** untuk tinjau ulang tanpa reset progres.
   - `GAP-02a` CLOSED: Penghapusan total spoiler `"Distraktor"` pada `S07` (`Pencahayaan` & `Audio`, `S07_DISTRAKTOR_MATCHES=0`) sambil mempertahankan validasi penolakan item non-esensial.
   - `GAP-02b` CLOSED: Grid 2 kolom S07, solid `.panel-sticky-footer`, pemangkasan log S12 menjadi 4 paket terbaru agar disclaimer tak terpotong, dan `0` vertical page scroll di `1920×1080`, `1366×768`, `1280×720`.
   - `GAP-03` CLOSED: Bilah narasi subtitel `#vo-subtitle-bar` (`DUB-S02-M1..M6`, `DUB-S03-LOBBY`, `DUB-S03..S13`) tanpa tumpang tindih + tombol dock **Narasi** (`PENDING_OWNER_RECORDING`, nol TTS/clone).
   - `GAP-04` CLOSED: Indikator alur `#learning-stepper` pada `.top-bar` (`Materi → M1 → M2 → M3 → M4–M6 🔒`).
   - `GAP-05` CLOSED: 8 ikon SVG skematik perangkat keras dikenali secara visual (`componentIcons.js`) pada `S07` dan `S08`.
3. **Dokumentasi Produksi & Spesifikasi `CP06`:** **13 dokumen baru** (`MASTER_LEARNING_STANDARD.md`, `RUANG_MURID_BENCHMARK.md`, `LEARNING_ALIGNMENT_MATRIX.md`, `SCENE_LEARNING_CONTRACTS.md`, `VISUAL_AUDIT_REPORT.md`, `AUDIO_CUE_REGISTER.md`, `VOICE_OVER_SCRIPT_ID.md`, `ASSESSMENT_MATRIX.md`, `CP06_SPECIFICATION.md`, `RUNTIME_THREAT_MODEL.md`, `QA_REGISTRY.md`, `DEVICE_COMPATIBILITY.md`, `OFFLINE_DISTRIBUTION.md`) + pembaruan **`SNAPSHOT_POLICY.md` (v6)** di `docs/production/` (total 14 artefak dokumentasi standar/spesifikasi terkait `CP05-R1`).

4. **Dukungan Buka Langsung Offline `file://` (`85a2559`, Arahan Owner):** `vite.config.js` dikonfigurasi menghasilkan bundel klasik IIFE (`<script defer src="./assets/greenhouse-app-*.js">` + `<link rel="stylesheet" href="./assets/style-*.css">`, `0` `type="module"`, `0` `crossorigin`, CSP `script-src 'self'` tetap ketat), dibuktikan secara empiris lewat `offline_file_launch.test.mjs` (`file:///.../app/dist/index.html` langsung di Chrome nyata tanpa server: 3D WebGL + `localStorage` resume + `S00`–`S13` **PASS**, `0` error, `0` external req).

### B. Audit Independen Codex (Selesai — **`APPROVE_WITH_NOTES`** pada `85a2559`)
- Audit & Delta Re-Audit `4080e0b` (`CODEX_CP05_R1_REAUDIT_4080e0b.md`): **`APPROVE_WITH_NOTES`** (`0` S0–S2, `S2-01` & `S2-02` CLOSED).
- Delta Re-Audit `85a2559` (`CODEX_CP05_R1_REAUDIT_85a2559.md` pada `f573d1e`, `git diff 85a2559..HEAD -- app/ = 0`): **`APPROVE_WITH_NOTES`** — 5 file delta `4080e0b..85a2559` lulus tanpa regresi (`0` S0, `0` S1, `0` S2), `30/30` unit PASS, build IIFE `741.34 kB / 200.95 kB gzip` (`<script defer>`, `0` `type="module"`, `0` `crossorigin`, CSP `script-src 'self'` ketat, `0` `__GHS_CP03__`, `0` `innerHTML`, `0` `distraktor`), `12/12` JSON valid; E2E independen tercatat jujur sebagai `NOT_RUN / BLOCKED_SANDBOX_EPERM`.

### C. Belum Dimulai (Terkunci oleh Scope Lock)
- `CP06` (Algorithm & OOP Runtime `S14`–`S17`), `CP07` (Fault & Debugging `S18`–`S22`), `CP08` (Vertical Slice Bed A), `CP09` (Final Asset Production), `CP10` (Rekaman & Integrasi Dubbing Asli Owner), `CP11` (Assessment/Kuis/Report Export), `CP12` (Bed B sesuai keputusan Owner), `CP13`–`CP15`.

---

## 3. Bukti Pengujian Builder Self-Test (AGY — Revisi Immutable `85a2559`, 10/10 `exit=0`)

| # | Pengujian | Perintah Aktual | Exit | Hasil Aktual | Bukti Log |
|---|---|---|---:|---|---|
| 1 | Unit & Store Integrity (`CP03-R1`–`CP05-R1`) | `cd app && npm run test:unit` | `0` | **PASS (`30/30` tes, `105.73 ms` / `105.734833 ms`)** — termasuk 4 suite baru `cp05_r1_learning.test.js` | `logs/01_unit_test.stdout.log` |
| 2 | Build QA (`VITE_ENABLE_QA_HOOK=true`) | `cd app && npm run build:qa` | `0` | **PASS** | `logs/02_build_qa.stdout.log` |
| 3 | E2E QA Lifecycle & GPU Disposal | `TEST_PORT=4174 npm run test:e2e:qa` | `0` | **PASS** — `478 geometries / 20 textures → 0 / 0`, `rebuiltOk: true` | `logs/03_e2e_qa_hooks.stdout.log` |
| 4 | Production Student Build (`file://` IIFE) | `cd app && npm run build` | `0` | **PASS** — `26` modul, `dist/ = 3.5M`, `642 ms` (`greenhouse-app-*.js 741.34 kB / 200.95 kB gzip`, `0` warning Vite) | `logs/04_build_prod.stdout.log` |
| 5 | **`CP05-R1` Full Multi-Viewport E2E** | `TEST_PORT=4174 EVIDENCE_DIR=../evidence/checkpoints/CP05-R1 npm run test:e2e:cp05r1` | `0` | **PASS** — `1366×768` + `1280×720` + `1920×1080` (`20/20` langkah masing-masing, **`0` page vertical scroll**, **`0` horizontal overflow**, `12` workspace cues + `6` Materi cues, `0` S07 spoilers, `8+6` SVG icons) + mobile `360×800` `0` horizontal overflow | `logs/05_e2e_cp05_r1.stdout.log` |
| 6 | Regresi E2E `CP05` (`S11`–`S13`) | `TEST_PORT=4174 npm run test:e2e:cp05` | `0` | **PASS** — `publishedCountFinal: 14`, `dashReceivedFinal: 6`, `qa19BrokerOnlyVerified: true`, `0` error, `0` external req | `logs/06_e2e_cp05_regression.stdout.log` |
| 7 | Regresi E2E `CP04` (`S06`–`S10`) | `TEST_PORT=4174 npm run test:e2e:cp04` | `0` | **PASS** — `dryAdc: 2785`, `wetAdc: 1776`, `span: 1009`, `bedBIsolated: true`, `0` error | `logs/07_e2e_cp04_regression.stdout.log` |
| 8 | Regresi E2E `CP03-R1` (`S00`–`S05`) | `TEST_PORT=4174 npm run test:e2e` | `0` | **PASS** — `productionMutableHookExposed: false`, `REG-001`..`005`, XSS, focus trap, $C^2$ door entry (`21` frames, `13.4m`, `95°`), `reducedMotionEntryMs: 229`, `harnessResilience: PASS` | `logs/08_e2e_cp03_regression.stdout.log` |
| 9 | Fixture & Static Security / `file://` Audit | `validate_fixture.py` + `grep` + `git status` | `0` | **PASS** — `14/14` fixture, `DIST_QA_HOOK_MATCHES=0`, `SRC_INNERHTML_MATCHES=0`, `S07_DISTRAKTOR_MATCHES=0`, `DIST_MODULE_SCRIPT_MATCHES=0`, `DIST_CROSSORIGIN_MATCHES=0`, `ARCHIVE_DIRTY=0`, `HACCP_DIRTY=0` | `logs/09_fixture_and_static.stdout.log` |
| 10 | **Direct Offline `file://` E2E (Tanpa Server)** | `EVIDENCE_DIR=../evidence/checkpoints/CP05-R1 npm run test:e2e:offline-file` | `0` | **PASS** — `file:///.../app/dist/index.html`, `webgl3dActiveOverFile: true`, `localStorageResumeOverFile: true`, `S00`–`S13` penuh (`M1=4`, `M2=20`, `M3=15`), `0` error, `0` external req | `logs/10_e2e_offline_file.stdout.log` |

> **Pengujian yang Belum Dijalankan (`NOT_RUN` — dicatat jujur):** Linux runner E2E, pengujian perangkat fisik Intel Core i3 8 GB Windows, browser Firefox/Safari, perangkat fisik Android/iPhone, uji coba kelas dengan siswa/guru nyata, serta fitur terkunci `CP06`–`CP15`.

---

## 4. Keputusan Eksplisit yang Membutuhkan Persetujuan Owner di Gate `CP05-R1` (§80)

1. **Pengesahan Standar Pembelajaran (`MASTER_LEARNING_STANDARD.md`):** Mengesahkan arsitektur 9 tahap (`COVER → IDENTITAS → PANDUAN → MATERI → PRAKTIK → KUIS → EVALUASI → LAPORAN → PENUTUP`) dan modul Materi `S02-M1..S02-M6` sebagai standar resmi `GHS-001`.
2. **Keputusan `CNF-001` (Status Bed B `S24` / `CP12`):** Apakah Bed B ditetapkan **WAJIB** dalam Final Goal (World State 5 — rekomendasi §59) atau tetap **Opsional**?
3. **Keputusan `CNF-002` (Runtime `CP06` & Alokasi Kuis Akhir `CP11`):** Konfirmasi penggunaan **JavaScript ES Sandbox 100% offline** (ringan untuk Core i3 8 GB, Rp0) dan apakah **Kuis Akhir `CP11`** dicatat sebagai indikator diagnostik terpisah tanpa mengubah rubrik `10/20/15/30/20/5 = 100` atau melalui Change Request bobot M6?
4. **Keputusan `CNF-003` (Register 34 Cue Voice-Over):** Mengesahkan perluasan naskah dubbing menjadi **34 cue** (`DUB-S00` s.d. `DUB-S27` termasuk `S02-M1..M6` [6] & `S03-LOBBY`; `20` aktif di katalog kode, `0/34` rekaman) untuk sesi rekaman suara asli Owner di `CP10`.
5. **Metode Distribusi Final `CP14` (`OFFLINE_DISTRIBUTION.md`):** Telah disesuaikan dengan arahan Owner (buka langsung `dist/index.html` via `file://` tanpa server **TERBUKTI PASS di Chrome**, sekaligus mendukung LAN intranet sekolah).
6. **Pembukaan Gate `CP05` + `CP05-R1` → `CP06`:** Persetujuan eksplisit Owner untuk menutup Gate `CP05` & `CP05-R1` dan membuka implementasi `CP06` (*Algorithm & OOP Runtime*). **Saat ini Builder STOP di Gate `CP05-R1`.**
