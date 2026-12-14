# Laporan Checkpoint `CP07` — Fault, Debugging & Final Commissioning (`Misi 5: S18`–`S22`)

- **Proyek:** Lab Maya Smart Greenhouse IoT (`GHS-001` — *From Manual Farming to Smart Farming*)
- **Checkpoint:** `CP07` — Fault & Debugging (`Misi 5: S18`–`S22`, Bobot `20` Poin, Target **World State 4 — `Reliable Smart Greenhouse`**)
- **Otorisasi Pembukaan:** Persetujuan Eksplisit Owner pada Gate `CP06` (`2026-12-14 10:04:55 WIB`: *"1. Approve, 2. Lanjutkan"*)
- **Branch:** `pilot/ghs-001`
- **Immutable Code SHA:** `18964d6` (`app v0.7.0`, `SNAPSHOT_SCHEMA_VERSION = 9`)
- **Status Saat Ini:** **`READY_FOR_INDEPENDENT_CODEX_AUDIT`** *(AGY 15/15 Verification Logs `EXIT_CODE=0`; menunggu Audit Independen Codex sebelum Gate Persetujuan Owner; `CP08`–`CP15` / `M6: S23`–`S27` tetap `LOCKED`)*
- **Biaya Aktual:** **Rp0**

---

## 1. Ringkasan Implementasi (`18964d6`)

1. **Engine Gangguan Deterministik (`app/src/core/faults/faultEngine.js` & `greenhouseStore.js`):**
   - Sumber waktu tunggal: `VirtualClock.nowSec` (NOL `Date.now()` / `setTimeout` untuk batas timeout).
   - Evaluasi `evaluateFaultTick(nowSec)` dijalankan setiap 1 detik virtual di dalam `stepLogicalTick()`, sehingga akselerasi waktu (misalnya `advanceVirtualSeconds(15)` sekali lompat) **tidak pernah melewati batas eksak** `lastRx + 7s` (`DASHBOARD_STALE_DETECTED`) maupun `startedAt + 10s` (`SENSOR_TIMEOUT`).
   - **S18 — Normal Operation & Stabilitas Fluktuasi:** Mencatat baseline operasi normal aktual, mengeksekusi program histeresis siswa di sandbox terhadap vektor fluktuasi `[34, 36, 34, 36, 46]` dibandingkan kendali 1 ambang (`<35% ON, >=35% OFF` = `4` transisi chatter vs histeresis siswa = `2` transisi stabil), dan memvalidasi analisis terstruktur bebas esai.
   - **S19 — Network Failure (`5/20` Poin):** Memutus broker MQTT virtual (`esp32-bed-a`) sambil mempertahankan kontrol lokal Bed A tetap berjalan (`STUDENT_OOP_AUTO` menyalakan pompa saat media kering). Dashboard tetap hanya membaca `state.dashboard.lastMessage` (provenance broker murni), membekukan timer saat `paused`, menandai **`OFFLINE • DATA LAMA (STALE > 6 dtk)`**, dan membersihkan status stale ketika jaringan dipulihkan serta menerima paket segar.
   - **S20 — Sensor Failure (`Startup Protection` + `10s SENSOR_TIMEOUT`):** Membuktikan `sampledAt === null` menjaga pompa `OFF` (data kosong/invalid **tidak pernah** dianggap `0%`), lalu memutus sinyal sensor saat pompa `ON`; pada `t = 9s` pompa masih berjalan, dan tepat pada `t = 10s` (`>= 10s`) `SENSOR_TIMEOUT` memutus pompa `OFF` serta mengunci `faultLatched = true`. Siswa membandingkan respon kode v1 (`FAILED`).
   - **S21 — Debugging Station (`FAILED → DIAGNOSIS → REVISION → RETEST → PASSED` + `Fault Latch`):**
     - IDE syntax-highlighted bebas `.innerHTML` (`app/src/ui/faultStation.js` + `codingStation.js`), tombol `+ Panduan` komentar fail-safe (tanpa memberi kunci solusi), 3 petunjuk bertahap, ringkasan diff baris `v1 → v2`, serta runner host-owned **`F01`–`F06`** (`app/src/core/coding/faultTestRunner.js`, termasuk **`F06` hidden `timeoutSec = 8` & ambang `(28, 42)` anti-hardcoding**) + regresi penuh **`T01`–`T10`**.
     - **Kebijakan Fault Latch Terkunci:** Ketika kabel sensor disambungkan kembali (`restoreSensorS21`), sensor langsung valid namun `faultLatched` tetap `true` dan pompa tetap `OFF` (termasuk jika siklus AUTO dipanggil) sampai operator mengonfirmasi pemulihan secara eksplisit (`confirmFaultRecoveryS21`).
   - **S22 — Final Commissioning (`12/12` Indikator Aktual → World State 4 `Reliable Smart`):** 12 indikator keandalan dievaluasi langsung dari kondisi nyata engine (hardware, instalasi, wiring, kalibrasi, pompa/isolasi Bed B, jaringan/MQTT 2s, dashboard recovery, flowchart/OOP/T01–T10, S18 fluktuasi, S19 stale/lokal, S20–S21 timeout/patch F01–F06, S21 fault latch recovery) dan menerbitkan **Debugging Report** + **Sertifikat Commissioning Internal (Simulasi)** di Engineering Journal (`M5: 20/20`, Total `M1–M5: 95/95`, `M6: LOCKED`).
2. **Hardening Tambahan:**
   - Guard prasyarat hulu (`M3.status === 'PASSED'` pada aksi M4 & `M4.status === 'PASSED'` pada aksi M5) menutup kemungkinan lompatan urutan API di store.
   - Schema Snapshot **`v9`** menolak `v1`–`v8`, menolak `worldState = 4` palsu, menolak `faultLatched = true` saat pompa `ON`, menolak `M5 = PASSED` tanpa rantai jurnal `FAILED→DIAGNOSIS→REVISION→RETEST→PASSED`, menolak `M6` terbuka, serta menjaga countdown mid-fault secara eksak saat restore sesi.
   - Voice-over register mengaktifkan `DUB-S18`..`DUB-S22` (`41/46` cue aktif subtitel sinkron; `0/46` rekaman suara asli Owner `PENDING_OWNER_RECORDING`, nol TTS / voice clone).

---

## 2. Bukti Pengujian Terlog (`evidence/checkpoints/CP07/logs/` — Revisi `18964d6`)

| Log | Pemeriksaan | Exit Code | Hasil Aktual |
|---|---|---:|---|
| `00_environment.log` | Identitas lingkungan & Git SHA | `0` | macOS arm64 (`darwin 25.6.0`), Node `v26.13.0`, npm, ffmpeg, Python 3, `CODE_SHA=18964d6` |
| `01_unit_test.log` | `npm run test:unit` | `0` | **`40/40` PASS (`0` fail, `1008.12 ms`)** — termasuk 4 test baru CP07 (pure timing, `F01`–`F06` + `T01`–`T10`, full S18–S22 + `v9` anti-forgery, accelerated non-skip + mid-fault restore) |
| `02_build_qa.log` | `npm run build:qa` | `0` | QA build berhasil |
| `03_e2e_qa_hooks.log` | `TEST_PORT=4180 npm run test:e2e:qa` | `0` | GPU disposal `478/20 → 0/0` PASS |
| `04_build_prod.log` | `npm run build` | `0` | `34` modul, `713 ms`, CSS `51.39 kB`, JS IIFE `943.81 kB` (`260.18 kB` gzip) |
| `05_package_offline.log` | 2× `npm run package:offline` | `0` | **`REPRODUCIBLE_ZIP_MATCH=EXACT_BYTE_IDENTICAL`** — HTML `2.59 MB` (`2.711.611` B, SHA-256 `bec34a48...`), ZIP `1.46 MB` (`1.528.876` B, SHA-256 `50e7ad9c...`), Dual exact SHA-256 CSP |
| `06_e2e_cp07.log` | `TEST_PORT=4181 npm run test:e2e:cp07` | `0` | **PASS** — `S18`–`S22`, 6 screenshot `1366×768`, zero scroll `1366×768`/`1280×720`/`1920×1080`, zero mobile overflow `360×800`, Journal Certificate, Reload Resume `v9`, `0` errors, `0` external requests |
| `07_e2e_offline_file.log` | `npm run test:e2e:offline-file` | `0` | **PASS** — Direct `file://` launch penuh **`S00` → `S22` (`World State 4`, `M5: 20/20`, `M6: LOCKED`)** + lone single-file portability test, `0` errors, `0` external requests |
| `08_e2e_cp06_regression.log` | `TEST_PORT=4182 npm run test:e2e:cp06` | `0` | **PASS** (`M4: 30/30`, `M5: AVAILABLE`, `M6: LOCKED`) |
| `09_e2e_cp05r1_regression.log` | `TEST_PORT=4183 npm run test:e2e:cp05r1` | `0` | **PASS** (multi-viewport `1366`/`1280`/`1920`/`360`) |
| `10_e2e_cp05_regression.log` | `TEST_PORT=4184 npm run test:e2e:cp05` | `0` | **PASS** |
| `11_e2e_cp04_regression.log` | `TEST_PORT=4185 npm run test:e2e:cp04` | `0` | **PASS** |
| `12_e2e_cp03_regression.log` | `TEST_PORT=4190 npm run test:e2e` | `0` | **PASS** (`REG-001`..`005` + harness resilience) |
| `13_demo_video.log` | `npm run record:cp07` + `ffprobe` | `0` | **`CP07_demo_S18_S22.mp4`** (`5.85 MB` / `5.846.850` B, `109.00 s`, `1280×720`, H.264 `25 fps`) |
| `14_static_and_integrity.log` | Static guards + Starter fixture | `0` | `QA_HOOK_COUNT=0`, `INNERHTML_EXEC=0`, `DISTRAKTOR_COUNT=0`, `UNSAFE_INLINE_SCRIPT=0`, `ARCHIVE_DIRTY=0`, `HACCP_DIRTY=0`, `validate_fixture.py --all PASS (14/14)` |

---

## 3. Deliverable Offline & Bukti Visual (`18964d6`)

- **Standalone Offline HTML:** `/Volumes/ADI/Lab Maya Greenhouse/Smart_Greenhouse_IoT_Premium_Offline.html` (`2.59 MB`, SHA-256 `bec34a48b6a881fd5b0679d227cfeeaa24010106169fcd5d3c9f2eaeba9609c5`)
- **Offline ZIP Bundle:** `/Volumes/ADI/Lab Maya Greenhouse/Smart_Greenhouse_IoT_Premium_Offline.zip` (`1.46 MB`, SHA-256 `50e7ad9c9ff3de238fec83ced79746b5591a855d867312467c1298b2c56ea9e8`)
- **Video Demo Walkthrough:** `evidence/checkpoints/CP07/CP07_demo_S18_S22.mp4` (`109 s`, `1280×720` H.264)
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
- Rekaman dubbing suara asli Owner (`CP10`): **`0/46` (`PENDING_OWNER_RECORDING`)** — subtitel sinkron aktif, nol TTS/voice clone.
- Audit independen Codex pada `CP07`: **`PENDING`** (akan dieksekusi segera setelah commit arsip bukti ini).
