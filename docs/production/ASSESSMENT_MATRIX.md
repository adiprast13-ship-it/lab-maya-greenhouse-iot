# Assessment Matrix & Kisi-Kisi Penilaian (`GHS-001`)

- **Mandat Acuan:** `GHS-SUP-005` Bab XIII §50–§54, rubrik terkunci `CP01` (`ASSESSMENT_RUBRIC.md`), Persetujuan Eksplisit Owner (`2026-12-13 23:57 WIB`: nol esai tertulis di `S05`), & Persetujuan Gate `CP07` → `CP08` (`2026-12-15 12:27 WIB`)
- **Tanggal Pembaruan:** `2026-12-15` (WIB)
- **Revisi Kode Aktif:** `d0a07a4` (`app v0.8.0` — `CP08` Vertical Slice Acceptance Bed A `S00`–`S22`)
- **Prinsip Utama:** Total rubrik terkunci **100 poin** (`10 / 20 / 15 / 30 / 20 / 5`) dipertahankan utuh. Setiap poin bersumber dari bukti tindakan aktual di simulation engine atau sandbox host oracle, tanpa esai tertulis pada `M1`–`M5`.

---

## 1. Matriks Rubrik 100 Poin & Sumber Bukti (Single Source of Truth)

| Misi | Bobot | Indikator Penilaian | Jenis Penilaian | Sumber Evidence Aktual (Store / Engine) | Status Implementasi (`d0a07a4`) |
|---|---:|---|---|---|---|
| **M1 — Manual Irrigation** (`S03`–`S05`) | **10** | Praktik manual S04 (`4`), pilihan observasi terstruktur akurat S05 (`3`), pilihan ≥2 kelemahan + 3 kebutuhan otomatisasi terstruktur S05 (`3`) | **10 Otomatis** | `missions.M1.*` + `journal.problemReport.{observationChoices, weaknessIds, proposalChoices}` | **ACTIVE & VERIFIED** (`CP03-R1` + `CP06` Zero-Essay S05) |
| **M2 — Virtual Hardware** (`S06`–`S10`) | **20** | Arsitektur IPO (`4`), inventaris 6 komponen bebas spoiler (`2`), instalasi 6 zona (`3`), wiring 10 jalur (`5`), kalibrasi ADC ≥400 (`3`), aktuator MOSFET + isolasi Bed B (`3`) | **20 Otomatis** | `design.ipoSlots`, `hardware.*`, `wiring.connections`, `calibration.*`, `missions.M2.*`, `journal.hardwareReport` | **ACTIVE & VERIFIED** (`CP04` + `CP05-R1`) |
| **M3 — IoT & MQTT** (`S11`–`S13`) | **15** | Konfigurasi jaringan & broker 2s (`4`), publish 7-field 2s (`3`), salah topik 0-delivery → recovery (`3`), Dashboard 4 widget (`3`), subscribe provenance `VIRTUAL_MQTT_BROKER` (`2`) | **15 Otomatis** | `network`, `broker.messages` / `iotReport.mqttLogSample` (`validateMqttEnvelopeList`), `dashboard.*`, `journal.iotReport` | **ACTIVE & VERIFIED** (`CP05` + `AUD-CP06-01`) |
| **M4 — Algorithm & OOP** (`S14`–`S17`) | **30** | Flowchart 6 blok + 10 vektor batas (`6`); Pemetaan OOP 3 class (`4`) + `T01`–`T04` (`4`); `T05`–`T06` (`4`) + kontrol nyata Mode AUTO World State 3 (`4`); `T07`–`T10` (`8`) | **30 Otomatis** | `coding.{flowchartSlots, oopAnswers, lastRun}` (host oracle `T01`–`T10` sandbox 5 lapis), `controller.*`, `journal.automationReport` | **ACTIVE & VERIFIED** (`CP06`) |
| **M5 — Fault & Debugging** (`S18`–`S22`) | **20** | Gangguan jaringan S19: putus MQTT + stale `>6s` + kontrol lokal tetap jalan + pulih (`5`); Timeout sensor S20–S21: startup protection `F01` (`2`) + observasi `10s` `SENSOR_TIMEOUT` (`2`) + patch lulus `F01`–`F04` (`3`) = `7`; Debugging S21: diagnosis 3 akar masalah terstruktur (`2`) + revisi kode & retest `6/6 F01`–`F06` & `10/10 T01`–`T10` termasuk hidden `timeoutSec=8` (`3`) = `5`; Fault latch & Commissioning S21–S22: latch hold-OFF + konfirmasi operator (`2`) + 12 indikator commissioning World State 4 (`1`) = `3` | **20 Otomatis** *(zero-essay terstruktur selaras keputusan Owner)* | `faults.*`, `missions.M5.*`, sandbox host oracle `F01`–`F06` + `T01`–`T10`, rantai Engineering Journal `FAILED→DIAGNOSIS→REVISION→RETEST→PASSED`, `journal.debuggingReport`, `journal.commissioningCertificate` | **APPROVED_CLOSED (`CP07`) & VERTICAL SLICE VERIFIED (`CP08`)** |
| **M6 — Evaluation & Report** (`S23`, `S25`–`S27`) | **5** | Analisis perbandingan data aktual manual vs otomatis (`S23`, `3`), kesimpulan berbasis data & Engineering Report (`S25`–`S26`, `2`) | **3 Otomatis + 2 Review Guru** | Data eksperimen aktual siswa (bukan angka sintetis) + LKPD Engineering Journal | **`LOCKED`** (`CP11`) |
| **TOTAL** | **100** | **Aktif terimplementasi saat ini: `95` Otomatis (`M1`–`M5`)** | **Terpisah Tegas** | Nol penghitungan ganda; snapshot `v9` memverifikasi ulang seluruh skor `M1`–`M5` | **95/100 aktif; 5/100 `LOCKED`** |

---

## 2. Pemisahan 5 Status Penilaian Wajib (`GHS-SUP-005` §51)

1. **Progres Penyelesaian:** Status misi/scene (`LOCKED`, `AVAILABLE`, `IN_PROGRESS`, `PASSED`).
2. **Nilai Otomatis Terverifikasi:** Saat ini `0–95` (`M1: 10`, `M2: 20`, `M3: 15`, `M4: 30`, `M5: 20`), seluruhnya berasal dari validasi bukti aktual engine/sandbox.
3. **Nilai Menunggu Review Guru (`REVIEW_REQUIRED`):** `0` pada `M1`–`M5` (seluruh analisis `S05`, `S18`, & `S21` menggunakan pilihan terstruktur bebas esai tertulis sesuai arahan Owner); komponen `REVIEW_REQUIRED` tersisa (`2`) berada pada `M6` (`CP11`, `LOCKED`).
4. **Nilai Final:** Baru terisi setelah seluruh misi termasuk `M6` (`CP11`) selesai.
5. **Status Kompetensi:** Ringkasan ketercapaian hasil pembelajaran berdasarkan bukti nyata di Engineering Journal (`World State 4 — Reliable Smart Greenhouse`).
