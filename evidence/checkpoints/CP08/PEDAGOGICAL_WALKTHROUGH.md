# Catatan Pengalaman Belajar & Pedagogical Walkthrough — `CP08` (Bed A `S00`–`S22`)

- **Checkpoint:** `CP08` — Vertical Slice Acceptance (Bed A End-to-End `S00`–`S22`)
- **Mandat Acuan:** `GHS-SUP-005` Bab X §39 (*Pengujian Pedagogis dari Perspektif Siswa Pemula*)
- **Revisi Kode Diuji:** `d0a07a4` (`app v0.8.0`) — dijalankan pada build produksi bersih (`Smart_Greenhouse_IoT_Premium_Offline.html`, `0` QA hook, `0` developer shortcut)
- **Tanggal:** `2026-12-15` (WIB)

> **PERNYATAAN KEJUJURAN WAJIB (`GHS-SUP-005` §39 & §75):**
> Dokumen ini merupakan **hasil walkthrough pedagogis sistematis oleh Builder (AGY/AI)** menggunakan simulasi perjalanan siswa pemula dari `S00` hingga `S22` pada aplikasi aktual. Dokumen ini **BUKAN** laporan *user testing* dengan siswa atau guru SMA/MA nyata. Uji coba kelas terbatas bersama siswa & guru berstatus **`NOT_RUN`** dan tetap direkomendasikan sebelum rilis final sekolah (`CP13`–`CP15`).

---

## 1. Evaluasi Menyeluruh 6 Pertanyaan Pedagogis Wajib (`GHS-SUP-005` §39)

| # | Pertanyaan Evaluasi Pedagogis (§39) | Hasil Penilaian Walkthrough (`S00`–`S22`) | Bukti Nyata & Catatan Perbaikan Kecil |
|---|---|---|---|
| **1** | **Apakah siswa mengetahui tindakan berikutnya?** | **BAIK — JELAS & TERARAH** | Setiap scene memiliki 4 penunjuk konsisten: (a) bilah tahap atas (`Materi → M1 Manual → M2 Hardware → M3 IoT → M4 OOP → M5 Fault`), (b) panel kanan bernomor langkah (`1.`, `2.`, `3.`), (c) bilah narasi subtitel bawah (`DUB-S00`..`DUB-S22`), dan (d) tombol CTA biru utama yang terkunci hingga syarat terpenuhi dengan checklist hijau/putih tepat di atasnya. |
| **2** | **Apakah siswa memahami alasan melakukan tindakan tersebut?** | **BAIK — KONTEKSTUAL & SEBAB-AKIBAT** | Alur *"From Manual Farming to Smart Farming"* terjaga kuat: siswa benar-benar mengalami masalah manual (`Pergi 4 Jam` → kering; `Lupa Mati 45 Menit` → genangan air) di `S04` sebelum merakit sensor/ESP32/MOSFET (`S06`–`S10`), merasakan putus komunikasi salah topik MQTT (`S12`–`S13`), merasakan repotnya fluktuasi 1-ambang vs histeresis (`S18`), hingga melihat langsung pompa tetap menyala saat sensor mati di v1 (`S20`) sebelum menulis patch timeout & fault latch (`S21`). |
| **3** | **Apakah instruksi cukup jelas?** | **BAIK — RINGKAS TANPA PARAGRAF PANJANG** | 18 slide `MAT-01..MAT-18` memakai 1 konsep per layar + gambar PBR nyata + 2 mini-simulator interaktif (`MAT-08` ADC & `MAT-13` Histeresis). Pada praktik, kotak *Instruksi Misi* bisa disembunyikan bila menghalangi pandangan 3D, dan semua istilah teknis (`ADC`, `MOSFET`, `MQTT`, `STALE`, `Fault Latch`) dijelaskan lewat contoh konkret di greenhouse. |
| **4** | **Apakah objek interaktif mudah ditemukan?** | **BAIK — KONTRAS & TARGET SENTUH ≥44 px** | Tombol `START` merah glassy di lobi `S03`, 3 pin zona eksplorasi Bed A/Tangki/Pompa, 6 kartu instalasi + zona snap `S08`, terminal pin SVG berwarna di `S09`, dan tab `1. Diagnosis / 2. Uji F01–F06 / 3. Fault Latch` di `S21` langsung terlihat jelas tanpa perlu menggulir halaman utama (`0` scroll vertikal pada `1280×720`, `1366×768`, `1920×1080`). Satu tumpang tindih header kecil di `S09` (`BUG-CP08-03`) sudah ditemukan dan diperbaiki pada `d0a07a4`. |
| **5** | **Apakah siswa dapat memahami kesalahannya?** | **SANGAT BAIK — UMPAN BALIK DIAGNOSTIK NYATA** | Setiap kesalahan menghasilkan konsekuensi simulasi + penjelasan sebab tanpa langsung membocorkan seluruh jawaban: salah pasang sensor di lorong (`S08`) → sensor mentok kering; pompa langsung ke `GPIO26` (`S09`) → `PROTEKSI OVERCURRENT`; jaringan `Guest-School` (`S11`) → gagal jangkau broker; salah topik (`S12`/`S13`) → `0` pesan masuk; `SyntaxError` / `while(true)` (`S16`) → panel diagnostik menjelaskan baris/jenis galat & batas waktu; `F01`–`F06` (`S21`) → menunjukkan uji spesifik yang gagal + sistem 3 petunjuk bertahap. |
| **6** | **Apakah siswa dapat menyelesaikan praktik tanpa bantuan developer?** | **DAPAT DISELESAIKAN MANDIRI (DENGAN CATATAN S09 & S16/S21)** | Alur `S00`–`S15`, `S17`–`S20`, dan `S22` sangat intuitif untuk siswa SMA pemula. Pada **`S09` Wiring Station** (10 kabel), checklist 5 grup kabel di kanan sangat membantu siswa menuntaskan rangkaian tanpa menghafal buta. Pada **`S16` & `S21` Coding/Debugging**, siswa pemula yang belum pernah menulis class JavaScript akan sangat terbantu oleh 3 petunjuk bertahap (`Petunjuk 0/3`) dan starter code berkerangka; **namun** keberadaan dubbing suara asli Owner (`CP10`) dan panduan guru pendamping pada sesi praktik coding pertama akan semakin mempercepat pemahaman pemula. |

---

## 2. Catatan Walkthrough Per Tahap (`S00` → `S22`, Perspektif Siswa Pemula)

### Tahap 0 — Sampul, Identitas & 18 Slide Materi (`S00` → `S01` → `S02`)
- **Pengalaman Siswa:** Sampul full-bleed Opsi D (`01_s00_cover_1366x768.png`) segera membangun suasana laboratorium greenhouse nyata, bukan dasbor admin. Setelah menuliskan nama kelompok (`S01`), siswa dipandu melalui 5 bab terstruktur (18 slide `MAT-01..MAT-18`). Tombol *Terima Tugas & Menuju Greenhouse* tetap terkunci hingga 18/18 slide dibuka, mencegah siswa langsung menebak praktik tanpa fondasi konsep.
- **Sorotan Pedagogis Terbaik:** Dua simulator interaktif di dalam materi — **`MAT-08` Konversi ADC → %** (`02_s02_materi_kalibrasi_1366x768.png`) dan **`MAT-13` Pita Histeresis 35%–45%** (`03_s02_materi_histeresis_1366x768.png`) — membuat siswa benar-benar *mencoba* konsep abstrak sebelum praktik.
- **Catatan Peningkatan Masa Depan (`CP09`/`CP10`):** Menambahkan ilustrasi karakter petugas greenhouse (`CHR-001`/`CHR-002`) dan suara narasi asli Owner (`CP10`) akan membuat 18 slide materi terasa seperti dibimbing langsung oleh guru di laboratorium.

### Misi 1 — Pengairan Manual (`S03` → `S04` → `S05`, Skor `10/10`)
- **Pengalaman Siswa:** Di lobi `S03` (`04_m1_s03_lobby_state0_1366x768.png`), kamera masuk melewati pintu kaca yang terbuka mulus ke dalam greenhouse State 0 konvensional (tanpa angka kelembapan digital maupun perangkat IoT). Di `S04` (`05_m1_s04_manual_practice_1366x768.png`), siswa melihat perubahan visual tanah (kering → lembap → tergenang mengilap) dan penurunan air tangki saat menyalakan pompa manual.
- **Integritas Belajar Teruji:** Menjalankan tombol skenario `Pergi 4 Jam` dan `Lupa Mati 45 Mnt` sebelum melakukan praktik manual tidak membuka `S05` (siswa wajib benar-benar inspeksi media, menyalakan pompa hingga media berubah, lalu mematikan pompa).
- **Zero-Essay `S05`:** Penghapusan kolom esai tertulis membuat alur `S05` (`06_m1_s05_report_1366x768.png`) tetap mengukur penalaran observasi, kelemahan, dan usulan otomatisasi tanpa hambatan mengetik panjang atau status gantung `REVIEW_REQUIRED`.

### Misi 2 — Perakitan Perangkat Keras Virtual (`S06` → `S10`, Skor `20/20`)
- **Pengalaman Siswa:** Siswa memetakan `Input (Sensor) → Process (ESP32) → Output (MOSFET + Pompa)` di `S06`, memilih 6 komponen esensial dari 8 alat di `S07` (tanpa label spoiler *"distraktor"*), lalu memasangnya ke zona snap 3D di `S08` (`07_m2_s08_installation_1366x768.png`).
- **Pembelajaran dari Kesalahan:** Saat sensor dipasang di lorong kering atau selang diarahkan ke Bed B, simulasi menolak dan menjelaskan dampak fisiknya. Di `S09` Wiring Station (`08_m2_s09_wiring_1366x768.png`), menyambung pompa langsung ke `GPIO26` memicu pesan `PROTEKSI OVERCURRENT`, mengajarkan alasan teknis keberadaan Driver MOSFET. Di `S10` (`09_m2_s10_hardware_passed_1366x768.png`), siswa merasakan sendiri pengambilan referensi ADC kering (`2864`) dan basah (`1855`, rentang `1009`) serta memastikan Bed B tetap terisolasi.

### Misi 3 — Jaringan IoT, MQTT & Dashboard Monitoring (`S11` → `S13`, Skor `15/15`)
- **Pengalaman Siswa:** Di `S11`, mencoba jaringan `Guest-School` gagal terhubung ke `mqtt://lab-broker` sehingga siswa memahami segmentasi jaringan lab (`Greenhouse-Lab`). Di `S12` (`10_m3_s12_mqtt_1366x768.png`), diagram aliran paket `PUBLISHER → VIRTUAL BROKER → SUBSCRIBER` memperlihatkan payload JSON 7-field serta kasus nyata salah topik (`0 Penerima`). Di `S13` (`11_m3_s13_dashboard_1366x768.png`), dashboard dimulai benar-benar kosong (`0/4`), dan siswa merakit 4 widget lalu melihat data hanya masuk setelah subscribe ke topik `greenhouse/bed-a/telemetry` yang cocok.

### Misi 4 — Algoritma Histeresis, OOP & Pemrograman Sandbox (`S14` → `S17`, Skor `30/30`)
- **Pengalaman Siswa:** Transisi dari berpikir logis ke kode terasa bertahap dan tidak mengintimidasi:
  1. `S14` Flowchart Builder (`12_m4_s14_flowchart_1366x768.png`) dengan simulator nilai uji `30%–50%` menguatkan batas inklusif `[35%..45%]`.
  2. `S15` OOP Learning (`13_m4_s15_oop_1366x768.png`) menghubungkan gambar 3D nyata perangkat dengan `class SoilSensor`, `WaterPump`, dan `IrrigationController`.
  3. `S16` Coding Station (`14_m4_s16_coding_10_of_10_1366x768.png`) menyediakan starter code, penyorotan sintaks, watchdog `while(true)`, penjelas error berbahasa Indonesia, dan 10 uji `T01`–`T10`.
  4. `S17` System Integration (`15_m4_s17_auto_state3_1366x768.png`) membuktikan program siswa sendiri benar-benar menyalakan pompa saat kering dan mematikannya di atas ambang atas (World State 3).
- **Catatan untuk Siswa Pemula:** Di `S16`, siswa yang sama sekali baru mengenal sintaks JavaScript memerlukan ~10–15 menit eksplorasi menggunakan 3 kartu *Petunjuk* agar memahami `this.sensor.isValid()`, `Number.isFinite()`, dan `else if`. Ini sehat secara pedagogis, bukan bug, tetapi sebaiknya didukung lembar ringkas sintaks pada Panduan Guru (`CP14`).

### Misi 5 — Pengujian Gangguan, Debugging & Final Commissioning (`S18` → `S22`, Skor `20/20`)
- **Pengalaman Siswa:** Misi 5 menjadi puncak pembelajaran *engineering* yang paling berkesan:
  - `S18` (`16_m5_s18_fluctuation_1366x768.png`) menampilkan perbandingan berdampingan 1-ambang (`4` transisi *chatter*) vs histeresis kode siswa (`2` transisi stabil) secara visual yang langsung dipahami.
  - `S19` (`17_m5_s19_network_stale_1366x768.png`) secara tajam memperlihatkan kontras **ESP32 Lokal (`LOKAL AKTIF`, `10%`, `ON`)** vs **Dashboard MQTT (`STALE 8 dtk > 6 dtk`, `59% LAMA`, `OFF LAMA`)** — menghilangkan miskonsepsi umum siswa bahwa IoT lumpuh total saat Wi-Fi putus.
  - `S20` (`18_m5_s20_sensor_timeout_1366x768.png`) memperlihatkan bar watchdog 10 detik dan kegagalan kode v1 secara konkret (`FAILED`).
  - `S21` (`19_m5_s21_debugging_latch_1366x768.png`) memandu siklus `FAILED → DIAGNOSIS → REVISION → RETEST → PASSED` dan memaksa siswa mengamati *Fault Latch* tetap menahan pompa `OFF` walau sensor sudah tersambung kembali, sampai operator memberi konfirmasi sadar.
  - `S22` (`20_m5_s22_commissioning_state4_1366x768.png`) & Modal Engineering Journal (`21_s22_engineering_journal_modal_1366x768.png`) memberi rasa pencapaian profesional (*World State 4 — Reliable Smart*, `12/12` indikator lulus, `95/95`, 116 entri audit trail nyata).

---

## 3. Kesimpulan Kesiapan Pedagogis Vertical Slice Bed A

Alur pembelajaran Bed A dari `S00` sampai `S22` telah memenuhi visi **From Manual Farming to Smart Farming** secara utuh, logis, jujur secara simulasi, dan bebas jalan pintas. Seluruh temuan minor yang muncul selama walkthrough (`BUG-CP08-01` Reset Sesi, `BUG-CP08-02` Resume S21, `BUG-CP08-03` header Wiring `S09`) telah ditutup pada revisi `d0a07a4`. Tahap berikutnya yang direkomendasikan setelah persetujuan Owner adalah pemolesan aset visual final (`CP09`), integrasi dubbing suara asli Owner (`CP10`), dan Misi 6 Evaluasi + Ekspor Laporan (`CP11`).
