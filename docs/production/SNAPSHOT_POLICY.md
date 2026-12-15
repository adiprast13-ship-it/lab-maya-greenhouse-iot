# Kebijakan Snapshot & Batas Kepercayaan Offline (`GHS-SUP-003`)

- **Proyek:** Lab Maya Smart Greenhouse IoT (`GHS-001`)
- **Riwayat Versi Schema:** `v3` (`CP03-R1`) → `v4` (`CP04`) → `v5` (`CP05`) → `v6` (`CP05-R1` awal) → `v7` (`CP05-R1 / GHS-SUP-006`) → `v8` (`CP06`, `5fc3dd0`) → **`v9` (`CP07` `9a2d69d` APPROVED_CLOSED → `CP08` `1b2af99` APPROVED_CLOSED → `CP09` Final Asset Production `4d148d5`, `app v0.9.0`, Bed A End-to-End `S00`–`S22`, World State 4 `Reliable Smart`, Schema `v9` tidak berubah)**
- **Schema Aktif:** `schemaVersion = 9` (`STORAGE_KEY = "ghs_smart_greenhouse_session_v1"`)

## 1. Kebijakan Schema & Validasi Ketat (`validateSnapshotSchema`)

Setiap snapshot yang dibaca dari `localStorage` wajib lulus seluruh validasi ketat di `app/src/core/simulation/greenhouseStore.js` sebelum dapat dipulihkan melalui tombol `Lanjutkan Sesi`:

1. **Versi Schema Exact:** Hanya `schemaVersion === 9` (integer ketat) yang diterima. Snapshot lama (`v1`..`v8`) ditolak secara deterministik tanpa migrasi lossy.
2. **Validasi `learning` (18 Materi Visual Sebelum Praktik):**
   - `learning.materiPage` integer ketat `1..18`, `materiVisited` array unik integer `1..18` yang memuat `materiPage`, `materiCompleted` & `subtitleVisible` boolean murni.
   - Seluruh scene praktik (`S03`–`S22`) ditolak apabila `learning.materiCompleted !== true` atau `materiVisited.length !== 18`.
3. **Validasi Tipe Ketat (Tanpa Coercion Longgar):**
   - Seluruh field boolean wajib `typeof v === 'boolean'` (string `"false"`/`"true"`, `0`/`1`, `null` ditolak).
   - Seluruh angka fisik wajib `Number.isFinite` dalam rentang legal (`[0, 100]` kelembapan & tangki, integer non-negatif `clock.elapsedSec`, integer `>= 1` `attemptId`).
4. **Konsistensi M1 Zero-Essay (`S05`), M2 (`S06`–`S10`), M3 (`S11`–`S13` + `AUD-CP06-01` Rollover), & M4 (`S14`–`S17`):**
   - Seluruh konsistensi skor otomatis `M1` (`10`), `M2` (`20`), `M3` (`15`, termasuk `validateMqttEnvelopeList` `requireCanonicalTopic: true` pada live & arsip rollover), dan `M4` (`30`, flowchart + OOP + `T01`–`T10` + AUTO World State 3) tetap diverifikasi ulang 1:1.
5. **Konsistensi M5 (`CP07`: `S18`–`S22`, Deterministic Faults & World State 4 `Reliable Smart`):**
   - `worldState` valid hanya integer `0..4`; `worldState === 4` hanya sah bila `missions.M5.commissioningPassed === true` dan `missions.M5.status === 'PASSED'`.
   - `faults` wajib berisi boolean ketat (`networkFaultActive`, `dashboardStale`, `sensorFaultActive`, `sensorTimeoutTriggered`, `faultLatched`) dan umur timer non-negatif; **invarian keras:** `faults.faultLatched === true` dengan `bedA.pump.on === true` WAJIB DITOLAK.
   - Mid-fault snapshot (misalnya di `S20` pada umur sampel `5s`) mempertahankan `lastValidSampleSec`, `sensorAgeSec`, dan `sensorFaultActive` secara persis sehingga pemulihan sesi melanjutkan countdown hingga tepat `10s`.
   - `missions.M5.fluctuationResult` divalidasi ketat terhadap vektor kanonis `[34,36,34,36,46]`, transisi 1-ambang (`4`), array boolean `dualStates`, dan konsistensi `fewerTransitions` (`AUD-CP07-02`).
   - `missions.M5.status === 'PASSED'` mensyaratkan seluruh rantai audit trail Engineering Journal `FAILED` (`S20_TIMEOUT_FAILED` / `SENSOR_TIMEOUT`) → `DIAGNOSIS` (`S21_DIAGNOSIS_VERIFIED`) → `REVISION` (`S21_CODE_REVISION_SAVED`) → `RETEST → PASSED` (`S21_RETEST_PASSED`), verifikasi ulang `fluctuationAnalysisValid` & `diagnosisValid`, `faultLatchHoldObserved`, `faultRecoveryConfirmed`, `commissioningPassed`, serta **validasi isi & provenance penuh** atas `journal.debuggingReport` dan `journal.commissioningCertificate` (terikat ke event `FINAL_COMMISSIONING_PASSED`, identitas siswa, skor `20/20` & `95/95`, revisi kode, `6/6` F01–F06, dan ditolak bila muncul prematur sebelum commissioning [`AUD-CP07-02`]).
   - `assessment.autoScoreM5` diverifikasi ulang 1:1 terhadap evidence aktif (maksimal `20/20`); total skor otomatis aktif M1–M5 = `95/95`.
   - **Scope Lock `CP10`–`CP15`:** `missions.M6.status === 'LOCKED'` wajib berlaku pada seluruh snapshot `v9`.
   - **Verifikasi End-to-End `CP08` (`APPROVED_CLOSED`) & Regresi `CP09` (`4d148d5`):** Resume reload diverifikasi pada 4 titik (`S04`, `S12`, mid-fault `S20` pada `t+5s` → timeout eksak `t+10s`, dan `S22` World State 4), `SAMPLE_ENGINEERING_JOURNAL.json` lulus `validateSnapshotSchema()`, serta `Reset Sesi` menghapus total `localStorage`, state store, seluruh input/cache UI, & baki Meja Kerja `#s07-workbench-tray`.

## 2. Pembatasan QA Inspection Hook (`window.__GHS_CP03__`)

- **Paket Produksi Siswa (`npm run build`):** `VITE_ENABLE_QA_HOOK` nonaktif; `0` kemunculan `__GHS_CP03__` pada `Smart_Greenhouse_IoT_Premium_Offline.html` dan `typeof window.__GHS_CP03__ === 'undefined'` diverifikasi E2E.
- **Paket QA Eksplisit (`npm run build:qa`):** Hanya dipakai untuk `npm run test:e2e:qa` (uji disposal GPU `478/20 -> 0/0`).

## 3. Pernyataan Jujur Batas Keamanan Aplikasi Offline

Aplikasi berjalan **100% offline di sisi klien (browser)** tanpa server autentikasi atau tanda tangan kriptografis server-side. Validasi ketat `v9` mencegah kerusakan data, ketidakkonsistenan evidence, manipulasi naif, serta eksekusi kode adversarial di dalam sandbox, tetapi tidak mengklaim anti-cheat absolut terhadap pengguna dengan akses penuh DevTools lokal.
