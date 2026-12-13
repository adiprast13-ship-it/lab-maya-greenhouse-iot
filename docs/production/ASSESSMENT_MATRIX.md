# Assessment Matrix & Kisi-Kisi Penilaian (`GHS-001`)

- **Mandat Acuan:** `GHS-SUP-005` Bab XIII §50–§54 & perlindungan rubrik terkunci `CP01` (`ASSESSMENT_RUBRIC.md`)
- **Tanggal:** `2026-12-13` (WIB)
- **Prinsip Utama:** Total rubrik terkunci **100 poin** tidak diubah sepihak. Setiap poin wajib bersumber dari bukti tindakan aktual di simulation engine atau status **`REVIEW_REQUIRED`** yang dipisahkan secara tegas.

---

## 1. Matriks Rubrik 100 Poin & Sumber Bukti (Single Source of Truth)

| Misi | Bobot | Indikator Penilaian | Jenis Penilaian | Sumber Evidence Aktual (Store / Engine) | Status Implementasi (`4080e0b`) |
|---|---:|---|---|---|---|
| **M1 — Manual Irrigation** (`S03`–`S05`) | **10** | Siklus sakelar manual siswa (`ON→OFF`) + inspeksi media S04 (`1`), perubahan media akibat penyiraman manual siswa (`1`), skenario petugas pergi (`1`), skenario pompa lupa mati (`1`) | **4 Otomatis** | `missions.M1.{studentMediaInspectedS04, studentManualPumpOnDone, studentManualPumpOffAfterOnDone, studentManualWateringChangedMedia, noAttendantScenarioDone, forgotPumpOffScenarioDone}` (`actor: STUDENT` vs `SIMULATOR_SCENARIO`) | **ACTIVE & VERIFIED** (`CP03-R1`) |
| | | Catatan observasi praktik manual + pilihan ≥2 kelemahan + usulan otomatisasi (`S05`) | **6 `REVIEW_REQUIRED`** *(Guru)* | `journal.problemReport` (`reviewStatus = 'REVIEW_REQUIRED'`, tidak pernah otomatis penuh) | **ACTIVE & VERIFIED** (`CP03-R1`) |
| **M2 — Virtual Hardware** (`S06`–`S10`) | **20** | Arsitektur IPO valid (`4`), seleksi 6 komponen wajib bebas spoiler (`2`), instalasi 6 zona snap benar (`3`), wiring 10 jalur tanpa fault (`5`), kalibrasi ADC selisih ≥400 (`3`), uji aktuator via Driver MOSFET dengan isolasi Bed B (`3`) | **20 Otomatis** | `design.ipoSlots`, `hardware.{selectedComponents, placements}`, `wiring.connections`, `calibration.{dryAdc, wetAdc}`, `missions.M2.{driverWateringDelta, bedBBaselineMoisture}`, `journal.hardwareReport` | **ACTIVE & VERIFIED** (`CP04` + `CP05-R1`) |
| **M3 — IoT & MQTT** (`S11`–`S13`) | **15** | Konfigurasi jaringan & broker 2s (`4`), publish JSON 7-field interval 2s (`3`), skenario salah topik 0-delivery → recovery (`3`), Dashboard Builder 4 widget (`3`), subscribe broker provenance `VIRTUAL_MQTT_BROKER` (`2`) | **15 Otomatis** | `network`, `broker.messages` (validasi ketat 7 field + monotonic seq + cadence ≥2s), `journal.entries` (wrong topic), `dashboard.{widgets, lastMessage, receivedCount}`, `journal.iotReport` | **ACTIVE & VERIFIED** (`CP05`) |
| **M4 — Algorithm & OOP** (`S14`–`S17`) | **30** | Flowchart Builder & histeresis (`6`), pemodelan OOP 3 class (`6`), Coding Station lulus Test Runner `T01`–`T10` (`12`), Integrasi sistem AUTO dikendalikan kode siswa (`6`) | **30 Otomatis** | Sandbox execution output `T01`–`T10` + kontrol pompa nyata oleh kode siswa (tanpa pencocokan string kode semata) | **`LOCKED`** (`CP06`) |
| **M5 — Fault & Debugging** (`S18`–`S22`) | **20** | Respons Network Failure stale >6s (`5`), respons Sensor Failure timeout 10s fail-safe (`5`), siklus Debugging `FAILED→DIAGNOSIS→REVISION→RETEST→PASSED` (`6`), Final Commissioning checklist aktual (`4`) | **20 Otomatis** | Deterministic Fault Engine log + revision/retest audit trail di Engineering Journal | **`LOCKED`** (`CP07`) |
| **M6 — Evaluation & Report** (`S23`, `S25`–`S27`) | **5** | Analisis perbandingan data aktual manual vs otomatis (`S23`, `3`), kelengkapan Engineering Report & refleksi (`S25`–`S26`, `2`) + Kuis Akhir terstruktur* | **Otomatis + Review Guru** | Data eksperimen aktual siswa (bukan angka sintetis) + LKPD Engineering Journal | **`LOCKED`** (`CP11`) |
| **TOTAL** | **100** | **Aktif terimplementasi saat ini: `39` Otomatis + `6` `REVIEW_REQUIRED` = `45/100` (M1–M3)** | **Terpisah Tegas** | Nol penghitungan ganda; snapshot v6 memverifikasi ulang seluruh skor otomatis | **45/100 aktif; 55/100 `LOCKED`** |

---

## 2. Pemisahan 5 Status Penilaian Wajib (`GHS-SUP-005` §51)

Sistem penilaian memisahkan 5 kolom secara tegas agar guru maupun siswa tidak pernah keliru membaca progres sebagai nilai akhir:

1. **Progres Penyelesaian:** Status penyelesaian misi/scene (`LOCKED`, `AVAILABLE`, `IN_PROGRESS`, `PASSED`, `REVIEW_REQUIRED`).
2. **Nilai Otomatis Terverifikasi:** Jumlah poin dari bukti deterministik engine (saat ini `0–39` untuk M1–M3; kelak maksimal `94` atau sesuai keputusan Kuis Akhir CP11).
3. **Nilai Menunggu Review Guru (`REVIEW_REQUIRED`):** `6` poin esai Misi 1 (dan refleksi M6 bila ditetapkan) — **tidak pernah** otomatis dijumlahkan sebagai nilai penuh.
4. **Nilai Final:** Baru terisi setelah guru meninjau komponen `REVIEW_REQUIRED` pada laporan/LKPD siswa.
5. **Status Kompetensi:** Ringkasan ketercapaian 14 hasil pembelajaran berdasarkan bukti nyata.

---

## 3. Rancangan Kisi-Kisi Kuis Akhir (`CP11`, §52 — Menunggu Keputusan Owner tentang Alokasi Bobot `CNF-002`)

Kuis akhir dilaksanakan **setelah praktik utama selesai** (tidak dicampur di halaman Materi `S02`) dan mengukur pemahaman mendalam (bukan hafalan tombol):

| Dimensi Kognitif (§52) | Contoh Konteks Soal Berbasis Hasil Praktik Siswa | Jenis Soal |
|---|---|---|
| Pemahaman Konsep & Prosedur | Alasan teknis penggunaan Driver MOSFET + Dioda Flyback antara `GPIO26` dan pompa 12V | Pilihan Ganda Analisis |
| Literasi Teknis MQTT | Mendiagnosis mengapa broker `CONNECTED` namun dashboard menerima `0` pesan saat topik berbeda | Analisis Kasus |
| Numerasi & Analisis Data | Menghitung selisih konsumsi air (liter) dan durasi di luar rentang ideal dari log eksperimen manual vs otomatis siswa | Perhitungan & Interpretasi Grafik |
| Computational Thinking & Histeresis | Memprediksi status pompa pada kelembapan `40%` saat kondisi sebelumnya `ON` vs `OFF` pada ambang `35%–45%` | Analisis Algoritma |
| OOP & Debugging | Menentukan baris error atau perbaikan pada method `IrrigationController.evaluate()` dan penanganan `sensor_valid === false` | Analisis Kode & Debugging |

> **Keputusan Owner Diperlukan (`CNF-002`):** Apakah skor Kuis Akhir `CP11` (a) dicatat sebagai **Indikator Diagnostik Penguasaan Konsep terpisah** tanpa mengubah rubrik terkunci `10/20/15/30/20/5 = 100`, atau (b) dimasukkan ke dalam bobot M6 melalui Change Request resmi?
