# Laporan Checkpoint `CP08` — Vertical Slice Acceptance (Bed A End-to-End `S00`–`S22`)

- **Project ID:** `GHS-001` — Lab Maya Smart Greenhouse IoT (*From Manual Farming to Smart Farming*)
- **Checkpoint:** `CP08` — Vertical Slice Acceptance (Bed A End-to-End `S00`–`S22`, `GHS-SUP-005` Bab X §37–§40 & Blueprint v1.0)
- **Tanggal:** `2026-12-15` (WIB)
- **Branch:** `pilot/ghs-001`
- **Revisi Kode Teruji (`CODE_SHA`):** `1b2af99` (`1b2af99a1c7650411cea83174401b47cea2819e1`, `app v0.8.0` — memperkeras `d0a07a4` untuk menutup seluruh temuan Codex Audit #1 `S2-01`, `S2-02`, `S3-01`, `S3-02`)
- **Arsip Audit #1 Codex (Disimpan Utuh):** [`CODEX_CP08_AUDIT_d0a07a4.md`](./CODEX_CP08_AUDIT_d0a07a4.md)
- **Audit Final Independen Codex:** [`CODEX_CP08_AUDIT.md`](./CODEX_CP08_AUDIT.md) — **`APPROVE_WITH_NOTES` (`0` S0, `0` S1, `0` S2, `0` S3; `43/43` unit PASS; `S2-01`..`S3-02` CLOSED; browser E2E Codex `NOT_RUN / BLOCKED_SANDBOX_EPERM`)**
- **Baseline Pra-CP08:** `4135ee0` (`CP07` `9a2d69d` — **`APPROVED_CLOSED 2026-12-15 12:27 WIB`**)
- **Pelaksana Builder:** Antigravity (AGY)
- **Biaya Aktual:** **Rp0**
- **Status Gate Saat Ini:** **`READY_FOR_OWNER_APPROVAL` — STOP Gate Owner `CP08`** sebelum membuka `CP09` Final Asset Production (`CP09`–`CP15` tetap **`LOCKED`**).

---

## 1. Ringkasan Pekerjaan & Penutupan Temuan Audit #1 (`d0a07a4` → `1b2af99`)

1. **Pengujian End-to-End Vertical Slice Bed A (`S00` → `S22`) pada Build Produksi Bersih:**
   - Dijalankan pada profil browser bersih, build produksi tanpa QA hook (`window.__GHS_CP03__ === undefined`), tanpa shortcut developer, dan tanpa manipulasi `localStorage` (`app/tests/e2e/cp08_vertical_slice.test.mjs`).
   - Seluruh **9 skenario wajib (`VS-01`–`VS-09`)** lulus pengujian Builder (`PASS`, `0` console error, `0` page error, `0` external request):
     - **`VS-01` (Happy Path Lengkap `S00`→`S22`):** Cover Opsi D → Identitas → `18/18` Materi (`MAT-01..MAT-18`) → Pintu masuk 3D → Misi 1 (`10/10`) → Misi 2 (`20/20`, State 1) → Misi 3 (`15/15`, State 2) → Misi 4 (`30/30`, State 3 AUTO) → Misi 5 (`20/20`, State 4 Reliable Smart) = **`95/95`**, sementara Misi 6 (`S23`–`S27`) tetap **`LOCKED`** dan Bed B tetap terisolasi.
     - **`VS-02` (Kesalahan Instalasi & Wiring → Pemulihan):** Sensor di `walkway-dry-tile` & selang ke Bed B ditolak; kabel langsung `GPIO26 → pump:PUMP+` ditolak `OVERCURRENT`; pemulihan ke 6 zona sah & 10 kabel kanonis meluluskan Misi 2.
     - **`VS-03` (Kesalahan Jaringan & Salah Topik MQTT → Pemulihan):** Jaringan `Guest-School` ditolak; salah topik di `S12` & `S13` (`bed-b`) menghasilkan `0` pesan masuk; pemulihan ke `Greenhouse-Lab` & `greenhouse/bed-a/telemetry` memverifikasi paket live broker.
     - **`VS-04` (Kesalahan Kode → Perbaikan → AUTO Nyata):** Starter code gagal (`3/10`), `SyntaxError` dijelaskan, `while (true) {}` dihentikan watchdog sandbox, lalu solusi OOP sah lulus `10/10 T01–T10` dan mengendalikan pompa Bed A ON/OFF nyata pada `S17`.
     - **`VS-05` (Gangguan Jaringan, Sensor Timeout, Debugging & Commissioning):** Fluktuasi (`4` vs `2` transisi), putus MQTT memicu `STALE >6s` saat kontrol lokal AUTO tetap aktif, startup protection (`F01`), `SENSOR_TIMEOUT` tepat pada `10s`, patch v2 lulus `6/6 F01–F06` & `10/10 T01–T10`, *Fault Latch* menahan pompa OFF saat sensor pulih hingga konfirmasi operator, dan `12/12` indikator Commissioning S22 lulus.
     - **`VS-06` (Persistensi Simpan & Lanjutkan Sesi di 4 Titik):** Reload browser di tengah `S04`, tengah `S12`, **tengah fault `S20` pada `t+5s`** (melanjutkan countdown hingga tepat `t+10s` `SENSOR_TIMEOUT`), dan pasca-commissioning `S22` (`World State 4`).
     - **`VS-07` (`Reset Simulasi` + `Reset Sesi` + Sesi Siswa #2 Penuh `S01`→`S21` + Reset *In-Flight* S21 + Sesi #3 — Menutup `S2-01` & `S2-02`):** `Reset Simulasi` di `S04` membersihkan evidence aktif sambil mengarsipkan Percobaan `#1`; `Reset Sesi` di `S22` menghapus total `localStorage`, store, dan seluruh cache/DOM/input UI; **siswa kedua nyata (`Nadia Kusuma`) menempuh alur penuh `S01`→`S21`** membuktikan Jurnal bersih, `attemptId=1`, checkbox `S05`/`S18` kosong, input `S11`–`S13` kosong, select `S14`/`S15`/`S21` default, starter IDE `S16` & tab 1 `diag` `S21` tanpa bocoran kode V2 siswa #1, hints `0/3`, feedback hidden; lalu **`Reset Sesi` ditekan saat `while (true) {}` sedang berjalan di `S21`**, menunggu melewati watchdog `1500ms` dengan `0` error/kebocoran, dan **sesi #3 (`Budi Santoso`)** terbuka bersih.
     - **`VS-08` (Ekstraksi Authentic Student Engineering Journal):** Snapshot sesi lengkap diekstrak langsung dari `localStorage` ke `SAMPLE_ENGINEERING_JOURNAL.json` & `SAMPLE_ENGINEERING_JOURNAL.md` (`116` entri kronologis, 5 laporan misi lengkap) dan lulus `validateSnapshotSchema()` (`SAMPLE_JOURNAL_SCHEMA_VALID=true`).
     - **`VS-09` (Multi-Viewport Zero-Scroll, Mobile & Aksesibilitas):** `0` vertical/horizontal page scroll pada `1366×768`, `1280×720`, `1920×1080`; `0` horizontal overflow pada emulasi mobile `360×800`; `Escape` menutup modal; plus uji peluncuran langsung `file://` mandiri (`0` error, `0` QA hook).
2. **Penutupan Seluruh Bug & Temuan Codex Audit #1 (`d0a07a4` → `1b2af99`):**
   - **`BUG-CP08-01` + `AUD-CP08-S2-01` (S2):** Pembersihan total UI/DOM `Reset Sesi` + perluasan `VS-07` sesi siswa kedua `S01`→`S21` & sesi ketiga → **CLOSED (`1b2af99`)**.
   - **`AUD-CP08-S2-02` (S2):** Modul murni `app/src/core/simulation/sessionGuard.js` (`createSessionGuard`, `ASYNC_OPS` untuk 6 operasi `S16`–`S21`), integrasi token generasi pada `app/src/main.js`, `3` unit test isolasi async *late-resolve* / *late-reject* / *multi-await cancel* (`app/tests/unit/cp08_reset_isolation.test.js`), dan uji E2E live reset *in-flight* → **CLOSED (`1b2af99`)**.
   - **`BUG-CP08-02` (S3):** Sinkronisasi draft kode & tab aktif `S21` saat reload resume → **CLOSED (`d0a07a4` / `1b2af99`)**.
   - **`BUG-CP08-03` (S3 — Visual):** Pemotongan judul header `S09` Wiring Station pada `1366×768` → **CLOSED (`d0a07a4`)**.
   - **`AUD-CP08-S3-01` & `S3-02` (S3 — Dokumen):** Menghapus pernyataan hasil Codex prematur di `KNOWN_LIMITATIONS.md` dan membedakan tegas `Builder VS PASS` vs status gate `CP08` di seluruh dokumen produksi → **CLOSED (`1b2af99`)**.
3. **8 Deliverable Wajib `CP08` (`GHS-SUP-005` §40 & Blueprint v1.0) Tersedia Lengkap:**
   1. Screen recording penuh `S00`→`S22` langsung dari `file://`: [`CP08_vertical_slice_S00_S22.mp4`](./CP08_vertical_slice_S00_S22.mp4) (`5.43 MB`, `90.68 s`, H.264 `1280×720`, `25 fps`).
   2. **21 tangkapan layar setiap misi & modal Jurnal** di `evidence/checkpoints/CP08/screenshots/` (`01_s00_cover` s.d. `21_s22_engineering_journal_modal`).
   3. Engineering Journal contoh autentik: [`SAMPLE_ENGINEERING_JOURNAL.json`](./SAMPLE_ENGINEERING_JOURNAL.json) & [`SAMPLE_ENGINEERING_JOURNAL.md`](./SAMPLE_ENGINEERING_JOURNAL.md) (`116` entri, lulus `validateSnapshotSchema`).
   4. Hasil pengujian terstruktur & 12 log aktual (`00`..`11`): [`TEST_RESULTS.json`](./TEST_RESULTS.json) & `logs/`.
   5. Daftar bug & penutupan temuan audit: [`BUG_LIST.md`](./BUG_LIST.md).
   6. Daftar keterbatasan jujur: [`KNOWN_LIMITATIONS.md`](./KNOWN_LIMITATIONS.md).
   7. Catatan pengalaman siswa pemula (walkthrough Builder/AI — bukan UAT kelas nyata): [`PEDAGOGICAL_WALKTHROUGH.md`](./PEDAGOGICAL_WALKTHROUGH.md).
   8. Rekomendasi produksi aset final `CP09` & anggaran performa Core i3 8 GB: [`FINAL_ASSET_RECOMMENDATION.md`](./FINAL_ASSET_RECOMMENDATION.md).

---

## 2. Bukti Pengujian Aktual (`12 / 12` Log `EXIT=0` pada `CODE_SHA = 1b2af99`)

| Log | Perintah / Pengujian | Status Aktual | Ringkasan Bukti Terukur |
|---|---|---|---|
| `00_environment.log` | Identitas lingkungan | **RECORDED** | macOS `25.6.0` arm64, Node `v26.13.0`, npm `11.20.0`, Chrome `159.0.8154.59`, FFmpeg `9.0.2`, SHA `1b2af99` |
| `01_unit_test.log` | `npm run test:unit` | **PASS (`EXIT=0`)** | **`43 / 43` PASS** (`1018.13 ms`) — M1–M5, sandbox, fault engine, snapshot `v9`, & **3/3 unit test isolasi async `sessionGuard.js` (`S2-02`)** |
| `02_build_qa.log` + `03_e2e_qa_hooks.log` | `build:qa` + `test:e2e:qa` (`TEST_PORT=4180`) | **PASS (`EXIT=0`)** | GPU WebGL disposal `478` geom / `20` tex → **`0 / 0`**, `rebuiltOk: true` |
| `04_build_prod.log` | `npm run build` | **PASS (`EXIT=0`)** | `35` modul (`720 ms`); HTML `67.72 kB` (`14.28 kB` gzip), CSS `51.45 kB` (`10.51 kB` gzip), JS IIFE `950.54 kB` (`262.15 kB` gzip) |
| `05_package_offline.log` | `npm run package:offline` (2× run) | **PASS (`EXIT=0`)** | HTML **`2.59 MB`** (`2.718.317` B, SHA-256 `bcbf79d2...496`), ZIP **`1.46 MB`** (`1.531.790` B, SHA-256 `ffe9c12e...e8a`), **`REPRODUCIBLE_ZIP_MATCH=EXACT_BYTE_IDENTICAL`**; Host CSP `'sha256-KaPo6d1QTK0UIwaolZlM9NFMEEMDsTcz0jX2bOPtX1s='` + Sandbox Iframe CSP `'sha256-uJyBcrso2nZD1mgnMMVMF8WnzUXjOwMMMdkLjXPZgv4='` |
| `06_e2e_cp08_vertical_slice.log` | `TEST_PORT=4195 npm run test:e2e:cp08` | **PASS (`EXIT=0`)** | **`9 / 9` skenario (`VS-01`–`VS-09`) `true`** (termasuk sesi siswa #2 `S01`→`S21`, reset *in-flight* S21, & sesi #3), `21` screenshot, `116` entri jurnal, `95/95`, World State `4`, `M6 LOCKED`, `0` QA hook, `0` error, `0` external request |
| `07_e2e_offline_file.log` | `npm run test:e2e:offline-file` | **PASS (`EXIT=0`)** | Direct `file://` mandiri penuh `S00`–`S22` → World State `4`, `loneStandaloneHtmlVerified: true`, `localStorageResumeOverFile: true`, `webgl3dActiveOverFile: true`, `0` error |
| `08_e2e_cp07_regression.log` | `TEST_PORT=4181 npm run test:e2e:cp07` | **PASS (`EXIT=0`)** | Regresi penuh Misi 5 (`S18`–`S22`, pause stale timer, `F01`–`F06`, fault latch, commissioning) `0` error |
| `09_e2e_cp03_regression.log` | `TEST_PORT=4190 npm run test:e2e` | **PASS (`EXIT=0`)** | Regresi pintu masuk 3D (`badCount: 0`, `minDoorDeg: 95`, `actualEntryMs: 2820`), `reducedMotionEntryMs: 161`, `harnessResilience: PASS`, `0` error |
| `10_vertical_slice_video.log` | `npm run record:cp08` + `ffprobe` | **PASS (`EXIT=0`)** | `CP08_vertical_slice_S00_S22.mp4` (`5.43 MB` / `5.695.870` B, `90.68 s`, H.264 `1280×720`, `25 fps`) dari `file://` |
| `11_static_and_integrity.log` | Audit statis, schema jurnal & fixture | **PASS (`EXIT=0`)** | `PRODUCTION_HTML_QA_HOOK_COUNT=0`, `SOURCE_GUARDED_QA_HOOK_COUNT=1`, `INNERHTML_EXEC=0`, `DISTRAKTOR_COUNT=0`, `UNSAFE_INLINE_SCRIPT=0`, `WEBP_UNIQUE_EMBEDDED_COUNT=19`, `SAMPLE_JOURNAL_SCHEMA_VALID=true`, `ARCHIVE_DIRTY=0`, `HACCP_DIRTY=0`, Starter fixture **`14/14 PASS`** |

---

## 3. Indikator Progres Terpisah & Jujur (`GHS-SUP-005` §74–§75)

- **Scene Aktif Lulus Uji Builder End-to-End:** `23 / 28` scene (`S00`–`S22` + `18` slide `MAT-01..MAT-18`); `5` scene (`S23`–`S27`) tetap **`LOCKED`**. *(Angka ini bukan persentase kesiapan rilis produk akhir!)*
- **Checkpoint Disetujui Owner Saat Ini:** `CP00`, `CP01`, `CP02`, `CP03-R1`, `CP04`, `CP05`, `CP05-R1`, `CP06`, `CP07` (`APPROVED_CLOSED`); **`CP08` menunggu Final Delta Re-Audit Codex & Persetujuan Owner**; `CP09`–`CP15` tetap **`LOCKED`**.
- **Aset Visual:** Master Opsi D (`3` WebP) + `16` item studio 3D PBR aktif; aset final lanjutan `CP09` (`CHR-001`/`CHR-002`, pemolesan 3D/stasiun) masih **`LOCKED`**.
- **Status Audio Dubbing Owner:** **`0 / 46`** rekaman suara asli Owner terintegrasi (`PENDING_OWNER_RECORDING`, nol TTS / nol voice clone; `41/46` cue aktif subtitel sinkron).
- **Pengujian yang Belum Dijalankan (`NOT_RUN`):** Perangkat fisik Windows sekolah Intel Core i3 RAM 8 GB, Linux, Firefox, Safari fisik macOS/iOS, Android/iPhone fisik, serta uji coba kelas nyata bersama siswa & guru.

---

## 4. Langkah Berikutnya

1. Menyerahkan revisi keras `1b2af99` beserta arsip `evidence/checkpoints/CP08/` kepada **Codex Independent Auditor** untuk Final Delta Re-Audit.
2. Mengarsipkan hasil final Codex verbatim ke `evidence/checkpoints/CP08/CODEX_CP08_AUDIT.md`, lalu mendorong ke GitHub (`origin/pilot/ghs-001`).
3. **STOP di Gate `CP08`** untuk meminta persetujuan eksplisit Owner sebelum membuka tahap produksi aset final (`CP09`).
