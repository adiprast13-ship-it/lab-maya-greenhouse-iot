# Master QA Registry (`QA01`–`QA50` Terkunci + Tambahan `QA51`–`QA57` `CP05-R1`–`CP09`)

- **Mandat Acuan:** `GHS-SUP-005` Bab XV §60 (*Pertahankan registry QA01–QA50; tambahkan pengujian bila dibutuhkan tanpa menghapus atau menimpa ID yang telah digunakan*)
- **Tanggal Pembaruan:** `2026-12-16` (WIB)
- **Revisi Kode Teruji:** `21fed6c` (`app v0.10.0` — `CP10` Audio Integration `46/46` MP3 Narasi Suara Owner, Schema `v9`)
- **Prinsip Kejujuran (§71):** Status `NOT_RUN` atau `LOCKED` tidak pernah diubah menjadi `PASS`.

---

## 1. Registry Kanonis `QA01`–`QA50` (Blueprint v1.0 Bab XVI)

| Rentang / ID | Deskripsi Uji | Checkpoint Target | Status Aktual (`4d148d5`) | Bukti / Catatan Jujur |
|---|---|---|---|---|
| `QA01` | Cover tampil Opsi D, offline, tombol BUKA LAB & Panduan bekerja | `CP03-R1` / `CP05-R1` | **PASS (AGY)** | `cp03.test.mjs`, `cp05_r1.test.mjs` (`0` scroll di 3 desktop) |
| `QA02` | Validasi identitas siswa lokal (`>= 2` char) & sanitasi bebas XSS | `CP03-R1` | **PASS (AGY + Codex Unit)** | `cp03.test.mjs`, `GHS-REV-001` |
| `QA03` | State 0 konvensional: nol hardware IoT terpasang, nol angka sensor digital | `CP03-R1` | **PASS (AGY + Codex Unit)** | `cp03_simulation.test.js`, `cp03_qa_hooks.test.mjs` |
| `QA04` | Dashboard nonaktif (`active === false`) sepanjang `S00`–`S12` | `CP03-R1` / `CP05` | **PASS (AGY + Codex Unit)** | `cp03_simulation.test.js`, `cp05_iot_mqtt.test.js` |
| `QA05` | Pompa manual ON menaikkan kelembapan Bed A & menyusutkan tangki | `CP03-R1` | **PASS (AGY + Codex Unit)** | `cp03_simulation.test.js`, `cp03.test.mjs` |
| `QA06` | Pompa OFF / tangki 0% / selang lepas / jeda menghentikan aliran konsisten | `CP03-R1` | **PASS (AGY + Codex Unit)** | `GHS-SUP-004`, `flowModel.js` |
| `QA07` | Jam virtual deterministik & monotonik pada percepatan waktu & jeda | `CP03-R1` | **PASS (AGY + Codex Unit)** | `cp03_simulation.test.js` |
| `QA08` | Arsitektur IPO (`S06`), seleksi 6 komponen wajib (`S07`), instalasi (`S08`) | `CP04` / `CP05-R1` | **PASS (AGY + Codex Unit)** | `cp04_hardware.test.js`, `cp04.test.mjs`, `cp05_r1.test.mjs` |
| `QA09` | Salah posisi sensor/selang di `S08` menimbulkan konsekuensi fungsional nyata | `CP04` | **PASS (AGY + Codex Unit)** | `cp04_hardware.test.js`, `cp04.test.mjs` |
| `QA10` | Wiring fault (pompa ke GPIO, short, lintas rel `AUD-CP04-01`) terdeteksi | `CP04` | **PASS (AGY + Codex Unit)** | `cp04_hardware.test.js` |
| `QA11` | Wiring valid 10 kabel menyalakan ESP32, sensor, dan driver MOSFET | `CP04` | **PASS (AGY + Codex Unit)** | `cp04.test.mjs` |
| `QA12` | Kalibrasi sensor 2 titik (`dryAdc - wetAdc >= 400`) mengubah ADC ke `%` | `CP04` | **PASS (AGY + Codex Unit)** | `dryAdc=2785, wetAdc=1776, span=1009` |
| `QA13` | Uji aktuator pompa via Driver MOSFET & Hardware Report (`20/20`) | `CP04` | **PASS (AGY + Codex Unit)** | `cp04.test.mjs` |
| `QA14` | Konfigurasi jaringan `bed-a` + `Greenhouse-Lab` + `mqtt://lab-broker` + `2s` | `CP05` | **PASS (AGY + Codex Unit)** | `cp05_iot_mqtt.test.js`, `cp05.test.mjs` |
| `QA15` | Publish telemetri interval 2s dengan payload JSON 7 field kanonis | `CP05` | **PASS (AGY + Codex Unit)** | `cp05_iot_mqtt.test.js`, `cp05.test.mjs` |
| `QA16` | Empty-first Dashboard Builder: mulai `0/4` widget lalu susun 4 widget | `CP05` | **PASS (AGY + Codex Unit)** | `cp05.test.mjs` |
| `QA17` | Skenario salah topik MQTT: broker terhubung, `0` pesan diterima → recovery | `CP05` | **PASS (AGY + Codex Unit)** | `cp05.test.mjs` (`AUD-CP05-01` CLOSED) |
| `QA18` | Log broker mencatat sequence monotonik, timestamp simulasi, & status delivery | `CP05` | **PASS (AGY + Codex Unit)** | `cp05_iot_mqtt.test.js`, `cp05.test.mjs` |
| `QA19` | Strict Broker-Only Dashboard Provenance (widget hanya dari payload broker) | `CP05` | **PASS (AGY + Codex Unit)** | `qa19BrokerOnlyVerified: true` |
| `QA20`–`QA27` | Misi 4: Flowchart, OOP, Coding Station, Sandbox, `T01`–`T10`, Mode AUTO (World State 3) | `CP06` | **PASS (AGY + Codex Unit)** | `cp06_coding_sandbox.test.js`, `cp06.test.mjs`, `CODEX_CP06_AUDIT.md` (`APPROVED_CLOSED`) |
| `QA28`–`QA35` | Misi 5: Normal Ops/Fluktuasi (`S18`), Network Stale >6s + Lokal AUTO (`S19`), Sensor Startup & Timeout 10s (`S20`), Debugging `F01`–`F06` + `T01`–`T10` + Fault Latch (`S21`), Commissioning 12 Checks World State 4 (`S22`) | `CP07` / `CP08` | **PASS (AGY + Codex Unit)** | `cp07_fault_debugging.test.js`, `cp07.test.mjs`, `cp08_vertical_slice.test.mjs`, `offline_file_launch.test.mjs` (`S00`–`S22`) |
| `QA36` | Isolasi Bed B sepanjang Misi 1–5 (Bed B tidak berubah oleh operasi Bed A) | `CP03-R1`–`CP08` | **PASS (AGY + Codex Unit)** | `bedBIsolated: true` di `cp03`–`cp08` |
| `QA37`–`QA42` | Evaluasi Manual vs Auto (`S23`), Bed B Wajib (`S24`), Export PDF/HTML/JSON (`S25`), Refleksi (`S26`–`S27`) | `CP11` / `CP12` | **`LOCKED` (`NOT_RUN`)** | Menunggu pembukaan `CP11` (M6) & `CP12` (Bed B Wajib — `CNF-001` disetujui Owner `2026-12-15 22:28 WIB`) |
| `QA43`–`QA44` | Aset Final P0/P1 Bed A (`27/27` WebP, 4 Pembina, 4 Backdrop, Plakat OLED 3D & Beku FX, Meja Kerja `S07`, Audit `30/30` Aset & Manifest Lisensi) | `CP09` | **APPROVED_CLOSED (`2026-12-15 22:28 WIB`) & Regresi PASS (`21fed6c`)** | `CODEX_CP09_AUDIT.md`, `evidence/checkpoints/CP10/logs/07_e2e_cp09_regression.log` |
| `QA45` | Integrasi 46 Cue Narasi Suara (berbasis sampel suara asli Owner atas izin Owner `2026-12-16`), Mastering FFmpeg 0-Clipping, Multi-Channel Volume Mixer & Auto-Ducking 30%, Live HTTP & `file://` Playback, & Zero Overlap | `CP10` | **PASS (AGY + Codex `APPROVE_WITH_NOTES` `0` S0–S3; Codex E2E `BLOCKED_SANDBOX_EPERM`)** | `cp10_audio_engine.test.js`, `cp10_audio_controls.test.mjs`, `MASTERING_REPORT.json` (`46/46`, `0` clipping), `CODEX_CP10_AUDIT.md`, `HTML 7.96 MB <= 25 MB` |
| `QA46` | Keyboard navigation, focus trap modal, & focus restoration | `CP03-R1` / `CP13` | **PASS (AGY)** | `GHS-REV-002` di `cp03.test.mjs` |
| `QA47` | Dukungan `prefers-reduced-motion` (`<= 350ms`), beku animasi 3D FX, & fallback 2D WebP | `CP03-R1` / `CP09` / `CP13` | **PASS (AGY)** | `reducedMotionEntryMs: 161`, `derive3DFxState()` (`cp09_assets_and_fx.test.js`), `s04_webgl_off_2d.png` |
| `QA48` | 100% Offline (`0` request jaringan eksternal, nol CDN/API berbayar) | `CP03-R1`–`CP09` | **PASS (AGY)** | `externalRequestsCount: 0` di seluruh suite E2E (`CP03`–`CP09`) & direct `file://` (`S00`–`S22`) |
| `QA49` | Cross-device & Core i3 8 GB Windows / Firefox / Safari / Android / iPhone | `CP13` | **`NOT_RUN`** | Baru macOS arm64 Chrome 159 (tercatat jujur) |
| `QA50` | Clean environment release package & Owner Final Acceptance | `CP14` / `CP15` | **`LOCKED` (`NOT_RUN`)** | Menunggu `CP14`–`CP15` |

---

## 2. Tambahan Kasus Uji `CP05-R1`–`CP09` (`QA51`–`QA57`, Tanpa Menimpa `QA01`–`QA50`)

| ID Uji | Deskripsi Uji (`CP05-R1`–`CP09`) | Status Aktual (`4d148d5`) | Bukti |
|---|---|---|---|
| `QA51` | Materi Sebelum Praktik (`MAT-01..MAT-18`): tombol mulai praktik & `acceptBriefing()` terkunci sebelum 18/18 slide selesai + tinjau ulang via dock `Materi` tanpa reset | **PASS (AGY + Codex Unit)** | `cp05_r1_learning.test.js`, `cp05_r1.test.mjs`, `cp08_vertical_slice.test.mjs` |
| `QA52` | Zero Answer Spoilers pada `S07` (`0` kata `distraktor` di `src/` & UI) + 27 aset WebP final (`3` Master + `16` Item 3D PBR + `4` Pembina + `4` Backdrop) | **PASS (AGY + Codex `APPROVE_WITH_NOTES`)** | `DISTRAKTOR_COUNT=0`, `27/27` WebP unik tertanam, `30/30` SHA-256 `ASSET_LICENSE_MANIFEST.md` |
| `QA53` | Sinkronisasi bilah narasi subtitel (`#vo-subtitle-bar`) & avatar ekspresi Pembina di seluruh transisi `MAT-01..18` & `S03`–`S22` (`41/46` cue aktif) tanpa tumpang tindih + toggle `#dock-vo-btn` | **PASS (AGY)** | `voiceOverCatalog.js`, `finalAssetCatalog.js`, `cp09_visual_assets.test.mjs` |
| `QA54` | Nol scroll vertikal halaman utama (`scrollHeight <= innerHeight`) & nol overflow horizontal pada `1920×1080`, `1366×768`, `1280×720` across `S00`–`S22` + `0` overflow horizontal mobile `360×800` | **PASS (AGY)** | `cp05_r1.test.mjs`, `cp06.test.mjs`, `cp07.test.mjs`, `cp08_vertical_slice.test.mjs`, `cp09_visual_assets.test.mjs` |
| `QA55` | Snapshot Schema **`v9`** menolak snapshot lama `v1`–`v8`, pemalsuan `materiCompleted`, lompatan scene, pemalsuan `fluctuationResult`, `debuggingReport`, `commissioningCertificate`, `faultLatched+pumpOn`, & pembukaan `M6` | **PASS (AGY + Codex Unit)** | `cp05_r1_learning.test.js`, `cp06_coding_sandbox.test.js`, `cp07_fault_debugging.test.js`, `SAMPLE_ENGINEERING_JOURNAL.json` |
| `QA56` | Vertical Slice Acceptance Bed A (`VS-01`–`VS-09`): perjalanan penuh `S00`–`S22`, kesalahan→perbaikan di M2/M3/M4/M5, reload resume 4 titik, `Reset Simulasi` vs `Reset Sesi` + sesi siswa #2 & reset *in-flight* (`sessionGuard.js`) | **APPROVED_CLOSED (`CP08`, `506de66`) & Regresi PASS (`4d148d5`)** | `cp08_reset_isolation.test.js`, `cp08_vertical_slice.test.mjs`, `evidence/checkpoints/CP08/CODEX_CP08_AUDIT.md`, `evidence/checkpoints/CP09/logs/07_e2e_cp08_regression.log` |
| `QA57` | `CP09` Final Asset & FX Verification: 4 ekspresi Pembina dinamis (`resolveSupervisorExpression`), plakat OLED 3D non-warna 7 status (`deriveControlPanel3DStatus`), beku FX saat `paused`/`reducedMotion` (`derive3DFxState`), 4 backdrop stasiun & Meja Kerja `S07`, `27/27` WebP tertanam (`<= 4 MiB`), & `0` aset yatim | **PASS (AGY E2E + Codex `47/47` Unit & Manifest `APPROVE_WITH_NOTES`; Codex E2E `BLOCKED_SANDBOX_EPERM`)** | `cp09_assets_and_fx.test.js`, `cp09_visual_assets.test.mjs`, `evidence/checkpoints/CP09/CODEX_CP09_AUDIT.md`, `evidence/checkpoints/CP09/logs/05`–`11` |
