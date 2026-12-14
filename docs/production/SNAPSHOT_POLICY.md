# Kebijakan Snapshot & Batas Kepercayaan Offline (`GHS-SUP-003`)

- **Proyek:** Lab Maya Smart Greenhouse IoT (`GHS-001`)
- **Riwayat Versi Schema:** `v3` (`CP03-R1`) → `v4` (`CP04`) → `v5` (`CP05`) → `v6` (`CP05-R1` awal) → `v7` (`CP05-R1 / GHS-SUP-006`) → **`v8` (`CP06`, `app v0.6.0`, revisi kode `98ce38e` — Zero-Essay S05 + Misi 4 `S14`–`S17` Algorithm/OOP/Sandbox/AUTO + Hardening `AUD-CP06-01`)**
- **Schema Aktif:** `schemaVersion = 8` (`STORAGE_KEY = "ghs_smart_greenhouse_session_v1"`)

## 1. Kebijakan Schema & Validasi Ketat (`validateSnapshotSchema`)

Setiap snapshot yang dibaca dari `localStorage` wajib lulus seluruh validasi ketat di `app/src/core/simulation/greenhouseStore.js` sebelum dapat dipulihkan melalui tombol `Lanjutkan Sesi`:

1. **Versi Schema Exact:** Hanya `schemaVersion === 8` (integer ketat) yang diterima. Snapshot lama (`v1`..`v7`) ditolak secara deterministik tanpa migrasi lossy.
2. **Validasi `learning` (18 Materi Visual Sebelum Praktik):**
   - `learning.materiPage` integer ketat `1..18`, `materiVisited` array unik integer `1..18` yang memuat `materiPage`, `materiCompleted` & `subtitleVisible` boolean murni.
   - Seluruh scene praktik (`S03`–`S17`) ditolak apabila `learning.materiCompleted !== true` atau `materiVisited.length !== 18`.
3. **Validasi Tipe Ketat (Tanpa Coercion Longgar):**
   - Seluruh field boolean wajib `typeof v === 'boolean'` (string `"false"`/`"true"`, `0`/`1`, `null` ditolak).
   - Seluruh angka fisik wajib `Number.isFinite` dalam rentang legal (`[0, 100]` kelembapan & tangki, integer non-negatif `clock.elapsedSec`, integer `>= 1` `attemptId`).
4. **Konsistensi M1 Zero-Essay (`S05`, Persetujuan Owner `2026-12-13`):**
   - `journal.problemReport` wajib berisi pilihan terstruktur sah (`observationChoices` memuat 3 observasi akurat tanpa pilihan salah, `weaknessIds` minimal 2 kelemahan valid, `proposalChoices` memuat 3 usulan otomatisasi akurat tanpa pilihan salah).
   - `assessment.autoScoreM1` dihitung ulang penuh hingga `10/10` (`4` praktik manual + `3` observasi + `3` analisis & kebutuhan otomatisasi); `reviewRequiredMaxM1 === 0`.
5. **Konsistensi M2 (`S06`–`S10`) & M3 (`S11`–`S13`) termasuk Ring-Buffer Rollover:**
   - Seluruh klaim M2 (`autoScoreM2`, wiring 10 jalur, kalibrasi ADC ≥400, isolasi Bed B) diverifikasi ulang terhadap state mentah hardware/wiring/kalibrasi.
   - Seluruh klaim M3 (`autoScoreM3`, 7-field MQTT, sequence monotonik `+1`, cadence `>= 2s`, wrong-topic 0-delivery → recovery, dashboard provenance `VIRTUAL_MQTT_BROKER`) diverifikasi ulang menggunakan **satu validator terpadu `validateMqttEnvelopeList`** terhadap **baik `broker.messages` maupun `iotReport.mqttLogSample`** (`AUD-CP06-01`: terikat ke `completedAtSec`, `publishedCount`, dan kesamaan 1:1 pada overlap sequence sehingga arsip rollover >200 pesan memiliki standar anti-forgery identik dengan buffer live).
6. **Konsistensi M4 (`CP06`: `S14`–`S17` & World State 3 `Automated`):**
   - Pada `S00`–`S16`, `controller.mode` wajib `'NONE'` dan `worldState <= 2`.
   - `worldState === 3` atau `controller.mode === 'STUDENT_OOP_AUTO'` hanya sah pada `S17` setelah M3 `PASSED`, `flowchartValid === true` (diverifikasi ulang terhadap 6 slot `coding.flowchartSlots` pada 10 vektor batas), `oopMappingValid === true` (diverifikasi ulang terhadap 6 jawaban `coding.oopAnswers`), dan `allTestsPassed === true` (`T01`–`T10` `10/10` lulus).
   - `M4.autoControlVerified === true` mensyaratkan bukti eksekusi nyata kode siswa (`controller.autoEvaluations >= 1`, `autoTurnedOnCount >= 1`, `autoTurnedOffCount >= 1`, `controller.lastDecision` valid).
   - `assessment.autoScoreM4` diverifikasi ulang 1:1 terhadap indikator aktual (maksimal `30/30`); total skor otomatis aktif M1–M4 = `75/75`.
   - **Scope Lock `CP07`–`CP15`:** `missions.M5.status === 'LOCKED'` dan `missions.M6.status === 'LOCKED'` wajib berlaku pada seluruh snapshot `v8`.

## 2. Pembatasan QA Inspection Hook (`window.__GHS_CP03__`)

- **Paket Produksi Siswa (`npm run build`):** `VITE_ENABLE_QA_HOOK` nonaktif; `0` kemunculan `__GHS_CP03__` pada `Smart_Greenhouse_IoT_Premium_Offline.html` dan `typeof window.__GHS_CP03__ === 'undefined'` diverifikasi E2E.
- **Paket QA Eksplisit (`npm run build:qa`):** Hanya dipakai untuk `npm run test:e2e:qa` (uji disposal GPU `478/20 -> 0/0`).

## 3. Pernyataan Jujur Batas Keamanan Aplikasi Offline

Aplikasi berjalan **100% offline di sisi klien (browser)** tanpa server autentikasi atau tanda tangan kriptografis server-side. Validasi ketat `v8` mencegah kerusakan data, ketidakkonsistenan evidence, manipulasi naif, serta eksekusi kode adversarial di dalam sandbox, tetapi tidak mengklaim anti-cheat absolut terhadap pengguna dengan akses penuh DevTools lokal.
