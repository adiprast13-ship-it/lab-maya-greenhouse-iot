# Changed Files — `CP05-R1` (`4080e0b` → `85a2559` → `1ce941d`, `app v0.5.1`)

## 1. Kode Aplikasi & Tes (`app/` — Commit Immutable `4080e0b` + Direct `file://` `85a2559` + Safari-Safe Single-File `1ce941d`)

### File Baru (`app/`)
- `app/src/core/learning/materiCatalog.js` — Katalog 6 modul Materi visual (`S02-M1..S02-M6`, 16 topik §7) + renderer diagram SVG safe-DOM (`createElementNS`).
- `app/src/core/audio/voiceOverCatalog.js` — Register cue narasi & subtitel Bahasa Indonesia `S00`–`S13` + `S02-M1..M6` (`PENDING_OWNER_RECORDING`, nol TTS/clone).
- `app/src/ui/componentIcons.js` — Factory 8 ikon skematik SVG perangkat keras safe-DOM untuk `S07` & `S08`.
- `app/tests/unit/cp05_r1_learning.test.js` — 4 suite unit test (16 topik Materi, gating `acceptBriefing()`, S07 bebas spoiler, integritas snapshot v6).
- `app/tests/e2e/cp05_r1.test.mjs` — Uji browser multi-viewport (`1366×768`, `1280×720`, `1920×1080`, `360×800`) + tangkapan screenshot AFTER.
- `app/tests/e2e/offline_file_launch.test.mjs` — Uji E2E Chrome nyata membuka `file:///.../app/dist/index.html` langsung tanpa server (`S00`–`S13`, 3D WebGL, `localStorage` resume, + uji salin file tunggal tanpa folder `assets/`).

### File Dimodifikasi (`app/`)
- `app/vite.config.js` — Plugin `offlineSingleFilePlugin()` menyematkan CSS, bundel JS IIFE, 3 WebP Opsi D, & SFX klik/warp ke dalam 1 file `dist/index.html` (`2.0 MB`) dengan hash kriptografis **`script-src 'self' 'sha256-...'`** (nol `'unsafe-inline'` skrip, nol pemuatan eksternal `file://` agar 100% aman di Safari/Chrome/Edge/Firefox).
- `app/src/core/hardware/hardwareCatalog.js` — Mengganti kategori/spesifikasi S07 (`Distraktor` → `Pencahayaan`/`Audio` netral tanpa bocoran jawaban).
- `app/src/core/storage/localSession.js` — Menaikkan `SNAPSHOT_SCHEMA_VERSION` `5 → 6` (penolakan deterministik v1–v5).
- `app/src/core/simulation/greenhouseStore.js` — Menambahkan state & aksi `learning`, penegakan `materiCompleted` di `acceptBriefing()`, serta validasi ketat `snap.learning` di `validateSnapshotSchema()`.
- `app/index.html` — Dek Materi visual `#screen-s02`, `#learning-stepper` di `.top-bar`, `#vo-subtitle-bar`, tombol dock `#dock-materi-btn` & `#dock-vo-btn`, `.panel-sticky-footer`, dan pembersihan teks S07.
- `app/src/styles.css` — Gaya dek Materi zero-scroll, stepper, bilah VO, grid 2 kolom S07, `.panel-sticky-footer` solid, ikon perangkat, serta batas tinggi cover `S00` (`58dvh`).
- `app/src/main.js` — Integrasi `renderS02MateriDeck`, `showMateriReviewModal`, `renderWorkspaceStepperAndVo`, dan ikon SVG di `S07`/`S08`.
- `app/src/ui/iotMonitorStage.js` — Menampilkan 4 log terbaru agar disclaimer S12 tampil utuh di `1366×768`.
- `app/package.json` — Versi `0.5.1` + skrip `test:e2e:cp05r1`.
- `app/tests/unit/{cp03_simulation,cp04_hardware,cp05_iot_mqtt}.test.js` & `app/tests/e2e/{cp03,cp03_qa_hooks,cp04,cp05,record_cp03_r1_demo}.mjs` — Menjalankan langkah sah Materi 1..6 (`nextMateriPage` / `#s02-materi-next`) sebelum `acceptBriefing()`.

## 2. Dokumentasi Produksi & Bukti (`docs/production/`, `evidence/checkpoints/CP05-R1/`, `CHECKPOINT_REPORTS/`)
- `docs/production/MASTER_LEARNING_STANDARD.md`
- `docs/production/RUANG_MURID_BENCHMARK.md`
- `docs/production/LEARNING_ALIGNMENT_MATRIX.md`
- `docs/production/SCENE_LEARNING_CONTRACTS.md`
- `docs/production/VISUAL_AUDIT_REPORT.md`
- `docs/production/AUDIO_CUE_REGISTER.md`
- `docs/production/VOICE_OVER_SCRIPT_ID.md`
- `docs/production/ASSESSMENT_MATRIX.md`
- `docs/production/CP06_SPECIFICATION.md`
- `docs/production/RUNTIME_THREAT_MODEL.md`
- `docs/production/QA_REGISTRY.md`
- `docs/production/DEVICE_COMPATIBILITY.md`
- `docs/production/OFFLINE_DISTRIBUTION.md`
- Pembaruan `docs/production/{SNAPSHOT_POLICY.md,CURRENT_STATUS.md,CHECKPOINT_REGISTRY.md,CHECKPOINT_REGISTRY.json}`
- `evidence/checkpoints/CP05-R1/{REPORT.md,TEST_RESULTS.json,CHANGED_FILES.md,KNOWN_ISSUES.md,environment.txt,logs/*,screenshots/{before,after}/*}`
- `CHECKPOINT_REPORTS/CP05-R1-LEARNING-ALIGNMENT-2026-12-13.md`
