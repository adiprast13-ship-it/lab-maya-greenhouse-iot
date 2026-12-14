# Changed Files Inventory — `CP06` (`43b7b8f` → `98ce38e` → `5fc3dd0`, `app v0.6.0`)

## 1. Kode & Test Aplikasi (`43b7b8f` + Hardening `98ce38e` & `5fc3dd0`)

### Modul Baru (`app/src/` & `app/tests/`)
- `app/src/core/coding/flowchartModel.js` — Model 6-blok Flowchart `S14`, evaluator logika siswa nyata, & 10 vektor uji batas histeresis inklusif `[35, 45]`.
- `app/src/core/coding/oopCatalog.js` — Pemetaan 3 class OOP (`SoilSensor`, `WaterPump`, `IrrigationController`) ke 3 aset studio 3D WebP (`ITEM_ASSET_MAP`) + 6 soal pemetaan `S15`.
- `app/src/core/coding/studentSandbox.js` — Sandbox JavaScript terisolasi 5 lapis (null-origin `sandbox="allow-scripts"` iframe + exact `IFRAME_BOOTSTRAP_SHA256` tanpa `'unsafe-inline'` + Dedicated Blob Worker + frozen prototypes + watchdog timeout + penjelas error Bahasa Indonesia + `STARTER_CODE` non-solusi + 3 tingkat petunjuk).
- `app/src/core/coding/testRunner.js` — Host-owned oracle `T01`–`T10` (termasuk ambang tersembunyi `T08`, multi-bed independen `T10`, anti-no-op `T07`) & evaluator tick live AUTO `S17`.
- `app/src/ui/codingStation.js` — Renderer Safe-DOM (`0` `.innerHTML`) untuk stage `S14`, `S15`, dan IDE `S16` dengan *syntax highlighting* lokal bebas CDN.
- `app/tests/helpers/nodeSandboxDriver.mjs` — Driver `node:worker_threads` bagi uji unit `CP06` yang menjalankan skrip worker & membran keamanan identik dengan browser.
- `app/tests/unit/cp06_coding_sandbox.test.js` — Suite uji unit `CP06` (`S14`, `S15`, `S16` `ADV-01`..`ADV-07` + CSP SHA-256 + `T01`–`T10`, `S17` Mode AUTO + bukti perubahan ambang + snapshot `v8`).
- `app/tests/e2e/cp06.test.mjs` — Suite E2E penuh `CP06` (`S00`–`S17`, seluruh 13 demo §29, multi-viewport nol scroll, mobile `360×800`).
- `app/tests/e2e/record_cp06_demo.mjs` — Perekam video demo MP4 `CP06_demo_S14_S17.mp4` langsung dari `file://`.

### Modul Diperbarui (`app/`)
- `app/src/core/simulation/greenhouseStore.js` — Penghapusan esai tertulis `S05` (M1 otomatis `10/10`), penambahan penuh state/aksi/rubrik M4 (`S14`–`S17`, World State 3 AUTO, `30/30`), validasi snapshot ketat `v8` termasuk validator terpadu `validateMqttEnvelopeList` (wajib `CANONICAL_TELEMETRY_TOPIC` pada arsip rollover `iotReport.mqttLogSample`, binding `IOT_REPORT_GENERATED`, & binding 1:1 `lastBrokerMessage`; `AUD-CP06-01` ditutup penuh di `5fc3dd0`), & scope lock ketat `M5`/`M6` `'LOCKED'`.
- `app/src/core/storage/localSession.js` — Kenaikan `SNAPSHOT_SCHEMA_VERSION = 8`.
- `app/src/core/audio/voiceOverCatalog.js` — Pembaruan teks `DUB-S05` (tanpa esai) & aktivasi cue `DUB-S14`..`DUB-S17` (`36` aktif / `46` register, `0/46` rekaman Owner).
- `app/src/main.js`, `app/index.html`, `app/src/styles.css` — Integrasi UI `S05` zero-essay, panel & stage `S14`–`S17`, grid telemetri 2 kolom `S17`, topbar single-row 1366px, & Dual SHA-256 CSP.
- `app/src/scene/GreenhouseScene.js` — Immediate `renderer.render()` pada `resize()` (menghilangkan kilatan kanvas kosong saat resize).
- `app/vite.config.js`, `app/scripts/package_offline.mjs`, `app/package.json` (`v0.6.0`) — Dual exact SHA-256 CSP (host + sandbox iframe) + `worker-src 'self' blob:`, verifikasi integritas ganda, dan skrip `test:e2e:cp06` / `record:cp06`.
- `app/tests/unit/{cp03_simulation,cp04_hardware,cp05_iot_mqtt,cp05_r1_learning}.test.js` & `app/tests/e2e/{cp03,cp04,cp05,cp05_r1,offline_file_launch,record_cp05_r1_walkthrough}.*` — Penyelarasan dengan zero-essay `S05`, snapshot `v8`, dan perluasan `offline_file_launch` hingga `S17` langsung via `file://`.

## 2. Dokumentasi Produksi & Bundel Bukti (Commit Dokumentasi `CP06`)
- `docs/production/{CURRENT_STATUS,CHECKPOINT_REGISTRY,OFFLINE_DISTRIBUTION,SNAPSHOT_POLICY,ASSESSMENT_RUBRIC,ASSESSMENT_MATRIX,AUDIO_CUE_REGISTER,CP06_SPECIFICATION,RUNTIME_THREAT_MODEL}.md` & `CHECKPOINT_REGISTRY.json`
- `evidence/checkpoints/CP06/{REPORT.md,TEST_RESULTS.json,KNOWN_ISSUES.md,CHANGED_FILES.md,CP06_demo_S14_S17.mp4,logs/*,screenshots/*}`
- `CHECKPOINT_REPORTS/CP06-ALGORITHM-OOP-RUNTIME-2026-12-14.md`

## 3. Jaminan Tidak Ada Perubahan di Luar Scope
- `evidence/checkpoints/CP00`–`CP05-R1`: **`ARCHIVE_DIRTY=0`**
- `/Volumes/ADI/Lab_Maya_HACCP_K3` & `PourLatte-Replica`: **`HACCP_DIRTY=0` (tidak disentuh)**
