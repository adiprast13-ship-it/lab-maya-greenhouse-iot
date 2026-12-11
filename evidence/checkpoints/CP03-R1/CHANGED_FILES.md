# Changed Files — CP03-R1 (`155177b`)

- **Code Commit SHA:** `155177b` (`155177bdb28751a33e23fa836948ca477649ad0c`)
- **Diff terhadap baseline kode CP03 (`1cc8703..155177b -- app/`):** 14 file (`+1696 / -719` baris)

## 1. Kode Aplikasi & Pengujian (`app/` — Commit `155177b`)

| File | Perubahan | Keterkaitan Temuan |
|---|---|---|
| `app/src/core/simulation/flowModel.js` *(baru)* | Fungsi derivasi tunggal `deriveWaterFlowState()` + interface ekstensi CP04 (`controlMode`, `wiringValid`, `driverAvailable`, `hardwareFault`) | `GHS-SUP-004` |
| `app/src/core/simulation/moistureModel.js` | Mendelegasikan status aliran ke `deriveWaterFlowState()` dan menghormati kondisi `paused` | `GHS-SUP-004` |
| `app/src/core/simulation/greenhouseStore.js` | Provenance `ACTORS` (`STUDENT`, `SIMULATOR_SCENARIO`, `SYSTEM`); pemisahan penuh evidence manual vs skenario; penolakan mutasi skenario saat paused; `syncDerivedFlowState()` tunggal & `setBedAHoseConnected()`; `attemptId` + `archived: true` saat `resetManualSimulation()`; `validateSnapshotSchema()` v3 ketat (tanpa coercion `"false"`) | `GHS-SUP-001`, `GHS-SUP-003`, `GHS-SUP-004`, `GHS-DELTA-001`, `GHS-REV-004` |
| `app/src/core/storage/localSession.js` | Naikkan `SNAPSHOT_SCHEMA_VERSION = 3`, ekspor `STORAGE_KEY`, dokumentasikan penolakan snapshot lama & batas kepercayaan offline | `GHS-SUP-003` |
| `app/src/main.js` | Validasi snapshot ketat di S00 resume; label provenance & `[Arsip Percobaan #N]` di modal Engineering Journal (0 `innerHTML`); label status pompa `▶ ON (Manual)` vs `▶ ON (Skenario)`; feedback saat skenario dijalankan dalam kondisi jeda; atribut `data-*` telemetri read-only; gating ketat `window.__GHS_CP03__` khusus `import.meta.env.VITE_ENABLE_QA_HOOK === 'true'` | `GHS-SUP-001`, `GHS-SUP-003`, `GHS-SUP-004`, `GHS-DELTA-001` |
| `app/index.html` | Checklist 5 sub-item eksplisit S04 (termasuk inspeksi visual media S04 & penyiraman manual siswa) + elemen `#s04-feedback` | `GHS-SUP-001`, `GHS-SUP-004` |
| `app/src/styles.css` | Gaya visual `.journal-archived` untuk membedakan entri percobaan arsip pada Engineering Journal | `GHS-DELTA-001` |
| `app/package.json` & `app/package-lock.json` | Versi `0.3.0`; tambah skrip `build:qa`, `test:e2e:qa`, `record:demo` | `GHS-SUP-002`, `GHS-SUP-003` |
| `app/tests/unit/cp03_simulation.test.js` | Tambah regresi unit `REG-001`..`REG-005`, `GHS-SUP-003` (7 kasus snapshot), `GHS-SUP-004` (7 kasus aliran/pause + CP04 extension), `GHS-DELTA-001` (journal archive & reset sesi) — total 15 unit tests | `GHS-SUP-001`, `GHS-SUP-003`, `GHS-SUP-004`, `GHS-DELTA-001` |
| `app/tests/e2e/harness.mjs` *(baru)* | Launcher Chromium portabel (`CHROME_EXECUTABLE` → Playwright Chromium default → `channel: 'chrome'` → fallback OS), strict port check, premature preview exit detection, cleanup terjamin saat browser gagal, `EVIDENCE_DIR`, metadata OS/Node/browser/SHA | `GHS-SUP-002` |
| `app/tests/e2e/cp03.test.mjs` | Uji E2E pada student production build (`window.__GHS_CP03__ === undefined`), browser `REG-001`..`REG-005`, `GHS-SUP-004` pause/flow, `GHS-DELTA-001` archived journal, `GHS-REV-001` XSS, `GHS-REV-002` modal focus, `GHS-SUP-003` invalid `"false"` snapshot, `1920×1080`, reduced motion, WebGL-off 2D `v002`, mobile `360×800`, serta `harnessResilience` (`strictPort` + browser-fail cleanup) | `GHS-SUP-001`, `GHS-SUP-002`, `GHS-SUP-003`, `GHS-SUP-004`, `GHS-DELTA-001` |
| `app/tests/e2e/cp03_qa_hooks.test.mjs` *(baru)* | Uji white-box khusus build QA (`VITE_ENABLE_QA_HOOK=true`) untuk verifikasi GPU disposal `478/20 -> 0/0` & `moistureNumber === null` | `GHS-SUP-003`, `GHS-REV-003` |
| `app/tests/e2e/record_cp03_r1_demo.mjs` *(baru)* | Perekam otomatis walkthrough H.264 MP4 (`1280×720`) untuk 6 skenario wajib Mandat §10 | `GHS-SUP-001`, `GHS-DELTA-001` |

## 2. Dokumentasi Normalisasi & Bukti Produksi (Commit Dokumentasi CP03-R1)

- `docs/production/CURRENT_STATUS.md` *(baru)* — sumber status produksi tunggal terkini
- `docs/production/SNAPSHOT_POLICY.md` *(baru)* — kebijakan schema v3, penolakan migrasi lossy, QA-only hook, & batas offline
- `docs/production/CHECKPOINT_REGISTRY.md` & `docs/production/CHECKPOINT_REGISTRY.json` — pencatatan `CP03-R1` & status `CP04: HOLD`
- `evidence/checkpoints/CP03-R1/REPORT.md`
- `evidence/checkpoints/CP03-R1/TEST_RESULTS.json`
- `evidence/checkpoints/CP03-R1/CHANGED_FILES.md`
- `evidence/checkpoints/CP03-R1/KNOWN_ISSUES.md`
- `evidence/checkpoints/CP03-R1/REGRESSION_MATRIX.md`
- `evidence/checkpoints/CP03-R1/environment.txt`
- `evidence/checkpoints/CP03-R1/logs/*` (8 perintah: `.stdout.log`, `.stderr.log`, `.meta.txt`)
- `evidence/checkpoints/CP03-R1/screenshots/*.png` & `cp03_r1_walkthrough.mp4`
- `CHECKPOINT_REPORTS/CP03-R1-HARDENING-2026-12-11.md`
