# Laporan Checkpoint `CP06` — Algorithm & OOP Runtime (`Misi 4: S14`–`S17`) + Zero-Essay `S05`

- **Project ID:** `GHS-001` — Lab Maya Smart Greenhouse IoT (*From Manual Farming to Smart Farming*)
- **Tanggal:** `2026-12-14` (WIB)
- **Branch:** `pilot/ghs-001`
- **Code SHA (`app v0.6.0`):** `5fc3dd02bfc0427d6b450e3aa83705859dc7ad75` (`5fc3dd0`; memperkeras `43b7b8f` → `98ce38e` → `5fc3dd0` untuk penutupan penuh `AUD-CP06-01`)
- **Mandat Acuan:** `MASTER_PRODUCTION_BLUEPRINT_v1.0.md` + `GHS-SUP-005` Bab VIII (§22–§29) + Persetujuan Eksplisit Owner (`2026-12-13 23:57 WIB`: hapus seluruh esai tertulis di `S05` & buka `CP06`)
- **Status Checkpoint:** **`READY_FOR_INDEPENDENT_CODEX_REAUDIT`** *(Arsip audit Codex `50c368e` & `4d0e3c1` tersimpan verbatim; seluruh temuan `AUD-CP06-01` termasuk topik non-kanonis valid secara sintaksis, binding `IOT_REPORT_GENERATED`, & binding 1:1 `lastBrokerMessage` serta judul H1 `RUNTIME_THREAT_MODEL.md` ditutup penuh pada `5fc3dd0`; `CP07`–`CP15` tetap `LOCKED`)*
- **Biaya:** **Rp0** (100% offline, nol CDN, nol API berbayar)

---

## 1. Pekerjaan yang Benar-Benar Selesai (Terverifikasi pada `5fc3dd0`)

### A. Penghapusan Seluruh Isian Esai Tertulis pada `S05` (Persetujuan Owner `2026-12-13`)
- Seluruh elemen `<textarea>` (*Catatan Observasi* dan *Usulan Kebutuhan Otomatisasi*) pada `S05` dihilangkan penuh (`0` `<textarea>` pada `#panel-s05-report`).
- Diganti daftar pilihan terstruktur otomatis (`MANUAL_OBSERVATION_OPTIONS` & `AUTOMATION_PROPOSAL_OPTIONS`) sehingga Misi 1 dinilai otomatis **10/10** (`4` praktik manual + `3` observasi + `3` analisis kelemahan & kebutuhan otomatisasi) dengan status `PASSED` dan `reviewRequiredMaxM1 = 0`.

### B. Implementasi Penuh Misi 4 (`S14`–`S17`, 30 Poin Otomatis, World State 3 — `Automated`)
1. **`S14` — Algorithm Design (`6` poin):**
   - *Interactive Flowchart Builder* 6 blok (`app/src/core/coding/flowchartModel.js` + `app/src/ui/codingStation.js`) dengan simulator input langsung (toggle validitas sensor, status awal pompa `ON`/`OFF`, slider kelembapan, preset cepat `30%`/`35%`/`40%`/`45%`/`50%`).
   - Aturan batas inklusif histeresis kanonis (`< 35` ON, `> 45` OFF, `[35, 45]` inklusif HOLD, sensor invalid OFF) diuji pada 10 vektor batas nyata; flowchart salah ditolak deterministik.
2. **`S15` — OOP Learning (`4` poin pemetaan + `4` poin `T01`–`T04` = `8` poin OOP):**
   - Diagram komposisi interaktif 3 class (`SoilSensor`, `WaterPump`, `IrrigationController`) yang menampilkan langsung 3 aset 3D studio PBR WebP nyata (`item_capacitive_sensor.webp`, `item_water_pump_12v.webp`, `item_esp32_devkit.webp`) melalui `ITEM_ASSET_MAP` + 6 soal pemetaan konkret (`app/src/core/coding/oopCatalog.js`).
3. **`S16` — Coding Station & 5-Layer Isolated Sandbox (`16` poin Test Runner `T01`–`T10`):**
   - IDE lokal bebas CDN dengan nomor baris, *syntax highlighter* Safe-DOM (`0` `.innerHTML`), tombol **Run & Uji T01–T10**, **Stop**, **Reset Starter**, 3 tingkat **Petunjuk**, Console Output, dan penjelas error edukatif Bahasa Indonesia.
   - **Sandbox 5 Lapis (`app/src/core/coding/studentSandbox.js`):**
     1. Null-origin `<iframe sandbox="allow-scripts">` dengan CSP kriptografis tepat **tanpa `'unsafe-inline'`** (`sha256-uJyBcrso2nZD1mgnMMVMF8WnzUXjOwMMMdkLjXPZgv4=`) yang meluncurkan Dedicated `Blob` Worker baru per eksekusi.
     2. Pembekuan prototipe inti (`Object/Array/String/Number/Boolean/Function.prototype`), penghapusan & shadowing API berbahaya (`fetch`, `XMLHttpRequest`, `WebSocket`, `importScripts`, `indexedDB`, `caches`, `BroadcastChannel`, `postMessage`, `navigator`, `eval`, `Function`), serta token penutup (*closure nonce*) per-run.
     3. Watchdog timeout keras (`1500 ms` suite / `300 ms` tick AUTO) + `Stop` manual + pemulihan iframe bersih setelah terminasi `while (true) {}`.
     4. Validasi skema & kuota ketat sisi host (kode ≤ `16 KB`, console ≤ `64 × 200` karakter, respons ≤ `32 KB`).
     5. Host-owned oracle `T01`–`T10` (`app/src/core/coding/testRunner.js`) termasuk ambang tersembunyi `T08` `(28, 42)` & `(40, 58)` serta multi-bed independen `T10` `(22, 34)` & `(52, 68)` — starter code tak diubah wajib gagal (`3/10`), kode hardcode `35/45` ditolak pada `T08`/`T10`.
4. **`S17` — System Integration & Mode AUTO World State 3 (`4` poin kontrol nyata):**
   - Mode `STUDENT_OOP_AUTO` hanya terbuka setelah `S14`, `S15`, dan `10/10` `T01`–`T10` lulus.
   - Setiap siklus AUTO mengeksekusi kode OOP siswa di sandbox dengan pembacaan sensor terkalibrasi aktual Bed A, mengendalikan pompa nyata + animasi aliran air + perubahan tekstur tanah PBR 3D, sementara batas keselamatan fisik (tangki kosong / wiring fault / clock paused) tetap terpisah di `deriveWaterFlowState()`.
   - Perubahan ambang di kode siswa (`(35, 45)` → `(40, 55)`) terbukti langsung mengubah perilaku kontrol dan tampilan ambang aktif di `S17`.
   - `M5` (`CP07`) dan `M6` (`CP11`) terkunci ketat (`LOCKED`).
5. **Snapshot `v8` & Pemaketan Offline Mandiri (`file://` Direct Launch):**
   - `SNAPSHOT_SCHEMA_VERSION = 8` menolak snapshot lama (`v1`..`v7`) dan memverifikasi ulang seluruh evidence `M1`–`M4` menggunakan validator terpadu `validateMqttEnvelopeList` untuk **baik `broker.messages` maupun arsip rollover `iotReport.mqttLogSample`** (wajib `CANONICAL_TELEMETRY_TOPIC`, binding `IOT_REPORT_GENERATED`, & binding 1:1 `lastBrokerMessage`; `AUD-CP06-01` CLOSED penuh).
   - `Smart_Greenhouse_IoT_Premium_Offline.html` (`2.49 MB`, `2.611.348` B, SHA-256 `7510869bd22caaedeadbcbbac5f5f641baf597be25288795774dbe6d0a8d1782`) & reproducible `Smart_Greenhouse_IoT_Premium_Offline.zip` (`1.43 MB`, `1.503.699` B, SHA-256 `488c19546cd3de9b8d4a973fb9ec481f35fe0dca175c94613d268e3cc118e213`) lulus pengujian langsung via protokol `file://` dari `S00` hingga `S17`!

---

## 2. Indikator Progres Jujur (Terpisah — `GHS-SUP-005 §74`)

| Indikator | Status Aktual (`5fc3dd0`) | Catatan Jujur |
|---|---|---|
| **Scene Aktif Terverifikasi** | `18 / 28` (`S00`–`S17` + `18` slide Materi `MAT-01..MAT-18`) | `S18`–`S27` (`CP07`, `CP11`, `CP12`) tetap `LOCKED`. |
| **Checkpoint Disetujui Owner** | `CP00`–`CP05-R1` (`8` gate termasuk `CP03-R1` & `CP05-R1`) | `CP06` menunggu Audit Codex & Owner Approval; `CP07`–`CP15` `LOCKED`. |
| **Skor Aktif Rubrik 100 Poin** | `75 / 100` otomatis aktif (`M1:10 + M2:20 + M3:15 + M4:30`) | `25 / 100` (`M5:20 + M6:5`) tetap `LOCKED`. |
| **Aset Visual Tertanam** | `19` WebP unik (`3` Master Opsi D + `16` Studio 3D Item) | Aset final tambahan `CP09` belum dibuka (`LOCKED`). |
| **Audio Dubbing Owner (`CP10`)** | `0 / 46` rekaman (`36` cue runtime aktif dengan subtitel) | `PENDING_OWNER_RECORDING` — nol TTS/voice clone. |
| **Cakupan Uji AGY (`5fc3dd0`)** | `13 / 13` log PASS (`36/36` unit, `7/7` E2E, MP4 `87.6 s`) | Uji fisik Windows Core i3 / Linux / Firefox / Safari / Mobile & UAT siswa: `NOT_RUN`. |

---

## 3. Ringkasan Bukti Uji Aktual pada `5fc3dd0` (13/13 `exit=0`)

| Log | Pengujian | Hasil | Ringkasan Bukti |
|---|---|---|---|
| `logs/01_unit_test.log` | `npm run test:unit` | **PASS (`36/36`, `960 ms`)** | Mencakup `S14`, `S15`, `S16` (`ADV-01`..`ADV-07`, `IFRAME_BOOTSTRAP_SHA256`, `T01`–`T10`), `S17` AUTO + bukti edit kode + `v8` snapshot + regresi positif/negatif `AUD-CP06-01` (11 vektor pemalsuan rollover termasuk topik non-kanonis valid secara sintaksis) + seluruh regresi M1–M3. |
| `logs/02_build_qa.log` & `03_e2e_qa_hooks.log` | `npm run build:qa` & `test:e2e:qa` | **PASS** | Disposal GPU WebGL `478 geometries / 20 textures → 0 / 0`, `rebuiltOk: true`. |
| `logs/04_build_prod.log` | `npm run build` | **PASS (`667 ms`, `0` warn)** | `31` modul, CSS `44.88 kB`, JS IIFE `863.77 kB` (`237.55 kB` gzip). |
| `logs/05_package_offline.log` | `npm run package:offline` (2× run) | **PASS (`PACKAGED_VERIFIED`)** | `REPRODUCIBLE_ZIP_MATCH=EXACT_BYTE_IDENTICAL` (`488c1954...`). |
| `logs/06_e2e_cp06.log` | `npm run test:e2e:cp06` | **PASS (`0` err, `0` ext)** | Semua 13 demo §29 PASS, nol scroll `1366×768`/`1280×720`/`1920×1080`, mobile `360×800` nol overflow, `7` screenshot disimpan. |
| `logs/07_e2e_offline_file.log` | `npm run test:e2e:offline-file` | **PASS (`0` err, `0` ext)** | Direct `file://` penuh `S00`–`S17` (null-origin iframe + Blob Worker + World State 3 AUTO + lone copied HTML). |
| `logs/08`–`11_e2e_*_regression.log` | Regresi `CP05-R1`, `CP05`, `CP04`, `CP03-R1` | **PASS (4/4)** | Nol regresi di seluruh misi & alur sebelumnya; `CP05-R1` 96 cek viewport nol scroll. |
| `logs/12_demo_video.log` | `npm run record:cp06` + `ffprobe` | **PASS (`87.60 s`)** | `evidence/checkpoints/CP06/CP06_demo_S14_S17.mp4` (`4.237.561` B, H.264 `1280×720`, `2190` frame) direkam langsung dari `file://`. |
| `logs/13_static_and_integrity.log` | Keamanan statis, CSP ganda, WebP, arsip, fixture | **PASS (`FIXTURE_EXIT=0`)** | `0` `__GHS_CP03__`, `0` `.innerHTML`, `0` `distraktor`, `0` `type="module"`, `0` `crossorigin`, `0` `'unsafe-inline'` skrip, `2` exact SHA-256 CSP, `19` WebP unik / `22` ref, `ARCHIVE_DIRTY=0`, `HACCP_DIRTY=0`, fixture `14/14`. |

---

## 4. Artefak Visual & Video (`evidence/checkpoints/CP06/`)

- Video Demo: `evidence/checkpoints/CP06/CP06_demo_S14_S17.mp4` (`4.04 MB`, `87.60 s`, direkam dari `file://`)
- Screenshot 1366×768:
  - `screenshots/s14_flowchart_1366x768.png`
  - `screenshots/s15_oop_1366x768.png`
  - `screenshots/s16_starter_fail_1366x768.png`
  - `screenshots/s16_infinite_loop_stopped_1366x768.png`
  - `screenshots/s16_tests_10_of_10_1366x768.png`
  - `screenshots/s17_auto_pump_on_1366x768.png`
  - `screenshots/s17_m4_passed_1366x768.png`
