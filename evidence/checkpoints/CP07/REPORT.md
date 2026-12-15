# Laporan Checkpoint `CP07` — Fault, Debugging & Final Commissioning (`Misi 5: S18`–`S22`)

- **Proyek:** Lab Maya Smart Greenhouse IoT (`GHS-001` — *From Manual Farming to Smart Farming*)
- **Checkpoint:** `CP07` — Fault & Debugging (`Misi 5: S18`–`S22`, Bobot `20` Poin, Target **World State 4 — `Reliable Smart Greenhouse`**)
- **Otorisasi Pembukaan:** Persetujuan Eksplisit Owner pada Gate `CP06` (`2026-12-14 10:04:55 WIB`: *"1. Approve, 2. Lanjutkan"*)
- **Branch:** `pilot/ghs-001`
- **Immutable Code SHA:** `9a2d69d` (`app v0.7.0`, `SNAPSHOT_SCHEMA_VERSION = 9`; memperkeras `18964d6` untuk penutupan penuh temuan Codex `AUD-CP07-01`..`04`)
- **Status Saat Ini:** **`READY_FOR_OWNER_APPROVAL`** *(AGY 15/15 Verification Logs `EXIT_CODE=0` + Independent Codex Final Delta Re-Audit **`APPROVE_WITH_NOTES`** [`0` S0, `0` S1, `0` S2, `0` S3, `CODEX_CP07_AUDIT.md`]; **STOP Gate Persetujuan Owner** sebelum `CP08`; `CP08`–`CP15` / `M6: S23`–`S27` tetap `LOCKED`)*
- **Biaya Aktual:** **Rp0**

---

## 1. Ringkasan Implementasi & Penutupan Temuan Audit (`18964d6` → `9a2d69d`)

1. **Engine Gangguan Deterministik (`app/src/core/faults/faultEngine.js` & `greenhouseStore.js`):**
   - Sumber waktu tunggal: `VirtualClock.nowSec` (NOL `Date.now()` / `setTimeout` untuk batas timeout).
   - Evaluasi `evaluateFaultTick(nowSec)` dijalankan setiap 1 detik virtual di dalam `stepLogicalTick()`, sehingga akselerasi waktu (misalnya `advanceVirtualSeconds(15)`) tidak pernah melewati batas eksak `lastRx + 7s` (`DASHBOARD_STALE_DETECTED`) maupun `startedAt + 10s` (`SENSOR_TIMEOUT`).
   - **S18 — Normal Operation & Stabilitas Fluktuasi:** Baseline aktual + simulasi sandbox vektor `[34, 36, 34, 36, 46]` (1 ambang = `4` transisi chatter vs histeresis siswa = `2` transisi stabil) + analisis terstruktur bebas esai.
   - **S19 — Network Failure (`5/20` Poin):** Putus broker MQTT sambil kontrol lokal Bed A tetap berjalan (`STUDENT_OOP_AUTO`), timer membeku saat `paused`, dashboard broker-only menandai **`OFFLINE • DATA LAMA (STALE > 6 dtk)`**, lalu bersih setelah reconnect + paket segar.
   - **S20 — Sensor Failure (`Startup Protection` + `10s SENSOR_TIMEOUT`):** Startup tanpa sampel (`sampledAt === null`) menjaga pompa `OFF` (tidak pernah dianggap `0%`); putus sensor saat pompa `ON` → `9s` belum timeout → tepat `10s` memutus pompa `OFF` & mengunci `faultLatched = true`.
   - **S21 — Debugging Station (`FAILED → DIAGNOSIS → REVISION → RETEST → PASSED` + `Fault Latch`):** IDE syntax-highlighted bebas `.innerHTML`, `+ Panduan`, 3 petunjuk bertahap, diff `v1 → v2`, runner host-owned **`F01`–`F06`** + regresi **`T01`–`T10`**, serta uji langsung Fault Latch Hold-OFF hingga konfirmasi eksplisit operator.
   - **S22 — Final Commissioning (`12/12` Indikator Aktual → World State 4 `Reliable Smart`):** 12 pemeriksaan nyata engine + **Debugging Report** + **Sertifikat Commissioning Internal (Simulasi)** (`M5: 20/20`, Total `M1–M5: 95/95`, `M6: LOCKED`).
2. **Penutupan Temuan Audit Independen Codex #1 (`CODEX_CP07_AUDIT_18964d6.md` → `9a2d69d`):**
   - **`AUD-CP07-01` (S1 — CLOSED):** Worker sandbox (`studentSandbox.js`) kini langsung merekam `{ kind: 'confirm', confirmReturned, latched }` segera setelah `confirmRecovery(nowSec)` sebelum `evaluate()` berikutnya. Oracle `F05` & `F06` (`faultTestRunner.js`) kini menjalankan probe negatif `confirmRecovery()` saat sampel stale (`age = 11` & hidden `age = 9 >= timeoutSec = 8`) DAN saat sensor eksplisit invalid (`valid = false`), memastikan implementasi yang mengabaikan validasi sensor atau menghardcode `10` di `confirmRecovery()` langsung ditolak.
   - **`AUD-CP07-02` (S2 — CLOSED):** `validateSnapshotSchema` `v9` (`greenhouseStore.js`) kini memvalidasi penuh struktur & provenance `missions.M5.fluctuationResult`, `journal.debuggingReport`, dan `journal.commissioningCertificate` (terikat ke `FINAL_COMMISSIONING_PASSED`, identitas, `20/20`, `95/95`, revisi kode, `6/6` F01–F06, serta menolak laporan/sertifikat prematur sebelum commissioning).
   - **`AUD-CP07-03` (S2 — CLOSED):** Metrik QA hook dipisahkan secara transparan: `PRODUCTION_HTML_QA_HOOK_COUNT=0` (terverifikasi 0 pada `Smart_Greenhouse_IoT_Premium_Offline.html`) vs `SOURCE_GUARDED_QA_HOOK_COUNT=1` (terjaga ketat di balik `import.meta.env.VITE_ENABLE_QA_HOOK === 'true'` di `app/src/main.js`, ter-tree-shake di build produksi).
   - **`AUD-CP07-04` (S3 — CLOSED):** Seluruh dokumen sekunder (`QA_REGISTRY.md`, `SCENE_LEARNING_CONTRACTS.md`, `LEARNING_ALIGNMENT_MATRIX.md`, `PRODUCT_COMPARISON_MATRIX.md`) diselaraskan ke `CP07` (`9a2d69d`) dan seluruh angka ukuran bundle diambil eksak 1:1 dari `04_build_prod.log`.

---

## 2. Bukti Pengujian Terlog (`evidence/checkpoints/CP07/logs/` — Revisi `9a2d69d`)

| Log | Pemeriksaan | Exit Code | Hasil Aktual |
|---|---|---:|---|
| `00_environment.log` | Identitas lingkungan & Git SHA | `0` | macOS arm64 (`darwin 25.6.0`), Node `v26.13.0`, npm, ffmpeg, Python 3, `CODE_SHA=9a2d69d` |
| `01_unit_test.log` | `npm run test:unit` | `0` | **`40/40` PASS (`0` fail, `1035.10 ms`)** — termasuk 3 regresi adversarial `AUD-CP07-01` & 6 regresi snapshot `AUD-CP07-02` |
| `02_build_qa.log` | `npm run build:qa` | `0` | QA build berhasil |
| `03_e2e_qa_hooks.log` | `TEST_PORT=4180 npm run test:e2e:qa` | `0` | GPU disposal `478/20 → 0/0` PASS |
| `04_build_prod.log` | `npm run build` | `0` | `34` modul, `729 ms`, HTML `67.72 kB`, CSS `51.39 kB` (`10.50 kB` gzip), JS IIFE `948.00 kB` (`261.29 kB` gzip) |
| `05_package_offline.log` | 2× `npm run package:offline` | `0` | **`REPRODUCIBLE_ZIP_MATCH=EXACT_BYTE_IDENTICAL`** — HTML `2.59 MB` (`2.715.724` B, SHA-256 `191e5c17...`), ZIP `1.46 MB` (`1.530.674` B, SHA-256 `be86ddec...`), Dual exact SHA-256 CSP |
| `06_e2e_cp07.log` | `TEST_PORT=4181 npm run test:e2e:cp07` | `0` | **PASS** — `S18`–`S22`, 6 screenshot `1366×768`, zero scroll `1366×768`/`1280×720`/`1920×1080`, zero mobile overflow `360×800`, Journal Certificate, Reload Resume `v9`, `0` errors, `0` external requests |
| `07_e2e_offline_file.log` | `npm run test:e2e:offline-file` | `0` | **PASS** — Direct `file://` launch penuh **`S00` → `S22` (`World State 4`, `M5: 20/20`, `M6: LOCKED`)** + lone single-file portability test, `0` errors, `0` external requests |
| `08_e2e_cp06_regression.log` | `TEST_PORT=4182 npm run test:e2e:cp06` | `0` | **PASS** (`M4: 30/30`, `M5: AVAILABLE`, `M6: LOCKED`) |
| `09_e2e_cp05r1_regression.log` | `TEST_PORT=4183 npm run test:e2e:cp05r1` | `0` | **PASS** (multi-viewport `1366`/`1280`/`1920`/`360`) |
| `10_e2e_cp05_regression.log` | `TEST_PORT=4184 npm run test:e2e:cp05` | `0` | **PASS** |
| `11_e2e_cp04_regression.log` | `TEST_PORT=4185 npm run test:e2e:cp04` | `0` | **PASS** |
| `12_e2e_cp03_regression.log` | `TEST_PORT=4190 npm run test:e2e` | `0` | **PASS** (`REG-001`..`005` + harness resilience) |
| `13_demo_video.log` | `npm run record:cp07` + `ffprobe` | `0` | **`CP07_demo_S18_S22.mp4`** (`5.60 MB` / `5.874.129` B, `122.44 s`, `1280×720`, H.264 `25 fps`) |
| `14_static_and_integrity.log` | Static guards + Starter fixture | `0` | `PRODUCTION_HTML_QA_HOOK_COUNT=0`, `SOURCE_GUARDED_QA_HOOK_COUNT=1`, `INNERHTML_EXEC=0`, `DISTRAKTOR_COUNT=0`, `UNSAFE_INLINE_SCRIPT=0`, `WEBP_TOTAL_COUNT=19` (`3` master + `16` item), `ARCHIVE_DIRTY=0`, `HACCP_DIRTY=0`, `validate_fixture.py --all PASS (14/14)` |

---

## 3. Deliverable Offline & Bukti Visual (`9a2d69d`)

- **Standalone Offline HTML:** `/Volumes/ADI/Lab Maya Greenhouse/Smart_Greenhouse_IoT_Premium_Offline.html` (`2.59 MB`, `2.715.724` B, SHA-256 `191e5c177d07727cb155dca45101c45796c9465a037980400c66cc94754dccd3`)
- **Offline ZIP Bundle:** `/Volumes/ADI/Lab Maya Greenhouse/Smart_Greenhouse_IoT_Premium_Offline.zip` (`1.46 MB`, `1.530.674` B, SHA-256 `be86ddec7d0c6629b297f1e6e9c10421180e5d80bbf79cb598c2561dafd1d737`)
- **Video Demo Walkthrough:** `evidence/checkpoints/CP07/CP07_demo_S18_S22.mp4` (`122.44 s`, `1280×720` H.264)
- **Arsip Audit Codex #1 (`18964d6`):** `evidence/checkpoints/CP07/CODEX_CP07_AUDIT_18964d6.md`
- **Laporan Final Delta Re-Audit Codex (`9a2d69d` / `90f00c9`):** `evidence/checkpoints/CP07/CODEX_CP07_AUDIT.md` (**`APPROVE_WITH_NOTES`**, `0` S0–S3)
- **Screenshot Terverifikasi Visual (`1366×768`):**
  - `evidence/checkpoints/CP07/screenshots/s18_fluctuation_1366x768.png`
  - `evidence/checkpoints/CP07/screenshots/s19_net_stale_local_on_1366x768.png`
  - `evidence/checkpoints/CP07/screenshots/s20_sensor_timeout_10s_1366x768.png`
  - `evidence/checkpoints/CP07/screenshots/s21_debugging_patched_6_of_6_1366x768.png`
  - `evidence/checkpoints/CP07/screenshots/s21_fault_latch_held_1366x768.png`
  - `evidence/checkpoints/CP07/screenshots/s22_commissioning_world_state_4_1366x768.png`
  - `evidence/checkpoints/CP07/screenshots/s22_direct_file_protocol_1366x768.png`

---

## 4. Pengujian yang Belum Dijalankan (`NOT_RUN` — Jujur)

- Uji perangkat fisik Windows Intel Core i3 RAM 8 GB, Linux, Firefox, Safari fisik macOS/iOS, Android/iPhone, dan uji kelas siswa nyata: **`NOT_RUN`** (dijadwalkan pada `CP08` / `CP13`).
- Rekaman dubbing suara asli Owner (`CP10`): **`0/46` (`PENDING_OWNER_RECORDING`)** — `41/46` cue aktif subtitel sinkron, nol TTS/voice clone.
- Browser E2E independen di sandbox Codex: **`NOT_RUN / BLOCKED_SANDBOX_EPERM`** (`listen EPERM 127.0.0.1:4181`); dicatat jujur tanpa diklaim PASS independen.
