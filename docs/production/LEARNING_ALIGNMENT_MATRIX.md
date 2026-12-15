# Learning Alignment Matrix & Curriculum Mapping (`GHS-001`)

- **Mandat Acuan:** `GHS-SUP-005` Bab II §4, Bab VII §17, & Bab XXII §80
- **Tanggal Pembaruan:** `2026-12-15` (WIB) — Selaras `CP09 APPROVED_CLOSED` (`2026-12-15 22:28 WIB`), `CNF-001 RESOLVED` (Bed B Wajib), & `CP10` Phase 1 (`BLOCKED_PENDING_OWNER_RECORDING`)
- **Dokumen Kurikulum Sumber Resmi (Terverifikasi pada Disk):**
  - *Panduan Mata Pelajaran Koding dan Kecerdasan Artifisial (Fase C, Fase D, Fase E, dan Fase F)*, Pusat Kurikulum dan Pembelajaran, Badan Standar, Kurikulum, dan Asesmen Pendidikan (BSKAP), Kementerian Pendidikan Dasar dan Menengah Republik Indonesia, 2025 (Final 12 September 2025 Revisi 3; merujuk **Kepka BSKAP Nomor 046/H/KR/2025**).
  - Lokasi file terverifikasi: `/Volumes/ADI/Beskap KKA/33. Final Panduan Mata Pelajaran Panduan Mata Pelajaran Koding dan Kecerdasan Artifisial_12_Sep_2025_revisi 3.pdf` (183 halaman; teks verbatim Fase F diekstrak dari halaman PDF 22–23 / buku hlm. 16–17 dan halaman PDF 52–54 / buku hlm. 46–48).

---

## 1. Kutipan Verbatim Capaian Pembelajaran (CP) & Alur Tujuan Pembelajaran (ATP) KKA Fase F (SMA/MA Kelas XI–XII)

Dari dokumen resmi BSKAP Kemendikdasmen (2025), buku hlm. 16–17 & 46–47:

1. **Elemen 4.3 — Algoritma Pemrograman (Elemen Utama `GHS-001`):**
   > *"Pada akhir Fase F, murid mampu memahami algoritma dan menerapkan pemrograman berorientasi objek, menerapkan engineering process, dan mengembangkan aplikasi untuk perangkat IoT atau aplikasi kompleks lainnya."*
   - **Kelas XI:** Pemrograman Berorientasi Objek (OOP), *Engineering Process* (identifikasi masalah, desain solusi, implementasi, pengujian, iterasi).
   - **Kelas XII:** Konsep *Internet of Things* (IoT), Pengembangan Aplikasi IoT.
2. **Elemen 4.1 — Berpikir Komputasional (Pendukung Utama):**
   > *"Pada akhir Fase F, murid mampu memecahkan permasalahan kompleks di kehidupan masyarakat dan melakukan prediksi."*
   - **Kelas XI:** Pemecahan Masalah Kompleks Sehari-hari (dekomposisi masalah irigasi konvensional, pola kelembapan, abstraksi IPO).
   - **Kelas XII:** Prediksi (analisis tren data eksperimen & evaluasi efisiensi).
3. **Elemen 4.2 — Literasi Digital (Pendukung):**
   - Diseminasi & integrasi konten digital dalam pengembangan aplikasi (dashboard monitoring & penyusunan Engineering Report).
4. **Elemen 4.4 — Analisis Data (Pendukung):**
   > *"Pada akhir Fase F, murid mampu memahami data encoding, menerapkan basis data dalam pengembangan aplikasi, dan memahami mahadata."*
   - Dalam `GHS-001`: pengkodean/format data telemetri JSON 7-field pada MQTT (`S12`–`S13`) serta analisis log data eksperimen manual vs otomatis (`S23`).
5. **Elemen 4.5 (Literasi dan Etika KA) & 4.6 (Pemanfaatan dan Pengembangan KA):**
   - **Catatan Kejujuran Pemetaan:** `GHS-001` berfokus pada *Engineering Process*, *IoT*, *MQTT*, *OOP*, dan *Debugging* (Elemen 4.1–4.4). Lab Maya ini **tidak mengklaim** menuntaskan elemen pemodelan/pelatihan Machine Learning / Kecerdasan Artifisial (4.5–4.6) secara penuh kecuali jika dikembangkan ekstensi modul KA terpisah di masa depan.

---

## 2. Matriks Pemetaan 14 Hasil Pembelajaran (`GHS-SUP-005` §4) terhadap Kurikulum KKA Fase F & Implementasi `GHS-001`

| # | Hasil Pembelajaran (`GHS-SUP-005` §4) | Elemen & Materi KKA Fase F (BSKAP 2025) | Modul Materi (`S02`) | Scene Praktik / Evaluasi | Checkpoint & Status Aktual (`4d148d5`) |
|---:|---|---|---|---|---|
| 1 | Mengidentifikasi permasalahan pengairan konvensional | 4.1 Pemecahan Masalah Kompleks; 4.3 *Engineering Process* (Define Problem) | `MAT-01`–`MAT-02` | `S03`, `S04`, `S05` | `CP03-R1` + `CP06` Zero-Essay (`APPROVED_CLOSED`) |
| 2 | Memahami konsep *input*, *process*, dan *output* (IPO) | 4.1 Dekomposisi & Abstraksi; 4.3 Konsep Sistem IoT | `MAT-03` | `S06` | `CP04` + `CP05-R1` (`APPROVED_CLOSED`) |
| 3 | Mengenali sensor, aktuator, dan mikrokontroler | 4.3 Konsep IoT (Kelas XII) | `MAT-04`–`MAT-06` | `S07`, `S08` | `CP04` + `CP05-R1` (`APPROVED_CLOSED`, 16 Aset 3D PBR + No Spoiler) |
| 4 | Merakit perangkat IoT virtual | 4.3 *Engineering Process* & Pengembangan Aplikasi IoT | `MAT-07`–`MAT-08` | `S08`, `S09`, `S10` | `CP04` (`APPROVED_CLOSED`) |
| 5 | Mengonfigurasi komunikasi jaringan | 4.3 Konsep & Pengembangan Aplikasi IoT | `MAT-09` | `S11` | `CP05` (`APPROVED_CLOSED`) |
| 6 | Menggunakan konsep *publish* dan *subscribe* MQTT | 4.3 Pengembangan Aplikasi IoT; 4.4 *Data Encoding* (JSON 7-field) | `MAT-10` | `S12`, `S13` | `CP05` (`APPROVED_CLOSED`) |
| 7 | Membangun dashboard monitoring | 4.2 Integrasi Konten Digital; 4.3 Pengembangan Aplikasi IoT | `MAT-11` | `S13` | `CP05` (`APPROVED_CLOSED`) |
| 8 | Merancang algoritma otomatisasi (termasuk histeresis) | 4.1 Berpikir Komputasional; 4.3 Algoritma Pemrograman | `MAT-12`–`MAT-13` | `S14` | `CP06` (`APPROVED_CLOSED`) |
| 9 | Memahami dan menerapkan *Object-Oriented Programming* (OOP) | 4.3 Pemrograman Berorientasi Objek (Kelas XI) | `MAT-14`–`MAT-15` | `S15`, `S16`, (`S24` `CP12` `LOCKED`) | `CP06` (`APPROVED_CLOSED`) / `CP12` (`LOCKED`) |
| 10 | Menulis dan menguji program pengendali pengairan | 4.3 OOP & Pengembangan Aplikasi IoT | `MAT-16` | `S16`, `S17` | `CP06` (`APPROVED_CLOSED`, World State 3 AUTO) |
| 11 | Mendiagnosis kesalahan dan gangguan sistem | 4.1 Pemecahan Masalah; 4.3 *Engineering Process* (Testing & Iteration) | `MAT-17` | `S18`, `S19`, `S20`, `S21` | `CP07` & `CP08` (`APPROVED_CLOSED`); `CP09` Builder Regresi PASS (`4d148d5`) |
| 12 | Melakukan *commissioning* | 4.3 *Engineering Process* (Verification) | `MAT-17` | `S22` | `CP07` & `CP08` (`APPROVED_CLOSED`, `World State 4`); `CP09` Builder Regresi PASS |
| 13 | Menganalisis data eksperimen (manual vs otomatis) | 4.1 Prediksi; 4.4 Analisis Data | `MAT-02`, `MAT-18` | `S23` | `CP11` (**LOCKED**) |
| 14 | Menyusun laporan hasil pengembangan | 4.2 Diseminasi; 4.3 *Engineering Process* (Documentation) | `MAT-18` | `S05`, `S10`, `S13`, `S17`, `S22`, `S25`–`S27` | Aktif `M1`–`M5` di Jurnal (termasuk Debugging Report & Sertifikat Internal S22); Ekspor penuh `S25`–`S27` di `CP11` (**LOCKED**) |

---

## 3. Register Konflik Dokumen yang Ditemukan (`GHS-SUP-005` §17 & §80 — Wajib Keputusan Owner)

Sesuai perintah §17 (*"Jika ditemukan konflik antara dokumen, jangan diam-diam memilih salah satunya. Laporkan konflik dan usulkan penyelesaian"*), berikut **3 konflik aktual** yang ditemukan selama inventarisasi:

| ID Konflik | Dokumen yang Berkonflik | Uraian Konflik Aktual | Status Saat Ini (Baseline Dilindungi) | Rekomendasi & Keputusan yang Diminta dari Owner |
|---|---|---|---|---|
| **CNF-001** | `MASTER_PRODUCTION_BLUEPRINT_v1.0.md` (CP12: *"Optional Bed B Expansion"*) vs `GHS-SUP-005` Bab XIV §59 (*Final Goal mencantumkan World State 5 — Scalable*) | Blueprint v1.0 menandai Bed B (`S24` / `CP12`) sebagai **opsional**, sedangkan *Final Goal* World State 0–5 menuntut tercapainya **State 5 (Scalable)** yang dibuktikan melalui instansiasi Bed B. | **`RESOLVED_MANDATORY_BED_B` (`2026-12-15 22:28 WIB`)** — Owner memutuskan secara eksplisit bahwa **Bed B (`S24` / `CP12`) WAJIB** menjadi bagian dari Final Goal (`World State 5 — Scalable`). Implementasi `CP12` tetap `LOCKED` sampai gilirannya dibuka setelah `CP10` & `CP11`. | **Keputusan Owner Terkunci (`2026-12-15 22:28 WIB`):** Bed B ditetapkan **WAJIB** dalam Final Goal. |
| **CNF-002** | `Materi_Greenhouse_IoT_Sekolah.docx` (Draft bahan ajar awal: contoh kode Python `PengendaliIrigasi` & bobot rubrik guru `20/35/30/15`) vs `MASTER_PRODUCTION_BLUEPRINT_v1.0.md` (Locked CP01: runtime sandbox **JavaScript ES** di browser `SoilSensor`/`WaterPump`/`IrrigationController` & rubrik 6 misi `10/20/15/30/20/5 = 100`) | Terdapat perbedaan bahasa pemrograman contoh (Python vs JavaScript) dan alokasi bobot penilaian antara draft `.docx` dan Blueprint v1.0 yang telah dikunci di CP01. | Mempertahankan **Blueprint v1.0 terkunci** (rubrik 6 misi 100 poin & JavaScript browser sandbox offline Rp0 tanpa Pyodide 15+ MB). | **Keputusan Owner (§80):** Konfirmasi bahwa **CP06 menggunakan JavaScript ES sandbox 100% offline** (ringan untuk laptop sekolah Core i3 8 GB) dan **rubrik 100 poin Blueprint v1.0 (`10/20/15/30/20/5`)** tetap berlaku; apakah Kuis Akhir CP11 masuk ke dalam bobot M6 (`5` poin) atau ada Change Request realokasi bobot? |
| **CNF-003** | `01_NASKAH_DUBBING_ADI.md` (9 cue starter `S01`–`S09`) vs `MASTER_PRODUCTION_BLUEPRINT_v1.0.md` (26 cue `S02`–`S27`) vs kebutuhan `CP05-R1` (`MAT-01..MAT-18` + `S00`/`S01`/`S03-LOBBY`) | Jumlah cue naskah dubbing starter hanya mencakup 9 adegan awal, sedangkan alur 18 Materi + Praktik + Evaluasi membutuhkan **46 cue terstruktur** (`S00` [1] + `S01` [1] + `MAT-01..MAT-18` [18] + `S03-LOBBY` [1] + `S03..S27` [25] = **46**). | Seluruh 46 cue telah disusun di `AUDIO_CUE_REGISTER.md` & `VOICE_OVER_SCRIPT_ID.md` (dengan `41` cue aktif subtitel pada katalog kode `voiceOverCatalog.js` `S00`–`S22` dan `0/46` rekaman) dengan gaya bahasa natural Owner Adi (`PENDING_OWNER_RECORDING`). | **Keputusan Owner (§46 & §80):** Sahkan perluasan register dari 26 menjadi **46 cue** (mengakomodasi 18 slide Materi `MAT-01..MAT-18` serta `S00`/`S01`/`S03-LOBBY`) untuk sesi rekaman suara asli Owner di `CP10`. |
