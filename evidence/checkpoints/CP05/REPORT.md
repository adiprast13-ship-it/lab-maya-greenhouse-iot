# Laporan Checkpoint CP05 — IoT, Virtual MQTT Broker & Dashboard Builder (Misi 3: S11–S13)

- **Proyek:** Lab Maya Smart Greenhouse IoT (`GHS-001`)
- **Branch:** `pilot/ghs-001`
- **Baseline CP04 Terkunci:** `c66637e` (kode CP04 `683a190`)
- **Revisi Kode CP05 Diuji (Immutable):** `23836f5` (`23836f59d2386fa0544a4745b291689ced9f13bd`) — `app v0.5.0` *(mencakup penutupan `AUD-CP05-01` di `f6354c4` + perbaikan & penghalusan $C^2$ transisi kamera `START` melewati pintu terbuka di `9069837`..`23836f5`)*
- **Tanggal Eksekusi:** `2026-12-12` (WIB)
- **Acuan Otoritatif:** `docs/MASTER_PRODUCTION_BLUEPRINT_v1.0.md` (Bab III, IV, VI §6.6, VII, VIII, XI, XIV, XVI `QA14`–`QA19`, XIX)
- **Status Gate:** `READY_FOR_OWNER_APPROVAL` *(AGY 8/8 logs PASS + Codex Final Delta Audit **`APPROVE_WITH_NOTES`** pada `23836f5`, `0` S0–S3, `AUD-CP05-01 CLOSED`)*
- **Biaya:** **Rp0** (100% offline virtual broker internal; `0` request jaringan eksternal)

---

## 1. Cakupan Implementasi CP05 (Misi 3 — 15 Poin Otomatis)

Seluruh mekanisme Misi 3 dibangun di atas arsitektur CP03-R1 + CP04 tanpa mengubah alur Misi 1–2, tanpa memasang runtime algoritma/OOP CP06 (`controller.mode === 'NONE'`), dan tanpa mengaktifkan Bed B:

1. **Virtual MQTT Broker Engine Offline (`app/src/core/iot/virtualMqttBroker.js` — §6.6):**
   - Mendukung `connect`, `disconnect`, `reconnect`, `publish`, `subscribe`, `unsubscribe`, topic matching (exact, `+`, `#`), delivery deep-cloned (payload immutable terhadap mutasi caller), timestamp simulasi, sequence monotonik, dan log broker terbatas (`maxLogEntries = 80`).
   - Jaringan virtual: `Greenhouse-Lab` (valid) vs distraktor `Guest-School` & `Offline-Local` (ditolak).
   - Identifier broker internal: `mqtt://lab-broker` (ditolak jika alamat salah).
2. **S11 — Network Configuration (`4` poin, `QA14`):**
   - Siswa mengisi Device ID (`bed-a`), Jaringan Virtual (`Greenhouse-Lab`), Alamat Broker Virtual (`mqtt://lab-broker`), dan Interval Telemetry (`2` detik).
   - Validasi ketat menolak `device_id`, jaringan, broker, atau interval yang tidak sesuai; `S12` tetap terkunci sampai koneksi broker sukses.
3. **S12 — MQTT Communication & Wrong-Topic Recovery (`3 + 3 = 6` poin, World State 2, `QA15`, `QA17`, `QA18`):**
   - Transisi ke **World State 2 (Connected)** sementara dashboard tetap nonaktif (`dashboard.active === false`) dan pompa masih manual via driver virtual.
   - Publish cadence tepat **2 detik simulasi** (`T+2s`, `T+4s`, `T+6s`, dst.) dengan payload JSON 7 field kanonis (`device_id`, `moisture_index`, `pump`, `sensor_valid`, `sample_time_s`, `publish_time_s`, `sequence`).
   - **Guided Wrong-Topic Test (`QA17`):** Monitor diarahkan ke `greenhouse/bed-b/telemetry` — broker tetap `CONNECTED` dan mempublish paket, tetapi subscriber menerima **`0` pesan** hingga siswa memperbaiki topik subscribe ke `greenhouse/bed-a/telemetry` dan mengamati pesan masuk kembali.
4. **S13 — Empty-First Dashboard Builder (`3 + 2 = 5` poin -> Total Misi 3 `15/15`, `QA16`, `QA19`):**
   - Dashboard dibuka dalam kondisi **kosong mutlak (`0/4` widget, `dashboard.active === false`)**.
   - Siswa memilih keempat widget wajib (`moisture`, `pump`, `connection`, `timestamp`) lalu menghubungkan klien dashboard ke `mqtt://lab-broker` melalui `subscribe topic`.
   - **Strict Broker-Only Provenance (`QA19`):** Widget dashboard **tidak pernah** membaca langsung nilai `bedA.moistureIndex` atau `bedA.pump.on` dari simulation engine; seluruh nilai berasal eksklusif dari `applyBrokerEnvelopeToDashboard()` (`provenance: 'VIRTUAL_MQTT_BROKER'`). Terbukti di unit test & browser E2E: saat pompa dimatikan di simulator, widget tetap menampilkan `ON` sampai broker mengirimkan paket 2 detik berikutnya (`OFF`, `sequence + 1`), dan saat dashboard subscribe topik salah, seluruh widget menampilkan `Menunggu MQTT…` (`0` pesan).
   - Menghasilkan **IoT Configuration Report & MQTT Communication Log** pada Engineering Journal (`M3.status = 'PASSED'`, `M4.status = 'AVAILABLE'`, `controller.mode === 'NONE'`).
5. **Snapshot Schema v5 & Penutupan `AUD-CP05-01` (`app/src/core/storage/localSession.js`, `greenhouseStore.js`):**
   - Schema `v5` (penolakan deterministik v1–v4) menegakkan prasyarat berjenjang M2 → S11 → S12 → S13 dan memverifikasi ulang seluruh entri `broker.messages` (schema ketat, tepat 7 field kanonis, sequence monotonik `+1`, cadence `>= 2s`, `publishTimeSec <= clock.nowSec`).
   - `publishVerified` wajib dibuktikan oleh minimal 2 paket kanonis sah di `broker.messages`; `wrongTopicObservedZeroDelivery` & `wrongTopicRecovered` wajib dibuktikan oleh entri jurnal salah-topik + paket `0-delivery` diikuti paket `deliveredCount >= 1` di `broker.messages`; `dashboard.lastMessage` & `subscribeVerified` wajib cocok 1:1 (seluruh 7 field + `envelopeId` + `deliveredTo` mengandung `'dashboard-monitor'`) dengan envelope aktual di `broker.messages`.
   - Menolak pemalsuan koheren multi-field (flag + counter + topik + skor) pada snapshot fresh maupun S12/S13 (`AUD-CP05-01` CLOSED).

6. **Perbaikan & Penghalusan $C^2$ Transisi Kamera `START` Melewati Pintu Terbuka (Masukan Owner — `9069837` → `23836f5`):**
   - Akar masalah sebelumnya: `main.js` melewati `scene3d.setStageMode('ENTERING')`, sehingga `_startLoop()` terus menimpa posisi kamera kembali ke lobi luar, dan kurva segmen terpisah menimbulkan jeda/patahan kecepatan.
   - Perbaikan: Satu kurva Bezier-ke-lorong terparameterisasi panjang busur ($C^2$ `smootherstep`, `2,4 detik`, kecepatan `0 → 13,4 → 0 m/s` tanpa jeda/patahan), sinkronisasi satu loop RAF di `GreenhouseScene._startLoop()` (bebas jitter dua RAF), kontinuitas `startPos` aktual dari pose lobi, interpolasi halus FOV (`36° → 53°`), `ResizeObserver`, fade-in panel UI halus, serta asersi unit & E2E (`totalFrames: 21`, `entryCameraSpanZ: 13.4 m`, `entryMinRenderedZ: -2.4 m`, `minDoorDegAtCrossing: 95°`, `entryStageModeOk: true`).

---

## 2. Ringkasan Verifikasi Builder Self-Test (AGY — Revisi Kode `23836f5`)

| # | Pengujian | Perintah | Exit | Hasil Aktual | Bukti Log |
|---|---|---|---|---|---|
| 1 | Unit & Store Integrity | `cd app && npm run test:unit` | `0` | **PASS (`26/26` tes, `99 ms`)** — 15 CP03-R1 + 6 CP04 + 5 CP05 (termasuk 6 regresi pemalsuan koheren `AUD-CP05-01`) | `logs/01_unit_test.stdout.log` |
| 2 | Build QA (`VITE_ENABLE_QA_HOOK=true`) | `cd app && npm run build:qa` | `0` | **PASS** | `logs/02_build_qa.stdout.log` |
| 3 | E2E QA Lifecycle & GPU Disposal | `TEST_PORT=4174 npm run test:e2e:qa` | `0` | **PASS** — `478 geometries / 20 textures -> 0 / 0`, `rebuiltOk: true` | `logs/03_e2e_qa_hooks.stdout.log` |
| 4 | Production Student Build | `cd app && npm run build` | `0` | **PASS** — `24` modules, `dist/ = 3.4M`, `0` `__GHS_CP03__` | `logs/04_build_prod.stdout.log` |
| 5 | **CP05 E2E Full Browser (`S11`–`S13` + `360px`)** | `TEST_PORT=4174 EVIDENCE_DIR=../evidence/checkpoints/CP05 npm run test:e2e:cp05` | `0` | **PASS** — `publishedCountFinal: 14`, `dashReceivedFinal: 6`, `qa19BrokerOnlyVerified: true`, `v5ResumeLiveDeliveryVerified: true`, `0` errors, `0` external requests, `0` horizontal overflow mobile `360×800` | `logs/05_e2e_cp05.stdout.log` |
| 6 | CP04 Regression E2E (`S06`–`S10`) | `TEST_PORT=4174 npm run test:e2e:cp04` | `0` | **PASS** — `dryAdcBefore: 2785`, `wetAdcAfter: 1776`, `calibrationSpan: 1009`, `bedBIsolated: true`, `0` errors | `logs/06_e2e_cp04_regression.stdout.log` |
| 7 | CP03-R1 Regression E2E (`S00`–`S05`) | `TEST_PORT=4174 npm run test:e2e` | `0` | **PASS** — `productionMutableHookExposed: false`, `REG-001`..`REG-005`, XSS, modal focus, `harnessResilience: PASS`, `0` errors | `logs/07_e2e_cp03_regression.stdout.log` |
| 8 | Fixture & Static Security/Isolation | `validate_fixture.py` + `grep` + `git status` | `0` | **PASS** — `14/14` fixture cases, `DIST_QA_HOOK_MATCHES=0`, `SRC_INNERHTML_MATCHES=0`, `HACCP_DIRTY=0`, `ARCHIVE_DIRTY=0` | `logs/08_fixture_and_static.stdout.log` |

---

## 3. Bukti Screenshot Visual CP05 (`evidence/checkpoints/CP05/screenshots/`)

1. `s11_network_config.png` — S11 konfigurasi `bed-a` + `Greenhouse-Lab` + `mqtt://lab-broker` + `2s` valid (`4/15`).
2. `s12_wrong_topic_zero_delivery.png` — S12 uji salah topik (`greenhouse/bed-b/telemetry`): broker `TERHUBUNG`, pesan `#3` & `#4` tercatat `0 Penerima`, tombol S13 tetap terkunci.
3. `s12_mqtt_recovered.png` — S12 topik diperbaiki (`greenhouse/bed-a/telemetry`): pesan `#5` & `#6` `Diterima (s12-monitor) ✓`, skor `10/15`, tombol S13 terbuka.
4. `s13_dashboard_wrong_topic_empty.png` — S13 Dashboard dengan 4 widget tetapi subscribe `greenhouse/wrong/topic`: pompa `ON` di simulator namun semua widget tetap `Menunggu MQTT…` (`0` pesan), membuktikan `QA19`.
5. `s13_dashboard_live_passed.png` — S13 Dashboard live menerima paket broker (`100%`, `OFF`, `CONNECTED`, `VIRTUAL_MQTT_BROKER`), skor `15/15`, Misi 3 `PASSED`, Misi 4 `AVAILABLE`.
6. `s13_mobile_360.png` — Tata letak responsif mobile `360×800` pada S13 tanpa horizontal overflow.
7. `s03_door_entry_passing_open_door.png` — Bukti visual kamera `START` bergerak tepat melewati kedua daun pintu kaca terbuka `95°` masuk ke lorong tengah greenhouse.

---

## 4. Pemisahan Status Verifikasi & Cakupan `NOT_RUN`

- **Builder Self-Test (AGY):** `PASS` pada macOS arm64 (Chrome 159 via Playwright, Node v26.13.0, port `4174`).
- **Independent Codex Final Delta Audit (`23836f5`):** **`APPROVE_WITH_NOTES`** (`0` S0, `0` S1, `0` S2, `0` S3; `AUD-CP05-01 CLOSED`; `26/26` unit, build + `0` hooks/`0` `innerHTML`, `14/14` fixture, audit 10ms lintasan kamera $C^2$ + lifecycle single-RAF/`ResizeObserver` + regresi `QA14`–`QA19` PASS; E2E independen tercatat jujur sebagai `BLOCKED_SANDBOX_EPERM`). Laporan lengkap: `evidence/checkpoints/CP05/CODEX_CP05_REAUDIT_23836f5.md` *(arsip sebelumnya: `CODEX_CP05_REAUDIT_f6354c4.md`, `CODEX_CP05_AUDIT_34dc5ed.md`)*.
- **Owner Acceptance:** `PENDING` *(Stop Rule: dilarang memulai CP06 atau deploy sebelum Owner Approve Gate CP05)*.
- **`NOT_RUN` (Jujur):** Linux runner E2E (tanpa Docker/Linux gratis lokal), benchmark laptop fisik Intel Core i3 8 GB, Firefox & iPhone Safari fisik, serta fitur CP06–CP15.
