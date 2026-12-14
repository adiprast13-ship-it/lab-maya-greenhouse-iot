# Assessment Matrix & Kisi-Kisi Penilaian (`GHS-001`)

- **Mandat Acuan:** `GHS-SUP-005` Bab XIII §50–§54, rubrik terkunci `CP01` (`ASSESSMENT_RUBRIC.md`), & Persetujuan Eksplisit Owner (`2026-12-13 23:57 WIB`) tentang penghapusan esai tertulis pada `S05` dan pembukaan `CP06`
- **Tanggal Pembaruan:** `2026-12-14` (WIB)
- **Revisi Kode Aktif:** `43b7b8f` (`app v0.6.0`)
- **Prinsip Utama:** Total rubrik terkunci **100 poin** (`10 / 20 / 15 / 30 / 20 / 5`) dipertahankan utuh. Setiap poin bersumber dari bukti tindakan aktual di simulation engine atau sandbox host oracle.

---

## 1. Matriks Rubrik 100 Poin & Sumber Bukti (Single Source of Truth)

| Misi | Bobot | Indikator Penilaian | Jenis Penilaian | Sumber Evidence Aktual (Store / Engine) | Status Implementasi (`43b7b8f`) |
|---|---:|---|---|---|---|
| **M1 — Manual Irrigation** (`S03`–`S05`) | **10** | Praktik manual S04: inspeksi media + siklus `ON→OFF` siswa + perubahan media akibat siswa + skenario pergi + skenario lupa mati (`4`), pilihan observasi terstruktur akurat S05 (`3`), pilihan ≥2 kelemahan + 3 kebutuhan otomatisasi terstruktur S05 (`3`) *(Owner Approval `2026-12-13`: nol esai tertulis di S05)* | **10 Otomatis** | `missions.M1.{studentMediaInspectedS04, studentManualPumpOnDone, studentManualPumpOffAfterOnDone, studentManualWateringChangedMedia, noAttendantScenarioDone, forgotPumpOffScenarioDone}` + `journal.problemReport.{observationChoices, weaknessIds, proposalChoices}` | **ACTIVE & VERIFIED** (`CP03-R1` + `CP06` Zero-Essay S05) |
| **M2 — Virtual Hardware** (`S06`–`S10`) | **20** | Arsitektur IPO valid (`4`), seleksi 6 komponen wajib bebas spoiler (`2`), instalasi 6 zona snap benar (`3`), wiring 10 jalur tanpa fault (`5`), kalibrasi ADC selisih ≥400 (`3`), uji aktuator via Driver MOSFET dengan isolasi Bed B (`3`) | **20 Otomatis** | `design.ipoSlots`, `hardware.{selectedComponents, placements}`, `wiring.connections`, `calibration.{dryAdc, wetAdc}`, `missions.M2.{driverWateringDelta, bedBBaselineMoisture}`, `journal.hardwareReport` | **ACTIVE & VERIFIED** (`CP04` + `CP05-R1`) |
| **M3 — IoT & MQTT** (`S11`–`S13`) | **15** | Konfigurasi jaringan & broker 2s (`4`), publish JSON 7-field interval 2s (`3`), skenario salah topik 0-delivery → recovery (`3`), Dashboard Builder 4 widget (`3`), subscribe broker provenance `VIRTUAL_MQTT_BROKER` (`2`) | **15 Otomatis** | `network`, `broker.messages` / `iotReport.mqttLogSample` (7 field + seq + cadence ≥2s), `journal.entries` (wrong topic), `dashboard.{widgets, lastMessage, receivedCount}`, `journal.iotReport` | **ACTIVE & VERIFIED** (`CP05`) |
| **M4 — Algorithm & OOP** (`S14`–`S17`) | **30** | Flowchart Builder 6 blok + 10 vektor batas & histeresis (`S14`, `6`); Pemetaan OOP 3 class (`S15`, `4`) + `T01`–`T04` struktur/sensor/pompa (`S16`, `4`) = `8`; Logika pengendali `T05`–`T06` (`S16`, `4`) + kontrol nyata Mode AUTO World State 3 (`S17`, `4`) = `8`; Histeresis & pengujian `T07` (`2`) + `T08` hidden (`2`) + `T09` batas (`2`) + `T10` multi-bed (`2`) = `8` | **30 Otomatis** | `coding.{flowchartSlots, oopAnswers, lastRun}` (host-owned oracle `T01`–`T10` pada sandbox 5 lapis), `controller.{mode, autoEvaluations, autoTurnedOnCount, autoTurnedOffCount, lastDecision}`, `journal.automationReport` | **ACTIVE & VERIFIED** (`CP06`) |
| **M5 — Fault & Debugging** (`S18`–`S22`) | **20** | Gangguan jaringan stale >6s (`5`), timeout sensor 10s fail-safe (`7`), Debugging `FAILED→DIAGNOSIS→REVISION→RETEST→PASSED` (`5`), pemulihan terkunci & commissioning (`3`) | **17 Otomatis + 3 Review Guru** | Deterministic Fault Engine log + revision/retest audit trail di Engineering Journal | **`LOCKED`** (`CP07`) |
| **M6 — Evaluation & Report** (`S23`, `S25`–`S27`) | **5** | Analisis perbandingan data aktual manual vs otomatis (`S23`, `3`), kesimpulan berbasis data & Engineering Report (`S25`–`S26`, `2`) | **3 Otomatis + 2 Review Guru** | Data eksperimen aktual siswa (bukan angka sintetis) + LKPD Engineering Journal | **`LOCKED`** (`CP11`) |
| **TOTAL** | **100** | **Aktif terimplementasi saat ini: `75` Otomatis (`M1`–`M4`)** | **Terpisah Tegas** | Nol penghitungan ganda; snapshot `v8` memverifikasi ulang seluruh skor `M1`–`M4` | **75/100 aktif; 25/100 `LOCKED`** |

---

## 2. Pemisahan 5 Status Penilaian Wajib (`GHS-SUP-005` §51)

1. **Progres Penyelesaian:** Status misi/scene (`LOCKED`, `AVAILABLE`, `IN_PROGRESS`, `PASSED`).
2. **Nilai Otomatis Terverifikasi:** Saat ini `0–75` (`M1: 10`, `M2: 20`, `M3: 15`, `M4: 30`), seluruhnya berasal dari validasi bukti aktual engine/sandbox.
3. **Nilai Menunggu Review Guru (`REVIEW_REQUIRED`):** `0` pada `M1`–`M4` (setelah Owner memutuskan menghapus esai tertulis S05); komponen review guru tersisa berada pada `M5` (`3`) & `M6` (`2`) yang masih `LOCKED`.
4. **Nilai Final:** Baru terisi setelah seluruh misi aktif & review guru tahap akhir selesai.
5. **Status Kompetensi:** Ringkasan ketercapaian hasil pembelajaran berdasarkan bukti nyata di Engineering Journal.
