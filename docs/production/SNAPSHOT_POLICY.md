# Kebijakan Snapshot & Batas Kepercayaan Offline (`GHS-SUP-003`)

- **Proyek:** Lab Maya Smart Greenhouse IoT (`GHS-001`)
- **Berlaku sejak:** CP03-R1 (`v3`) → diperluas CP04 (`app v0.4.0`, revisi kode `2454257`, `v4`)
- **Schema Aktif:** `schemaVersion = 4` (`STORAGE_KEY = "ghs_smart_greenhouse_session_v1"`)

## 1. Kebijakan Schema & Validasi Ketat (`validateSnapshotSchema`)

Setiap snapshot yang dibaca dari `localStorage` wajib lulus seluruh validasi ketat di `app/src/core/simulation/greenhouseStore.js` sebelum dapat dipulihkan melalui tombol `Lanjutkan Sesi Terakhir`:

1. **Versi Schema Exact:** Hanya `schemaVersion === 4` (integer ketat) yang diterima (snapshot lama v1/v2/v3 ditolak deterministik tanpa migrasi lossy).
2. **Validasi Tipe Ketat (Tanpa Coercion Longgar):**
   - Seluruh field boolean (`clock.paused`, `bedA.pump.on`, `bedA.soilInspected`, `bedA.irrigation.hoseConnected`, `bedA.irrigation.isFlowing`, `world.hardwareInstalled`, `world.dashboardActive`, `world.sensorInstalled`, seluruh evidence M1, `journal.entries[].archived`, dll.) wajib bertipe JavaScript `typeof v === 'boolean'`.
   - String seperti `"false"`, `"true"`, angka `1`/`0`, atau `null` pada field boolean **ditolak keras** dan tidak pernah dikonversi menjadi `true`.
   - Seluruh angka wajib finite (`Number.isFinite`) dan berada pada rentang fisik legal (`[0, 100]` untuk `moistureIndex` dan `tank.levelPct`, integer non-negatif untuk `clock.elapsedSec`, integer `>= 1` untuk `attemptId`).
3. **Konsistensi State 0 & State 1 (CP04):**
   - Pada `S00`–`S07`, wajib `worldState === 0`, `hardware.installed === false`, `bedA.sensor.installed === false`, dan `wiring.valid === false`.
   - Pada seluruh cakupan CP04 (`S00`–`S10`), wajib berlaku `dashboard.active === false`, `network.connected === false`, dan `broker.connected === false`.
   - Seluruh klaim Misi 2 (`architectureValid`, `inventoryValid`, `installationValid`, `wiringValid`, `calibrationValid`, `actuatorTestPassed`, `autoScoreM2`, `M2.status = PASSED`, `M3.status = AVAILABLE`) diverifikasi ulang langsung terhadap data `design.ipoSlots`, `hardware.selectedComponents`, `hardware.placements`, `wiring.connections`, dan `calibration.{dryAdc, wetAdc}`!
4. **Konsistensi Urutan Evidence Praktik:**
   - `studentManualPumpOffAfterOnDone === true` ditolak jika `studentManualPumpOnDone !== true`.
   - `studentManualWateringChangedMedia === true` ditolak jika `studentManualPumpOnDone !== true`.
   - Setiap entri `journal.entries` wajib memiliki `actor` valid (`STUDENT | SIMULATOR_SCENARIO | SYSTEM`), `attemptId >= 1`, `archived` boolean, dan batas ukuran aman (`<= 200` entri, detail `<= 500` karakter).
5. **Konsistensi Progres Scene, Skor, dan Laporan:**
   - `sceneId` selain `S00`/`S01` ditolak jika identitas siswa belum minimal 2 karakter.
   - `sceneId === 'S04'` ditolak jika 3 zona S03 belum seluruhnya diamati.
   - `sceneId === 'S05'` ditolak jika evidence wajib M1 (`readyForS05`) belum lengkap.
   - `assessment.autoScoreM1` wajib persis sama dengan hasil hitung ulang dari evidence aktif (maksimal 4 poin).
   - `reportSubmitted === true`, `M1.status === 'REVIEW_REQUIRED'`, `assessment.reviewStatus === 'REVIEW_REQUIRED'`, dan `M2.status === 'AVAILABLE'` ditolak jika syarat laporan (`readyForS05`, catatan observasi `>= 10` karakter, usulan otomatisasi `>= 10` karakter, minimal 2 kelemahan valid) tidak terpenuhi.

## 2. Kebijakan Migrasi / Penolakan Snapshot Lama

- **Kebijakan:** **Penolakan deterministik tanpa migrasi lossy** untuk snapshot dengan `schemaVersion < 3` (mis. `schemaVersion = 1` atau `2` dari CP03 awal sebelum pemisahan provenance `actor` & `attemptId`) maupun JSON rusak/dimodifikasi secara inkonsisten.
- **Alasan:** Snapshot v1/v2 tidak menyimpan field provenance terpisah (`studentMediaInspectedS04`, `studentManualPumpOnDone`, `studentManualPumpOffAfterOnDone`, `studentManualWateringChangedMedia`, `actor`, `attemptId`, `archived`), sehingga migrasi otomatis berisiko memberi kredit praktik palsu dari skenario otomatis lama.
- **Perilaku UI:** Saat snapshot lama/rusak terdeteksi di `S00`, tombol `Lanjutkan Sesi Terakhir` disembunyikan dan panel pemulihan `#corrupt-session-notice` ditampilkan dengan pesan alasan penolakan serta tombol `Hapus Sesi Rusak & Mulai Baru`.

## 3. Pembatasan QA Inspection Hook (`window.__GHS_CP03__`)

- **Paket Produksi Siswa (`npm run build`):** Variabel `VITE_ENABLE_QA_HOOK` tidak aktif, sehingga Vite menghilangkan seluruh blok pendaftaran `window.__GHS_CP03__` pada saat build (*dead-code elimination*). Hasil audit statis `grep -rn "__GHS_CP03__" app/dist/` = **`0` kecocokan**, dan uji E2E memverifikasi `typeof window.__GHS_CP03__ === 'undefined'`.
- **Paket QA Eksplisit (`npm run build:qa`):** Menggunakan `VITE_ENABLE_QA_HOOK=true` khusus untuk uji white-box lifecycle GPU disposal (`478/20 -> 0/0`) dan inspeksi internal via `npm run test:e2e:qa`. Paket QA tidak pernah digunakan sebagai artefak rilis siswa.

## 4. Pernyataan Jujur Batas Keamanan Aplikasi Offline

Aplikasi Lab Maya ini berjalan **100% offline di sisi klien (browser)** tanpa server autentikasi, tanda tangan kriptografis sisi server, atau backend database. Oleh karena itu:
- Validasi schema ketat melindungi integritas alur belajar dari kerusakan data, bug state, manipulasi naif, ketidakkonsistenan evidence, dan paparan global mutable hook di paket produksi siswa.
- Aplikasi offline **tidak mengklaim anti-cheat absolut**: pengguna dengan akses DevTools penuh secara teoritis tetap dapat menyusun payload JSON v3 yang seluruh field-nya konsisten secara internal di `localStorage`.
- Mitigasi pedagogis utama tetap bertumpu pada **Engineering Journal** (dengan `attemptId`, provenance `Siswa / Skenario / Sistem`, dan arsip percobaan lama) serta **6 poin review guru (`REVIEW_REQUIRED`)** pada catatan observasi dan usulan otomatisasi siswa.
