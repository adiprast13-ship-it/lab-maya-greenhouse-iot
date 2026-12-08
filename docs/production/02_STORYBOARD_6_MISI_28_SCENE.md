# Master Storyboard Selaras Blueprint v1.0 — 6 Misi & 28 Scene (`S00`–`S27`)

- **Acuan Kanonis:** `docs/MASTER_PRODUCTION_BLUEPRINT_v1.0.md` (Bab III, IV, V, VII, XI, XII; SHA256 `c14ea434…4a7bef`, `BLK-001` **CLOSED_VERIFIED**).
- **Status:** **`ALIGNED_DRAFT — MENUNGGU PERSETUJUAN TERPISAH OWNER PADA GATE CP01`**
- **Prinsip Inti (Bab I §1.3):** *"The student does not operate a finished Smart Greenhouse. The student builds the Smart Greenhouse."*
- **Manifest 17-Field Terstruktur:** [manifests/scenes_v1.0.json](./manifests/scenes_v1.0.json)

---

## Ringkasan 6 Misi, Progresi World State (0→5) & 28 Scene (`S00`–`S27`)

| Bagian / Misi | Judul Kanonis (Blueprint v1.0) | Scene | Jumlah | World State | Bobot Nilai (Bab VII) |
|---|---|---|---:|---|---:|
| **Pembuka** | Cover, Identitas Siswa & Penugasan | `S00` – `S02` | 3 | State 0 (Pre-entry) | 0 |
| **Misi 1** | **IDENTIFY THE PROBLEM** (Manual Farming) | `S03` – `S05` | 3 | **State 0** — Conventional Greenhouse | 10 |
| **Misi 2** | **DESIGN AND BUILD** (Hardware, Wiring & Kalibrasi) | `S06` – `S10` | 5 | **State 0 → State 1** — Instrumented | 20 |
| **Misi 3** | **CONNECT YOUR GREENHOUSE** (Jaringan, MQTT & Dashboard Builder) | `S11` – `S13` | 3 | **State 1 → State 2** — Connected | 15 |
| **Misi 4** | **PROGRAM YOUR GREENHOUSE** (Algoritma, OOP 3 Kelas & JS Runtime) | `S14` – `S18` | 5 | **State 2 → State 3** — Automated | 30 |
| **Misi 5** | **TEST, BREAK AND IMPROVE** (Fault Injection, Debugging & Commissioning) | `S19` – `S22` | 4 | **State 3 → State 4** — Reliable Smart | 20 |
| **Misi 6** | **EVALUATE AND EXPAND** (Evaluasi Manual vs Auto, Bed B Opsional & Laporan) | `S23` – `S27` | 5 | **State 4 → State 5** — Scalable | 5 |
| **Total** | | **`S00` – `S27`** | **28** | State 0 → State 5 | **100** |

---

## Pembuka (`S00` – `S02`)

| ID | Scene | Apa yang Siswa Lakukan (Aksi Nyata) | Syarat Lulus & Validator | Bukti Hasil Siswa | Dubbing Cue |
|---|---|---|---|---|---|
| **S00** | Cover | Membaca judul Lab Maya, membuka Panduan jika perlu, lalu menekan tombol `START` / `BUKA LAB` (klik, sentuh, atau `Enter`). | Navigasi bersih ke `S01`; nol autoplay audio; mode keyboard & reduced-motion tersedia (`QA01`, `QA46`, `QA47`). | Event mulai sesi tercatat di Engineering Journal. | Hening (`AUD-001` hanya jika audio diaktifkan) |
| **S01** | Player Identity | Memasukkan nama/identitas sesi secara lokal (tanpa login server, tanpa pengiriman data eksternal) untuk lembar kerja & jurnal rekayasa. | Kolom nama terisi valid; tersimpan hanya di local storage lokal (`QA02`, §13.3). | `journal.studentIdentity` tersimpan lokal (dapat dihapus bersih via Reset). | — |
| **S02** | Project Briefing | Mendengarkan/membaca penugasan dari Petugas Greenhouse (`CHR-001`) tentang 6 masalah penyiraman manual melon dan peran sebagai *Junior IoT Engineer*. | Briefing diselesaikan/dikonfirmasi siswa; tombol masuk ke greenhouse aktif. | `briefingAcknowledged = true` di state misi. | `DUB-S02` |

---

## Misi 1 — IDENTIFY THE PROBLEM (`S03` – `S05` • State 0 Konvensional • 10 Poin)
> **Aturan Keras Misi 1:** Sebelum sensor dipasang, **jangan tampilkan angka digital kelembapan** maupun dashboard aktif. Hanya tersedia tanaman, media tanam (visual kering/lembap/basah), pompa, tangki, selang, dan **sakelar manual**.

| ID | Scene | Apa yang Siswa Lakukan (Aksi Nyata) | Syarat Lulus & Validator | Bukti Hasil Siswa | Dubbing Cue |
|---|---|---|---|---|---|
| **S03** | Enter Greenhouse | Mengklik/membuka pintu dua daun greenhouse (lintasan kamera melewati pintu terbuka `>=80°`, atau potong 160 ms di gerak rendah), lalu mengeksplorasi lingkungan konvensional: Bed A, tangki, pompa, selang, dan sakelar manual. | Pintu terbuka sebelum kamera melintas (`badCrossings=0`); Bed A, tangki, dan pompa manual telah diinspeksi (`QA03`, `QA04`). | Log eksplorasi State 0 + posisi kamera tiba di interior konvensional. | `DUB-S03` |
| **S04** | Manual Irrigation | Memeriksa media tanam Bed A secara visual, menyalakan sakelar pompa manual (`ON`), melihat air mengalir lewat selang, mematikan pompa (`OFF`), memajukan waktu simulasi, lalu menjalankan **dua skenario gagal**: (1) petugas meninggalkan greenhouse (media terlalu kering) dan (2) pompa lupa dimatikan (media terlalu basah). | Siklus `ON→OFF` dilakukan; media benar-benar berubah; skenario tanpa petugas dan skenario lupa mematikan keduanya selesai dijalankan (`QA05`, `QA06`, `QA07`). | Riwayat siklus pompa manual + perubahan visual media (`dry/moist/wet`) tercatat di Journal. | `DUB-S04` |
| **S05** | Problem Identification | Mencatat hasil observasi manual, mengidentifikasi minimal **2 kelemahan sistem konvensional**, dan mengusulkan kebutuhan otomatisasi (jawaban terbuka ditandai `REVIEW_REQUIRED` untuk guru, bukan otomatis dinilai benar). | Catatan observasi terisi & minimal 2 kelemahan valid teridentifikasi; jawaban reflektif diberi penanda review guru (`QA38`). | **Problem Identification Report** tersimpan di Engineering Journal. | `DUB-S05` |

---

## Misi 2 — DESIGN AND BUILD (`S06` – `S10` • State 0 → State 1 Instrumented • 20 Poin)
> **Aturan Keras Misi 2:** Kesalahan pemasangan atau wiring **menimbulkan konsekuensi fungsional nyata** (pompa tidak bisa jalan langsung dari GPIO; sensor salah posisi gagal baca; wajib Driver MOSFET & ground referensi).

| ID | Scene | Apa yang Siswa Lakukan (Aksi Nyata) | Syarat Lulus & Validator | Bukti Hasil Siswa | Dubbing Cue |
|---|---|---|---|---|---|
| **S06** | Design Solution | Memilih kebutuhan **Input** (sensor kelembapan), **Process** (mikrokontroler ESP32), dan **Output** (driver MOSFET + pompa DC) serta menyusun diagram arsitektur sistem irigasi. | Blok Input–Process–Output & arah sinyal tersusun sesuai arsitektur kontrol. | Diagram arsitektur sistem tersimpan di Journal. | `DUB-S06` |
| **S07** | Engineering Workshop | Membuka meja kerja (`BG-008`), mengenali spesifikasi 8 komponen, dan memilih komponen yang tepat dari inventory (`Sensor kapasitif`, `ESP32`, `Driver MOSFET`, `Pompa DC`, `Power supply`, `Selang`, `Tangki`, `Kabel/terminal`). | Seluruh komponen wajib terpilih di inventory tanpa komponen keliru yang memblokir fungsi (`QA08`). | Daftar komponen terpilih (`selectedInventory`) tersimpan. | `DUB-S07` |
| **S08** | Installation | **Memasang perangkat virtual** ke lokasi snap point yang benar (drag-and-drop atau alternatif keyboard): Sensor pada zona akar Bed A, ESP32 & Driver MOSFET di kotak kontrol, catu daya, serta Pompa & selang irigasi ke Bed A. | Sensor di zona akar Bed A (bukan di luar akar), seluruh komponen terpasang di snap zone valid, selang mengarah ke Bed A (`QA08`, `QA09`). | State berubah ke **State 1 (Instrumented)**; koordinat instalasi tervalidasi. | `DUB-S08` |
| **S09** | Wiring Station | **Merangkai kabel virtual** antar terminal: Sensor → `GPIO34` (ADC), `GPIO26` → Driver MOSFET → Pompa DC, Power supply + Ground referensi bersama; memperbaiki error bila mencoba menyambung pompa langsung ke GPIO. | Topologi rangkaian valid, driver terpasang, ground referensi tersambung, nol short/direct-GPIO-pump (`QA10`, `QA11`). | **Wiring Diagram** tervalidasi (`wiringValid = true`). | `DUB-S09` |
| **S10** | Hardware Testing | Menguji sensor pada kondisi kering dan basah untuk mengambil **referensi kalibrasi indeks simulasi (0–100)**, lalu menguji pompa melalui driver untuk memastikan air mengalir ke Bed A tanpa mengubah Bed B. | Nilai referensi kering & basah berbeda memadai; sensor merespons simulator; pompa hanya aktif via driver; air masuk Bed A saja (`QA12`, `QA13`). | **Hardware Installation Report**, tabel kalibrasi, & hasil uji aktuator (pompa masih manual). | `DUB-S10` |

---

## Misi 3 — CONNECT YOUR GREENHOUSE (`S11` – `S13` • State 1 → State 2 Connected • 15 Poin)
> **Aturan Keras Misi 3:** Dashboard dimulai **KOSONG**, dibangun siswa, dan **dilarang membaca nilai langsung dari simulation engine** — wajib melalui mekanisme *subscribe* virtual broker MQTT (`interval 2 s`, payload 7 field).

| ID | Scene | Apa yang Siswa Lakukan (Aksi Nyata) | Syarat Lulus & Validator | Bukti Hasil Siswa | Dubbing Cue |
|---|---|---|---|---|---|
| **S11** | Network Configuration | Membuka kotak kontrol, **menyetel konfigurasi perangkat & jaringan**: `Device ID: bed-a`, jaringan virtual `Greenhouse-Lab`, alamat broker `mqtt://lab-broker`, interval pengiriman `2 detik` simulasi, lalu menguji koneksi. | Konfigurasi valid & perangkat terhubung ke broker virtual (`broker salah/jaringan salah` menghasilkan gagal nyata) (`QA14`). | Profil `networkConfig` tersimpan + status `BROKER_CONNECTED`. | `DUB-S11` |
| **S12** | MQTT Communication | Mengatur *publish topic* (`greenhouse/bed-a/telemetry`), mengamati payload JSON 7 field (`device_id`, `moisture_index`, `pump`, `sensor_valid`, `sample_time_s`, `publish_time_s`, `sequence`) terbit setiap 2 detik simulasi, lalu melakukan **percobaan terarah kesalahan topik** dan memperbaikinya. | Publish aktif tiap 2 detik dengan `sequence` & `publish_time_s` naik; siswa berhasil mendiagnosis & memperbaiki minimal 1 kesalahan topik (`QA15`, `QA17`, `QA18`). | **MQTT Communication Log** (termasuk bukti error topik & pemulihannya). | `DUB-S12` |
| **S13** | Dashboard Builder | Membuka **dashboard kosong**, menambahkan 4 widget wajib (**kelembapan**, **status pompa**, **koneksi**, **waktu pengiriman**), mengatur *subscribe topic* (`greenhouse/bed-a/telemetry`), menghubungkan ke broker, dan memverifikasi data berubah mengikuti pesan MQTT. | Keempat widget terpasang, subscribe cocok dengan publish, dan seluruh data widget berasal murni dari pesan broker (`QA16`, `QA19`). | **IoT Configuration Report** + State berubah ke **State 2 (Connected)** (pompa belum otomatis). | `DUB-S13` |

---

## Misi 4 — PROGRAM YOUR GREENHOUSE (`S14` – `S18` • State 2 → State 3 Automated • 30 Poin)
> **Aturan Keras Misi 4:** Kode **JavaScript** siswa **benar-benar dieksekusi** dalam sandbox interpreter terisolasi (bukan `eval`/`new Function` langsung, bukan cek kata kunci, anti infinite-loop). Menggunakan **3 kelas** (`SensorKelembapan`, `Pompa`, `PengendaliIrigasi`) dan 10 test case `T01–T10` + hidden tests.

| ID | Scene | Apa yang Siswa Lakukan (Aksi Nyata) | Syarat Lulus & Validator | Bukti Hasil Siswa | Dubbing Cue |
|---|---|---|---|---|---|
| **S14** | Algorithm Design | Menganalisis batas `<35 ON`, `>=45 OFF`, `35–<45 tetap` (histeresis), memprediksi output beberapa input, dan **menyusun flowchart** `IF / ELSE IF / ELSE` pada Flowchart Builder. | Flowchart valid secara logika tiga cabang histeresis dan prediksi siswa tersimpan (`QA20`). | Artefak **Flowchart** tersimpan di Journal. | `DUB-S14` |
| **S15** | OOP Learning | Mempelajari struktur 3 kelas utama (`SensorKelembapan`, `Pompa` [library awal], `PengendaliIrigasi` dengan komposisi `constructor(sensor, pompa)`), membedakan attribute & method, serta menghubungkan objek sensor dan pompa. | Pemetaan attribute/method & relasi komposisi 3 kelas lulus validasi. | Diagram/checklist OOP 3 kelas tersimpan. | `DUB-S15` |
| **S16** | Coding Station | **Menulis & mengubah kode JavaScript** melengkapi starter code kelas `SensorKelembapan` (`baca()`, `valid()`, data sampel terbaru) dan `PengendaliIrigasi` (`update()`), menjalankan Run, memperbaiki syntax/runtime error di Console, hingga lulus `T01–T10` + hidden sequence tests. | Kode valid sintaksis, class & object benar dipakai, tidak hardcoded, aman dari infinite loop/akses ilegal, dan lulus `T01–T10` + hidden tests (`QA21–QA27`). | **Source code versi siswa** + hasil test runner `T01–T10` & hidden tests di Journal. | `DUB-S16` |
| **S17** | System Integration | Mengunggah/mengintegrasikan program siswa ke ESP32 virtual dan mengaktifkan **mode AUTO** setelah pengujian dasar lulus. | Program siswa aktif menjadi pengendali ESP32 virtual (bukan logika tersembunyi). | State berubah ke **State 3 (Automated)** + versi kode aktif terikat ke ESP32. | `DUB-S17` |
| **S18** | Normal Operation | Menjalankan simulasi operasi otomatis, mengamati kelembapan naik-turun & pompa mengikuti kode siswa, serta menguji fluktuasi nilai di sekitar batas `35` untuk melihat kestabilan histeresis. | Status pompa terbukti dihasilkan eksekusi kode siswa & sistem stabil saat nilai berfluktuasi (`QA22`, `QA27`). | Log operasi normal & grafik kestabilan histeresis. | `DUB-S18` |

---

## Misi 5 — TEST, BREAK AND IMPROVE (`S19` – `S22` • State 3 → State 4 Reliable Smart • 20 Poin)
> **Aturan Keras Misi 5:** Uji 4 skenario (Network Failure stale `6 s`, Sensor Failure timeout `10 s` + startup protection, Fluktuasi, & Pemulihan dengan **fault latch terkunci sampai konfirmasi siswa**). Jika kode awal siswa sudah punya fail-safe, bandingkan terhadap versi kontrol tanpa fail-safe (jangan memalsukan kegagalan siswa).

| ID | Scene | Apa yang Siswa Lakukan (Aksi Nyata) | Syarat Lulus & Validator | Bukti Hasil Siswa | Dubbing Cue |
|---|---|---|---|---|---|
| **S19** | Network Failure | Memicu fault **putus koneksi MQTT**, mengamati bahwa **kontrol lokal tetap berjalan** mengikuti algoritma sementara dashboard menandai **data lama (`stale` pada `6 detik` simulasi)**, lalu menghubungkan kembali jaringan. | Kontrol lokal tetap aktif saat offline; dashboard menandai data lama setelah 6 s; rekoneksi memulihkan pembaruan (`QA28`, `QA29`). | Log skenario gangguan jaringan + bukti pemisahan lokal vs dashboard. | `DUB-S19` |
| **S20** | Sensor Failure | Memicu fault **putus sensor saat pompa ON**, mengamati timer sejak sampel valid terakhir, memverifikasi kebutuhan **timeout `10 detik` wajib OFF** + event `SENSOR_TIMEOUT` + perlindungan startup (pompa tetap `OFF` sebelum sampel valid pertama). | Kondisi kegagalan/timeout terdokumentasi di Console; jika belum ada fail-safe, siswa melihat pompa bahaya tetap ON (`QA30`, `QA31`). | Log kejadian `SENSOR_TIMEOUT` & bukti tes awal (gagal/baseline pembanding). | `DUB-S20` |
| **S21** | Debugging Station | Membaca pesan kesalahan di Console, **memperbaiki kode `PengendaliIrigasi`**, menyimpan revisi baru (dengan riwayat versi sebelum vs sesudah), menerapkan **kebijakan pemulihan terkunci (fault latch)** sampai dikonfirmasi siswa, lalu menjalankan retest. | Revisi kode tersimpan, diff sebelum/sesudah tercatat, timeout `10 s` lulus, startup protection lulus, dan fault recovery sesuai kebijakan (`QA30–QA34`). | **Debugging Report** + riwayat revisi kode (`v1` vs `v2`) + bukti tes gagal & berhasil. | `DUB-S21` |
| **S22** | Final Commissioning | Menjalankan seluruh pengujian akhir (normal, fluktuasi 1 vs 2 ambang + penjelasan siswa, gangguan jaringan 6 s, timeout sensor 10 s, dan pemulihan terkunci) secara terintegrasi. | Seluruh critical safety tests lulus tanpa bypass developer (`QA27–QA34`). | State berubah ke **State 4 (Reliable Smart)** + **Final Commissioning Certificate internal** (bukan sertifikasi instalasi fisik). | `DUB-S22` |

---

## Misi 6 — EVALUATE AND EXPAND (`S23` – `S27` • State 4 → State 5 Scalable • 5 Poin)

| ID | Scene | Apa yang Siswa Lakukan (Aksi Nyata) | Syarat Lulus & Validator | Bukti Hasil Siswa | Dubbing Cue |
|---|---|---|---|---|---|
| **S23** | Evaluation | Menjalankan simulasi **metode manual** vs **metode otomatis** dengan kondisi awal identik, membandingkan 7 indikator (durasi rentang target, jumlah siram, durasi pompa, estimasi air, intervensi manusia, jumlah fault, keberhasilan penanganan fault), lalu menulis kesimpulan berbasis data aktual. | Kedua simulasi dijalankan dari kondisi awal sama; seluruh angka berasal dari simulasi nyata (tanpa memaksa otomatis selalu lebih hemat); kesimpulan reflektif ditandai review guru (`QA35`, `QA38`). | Tabel & grafik perbandingan Manual vs Otomatis + kesimpulan siswa. | `DUB-S23` |
| **S24** | Expansion Challenge *(Bed B — Opsional)* | *(Opsional setelah Bed A lulus)* Menggunakan kembali kelas yang sama untuk membuat objek independen **Bed B** (`device_id: bed-b`, `topic: greenhouse/bed-b/telemetry`) dan menguji isolasi state/data terhadap Bed A. | Jika dikerjakan: Bed A & Bed B independen (`QA36`). Jika dilewati: tidak mengurangi skor inti dan tidak menghalangi kelulusan Bed A. | State **State 5 (Scalable)** aktif bila tuntas, atau ditandai `SKIPPED_OPTIONAL`. | `DUB-S24` |
| **S25** | Engineering Report | Meninjau & mengekspor **Engineering Report** lengkap dari Engineering Journal (identitas, arsitektur, wiring, konfigurasi MQTT, source code & revisi, hasil tes, perbandingan evaluasi, serta pemisahan skor otomatis vs review guru). | Seluruh isi berasal dari aktivitas nyata siswa; file laporan dapat diekspor offline tanpa server (`QA37`, `QA38`, `QA39`). | Berkas **Engineering Report** ter-ekspor lokal. | `DUB-S25` |
| **S26** | Learning Summary | Mengisi refleksi akhir pembelajaran dan meninjau pemetaan kompetensi (Engineering Process, Algoritma, OOP, IoT, Troubleshooting, Evaluasi). | Refleksi tersimpan lokal (ditandai untuk review guru bila terbuka) & progres dapat disimpan/dilanjutkan (`QA40`). | Ringkasan refleksi tersimpan di Journal. | `DUB-S26` |
| **S27** | Closing | Membaca kredit, daftar pustaka, lisensi aset, dan memilih selesai atau **Reset Session** (dengan dialog konfirmasi eksplisit yang membersihkan seluruh identitas & jawaban siswa). | Reset menghapus bersih seluruh identitas & data sesi sebelumnya setelah konfirmasi (`QA41`). | Sesi tuntas / reset bersih terverifikasi. | `DUB-S27` |
