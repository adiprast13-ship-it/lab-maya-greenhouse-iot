# Regression & Traceability Matrix — CP03-R1 (`155177b`)

Seluruh kasus regresi di bawah ini dijalankan oleh AGY pada revisi kode **`155177b`** (`app v0.3.0`) dengan status aktual berbasis log eksekusi tersimpan di `evidence/checkpoints/CP03-R1/logs/`.

## 1. Matriks Regresi Mandat CP03-R1 (`GHS-SUP-001`..`004` & `GHS-DELTA-001`)

| Case ID | Temuan | Skenario Uji | Expected | Store Unit Test (`01_unit_test`) | Browser E2E (`05_e2e_prod` / `03_e2e_qa_hooks`) | Bukti Visual / Log |
|---|---|---|---|---|---|---|
| **REG-001** | `GHS-SUP-001` | Fresh S04 → Away Scenario → Forgot Scenario (+ mematikan pompa skenario) | S05 tetap **TERKUNCI** (`readyForS05 === false`, skor `2/4`), evidence manual tetap `false` | **PASS** | **PASS** | `reg001_scenarios_only_locked.png`, `01_unit_test`, `05_e2e_prod` |
| **REG-002** | `GHS-SUP-001` | Fresh S04 → Forgot Scenario → Away Scenario | S05 tetap **TERKUNCI** (`readyForS05 === false`, skor `2/4`), media `DRY` | **PASS** | **PASS** | `cp03_r1_walkthrough.mp4`, `01_unit_test`, `05_e2e_prod` |
| **REG-003** | `GHS-SUP-001` | Inspeksi + klik ON dan OFF langsung tanpa perubahan media (+ 2 skenario) | Praktik penyiraman belum lengkap (`mediaChangedOk === false`), S05 tetap **TERKUNCI** (`3/4`) | **PASS** | **PASS** | `01_unit_test`, `05_e2e_prod` |
| **REG-004** | `GHS-SUP-001` | Inspeksi media S04 → Pompa ON manual → penyiraman mengubah media (`DRY → MOIST`) → Pompa OFF manual → 2 skenario | Skor praktik **4/4**, S05 **TERBUKA**, laporan S05 mencatat `6 poin REVIEW_REQUIRED` | **PASS** | **PASS** | `reg004_manual_watering_active.png`, `reg004_s05_unlocked.png`, `s05_problem_report.png`, `cp03_r1_walkthrough.mp4` |
| **REG-005** | `GHS-SUP-001`, `GHS-DELTA-001`, `GHS-REV-004` | Reset Simulasi setelah praktik lulus `4/4` | Evidence aktif & skor kembali `0/4`, S05 terkunci, `attemptId` bertambah, entri S04/S05 lama ditandai `archived: true` & tidak dihitung ulang; Reset Sesi menghapus 100% identitas & journal | **PASS** | **PASS** | `cp03_r1_walkthrough.mp4`, `01_unit_test`, `05_e2e_prod` |
| **SUP002-01** | `GHS-SUP-002` | Peluncuran browser portabel default tanpa path Chrome hardcoded | Menggunakan Playwright Chromium default jika tersedia atau `channel: 'chrome'` secara portabel, mencatat OS/Node/browser/SHA | N/A *(browser harness)* | **PASS** (`05_e2e_prod`) | `05_e2e_prod.stdout.log`, `environment.txt` |
| **SUP002-02** | `GHS-SUP-002` | Dukungan `CHROME_EXECUTABLE` env variable opsional | Browser diluncurkan melalui `CHROME_EXECUTABLE` dan lulus seluruh E2E | N/A *(browser harness)* | **PASS** (`06_e2e_chrome_env`) | `06_e2e_chrome_env.stdout.log` |
| **SUP002-03** | `GHS-SUP-002` | Strict port check (`EADDRINUSE`) & cleanup preview server saat browser gagal diluncurkan | `assertPortFree` menolak port terpakai; error `CHROME_EXECUTABLE` tidak valid membersihkan `vite preview` sehingga port langsung bebas kembali | N/A *(browser harness)* | **PASS** (`harnessResilience`) | `05_e2e_prod.stdout.log`, `06_e2e_chrome_env.stdout.log` |
| **SUP003-01** | `GHS-SUP-003` | Invalid boolean type (`clock.paused = "false"`, `pump.on = "false"`) | Ditolak keras oleh `validateSnapshotSchema()`, tidak pernah dikonversi ke `true`; UI S00 menampilkan `#corrupt-session-notice` | **PASS** | **PASS** | `01_unit_test`, `05_e2e_prod` |
| **SUP003-02** | `GHS-SUP-003` | Inconsistent practice evidence (`OFF` atau `mediaChanged` tanpa `ON`) | Ditolak oleh `validateSnapshotSchema()` | **PASS** | Covered via shared validator | `01_unit_test` |
| **SUP003-03** | `GHS-SUP-003` | Forged progression (`sceneId: 'S05'` tanpa evidence) | Ditolak oleh `validateSnapshotSchema()` | **PASS** | Covered via shared validator | `01_unit_test` |
| **SUP003-04** | `GHS-SUP-003` | Forged report status & forged score (`reportSubmitted: true` / `autoScoreM1: 4` tanpa syarat) | Ditolak oleh `validateSnapshotSchema()` | **PASS** | Covered via shared validator | `01_unit_test` |
| **SUP003-05** | `GHS-SUP-003` | Corrupted JSON & legacy `schemaVersion < 3` | Ditolak oleh `validateSnapshotSchema()` / `inspectLocalSession()` | **PASS** | **PASS** | `01_unit_test`, `05_e2e_prod` |
| **SUP003-06** | `GHS-SUP-003` | Valid v3 snapshot resume | Dipulihkan utuh dengan `attemptId`, provenance, dan skor konsisten | **PASS** | **PASS** | `01_unit_test`, `05_e2e_prod` |
| **SUP003-07** | `GHS-SUP-003` | Production build tanpa mutable test hook (`window.__GHS_CP03__`) | `grep __GHS_CP03__ app/dist/` = `0`; `typeof window.__GHS_CP03__ === 'undefined'` di produksi; hanya ada di `build:qa` | N/A *(build/E2E)* | **PASS** (`05_e2e_prod` + `03_e2e_qa_hooks` + `08_fixture_and_static`) | `04_build_prod`, `05_e2e_prod`, `08_fixture_and_static` |
| **SUP004-01** | `GHS-SUP-004` | Pause → Pump ON | `pump.on = true`, `isFlowing = false`, `reason = 'PAUSED'`, `sceneFlowing = false`, kelembapan tidak berubah | **PASS** | **PASS** | `01_unit_test`, `05_e2e_prod` |
| **SUP004-02** | `GHS-SUP-004` | Pause → Refill Tank | `tankLevelPct = 100`, `isFlowing` tetap `false`, `sceneFlowing = false` | **PASS** | **PASS** | `01_unit_test`, `05_e2e_prod` |
| **SUP004-03** | `GHS-SUP-004` | Pause → Pump OFF | `pump.on = false`, `isFlowing = false`, `reason = 'PAUSED'` | **PASS** | Covered via shared `deriveWaterFlowState` | `01_unit_test` |
| **SUP004-04** | `GHS-SUP-004` | Resume dengan Pompa ON | Langsung `isFlowing = true`, `reason = 'FLOWING'`, `sceneFlowing = true` | **PASS** | **PASS** | `01_unit_test`, `05_e2e_prod` |
| **SUP004-05** | `GHS-SUP-004` | Tank empty (`tankLevelPct === 0`) | `isFlowing = false`, `reason = 'TANK_EMPTY'`, kelembapan berhenti naik | **PASS** | Covered via shared `deriveWaterFlowState` | `01_unit_test` |
| **SUP004-06** | `GHS-SUP-004` | Hose disconnected (`hoseConnected === false`) | `isFlowing = false`, `reason = 'HOSE_DISCONNECTED'` | **PASS** | Covered via shared `deriveWaterFlowState` | `01_unit_test` |
| **SUP004-07** | `GHS-SUP-004` | Scenario execution ketika paused (+ CP04 `wiringValid`/`driverAvailable`/`hardwareFault` interface) | Skenario menolak mutasi (`CLOCK_PAUSED`), jam & media tidak berubah, UI tampilkan `#s04-feedback`; interface CP04 terverifikasi di `deriveWaterFlowState()` | **PASS** | **PASS** | `01_unit_test`, `05_e2e_prod` |

## 2. Regresi Pengamanan CP03 Sebelumnya (`GHS-REV-001`..`006`) Pada `155177b`

| ID | Pengujian Ulang pada `155177b` | Status | Log Bukti |
|---|---|---|---|
| **GHS-REV-001 (Stored DOM XSS)** | Payload `<img onerror>` & `<script>` live + pasca reload/resume; `0` `innerHTML` di `app/src/` | **PASS** | `05_e2e_prod`, `08_fixture_and_static` |
| **GHS-REV-002 (Modal Focus Trap & Restoration)** | `Tab`, `Shift+Tab`, `Escape`, dan backdrop click mengembalikan fokus ke pemicu | **PASS** | `05_e2e_prod` |
| **GHS-REV-003 (GPU Resource Disposal)** | `dispose()` pada QA build: `478 geometries / 20 textures -> 0 / 0` + `recreateScene()` bersih | **PASS** | `03_e2e_qa_hooks` |
| **GHS-REV-006 (Bundle Hygiene)** | `app/dist/` tetap `3.3M`, aset legacy tetap terarsip, 0 request eksternal | **PASS** | `04_build_prod`, `05_e2e_prod`, `08_fixture_and_static` |
| **CP02/CP03 UX & Fallback** | Door warp `95° >= 80°` (`0` bad crossings), `1920×1080`, reduced motion `163 ms`, WebGL-off 2D `v002`, mobile `360×800` | **PASS** | `05_e2e_prod`, `s03_lobby_option_d.png`, `s04_webgl_off_2d.png`, `s04_mobile_360.png` |
