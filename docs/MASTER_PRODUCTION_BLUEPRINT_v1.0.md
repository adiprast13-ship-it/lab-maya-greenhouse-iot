# SMART GREENHOUSE IoT
## Master Production Blueprint & Execution Mandate v1.0

> **Instruksi aktif (8 Desember 2026):** Jalankan CP00 dan CP01 serta persiapan CP02. Berhenti di masing-masing gate untuk persetujuan terpisah dari Owner atas storyboard dan master visual. Pekerjaan independen yang tidak mengunci keputusan boleh diteruskan. Bab XXI adalah urutan proyek keseluruhan, bukan persetujuan untuk melewati gate. Execution order di bawah mengendalikan tahap awal dan menggantikan mandat Starter v0.1.
>
> Disalin dari [Blueprint v1.0 asli](https://chatgpt.com/c/6b1778e5-69a8-83ec-8292-972d58b4c377?messageId=63933e39-1fd4-41dc-8cd3-6e97eeaa3602). Semua bab dipertahankan; yang ditambahkan hanya penanda instruksi aktif dan salinan execution order terbaru.

**Project:** Lab Maya Smart Greenhouse IoT  
**Subtitle:** From Manual Farming to Smart Farming  
**Owner:** Adi  
**Execution Engine:** Antigravity (AGY)  
**Target:** Koding dan Kecerdasan Artifisial Fase F  
**Production Mode:** Checkpoint-Driven Development  
**Budget Constraint:** Rp0  
**Deployment:** Offline First  
**Language:** Bahasa Indonesia  

---

# BAB I — MANDAT UTAMA PRODUKSI

## 1.1 Peran Antigravity

Bertindaklah sebagai sebuah tim produksi media pembelajaran digital profesional yang memiliki kompetensi:

- Project Manager.
- Instructional Designer.
- Subject Matter Expert.
- Game Designer.
- UI/UX Designer.
- Technical Artist.
- Asset Production Specialist.
- Frontend Engineer.
- Simulation Engineer.
- IoT Engineer.
- Audio Engineer.
- Quality Assurance Engineer.
- Accessibility Reviewer.

Seluruh peran tersebut harus bekerja dalam satu sistem produksi yang terkoordinasi. Jangan mengklaim telah menjalankan agent atau menggunakan alat yang sebenarnya tidak tersedia.

## 1.2 Tujuan utama

Bangun sebuah laboratorium maya yang memungkinkan siswa mengalami proses pengembangan teknologi dari greenhouse konvensional hingga menjadi greenhouse berbasis Internet of Things.

Siswa harus membangun sistem tersebut melalui proses:

1. Mengidentifikasi masalah.
2. Menganalisis kebutuhan.
3. Merancang solusi.
4. Memilih komponen.
5. Memasang perangkat.
6. Merangkai sambungan elektronik.
7. Melakukan konfigurasi IoT.
8. Merancang algoritma.
9. Menulis program berorientasi objek.
10. Mengintegrasikan sistem.
11. Melakukan pengujian.
12. Memperbaiki kegagalan.
13. Mengevaluasi hasil pengembangan.

## 1.3 Prinsip yang tidak boleh dilanggar

- Jangan memberikan Smart Greenhouse yang sudah jadi kepada siswa.
- Jangan menampilkan dashboard aktif pada awal permainan.
- Jangan membuat simulasi yang hanya membutuhkan klik hotspot.
- Jangan menggunakan animasi sebagai pengganti fungsi sebenarnya.
- Jangan memberikan jawaban lengkap sebelum siswa mencoba.
- Jangan memberikan status lulus berdasarkan jumlah klik.
- Jangan membuat data sensor, hasil tes, dan nilai siswa secara palsu.
- Jangan mengubah storyline atau capaian pembelajaran tanpa persetujuan Owner.
- Jangan menggunakan API berbayar atau layanan dengan tagihan otomatis.
- Jangan mengunggah data siswa ke layanan eksternal.
- Jangan menganggap sebuah fitur selesai sebelum diuji.

Prinsip dasar:

**The student does not operate a finished Smart Greenhouse. The student builds the Smart Greenhouse.**

---

# BAB II — CAPAIAN PEMBELAJARAN

## 2.1 Landasan pembelajaran

Gunakan rumusan capaian pembelajaran berikut sebagai dasar penyusunan seluruh aktivitas:

Memahami algoritma dan menerapkan pemrograman berorientasi objek, menerapkan engineering process, dan mengembangkan aplikasi untuk perangkat IoT atau aplikasi kompleks lainnya.

Cocokkan kembali rumusan tersebut dengan dokumen CP resmi yang digunakan sekolah sebelum finalisasi identitas pembelajaran.

## 2.2 Tujuan pembelajaran

Setelah menyelesaikan Lab Maya, siswa mampu:

1. Mengidentifikasi masalah dalam sistem konvensional.
2. Merancang algoritma berbasis kondisi dan pengulangan.
3. Memahami hubungan input, process, output, dan feedback.
4. Membedakan sensor, mikrokontroler, driver, dan aktuator.
5. Merancang sistem IoT sederhana.
6. Mengonfigurasi komunikasi berbasis MQTT.
7. Menerapkan class, object, attribute, method, encapsulation, dan composition.
8. Mengembangkan program pengendali otomatis.
9. Menguji program dengan berbagai kondisi.
10. Melakukan debugging dan perbaikan sistem.
11. Mengomunikasikan hasil pengembangan melalui laporan rekayasa.

## 2.3 Pemetaan kompetensi

| Kompetensi | Aktivitas | Bukti |
|---|---|---|
| Engineering process | Identifikasi hingga evaluasi | Engineering Journal |
| Algoritma | Flowchart dan logika irigasi | Algoritma siswa |
| OOP | Class dan objek pengendali | Source code |
| IoT | Konfigurasi dan komunikasi | Telemetry log |
| Problem solving | Troubleshooting | Riwayat pengujian |
| Evaluasi | Perbandingan manual dan otomatis | Laporan akhir |

## 2.4 Desain pembelajaran

Gunakan kombinasi Problem-Based Learning, Project-Based Learning, experiential learning, dan Engineering Design Process.

Usulan alokasi waktu: tiga pertemuan, masing-masing dua jam pelajaran.

Aktivitas dapat dilanjutkan pada pertemuan berikutnya melalui penyimpanan progres lokal.

---

# BAB III — WORLD DESIGN DAN STORYLINE

## 3.1 Latar cerita

Sebuah greenhouse budidaya melon masih menggunakan sistem penyiraman manual.

Petugas menghadapi beberapa masalah:

- Penyiraman bergantung pada kehadiran manusia.
- Kondisi media tanam tidak terpantau secara kontinu.
- Pompa terkadang terlambat dinyalakan.
- Pompa terkadang lupa dimatikan.
- Tidak tersedia catatan kondisi media tanam.
- Sistem sulit dikembangkan untuk beberapa zona.

Siswa berperan sebagai Junior IoT Engineer yang menerima proyek meningkatkan sistem greenhouse tersebut.

## 3.2 Lokasi utama

Greenhouse terdiri atas:

- Pintu masuk.
- Jalur pejalan kaki.
- Bed A.
- Bed B.
- Tangki air.
- Stasiun pompa.
- Engineering Workshop.
- Kotak kontrol elektronik.
- Control Room.
- Coding Station.
- Testing Station.

Gunakan satu peta lingkungan sebagai acuan seluruh scene.

## 3.3 Perkembangan dunia

### State 0 — Conventional Greenhouse

Hanya terdapat tanaman, media tanam, pompa, tangki, selang, dan sakelar manual.

### State 1 — Instrumented Greenhouse

Sensor, ESP32, driver, dan komponen pendukung telah terpasang.

### State 2 — Connected Greenhouse

Perangkat dapat mengirimkan data melalui MQTT virtual. Pompa belum otomatis.

### State 3 — Automated Greenhouse

Program siswa mengendalikan pompa secara otomatis.

### State 4 — Reliable Smart Greenhouse

Sistem dapat menangani gangguan jaringan dan sensor.

### State 5 — Scalable Greenhouse

Sistem siap dikembangkan untuk Bed B menggunakan kelas dan algoritma yang dapat digunakan kembali.

Perubahan visual dunia harus mengikuti state yang sebenarnya. Jangan menampilkan perangkat yang belum dipasang siswa.

---

# BAB IV — MASTER STORYBOARD

| ID | Scene | Interaksi utama |
|---|---|---|
| S00 | Cover | Start, Panduan |
| S01 | Player Identity | Memasukkan nama |
| S02 | Project Briefing | Mendengarkan penugasan |
| S03 | Enter Greenhouse | Membuka pintu dan eksplorasi |
| S04 | Manual Irrigation | Menyalakan dan mematikan pompa |
| S05 | Problem Identification | Mencatat kelemahan sistem |
| S06 | Design Solution | Merancang arsitektur |
| S07 | Engineering Workshop | Memilih komponen |
| S08 | Installation | Memasang perangkat |
| S09 | Wiring Station | Merangkai kabel |
| S10 | Hardware Testing | Kalibrasi dan pengujian |
| S11 | Network Configuration | Pengaturan perangkat dan jaringan |
| S12 | MQTT Communication | Publish dan subscribe |
| S13 | Dashboard Builder | Membuat monitoring |
| S14 | Algorithm Design | Menyusun flowchart |
| S15 | OOP Learning | Class, object, method |
| S16 | Coding Station | Menulis kode |
| S17 | System Integration | Menjalankan program |
| S18 | Normal Operation | Menguji otomatisasi |
| S19 | Network Failure | Menguji jaringan terputus |
| S20 | Sensor Failure | Menguji kegagalan sensor |
| S21 | Debugging Station | Memperbaiki program |
| S22 | Final Commissioning | Pengujian akhir |
| S23 | Evaluation | Membandingkan hasil |
| S24 | Expansion Challenge | Bed B, opsional |
| S25 | Engineering Report | Menghasilkan laporan |
| S26 | Learning Summary | Refleksi pembelajaran |
| S27 | Closing | Kredit, referensi, selesai |

Scene adalah state pembelajaran, bukan selalu background yang berbeda.

Setiap scene wajib memiliki definisi:

- Scene ID.
- Tujuan pembelajaran.
- Kondisi masuk.
- Background.
- Aset foreground.
- Hotspot.
- Interaksi.
- Instruksi siswa.
- Dubbing.
- SFX dan BGM.
- State yang berubah.
- Validator.
- Kondisi gagal.
- Feedback.
- Kondisi lulus.
- Scene tujuan.
- Bukti pembelajaran yang disimpan.

Simpan definisi ini dalam storyboard manifest.

---

# BAB V — GAMEPLAY DAN SPESIFIKASI MISI

## MISI 1 — IDENTIFY THE PROBLEM

Scene: S03–S05.

### Langkah siswa

1. Membuka pintu greenhouse.
2. Mengamati lingkungan.
3. Memilih Bed A.
4. Memeriksa kondisi media tanam secara visual.
5. Mengoperasikan sakelar pompa.
6. Melihat air mengalir melalui selang.
7. Mematikan pompa.
8. Memajukan waktu simulasi.
9. Mengamati perubahan kondisi media.
10. Mengulangi penyiraman.
11. Menjalankan skenario petugas meninggalkan greenhouse.
12. Menjalankan skenario pompa lupa dimatikan.
13. Mencatat kelemahan sistem.
14. Mengusulkan kebutuhan otomatisasi.

### Mekanisme

Media tanam berubah berdasarkan kondisi simulasi, waktu, serta status pompa.

Siswa harus dapat menyebabkan kondisi media terlalu kering atau terlalu basah akibat keputusan yang salah.

Sebelum sensor dipasang, jangan menampilkan angka digital kelembapan. Gunakan kondisi visual dan hasil inspeksi manual.

### Validator

- Siswa telah melakukan siklus ON dan OFF pompa.
- Kondisi media benar-benar berubah akibat penyiraman.
- Siswa menyelesaikan skenario tanpa petugas.
- Siswa menyelesaikan skenario pompa lupa dimatikan.
- Catatan observasi tersedia.
- Siswa mengidentifikasi minimal dua kelemahan sistem.

Jawaban terbuka ditandai untuk review guru, bukan otomatis dianggap benar karena kolom terisi.

### Output

Problem Identification Report.

---

## MISI 2 — DESIGN AND BUILD

Scene: S06–S10.

### Langkah siswa

1. Memilih kebutuhan input sistem.
2. Memilih kebutuhan proses.
3. Memilih kebutuhan output.
4. Menyusun diagram arsitektur.
5. Memilih komponen dari inventory.
6. Memasang sensor pada zona akar Bed A.
7. Memasang ESP32 pada kotak kontrol.
8. Memasang driver pompa.
9. Menghubungkan catu daya.
10. Memasang pompa dan selang.
11. Membuka wiring station.
12. Menghubungkan terminal secara virtual.
13. Memeriksa rangkaian.
14. Menguji sensor.
15. Mengambil referensi kondisi kering dan basah.
16. Melakukan kalibrasi indeks simulasi.
17. Menguji pompa.
18. Memastikan air masuk ke Bed A.

### Komponen utama

| Komponen | Fungsi |
|---|---|
| Sensor kelembapan kapasitif | Input |
| ESP32 | Processing |
| Driver MOSFET | Antarmuka pengendali daya |
| Pompa air DC | Aktuator |
| Power supply | Sumber daya |
| Selang | Distribusi air |
| Tangki | Sumber air |
| Kabel dan terminal | Koneksi |

### Konfigurasi virtual dasar

Gunakan satu varian ESP32 klasik yang konsisten.

- GPIO34 sebagai input ADC sensor.
- GPIO26 sebagai output pengendali driver pompa.
- Sensor dan driver menggunakan konfigurasi daya serta ground sesuai model komponen yang dipilih.
- Gunakan driver dengan proteksi beban induktif yang sesuai.

Tampilkan rangkaian sebagai simulasi edukasi, bukan petunjuk siap pakai untuk instalasi listrik nyata. Detail fisik harus diverifikasi terhadap datasheet perangkat yang dipilih.

### Kondisi kesalahan

- Sensor berada di luar zona akar.
- Terminal sensor tidak tersambung.
- Sensor tersambung ke pin yang salah.
- Driver tidak tersambung.
- Ground referensi tidak tersedia.
- Pompa dicoba dihubungkan langsung ke GPIO.
- Selang menuju zona yang salah.
- Kalibrasi tidak valid.

Kesalahan harus menimbulkan konsekuensi fungsional, bukan sekadar tanda silang.

### Validator

- Seluruh komponen wajib terpasang.
- Topologi sambungan valid.
- Sensor menghasilkan data yang sesuai kondisi simulator.
- Nilai referensi kalibrasi berbeda secara memadai.
- Pompa hanya bekerja melalui driver.
- Air mengalir ke Bed A.
- Bed B tidak ikut berubah akibat pengairan Bed A.

### Output

Hardware Installation Report dan Wiring Diagram.

Pada akhir misi, pompa masih dikendalikan secara manual melalui sistem virtual.

---

## MISI 3 — CONNECT YOUR GREENHOUSE

Scene: S11–S13.

### Langkah siswa

1. Membuka kotak kontrol.
2. Mengatur device ID.
3. Memilih jaringan virtual.
4. Memasukkan alamat broker.
5. Mengatur interval pengiriman data.
6. Mengatur publish topic.
7. Menguji koneksi.
8. Membuka dashboard kosong.
9. Menambahkan widget kelembapan.
10. Menambahkan widget status pompa.
11. Menambahkan widget koneksi.
12. Menambahkan widget waktu pengiriman.
13. Mengatur subscription topic.
14. Menghubungkan dashboard dengan broker.
15. Mengamati data yang diterima.
16. Menguji kesalahan topik.
17. Memperbaiki konfigurasi.
18. Memastikan dashboard berfungsi.

### Konfigurasi standar

Device ID: bed-a  
Virtual network: Greenhouse-Lab  
Broker: mqtt://lab-broker  
Publish topic: greenhouse/bed-a/telemetry  
Subscribe topic: greenhouse/bed-a/telemetry  
Telemetry interval: 2 detik simulasi.

Alamat broker tersebut adalah identifier virtual internal, bukan alamat server sungguhan.

### Struktur payload

    {
      "device_id": "bed-a",
      "moisture_index": 38,
      "pump": "OFF",
      "sensor_valid": true,
      "sample_time_s": 10,
      "publish_time_s": 12,
      "sequence": 6
    }

### Kondisi kesalahan wajib

- Device ID tidak sesuai.
- Jaringan salah.
- Broker salah.
- Publish dan subscribe topic berbeda.
- Interval tidak sesuai.
- Broker terputus.
- Pesan tidak diterima.

Sediakan percobaan terarah ketika broker berhasil terhubung tetapi topik dashboard salah.

### Validator

- Perangkat berhasil terhubung ke broker virtual.
- Perangkat mengirim telemetry setiap dua detik simulasi.
- Dashboard benar-benar menerima pesan melalui mekanisme subscribe.
- Data sensor dan pompa berubah sesuai kondisi sistem.
- Siswa berhasil mengidentifikasi dan memperbaiki minimal satu kesalahan topik.
- Timestamp dan nomor urut pesan diperbarui.

Dashboard tidak boleh membaca nilai langsung dari simulation engine.

### Output

IoT Configuration Report dan MQTT Communication Log.

---

## MISI 4 — PROGRAM YOUR GREENHOUSE

Scene: S14–S18.

### Langkah siswa

1. Menganalisis kebutuhan kontrol otomatis.
2. Memahami struktur kondisi IF, ELSE IF, dan ELSE.
3. Menentukan batas pengendalian.
4. Memprediksi status pompa dari berbagai input.
5. Menyusun flowchart.
6. Mengenal class dan object.
7. Membedakan attribute dan method.
8. Menghubungkan objek sensor dengan objek pompa.
9. Membuka coding station.
10. Melengkapi starter code kelas SensorKelembapan.
11. Melengkapi starter code kelas PengendaliIrigasi.
12. Menjalankan kode.
13. Memperbaiki syntax error apabila ada.
14. Menjalankan automated test.
15. Menguji perubahan indeks kelembapan.
16. Mengintegrasikan program dengan ESP32 virtual.
17. Mengaktifkan mode AUTO.
18. Mengamati operasi sistem.

### Aturan algoritma

- Indeks di bawah 35: pompa ON.
- Indeks mencapai atau melebihi 45: pompa OFF.
- Indeks antara 35 dan kurang dari 45: pertahankan status sebelumnya.

Angka tersebut adalah parameter pendidikan dalam simulator, bukan rekomendasi agronomi untuk tanaman melon.

### OOP requirement

Sediakan tiga kelas utama:

**SensorKelembapan**

Attribute: pin, nilai pembacaan, status valid, dan timestamp sampel.

Method: baca(), valid(), dan akses data sampel terbaru.

**Pompa**

Attribute: pin, status.

Method: nyalakan(), matikan(), getStatus().

**PengendaliIrigasi**

Attribute: sensor, pompa, batasBawah, batasAtas.

Method: update() dan metode penanganan gangguan yang dikembangkan pada misi berikutnya.

Kelas Pompa dapat disediakan sebagai library awal. Siswa wajib mengerjakan bagian kelas SensorKelembapan dan PengendaliIrigasi.

### Starter code

Sediakan kode dasar yang belum selesai:

    class PengendaliIrigasi {
      constructor(sensor, pompa) {
        this.sensor = sensor;
        this.pompa = pompa;
        this.batasBawah = 35;
        this.batasAtas = 45;
      }

      update() {
        const nilai = this.sensor.baca();

        // TODO:
        // Implementasikan aturan kontrol otomatis.
      }
    }

Jangan sertakan solusi lengkap dalam starter code.

### Coding interface

- Code editor.
- Run.
- Stop.
- Reset Code dengan konfirmasi.
- Console.
- Test Cases.
- Hint.
- Dokumentasi API virtual.
- Panel kondisi greenhouse.

Gunakan JavaScript sebagai bahasa pembelajaran versi awal.

### Test case wajib

| ID | Input | Pompa sebelumnya | Ekspektasi |
|---|---:|---|---|
| T01 | 34 | OFF | ON |
| T02 | 35 | OFF | OFF |
| T03 | 35 | ON | ON |
| T04 | 40 | ON | ON |
| T05 | 40 | OFF | OFF |
| T06 | 44 | OFF | OFF |
| T07 | 45 | ON | OFF |
| T08 | 46 | OFF | OFF |
| T09 | 0 | OFF | ON |
| T10 | 100 | ON | OFF |

Tambahkan pengujian rangkaian nilai dan pengujian tersembunyi untuk mencegah solusi hardcoded.

### Validator

- Kode valid secara sintaksis.
- Class dan object benar-benar digunakan.
- Method pengendali dieksekusi.
- Status pompa dihasilkan oleh kode siswa.
- Seluruh test case inti lulus.
- Hysteresis berfungsi.
- Sistem tetap stabil pada kondisi nilai berfluktuasi.

### Output

Flowchart, source code, hasil pengujian, dan program pengendali.

---

## MISI 5 — TEST, BREAK AND IMPROVE

Scene: S19–S22.

### Skenario A — Gangguan jaringan

Putuskan koneksi MQTT.

Ekspektasi:

- Kontrol lokal tetap berfungsi.
- Sensor tetap menghasilkan data.
- Pompa mengikuti algoritma.
- Dashboard menandai data lama.
- Sistem dapat menghubungkan kembali jaringan.

Untuk interval telemetry dua detik, gunakan batas data lama enam detik simulasi sebagai parameter awal.

### Skenario B — Gangguan sensor

Putuskan sensor ketika pompa sedang ON.

Ekspektasi:

- Sampel baru tidak valid atau tidak tersedia.
- Timer dihitung sejak sampel valid terakhir.
- Pompa wajib OFF paling lambat saat timeout sepuluh detik tercapai.
- Dashboard dapat menampilkan status gangguan jika jaringan tersedia.
- Sistem menyimpan event SENSOR_TIMEOUT.

Jika belum pernah menerima sampel valid sejak startup, pompa harus tetap OFF.

Nilai yang tidak berubah tidak otomatis berarti sensor rusak. Gunakan status sampel, timestamp, serta validasi data untuk menentukan kesegaran data.

### Skenario C — Fluktuasi sensor

Uji nilai yang bergerak di sekitar ambang.

Bandingkan pengendalian satu ambang dengan metode hysteresis.

Siswa harus menjelaskan perbedaan jumlah perubahan status pompa.

### Skenario D — Pemulihan sistem

Hubungkan kembali sensor.

Kebijakan usulan:

- Sensor harus kembali memberikan sampel valid.
- Fault tetap terkunci sampai siswa mengonfirmasi pemulihan.
- Pompa tetap OFF selama kondisi fault terkunci.
- Setelah dikonfirmasi, pengendali kembali menjalankan algoritma normal.

### Debugging workflow

1. Menjalankan test awal.
2. Mengamati hasil gagal.
3. Membuka console.
4. Mengidentifikasi sumber kesalahan.
5. Mengubah kode.
6. Menyimpan revisi.
7. Menjalankan test ulang.
8. Membandingkan hasil.
9. Menulis kesimpulan.

### Validator

- Pengujian kontrol lokal saat jaringan putus lulus.
- Dashboard menandai data lama.
- Timeout sensor lulus.
- Pemulihan sistem lulus.
- Pengujian fluktuasi lulus.
- Riwayat kode sebelum dan setelah perbaikan tersedia.
- Bukti tes gagal dan tes berhasil tersedia.

Jika siswa sudah menulis fail-safe yang benar sejak awal, gunakan versi kontrol tanpa fail-safe sebagai baseline pembanding, bukan memalsukan kegagalan kode siswa.

### Output

Debugging Report dan Final Commissioning Certificate internal.

Sertifikat internal hanya menyatakan sistem simulasi lulus pengujian, bukan sertifikasi instalasi IoT nyata.

---

## MISI 6 — EVALUATE AND EXPAND

Scene: S23–S27.

### Langkah siswa

1. Menjalankan simulasi metode manual.
2. Menjalankan simulasi otomatis.
3. Membandingkan kedua hasil dengan kondisi awal yang sama.
4. Mengamati grafik kelembapan.
5. Menghitung jumlah intervensi manusia.
6. Membandingkan jumlah siklus pompa.
7. Membandingkan estimasi penggunaan air.
8. Menilai stabilitas sistem.
9. Menulis kesimpulan.
10. Mengembangkan Bed B jika memilih tantangan.
11. Menghasilkan Engineering Report.
12. Menyelesaikan pembelajaran.

### Indikator evaluasi

- Durasi media berada dalam rentang target.
- Jumlah penyiraman.
- Durasi pompa aktif.
- Estimasi volume air.
- Jumlah intervensi manusia.
- Jumlah fault.
- Keberhasilan penanganan fault.

Jangan memaksakan hasil bahwa sistem otomatis pasti lebih hemat. Seluruh kesimpulan harus berasal dari data simulasi yang benar-benar dijalankan.

### Bed B — Optional Challenge

Siswa menggunakan kembali kelas yang sama untuk membuat objek baru.

Device ID: bed-b.  
Topic: greenhouse/bed-b/telemetry.

Sensor, pompa, konfigurasi, dan status Bed B harus independen.

Bed B tidak boleh mengubah skor inti atau menghalangi kelulusan Bed A.

---

# BAB VI — STANDAR SISTEM SIMULASI

## 6.1 Single Source of Truth

Gunakan satu simulation state sebagai sumber kebenaran.

Seluruh animasi, dashboard, perangkat, penilaian, serta interaksi harus merujuk kepada state yang sesuai melalui antarmuka modul.

## 6.2 State minimum

    greenhouse
      clock
      weather
      bedA
        moistureIndex
        sensor
        pump
        driver
        irrigation
      bedB
      hardware
      wiring
      network
      broker
      telemetry
      controller
      missions
      tests
      assessment
      journal

Jangan menyimpan status pompa terpisah di beberapa komponen UI tanpa sinkronisasi.

## 6.3 Model kelembapan

Gunakan model sederhana dan deterministik.

Indeks kelembapan berada antara 0 dan 100.

Perubahan dipengaruhi oleh:

- Pengeringan alami.
- Penyiraman.
- Durasi waktu.
- Kondisi simulasi.
- Status pompa.
- Ketersediaan air.
- Sambungan selang.

Gunakan parameter yang dapat dikonfigurasi.

Contoh model konseptual:

    moistureNext = clamp(
      moistureCurrent
      + irrigationEffect
      - dryingEffect,
      0,
      100
    )

Pisahkan parameter model dari logika antarmuka.

## 6.4 Virtual Clock

Gunakan waktu simulasi yang monoton.

Usulan:

- Control tick: satu detik simulasi.
- Sampling sensor: satu detik simulasi.
- Telemetry: dua detik simulasi.
- Dashboard stale timeout: enam detik simulasi.
- Sensor timeout: sepuluh detik simulasi.

Percepatan waktu harus menjalankan seluruh tick logis yang relevan. Jangan melompati pengujian timeout.

Pada misi manual, waktu dapat dipercepat dalam satuan jam dengan mekanisme yang tetap konsisten terhadap model simulasi.

Saat simulasi Pause, jam virtual berhenti.

## 6.5 Hardware Engine

Hardware Engine harus memvalidasi:

- Jenis komponen.
- Posisi pemasangan.
- Topologi rangkaian.
- Sumber daya.
- Driver.
- Jalur air.
- Status sensor.
- Kondisi perangkat.

Pompa tidak dapat beroperasi jika rangkaian tidak valid.

## 6.6 Virtual MQTT Engine

Implementasikan broker lokal yang mendukung:

- Connect.
- Disconnect.
- Publish.
- Subscribe.
- Unsubscribe.
- Topic matching.
- Message delivery.
- Message timestamp.
- Sequence.
- Reconnect.

Tidak perlu mengklaim implementasi sebagai broker MQTT produksi atau emulasi penuh protokol jaringan.

Jelaskan kepada siswa bahwa ini adalah simulasi pola komunikasi MQTT.

## 6.7 Code Runtime

Kode siswa harus benar-benar dieksekusi.

Gunakan interpreter JavaScript dengan subset sintaks yang terdokumentasi dan kemampuan terbatas, atau pendekatan sandbox yang telah diaudit.

Persyaratan:

- Mendukung class, constructor, object, attribute, method, kondisi, dan pengulangan terbatas.
- Hanya API hardware virtual yang diizinkan.
- Tidak mengakses DOM aplikasi.
- Tidak mengakses jaringan.
- Tidak mengakses file pengguna.
- Tidak mengakses localStorage aplikasi.
- Tidak mengakses kredensial atau environment variable.
- Memiliki instruction limit.
- Memiliki execution timeout.
- Dapat menghentikan infinite loop.
- Menampilkan syntax error.
- Menampilkan runtime error.

Jangan menggunakan eval atau new Function langsung pada konteks utama aplikasi.

Web Worker saja tidak dianggap sebagai batas keamanan yang cukup. Batasi kemampuan interpreter, pesan antarkonteks, dan resource yang tersedia.

Jika interpreter belum mendukung fitur yang dibutuhkan, hentikan checkpoint pemrograman dan laporkan blocker. Jangan menggantikan eksekusi dengan pemeriksaan kata kunci.

## 6.8 Mission Engine

Gunakan finite state machine atau struktur state progression yang setara.

Status misi:

- LOCKED.
- AVAILABLE.
- IN_PROGRESS.
- FAILED.
- PASSED.
- REVIEW_REQUIRED.

Setiap validator harus memeriksa bukti teknis.

Perubahan terhadap wiring, konfigurasi, atau kode yang sebelumnya lulus harus memicu validasi ulang terhadap checkpoint yang terdampak.

## 6.9 Fault Engine

Sediakan fault injection untuk:

- Network disconnected.
- Wrong topic.
- Invalid sensor reading.
- Missing sensor sample.
- Sensor disconnected.
- Pump unavailable.
- Invalid wiring.
- Moisture fluctuation.

Fault harus memengaruhi simulation state yang sebenarnya.

## 6.10 Engineering Journal

Catat:

- Identitas siswa.
- Waktu simulasi.
- Aktivitas.
- Keputusan.
- Rancangan.
- Wiring.
- Konfigurasi.
- Source code.
- Revisi kode.
- Pengujian.
- Kegagalan.
- Perbaikan.
- Evaluasi.

Setiap hasil tes menyimpan input, ekspektasi, hasil aktual, status, waktu, dan versi kode yang diuji.

---

# BAB VII — SISTEM PENILAIAN

| Misi | Bobot |
|---|---:|
| Identifikasi masalah | 10 |
| Perancangan dan perakitan | 20 |
| Konfigurasi IoT | 15 |
| Algoritma dan OOP | 30 |
| Testing dan debugging | 20 |
| Evaluasi | 5 |
| Total | 100 |

## Rincian rubrik

### Misi 1 — 10 poin

- Praktik manual: 4.
- Catatan observasi: 3.
- Analisis masalah: 3.

### Misi 2 — 20 poin

- Arsitektur: 4.
- Pemilihan dan pemasangan komponen: 5.
- Wiring: 5.
- Kalibrasi sensor: 3.
- Pengujian perangkat: 3.

### Misi 3 — 15 poin

- Konfigurasi jaringan: 4.
- MQTT publish dan subscribe: 5.
- Dashboard: 3.
- Perbaikan konfigurasi: 3.

### Misi 4 — 30 poin

- Flowchart: 6.
- Implementasi OOP: 8.
- Logika pengendali: 8.
- Hysteresis dan pengujian: 8.

### Misi 5 — 20 poin

- Gangguan jaringan: 5.
- Penanganan timeout sensor: 7.
- Debugging dan retest: 5.
- Pemulihan sistem: 3.

### Misi 6 — 5 poin

- Perbandingan data: 3.
- Kesimpulan: 2.

## Ketuntasan

Usulan awal: 75 poin.

Selain nilai tersebut, seluruh critical functional tests harus lulus.

Nilai otomatis dan nilai yang membutuhkan review guru harus dipisahkan.

Jangan menampilkan nilai final seolah-olah seluruh jawaban reflektif sudah dinilai jika review guru belum dilakukan.

Hint dan pengulangan tidak boleh otomatis mengurangi nilai tanpa kebijakan penilaian yang disetujui.

---

# BAB VIII — ART DIRECTION DAN UI/UX

## 8.1 Visual direction

Gunakan gaya semi-realistis, profesional, immersive, dengan karakteristik:

- Natural lighting.
- Realistic proportions.
- Indonesian tropical greenhouse.
- Agricultural equipment yang masuk akal.
- Clean visual composition.
- Detail material yang natural.
- Warna hijau tanaman yang tidak berlebihan.
- Suasana laboratorium praktik sekolah modern.

Hindari:

- Kartun anak-anak.
- Tampilan dashboard futuristik berlebihan.
- Efek neon.
- Objek melayang tanpa alasan.
- Bayangan tidak konsisten.
- Teks AI yang menyatu dalam background.
- Perangkat yang berubah bentuk antar-scene.
- Perspektif tidak konsisten.

## 8.2 Master composition

Rasio utama: 16:9.

Resolusi master background: 1920 × 1080 atau lebih tinggi dengan rasio yang sama.

Gunakan layout responsif dengan area aman UI yang konsisten.

## 8.3 Struktur tampilan

Area atas:

- Judul Lab Maya.
- Nama siswa.
- Misi aktif.
- Progress.

Area tengah:

- Lingkungan greenhouse.
- Objek interaktif.
- Animasi.

Area kiri:

- Instruksi misi yang dapat disembunyikan.

Area bawah:

- Inventaris.
- Peta.
- Jurnal.
- Panduan.
- Audio.
- Navigasi.

Area kanan:

- Panel inspeksi objek apabila dibutuhkan.

Jangan memenuhi layar dengan panel sejak awal. Prioritaskan pengalaman berada di dalam greenhouse.

## 8.4 Interaksi

Gunakan:

- Klik dan inspeksi.
- Drag and drop.
- Snap point.
- Pemilihan terminal.
- Penyambungan kabel.
- Input konfigurasi.
- Flowchart builder.
- Code editor.
- Test controls.
- Fault injection.
- Grafik hasil.

Sediakan alternatif keyboard untuk interaksi penting yang menggunakan drag and drop.

## 8.5 UI components

Buat komponen konsisten:

- Primary button.
- Secondary button.
- Icon button.
- Dialog.
- Inventory slot.
- Tooltip.
- Notification.
- Hotspot.
- Wiring terminal.
- Code editor.
- Console.
- Status indicator.
- Progress bar.
- Confirmation dialog.

Jangan memasukkan teks UI permanen ke dalam gambar background.

---

# BAB IX — MANDAT PRODUKSI ASET

## 9.1 Aturan produksi aset

Jangan langsung menghasilkan puluhan gambar tanpa menetapkan master environment.

Urutan produksi:

1. Buat environment concept.
2. Buat peta greenhouse.
3. Buat master camera.
4. Generate master background.
5. Review dan lock.
6. Buat close-up berdasarkan master.
7. Buat aset perangkat terpisah.
8. Tentukan skala.
9. Tentukan anchor dan snap point.
10. Buat animasi.
11. Optimalkan file.
12. Integrasikan.
13. Lakukan visual regression test.

Jika image generation tool tersedia, gunakan alat tersebut untuk menghasilkan aset yang diperlukan.

Jika tidak tersedia, siapkan prompt, spesifikasi, dan placeholder berlabel. Jangan mengklaim placeholder sebagai aset final.

## 9.2 Mandatory asset separation

Pisahkan:

- Background.
- Foreground.
- Tanaman.
- Media tanam.
- Perangkat elektronik.
- Pompa.
- Selang.
- Kabel.
- Kotak kontrol.
- Karakter.
- Efek air.
- Bayangan yang perlu bergerak.
- Hotspot.
- UI.
- Teks.

Objek yang akan berubah, dipindahkan, dipasang, atau dioperasikan tidak boleh menyatu permanen dengan background.

## 9.3 Asset priority

P0: diperlukan untuk gameplay inti.

P1: diperlukan untuk pengalaman visual final.

P2: pengayaan.

## 9.4 Master Asset Register

| ID | Nama aset | Metode | Prioritas |
|---|---|---|---|
| BG-001 | Cover Smart Greenhouse | Generate | P1 |
| BG-002 | Greenhouse exterior | Generate | P0 |
| BG-003 | Entrance view | Generate | P0 |
| BG-004 | Master greenhouse interior | Generate | P0 |
| BG-005 | Bed A close-up | Generate | P0 |
| BG-006 | Bed B close-up | Generate | P2 |
| BG-007 | Pump station | Generate | P0 |
| BG-008 | Engineering workshop | Generate | P0 |
| BG-009 | Control box area | Generate | P0 |
| BG-010 | Control room | Generate | P1 |
| BG-011 | Testing station | Generate | P1 |
| OBJ-001 | Melon plants | Generate | P0 |
| OBJ-002 | Dry soil | Generate | P0 |
| OBJ-003 | Moist soil | Generate | P0 |
| OBJ-004 | Wet soil | Generate | P0 |
| OBJ-005 | Water tank | Generate | P0 |
| OBJ-006 | Manual switch | Generate/SVG | P0 |
| OBJ-007 | Water pump | Generate/licensed | P0 |
| OBJ-008 | Irrigation hose | SVG/Generate | P0 |
| OBJ-009 | Drip emitter | SVG/Generate | P0 |
| OBJ-010 | ESP32 board | Licensed/vector | P0 |
| OBJ-011 | Moisture sensor | Licensed/vector | P0 |
| OBJ-012 | MOSFET driver | Licensed/vector | P0 |
| OBJ-013 | Power supply | Licensed/vector | P0 |
| OBJ-014 | Control enclosure | Generate | P0 |
| OBJ-015 | Electrical wires | SVG | P0 |
| OBJ-016 | Connector terminals | SVG | P0 |
| OBJ-017 | Wi-Fi device indicator | SVG | P0 |
| OBJ-018 | Desktop monitor | Generate | P1 |
| OBJ-019 | Tools | Generate | P1 |
| CHR-001 | Greenhouse supervisor | Generate | P1 |
| CHR-002 | Supervisor expressions | Generate | P1 |
| FX-001 | Water flow | CSS/SVG | P0 |
| FX-002 | Water droplets | CSS/SVG | P0 |
| FX-003 | Pump vibration | CSS | P1 |
| FX-004 | LED activity | CSS | P0 |
| FX-005 | Network activity | SVG/CSS | P0 |
| FX-006 | Fault indicator | SVG/CSS | P0 |
| FX-007 | Door animation | Layer animation | P1 |
| FX-008 | Daylight transition | CSS/Overlay | P1 |
| UI-001 | Icon set | Licensed SVG | P0 |
| UI-002 | Inventory elements | SVG/CSS | P0 |
| UI-003 | Dashboard widgets | HTML/CSS | P0 |
| UI-004 | Flowchart nodes | SVG/HTML | P0 |
| UI-005 | Wiring interface | SVG/HTML | P0 |

## 9.5 Asset metadata

Setiap aset wajib memiliki:

    asset_id
    filename
    version
    category
    dimensions
    source
    license
    generation_prompt
    related_scene
    camera_reference
    anchor_point
    snap_points
    z_index
    approval_status

Simpan pada asset manifest.

## 9.6 Naming convention

Contoh:

    bg_greenhouse_master_v001.webp
    bg_bed_a_closeup_v001.webp
    obj_esp32_top_v001.png
    obj_sensor_capacitive_v001.png
    obj_pump_dc_v001.png
    fx_water_flow_v001.svg
    chr_supervisor_neutral_v001.webp
    dub_s02_briefing_v001.ogg

Jangan menimpa versi master yang telah disetujui.

---

# BAB X — MASTER GENERATION PROMPTS

## 10.1 Global visual prompt

Gunakan blok berikut sebagai dasar seluruh prompt visual:

Photorealistic educational simulation environment, contemporary Indonesian tropical agricultural greenhouse, realistic melon cultivation, professional agricultural engineering training environment, natural diffused daylight, physically plausible proportions, clean composition, consistent material textures, restrained natural colors, realistic construction details, high visual clarity, suitable for an immersive senior high school virtual laboratory, no text, no watermark, no embedded interface, no exaggerated futuristic technology.

Negative prompt:

Cartoon, anime, childish illustration, cyberpunk, neon lights, floating equipment, unrealistic wiring, distorted objects, inconsistent perspective, duplicated objects, illegible text, watermark, excessive bloom, oversaturated colors, artificial plastic appearance.

## 10.2 Generate BG-002 — Greenhouse exterior

Create a realistic exterior view of a modest tropical greenhouse used for melon cultivation in Indonesia. Galvanized steel frame, translucent greenhouse covering, natural agricultural surroundings, clean entrance door, practical school agricultural facility, straight-on eye-level camera with subtle architectural perspective, soft morning daylight. Leave sufficient space for interactive UI overlays. The door must be a separate movable asset. Landscape 16:9 composition.

## 10.3 Generate BG-004 — Master interior

Create the canonical master interior of the same Indonesian tropical melon greenhouse. Eye-level camera facing down a central walking aisle, two clearly separated raised cultivation beds, Bed A on the left and Bed B on the right, consistent vertical trellis structures, translucent roof, galvanized frame, realistic floor, space for a water tank and control enclosure. Conventional greenhouse with no installed smart devices. Keep movable equipment and electronic components out of the background. Natural diffused daylight, realistic agricultural materials, wide landscape 16:9.

MANDATORY:

This image becomes the visual reference for all interior scenes. Do not generate independent interiors after this asset is locked.

## 10.4 Generate BG-005 — Bed A close-up

Using the approved master greenhouse interior as a visual reference, create a closer camera view of Bed A. Show realistic melon plants, root-zone cultivation media, trellis support, and accessible irrigation installation area. Preserve all materials, plant variety, greenhouse structure, lighting direction, and equipment positions. Leave sufficient space for a separately rendered sensor and irrigation hose. No electronics permanently embedded in the image.

## 10.5 Generate BG-007 — Pump station

Create a close-up of the irrigation station in the approved greenhouse environment. Practical concrete or stable mounting surface, water supply location, hose routing space, realistic industrial agricultural surroundings. Pump, switch, and connectors must remain separate assets. Match lighting and camera geometry to the master environment.

## 10.6 Generate BG-008 — Engineering workshop

Create a realistic school engineering workbench inside the same greenhouse facility. Clean wooden or industrial laminate table, subtle organized tool storage, neutral work lighting, practical electronics assembly environment. Leave the central tabletop empty for interactive electronic components and wiring. Slight elevated front-facing camera, clear work surface, professional vocational training atmosphere.

## 10.7 Generate BG-010 — Control room

Create a compact agricultural control room connected to the same greenhouse. Practical school engineering environment, clean desk, neutral walls, equipment mounting space, understated professional design. Computer monitor must remain a separate foreground asset. Do not render dashboard data, text, or active computer interfaces into the background.

## 10.8 Generate hardware assets

General prompt:

Isolated realistic electronic hardware asset, physically accurate proportions, clean neutral illumination, fully visible object, no cropping, transparent background, consistent technical product photography, clear edges, no cast shadow outside the object, suitable for interactive educational simulation.

For ESP32, sensor, and driver:

Prioritize technical accuracy. Use manufacturer documentation or a licensed reference of the chosen hardware model. Do not trust generated pin labels. Create verified labels and terminals as vector overlays.

## 10.9 Generate media tanam

Create three visually consistent states of the same cultivation medium: dry, adequately moist, and excessively wet. Identical geometry, camera angle, crop boundaries, texture scale, and lighting. Only moisture-related appearance changes. No plants, electronics, tools, or labels embedded into the layer.

## 10.10 Generate karakter petugas

Create an adult Indonesian greenhouse supervisor wearing practical agricultural work clothing, friendly professional appearance, natural posture, realistic proportions, semi-realistic educational simulation style. Transparent background. Create a consistent character reference sheet with neutral, explaining, concerned, and approving expressions.

Maintain the exact same face, clothing, body proportions, and visual identity across all character assets.

## 10.11 Generate cover

Create a professional cinematic educational simulation cover for a Smart Greenhouse IoT virtual laboratory. A realistic tropical melon greenhouse, visible depth and natural lighting, subtle suggestion of irrigation and electronic technology, restrained modern agricultural atmosphere. Leave generous clean space for title and interactive buttons. No generated text, no logos, no watermarks. Landscape 16:9.

Cover may depict the intended final system. The playable greenhouse must still begin in its conventional state.

---

# BAB XI — ANIMASI DAN INTERAKSI ASET

## 11.1 Animation register

| ID | Animasi | Trigger |
|---|---|---|
| AN-001 | Pintu membuka | Klik pintu |
| AN-002 | Sakelar bergerak | Perubahan status sakelar |
| AN-003 | Pompa bekerja | Status pompa ON |
| AN-004 | Air mengalir | Pompa dan jalur air valid |
| AN-005 | Air berhenti | Status pompa OFF |
| AN-006 | Tanah berubah lembap | Perubahan moisture state |
| AN-007 | Sensor masuk media | Pemasangan sensor |
| AN-008 | Sensor terlepas | Fault injection |
| AN-009 | Kotak kontrol terbuka | Klik enclosure |
| AN-010 | Kabel terpasang | Wiring valid |
| AN-011 | LED ESP32 berkedip | Event perangkat |
| AN-012 | Paket data bergerak | MQTT publish |
| AN-013 | Data diterima | MQTT delivery |
| AN-014 | Network offline | Disconnect |
| AN-015 | Fault warning | Fault detected |
| AN-016 | Daylight transition | Percepatan waktu |

## 11.2 Animation rules

- Animasi merupakan representasi state, bukan penentu state.
- Air tidak boleh mengalir apabila pompa OFF.
- LED telemetry tidak berkedip jika tidak ada event publish.
- Dashboard tidak berubah apabila pesan MQTT tidak diterima.
- Perangkat yang belum terpasang tidak boleh muncul pada posisi final.
- Animasi tidak boleh menghambat penyelesaian misi.
- Sediakan reduced-motion mode.

Prioritaskan SVG, CSS, dan transformasi layer untuk animasi interaktif. Gunakan GIF atau WebM hanya untuk kebutuhan visual yang sesuai dan dapat disinkronkan dengan state.

## 11.3 Calibration procedure

Untuk setiap aset yang dipasang:

1. Tentukan skala.
2. Tentukan anchor.
3. Tentukan snap zone.
4. Tentukan collision area.
5. Tentukan z-index.
6. Uji posisi pada berbagai ukuran layar.
7. Ambil screenshot.
8. Bandingkan dengan master environment.
9. Lock posisi setelah disetujui.

---

# BAB XII — AUDIO PRODUCTION

## 12.1 Ketentuan

Dubbing utama disediakan oleh Owner.

AGY bertanggung jawab menyiapkan naskah, audio cue, integrasi, subtitle, dan pengujian.

Jangan menggunakan voice clone tanpa izin.

## 12.2 Audio asset register

| ID | Jenis | Nama |
|---|---|---|
| AUD-001 | BGM | Main menu instrumental |
| AUD-002 | Ambience | Greenhouse daytime |
| AUD-003 | SFX | Door opening |
| AUD-004 | SFX | Water pump start |
| AUD-005 | SFX | Water pump loop |
| AUD-006 | SFX | Water flowing |
| AUD-007 | SFX | Switch click |
| AUD-008 | SFX | Component placement |
| AUD-009 | SFX | Wiring connection |
| AUD-010 | SFX | Test success |
| AUD-011 | SFX | Test failure |
| AUD-012 | SFX | Network notification |
| AUD-013 | SFX | Sensor warning |
| AUD-014 | SFX | Mission completed |
| AUD-015 | SFX | UI interaction |

Cari audio dengan lisensi yang kompatibel, utamakan CC0 atau lisensi terbuka yang mengizinkan penggunaan dan distribusi.

Catat sumber, kreator, lisensi, URL, tanggal pengambilan, dan persyaratan atribusi.

Jangan mengunduh audio dari sumber yang lisensinya tidak jelas.

## 12.3 Dubbing draft

### DUB-S02 — Briefing

Selamat datang di greenhouse. Selama ini, penyiraman tanaman masih dilakukan secara manual. Petugas harus memeriksa kondisi media tanam dan mengoperasikan pompa secara langsung. Tugasmu adalah merancang sistem yang dapat membantu menyelesaikan permasalahan tersebut.

### DUB-S03 — Enter

Masuklah ke greenhouse dan amati lingkungan di sekitarmu. Perhatikan Bed A, sumber air, pompa, serta cara air disalurkan menuju tanaman.

### DUB-S04 — Manual

Cobalah melakukan penyiraman secara manual. Periksa kondisi media tanam, nyalakan pompa, lalu matikan setelah dirasa cukup. Majukan waktu untuk melihat apa yang terjadi ketika tidak ada petugas yang berjaga.

### DUB-S05 — Problem

Apa kelemahan sistem penyiraman yang baru saja kamu gunakan? Catat permasalahan yang kamu temukan dan pikirkan teknologi yang dapat membantu mengatasinya.

### DUB-S06 — Design

Sebuah sistem otomatis membutuhkan masukan, pengolahan, dan keluaran. Susunlah rancangan sistem yang dapat membaca kondisi media tanam dan mengendalikan pompa.

### DUB-S07 — Components

Di meja kerja ini tersedia beberapa komponen elektronik. Kenali fungsi sensor, mikrokontroler, driver, dan pompa. Pilih perangkat yang sesuai dengan rancanganmu.

### DUB-S08 — Installation

Pasang sensor pada zona akar tanaman di Bed A. Tempatkan mikrokontroler dan driver pada kotak kontrol, kemudian hubungkan pompa dengan jalur irigasi.

### DUB-S09 — Wiring

Hubungkan sensor ke masukan mikrokontroler dan sambungkan keluaran pengendali ke driver pompa. Ingat, pompa tidak boleh memperoleh daya langsung dari pin mikrokontroler.

### DUB-S10 — Testing

Uji sensor pada kondisi media kering dan basah. Lakukan kalibrasi agar pembacaan dapat diterjemahkan menjadi indeks simulasi. Setelah itu, uji apakah pompa dapat bekerja.

### DUB-S11 — Network

Perangkatmu sudah dapat membaca kondisi media tanam. Sekarang, hubungkan perangkat dengan jaringan virtual agar data dapat dikirim menuju sistem monitoring.

### DUB-S12 — MQTT

MQTT menggunakan mekanisme publish dan subscribe. Perangkat mengirimkan pesan ke topik tertentu, sementara dashboard berlangganan topik tersebut untuk menerima data.

### DUB-S13 — Dashboard

Susun dashboard monitoring menggunakan data yang dikirimkan perangkatmu. Jika koneksi berhasil tetapi data tidak muncul, periksa kembali topik yang digunakan.

### DUB-S14 — Algorithm

Sistem yang terhubung belum tentu otomatis. Rancang algoritma yang dapat menentukan kapan pompa harus dinyalakan, dimatikan, atau mempertahankan statusnya.

### DUB-S15 — OOP

Dalam pemrograman berorientasi objek, kita dapat menggambarkan perangkat menggunakan kelas dan objek. Sensor, pompa, dan pengendali memiliki data dan perilakunya masing-masing.

### DUB-S16 — Coding

Lengkapi program pengendali berdasarkan algoritma yang telah kamu susun. Jalankan program dan perhatikan bagaimana hasilnya memengaruhi sistem.

### DUB-S17 — Integration

Programmu sekarang akan digunakan oleh mikrokontroler virtual. Aktifkan mode otomatis setelah pengujian dasar dinyatakan berhasil.

### DUB-S18 — Operation

Amati perubahan kondisi media tanam. Perhatikan apakah pompa bekerja sesuai aturan yang kamu buat. Uji nilai di sekitar batas pengendalian.

### DUB-S19 — Network Failure

Jaringan komunikasi terputus. Apakah sistem penyiraman harus ikut berhenti? Uji bagaimana program lokal dan dashboard merespons kondisi ini.

### DUB-S20 — Sensor Failure

Sensor mengalami gangguan ketika pompa sedang bekerja. Tanpa data yang valid, sistem tidak boleh terus menyiram tanpa batas. Temukan cara untuk menangani kondisi tersebut.

### DUB-S21 — Debugging

Baca pesan kesalahan dan identifikasi penyebabnya. Perbaiki program, kemudian jalankan pengujian kembali. Pastikan perbaikanmu benar-benar menyelesaikan masalah.

### DUB-S22 — Commissioning

Sebelum sistem dinyatakan siap, jalankan seluruh pengujian akhir. Pastikan operasi normal, gangguan jaringan, gangguan sensor, dan pemulihan sistem dapat ditangani dengan benar.

### DUB-S23 — Evaluation

Bandingkan penyiraman manual dan otomatis dalam kondisi simulasi yang sama. Gunakan data untuk menjelaskan kelebihan dan kekurangan solusi yang telah kamu buat.

### DUB-S24 — Expansion

Jika sistem Bed A telah berhasil, cobalah menerapkan rancangan yang sama pada Bed B. Gunakan kembali kelas yang sudah dibuat untuk membangun objek baru.

### DUB-S25 — Report

Susun laporan rekayasa berdasarkan rancangan, konfigurasi, kode program, serta hasil pengujianmu. Jelaskan perubahan yang telah kamu lakukan.

### DUB-S26 — Summary

Kamu telah melalui proses rekayasa teknologi, mulai dari mengidentifikasi masalah hingga mengembangkan dan menguji aplikasi IoT. Kemampuan ini dapat diterapkan pada berbagai permasalahan lainnya.

### DUB-S27 — Closing

Terima kasih telah menyelesaikan Lab Maya Smart Greenhouse. Teruslah bereksperimen, berpikir kritis, dan mengembangkan solusi teknologi yang bermanfaat.

## 12.4 Audio integration

Buat audio manifest dengan:

- Audio ID.
- Scene ID.
- Trigger ID.
- Filename.
- Subtitle.
- Volume.
- Loop.
- Fade in.
- Fade out.
- Interrupt policy.

Dubbing mulai setelah tindakan pengguna yang sesuai, termasuk tombol atau hotspot yang ditentukan.

Saat berpindah scene, dubbing sebelumnya harus berhenti.

BGM dan ambience harus diturunkan ketika dubbing berlangsung.

SFX pompa loop harus berhenti ketika pompa OFF, ketika simulasi dijeda sesuai kebijakan audio, atau saat keluar dari scene.

Lakukan noise reduction, normalisasi, trimming, dan fade tanpa merusak kejelasan suara.

Sediakan mute, pengaturan volume, subtitle, dan replay dubbing.

Jangan menggunakan audio placeholder sebagai rekaman final.

---

# BAB XIII — ARSITEKTUR PROJECT

## 13.1 Struktur direktori usulan

    smart-greenhouse-iot/
      README.md
      package.json
      docs/
        MASTER_BLUEPRINT.md
        STORYBOARD.md
        PRODUCTION_RULES.md
        LEARNING_OBJECTIVES.md
        ARCHITECTURE.md
        ASSET_REGISTER.md
        AUDIO_CUES.md
        TEACHER_GUIDE.md
        TEST_PLAN.md
        KNOWN_ISSUES.md
        DECISION_LOG.md
        CHANGELOG.md
      public/
        assets/
          backgrounds/
          objects/
          characters/
          effects/
          icons/
          audio/
            dubbing/
            ambience/
            bgm/
            sfx/
          fonts/
        manifests/
          assets.json
          audio.json
          scenes.json
      src/
        app/
        core/
          clock/
          simulation/
          hardware/
          wiring/
          calibration/
          mqtt/
          runtime/
          missions/
          faults/
          assessment/
          journal/
          storage/
        scenes/
          cover/
          briefing/
          greenhouse/
          workshop/
          wiring/
          configuration/
          dashboard/
          algorithm/
          coding/
          testing/
          evaluation/
          closing/
        components/
        styles/
        data/
      tests/
        unit/
        integration/
        e2e/
        fixtures/
      evidence/
        checkpoints/
        screenshots/
        test-reports/
      dist/

Jika repository sudah tersedia, audit terlebih dahulu dan pertahankan struktur yang masih sesuai. Jangan memigrasi framework hanya untuk mengikuti contoh direktori.

## 13.2 Technology requirements

- HTML, CSS, JavaScript atau TypeScript.
- Gunakan framework yang sudah tersedia apabila layak.
- SVG dan CSS untuk interaksi perangkat.
- Canvas hanya apabila dibutuhkan.
- Library lokal yang dapat dibundel.
- Penyimpanan progres lokal.
- Export laporan tanpa server eksternal.
- Build statis yang dapat digunakan offline melalui server lokal.

Tidak ada CDN yang wajib diakses saat runtime.

Jika penggunaan langsung melalui file HTML tanpa server menjadi syarat, buat paket khusus dan uji secara terpisah. Jangan menganggap semua build berbasis module otomatis mendukung file://.

## 13.3 Data privacy

Simpan identitas dan hasil siswa secara lokal.

Jangan mengirim telemetry siswa ke layanan analytics eksternal.

Sediakan:

- Save progress.
- Resume.
- Export report.
- Reset session.
- Konfirmasi sebelum penghapusan.

Setelah reset, tidak boleh ada identitas dan jawaban siswa sebelumnya yang tertinggal pada sesi aplikasi.

---

# BAB XIV — PRODUCTION WORKFLOW DAN CHECKPOINT

## CP00 — PROJECT AUDIT

Status awal: NOT STARTED.

### Mandat

1. Temukan repository dan lokasi proyek.
2. Periksa branch dan perubahan lokal.
3. Inventarisasi file.
4. Periksa README.
5. Periksa storyboard yang sudah ada.
6. Audit dependency.
7. Audit lisensi aset.
8. Identifikasi fitur yang berfungsi.
9. Identifikasi fitur yang hanya berupa mockup.
10. Identifikasi kode yang perlu dipertahankan.
11. Buat baseline screenshot.
12. Jalankan build dan tes yang tersedia.

### Deliverables

- PROJECT_AUDIT.md.
- Baseline test report.
- Existing feature inventory.
- Risk register.
- Rencana perubahan.
- Daftar blocker.

### Exit gate

Lokasi proyek, baseline, dan ruang lingkup pekerjaan diketahui.

Jangan menghapus aset atau mengganti framework pada tahap ini.

---

## CP01 — LEARNING DESIGN LOCK

### Mandat

1. Verifikasi CP yang digunakan.
2. Susun tujuan pembelajaran.
3. Finalisasi enam misi.
4. Petakan scene.
5. Tetapkan validator.
6. Tetapkan rubrik.
7. Finalisasi mekanisme debugging.
8. Susun storyboard manifest.

### Deliverables

- LEARNING_OBJECTIVES.md.
- STORYBOARD.md.
- MISSION_MATRIX.md.
- ASSESSMENT_RUBRIC.md.

### Exit gate

Setiap aktivitas memiliki tujuan pembelajaran, interaksi, validator, dan bukti hasil.

### Approval

Owner harus menyetujui alur dan identitas pembelajaran sebelum dikunci.

---

## CP02 — MASTER WORLD DESIGN LOCK

### Mandat

1. Buat peta lingkungan.
2. Tentukan master camera.
3. Generate environment concept.
4. Generate greenhouse exterior.
5. Generate master interior.
6. Tentukan posisi Bed A dan Bed B.
7. Tentukan lokasi tangki, pompa, dan kotak kontrol.
8. Buat wireframe antarmuka.
9. Ajukan visual kepada Owner.

### Deliverables

- World map.
- Master interior.
- Exterior.
- Camera reference.
- UI wireframe.
- Asset placement map.

### Exit gate

Perspektif, komposisi, ukuran, dan posisi objek konsisten.

### Approval

Owner menyetujui master environment sebelum aset turunannya diproduksi.

---

## CP03 — CORE SIMULATION

### Mandat

1. Implementasikan simulation state.
2. Implementasikan virtual clock.
3. Implementasikan moisture model.
4. Implementasikan pompa manual.
5. Implementasikan kondisi air.
6. Implementasikan percepatan waktu.
7. Implementasikan perubahan visual media.
8. Implementasikan Misi 1.

### Test wajib

- Pompa ON menghasilkan efek penyiraman.
- Pompa OFF menghentikan penyiraman.
- Media mengering ketika waktu berjalan.
- Nilai tidak keluar dari rentang 0–100.
- Waktu dipercepat secara konsisten.
- Reset menghasilkan kondisi awal yang sama.

### Exit gate

Misi 1 dapat diselesaikan berdasarkan perubahan sistem yang nyata.

---

## CP04 — VIRTUAL HARDWARE

### Mandat

1. Implementasikan inventory.
2. Implementasikan drag and drop.
3. Buat snap zone.
4. Implementasikan wiring graph.
5. Implementasikan validator rangkaian.
6. Implementasikan sensor virtual.
7. Implementasikan kalibrasi.
8. Implementasikan driver.
9. Implementasikan pengujian pompa.
10. Implementasikan Misi 2.

### Test wajib

- Sensor salah posisi gagal.
- Kabel salah menghasilkan kesalahan.
- Driver wajib tersedia.
- Pompa tidak bisa dikendalikan langsung melalui GPIO.
- Sensor merespons kondisi media.
- Air hanya menuju zona yang tersambung.

### Exit gate

Siswa dapat membangun perangkat virtual yang berfungsi.

---

## CP05 — IoT AND MQTT

### Mandat

1. Implementasikan virtual network.
2. Implementasikan MQTT broker internal.
3. Implementasikan device configuration.
4. Implementasikan publish.
5. Implementasikan subscribe.
6. Implementasikan message log.
7. Implementasikan dashboard builder.
8. Implementasikan wrong-topic scenario.
9. Implementasikan Misi 3.

### Test wajib

- Broker benar menerima koneksi.
- Broker salah menghasilkan gagal.
- Topik salah tidak menghasilkan data dashboard.
- Topik benar menerima telemetry.
- Interval dua detik berfungsi.
- Timestamp konsisten.
- Data dashboard berasal dari pesan broker.

### Exit gate

Dashboard dibangun melalui konfigurasi siswa, bukan ditampilkan dalam keadaan aktif sejak awal.

---

## CP06 — ALGORITHM AND OOP RUNTIME

### Mandat

1. Implementasikan flowchart builder.
2. Implementasikan code editor.
3. Implementasikan starter code.
4. Implementasikan API hardware virtual.
5. Implementasikan runtime terisolasi.
6. Implementasikan error handling.
7. Implementasikan test runner.
8. Implementasikan hysteresis tests.
9. Implementasikan mode AUTO.
10. Implementasikan Misi 4.

### Test wajib

- Kode valid dapat dijalankan.
- Syntax error terdeteksi.
- Runtime error terdeteksi.
- Infinite loop dihentikan.
- Akses di luar kemampuan yang diizinkan ditolak.
- Modifikasi kode mengubah status pompa.
- Seluruh test case inti berjalan.
- Solusi hardcoded diuji dengan variasi input.

### Exit gate

Pompa dikendalikan oleh program siswa, bukan logika tersembunyi yang selalu memberikan hasil benar.

### Approval

Tunjukkan demonstrasi coding, kesalahan, perbaikan, dan hasil program kepada Owner.

---

## CP07 — FAULT AND DEBUGGING

### Mandat

1. Implementasikan network disconnect.
2. Implementasikan stale telemetry.
3. Implementasikan sensor disconnect.
4. Implementasikan missing sample.
5. Implementasikan fault timeline.
6. Implementasikan code revision history.
7. Implementasikan timeout test.
8. Implementasikan recovery test.
9. Implementasikan Misi 5.

### Test wajib

- Kontrol lokal tetap berjalan ketika jaringan putus.
- Dashboard menandai data lama.
- Pompa mati saat batas timeout sensor tercapai.
- Pompa tidak hidup sebelum sampel pertama valid.
- Fault recovery mengikuti kebijakan.
- Percepatan waktu tidak melewati timeout.
- Bukti gagal dan berhasil tersimpan.

### Exit gate

Seluruh critical safety behavior dalam simulator berfungsi dan dapat dibuktikan.

---

## CP08 — VERTICAL SLICE ACCEPTANCE

### Mandat

Jalankan seluruh pengalaman Bed A dari penyiraman manual hingga final commissioning.

Lakukan pengujian tanpa menggunakan tombol developer untuk melewati misi.

### Deliverables

- Vertical slice.
- Screen recording.
- Test result.
- Engineering Journal contoh.
- Screenshot tiap misi.
- Daftar bug.
- Daftar keterbatasan.

### Exit gate

Bed A dapat dimainkan secara end-to-end dan seluruh fungsi utama terbukti bekerja.

### Approval

Owner menyetujui vertical slice sebelum produksi massal aset final.

---

## CP09 — FINAL ASSET PRODUCTION

### Mandat

1. Generate seluruh aset P0 yang belum final.
2. Generate aset P1 yang diperlukan.
3. Gunakan master visual yang telah dikunci.
4. Audit ukuran dan perspektif.
5. Siapkan transparansi.
6. Optimalkan format.
7. Integrasikan layer.
8. Integrasikan animasi.
9. Periksa visual setiap scene.
10. Perbarui asset register.

### Exit gate

Tidak ada aset utama terpotong, melayang, salah skala, salah perspektif, atau placeholder yang belum dilaporkan.

---

## CP10 — AUDIO INTEGRATION

### Mandat

1. Siapkan script dubbing final.
2. Tetapkan cue dan trigger.
3. Terima rekaman Owner.
4. Bersihkan noise.
5. Potong berdasarkan cue.
6. Normalisasi volume.
7. Integrasikan.
8. Integrasikan ambience.
9. Integrasikan SFX.
10. Integrasikan subtitle.
11. Uji semua transisi.

### Exit gate

Seluruh dubbing yang tersedia berbunyi pada trigger yang benar dan tidak tumpang tindih.

Apabila rekaman belum tersedia, tandai checkpoint audio sebagai BLOCKED atau PARTIAL, bukan PASS.

---

## CP11 — ASSESSMENT AND REPORT

### Mandat

1. Implementasikan rubrik.
2. Implementasikan penilaian otomatis.
3. Pisahkan review guru.
4. Implementasikan Engineering Journal.
5. Implementasikan perbandingan manual dan otomatis.
6. Implementasikan export.
7. Implementasikan penyimpanan progres.
8. Implementasikan reset session.
9. Implementasikan Misi 6.

### Exit gate

Nilai dan laporan berasal dari aktivitas aktual siswa.

---

## CP12 — OPTIONAL BED B

### Mandat

Kerjakan hanya setelah Bed A lulus.

1. Gunakan kembali kelas perangkat.
2. Buat objek independen.
3. Buat device ID baru.
4. Buat topic baru.
5. Uji isolasi state.
6. Uji isolasi data.
7. Uji penggunaan kembali kode.

### Exit gate

Bed A dan Bed B dapat berjalan secara independen.

Jika waktu atau resource terbatas, pertahankan Bed B sebagai pengayaan yang dinonaktifkan secara jelas.

---

## CP13 — FINAL QA

### Mandat

1. Jalankan unit tests.
2. Jalankan integration tests.
3. Jalankan end-to-end tests.
4. Jalankan visual regression tests.
5. Uji offline.
6. Uji audio.
7. Uji penyimpanan.
8. Uji reset.
9. Uji aksesibilitas.
10. Uji performa.
11. Audit keamanan.
12. Audit lisensi.

### Exit gate

Tidak ada bug blocker atau critical yang belum diselesaikan.

---

## CP14 — RELEASE CANDIDATE

### Mandat

1. Buat build produksi.
2. Buat paket offline.
3. Buat panduan instalasi.
4. Buat panduan siswa.
5. Buat panduan guru.
6. Buat kunci pembahasan terpisah.
7. Buat daftar pustaka.
8. Buat kredit.
9. Buat changelog.
10. Buat release notes.
11. Buat checksum paket.
12. Uji paket pada lingkungan bersih.

### Exit gate

Paket dapat dijalankan sesuai panduan tanpa ketergantungan internet yang tidak didokumentasikan.

---

## CP15 — OWNER ACCEPTANCE

Owner melakukan pengujian akhir.

AGY menyiapkan:

- Release candidate.
- Demo.
- Daftar bukti.
- Test report.
- Known issues.
- Daftar keputusan.
- Daftar aset dan lisensi.
- Petunjuk penggunaan.

Produk baru dinyatakan FINAL setelah mendapatkan persetujuan Owner.

---

# BAB XV — MANDAT PERINTAH DAN EKSEKUSI

## 15.1 Perintah awal

Kerjakan CP00 terlebih dahulu.

Apabila repository tersedia, lakukan audit menggunakan perintah yang tidak mengubah production state.

Contoh perintah untuk proyek Git dan Node.js:

    pwd
    git status --short
    git branch --show-current
    git log -5 --oneline
    git ls-files
    node --version
    npm --version

Periksa package.json sebelum menjalankan script.

    npm run

Gunakan npm ci hanya jika lockfile tersedia, paket dapat diperoleh secara sah, dan pemasangan dependency sudah diizinkan.

Jangan menjalankan perintah secara membabi buta apabila proyek menggunakan toolchain berbeda.

## 15.2 Standard development commands

Jika proyek menggunakan Node.js, siapkan script yang sesuai:

    npm run dev
    npm run lint
    npm run typecheck
    npm run test
    npm run test:integration
    npm run test:e2e
    npm run build
    npm run preview

Script harus benar-benar didefinisikan dan berfungsi.

Jangan mengklaim sebuah tes lulus jika script belum tersedia atau belum dijalankan.

## 15.3 Checkpoint evidence

Untuk setiap checkpoint:

1. Catat baseline.
2. Implementasikan pekerjaan.
3. Jalankan pengujian.
4. Perbaiki kegagalan.
5. Simpan hasil.
6. Ambil screenshot.
7. Perbarui dokumentasi.
8. Catat perubahan Git.
9. Susun laporan checkpoint.
10. Lanjutkan jika exit gate terpenuhi.

Gunakan direktori:

    evidence/checkpoints/CPxx/

Isi minimum:

    REPORT.md
    TEST_RESULTS.json
    CHANGED_FILES.md
    KNOWN_ISSUES.md
    screenshots/

Tambahkan rekaman demonstrasi bila tersedia.

## 15.4 Version control

- Pertahankan riwayat yang sudah ada.
- Jangan menimpa perubahan milik Owner.
- Jangan menjalankan git reset --hard.
- Jangan menjalankan force push.
- Jangan menghapus branch tanpa persetujuan.
- Jangan menyertakan token, API key, .env, data siswa, atau rekaman suara pribadi dalam commit.
- Jangan push ke repository publik tanpa persetujuan.

Gunakan checkpoint commit yang terukur setelah perubahan diaudit dan jika operasi Git tersebut telah diizinkan.

Contoh pesan commit:

    feat(simulation): complete CP03 manual irrigation
    feat(hardware): complete CP04 virtual wiring
    feat(iot): complete CP05 mqtt communication
    feat(runtime): complete CP06 student code execution
    fix(safety): pass CP07 sensor timeout tests

## 15.5 Dependency policy

- Utamakan dependency yang sudah tersedia.
- Utamakan library open-source dengan lisensi yang jelas.
- Jangan menginstal paket yang tidak relevan.
- Audit dependency baru.
- Pin versi sesuai kebutuhan reproduksibilitas.
- Simpan lockfile.
- Jangan menjalankan script instalasi yang sumbernya tidak jelas.
- Jangan mengaktifkan layanan berbayar.
- Jangan memasukkan kartu pembayaran.
- Jangan mengirim data proyek ke layanan eksternal tanpa persetujuan.

## 15.6 Blocker policy

Jika suatu alat tidak tersedia, pekerjaan gagal, atau ditemukan keterbatasan:

- Catat penyebab.
- Catat dampak.
- Catat langkah yang sudah dicoba.
- Cari alternatif yang aman.
- Lanjutkan pekerjaan independen yang tidak terdampak.
- Eskalasikan keputusan yang membutuhkan Owner.

Dilarang mengganti fungsi yang gagal dengan animasi palsu atau status lulus hardcoded.

---

# BAB XVI — QUALITY ASSURANCE MASTER MATRIX

| ID | Pengujian | Critical |
|---|---|---|
| QA01 | Cover dan navigasi | Ya |
| QA02 | Input identitas | Ya |
| QA03 | Greenhouse dimulai manual | Ya |
| QA04 | Dashboard awal tidak aktif | Ya |
| QA05 | Pompa manual berfungsi | Ya |
| QA06 | Moisture model berfungsi | Ya |
| QA07 | Percepatan waktu konsisten | Ya |
| QA08 | Pemasangan komponen | Ya |
| QA09 | Sensor salah posisi ditolak | Ya |
| QA10 | Wiring salah ditolak | Ya |
| QA11 | Driver pompa wajib | Ya |
| QA12 | Kalibrasi sensor | Ya |
| QA13 | Pengujian aktuator | Ya |
| QA14 | Device configuration | Ya |
| QA15 | MQTT publish | Ya |
| QA16 | MQTT subscribe | Ya |
| QA17 | Wrong-topic recovery | Ya |
| QA18 | Telemetry interval | Ya |
| QA19 | Dashboard data provenance | Ya |
| QA20 | Flowchart builder | Ya |
| QA21 | Code editor | Ya |
| QA22 | OOP execution | Ya |
| QA23 | Syntax error | Ya |
| QA24 | Runtime error | Ya |
| QA25 | Infinite-loop protection | Ya |
| QA26 | Runtime access restriction | Ya |
| QA27 | Hysteresis boundary cases | Ya |
| QA28 | Local control offline | Ya |
| QA29 | Dashboard stale status | Ya |
| QA30 | Sensor timeout | Ya |
| QA31 | Sensor startup protection | Ya |
| QA32 | Fault recovery | Ya |
| QA33 | Code revision history | Ya |
| QA34 | Test provenance | Ya |
| QA35 | Perbandingan simulasi | Ya |
| QA36 | Bed B isolation | Jika tersedia |
| QA37 | Score calculation | Ya |
| QA38 | Teacher review separation | Ya |
| QA39 | Engineering report | Ya |
| QA40 | Save and resume | Ya |
| QA41 | Reset session | Ya |
| QA42 | Dubbing trigger | Ya |
| QA43 | Audio tidak tumpang tindih | Ya |
| QA44 | Subtitle | Ya |
| QA45 | Asset consistency | Ya |
| QA46 | Keyboard accessibility | Ya |
| QA47 | Reduced motion | Tidak |
| QA48 | Offline runtime | Ya |
| QA49 | License compliance | Ya |
| QA50 | Clean release build | Ya |

## 16.1 Test result format

    Test ID:
    Scenario:
    Preconditions:
    Expected result:
    Actual result:
    Status:
    Evidence:
    Tested version:
    Notes:

Status hanya boleh:

- PASS.
- FAIL.
- BLOCKED.
- NOT RUN.

## 16.2 Bug severity

S0 — Blocker: aplikasi tidak dapat digunakan.

S1 — Critical: fungsi pembelajaran inti, integritas nilai, keamanan, atau penanganan gangguan gagal.

S2 — Major: fitur penting terganggu tetapi terdapat jalan alternatif.

S3 — Minor: masalah visual atau pengalaman pengguna.

S4 — Enhancement: pengembangan tambahan.

Release candidate tidak boleh memiliki S0 atau S1 yang terbuka.

---

# BAB XVII — PERFORMA DAN AKSESIBILITAS

## 17.1 Target perangkat

Uji minimal pada:

- Laptop kelas Intel Core i3 RAM 8 GB.
- MacBook Air.
- Browser Chromium.
- Firefox atau browser alternatif yang relevan.
- Resolusi 1366 × 768.
- Resolusi 1920 × 1080.

Perangkat uji aktual harus dicatat. Jangan mengklaim telah menguji perangkat yang tidak dapat diakses.

## 17.2 Target optimasi

Target awal:

- Paket offline utama di bawah 100 MB jika kualitas aset memungkinkan.
- Master background dioptimalkan menggunakan WebP.
- Objek transparan menggunakan format yang sesuai.
- Hindari video besar untuk animasi sederhana.
- Lazy-load aset scene yang belum digunakan.
- Jangan memuat seluruh dubbing sekaligus.
- Bersihkan event listener dan resource scene lama.
- Batasi ukuran log agar tidak menghabiskan memori.

Ukur hasil aktual sebelum menyatakan target tercapai.

## 17.3 Accessibility

- Kontras teks yang memadai.
- Ukuran teks dapat dibaca.
- Status tidak hanya ditunjukkan dengan warna.
- Keyboard navigation.
- Focus indicator.
- Subtitle.
- Audio controls.
- Reduced motion.
- Instruksi jelas.
- Feedback kesalahan informatif.

---

# BAB XVIII — APPROVAL DAN KEWENANGAN

AGY dapat melanjutkan pekerjaan teknis yang telah disetujui tanpa meminta persetujuan untuk setiap perubahan kecil.

Persetujuan Owner wajib untuk:

1. Penguncian storyboard.
2. Penguncian master visual.
3. Perubahan besar gameplay.
4. Perubahan capaian pembelajaran.
5. Perubahan sistem penilaian.
6. Penerimaan vertical slice.
7. Penggunaan layanan eksternal.
8. Penggunaan biaya.
9. Pengiriman data pribadi.
10. Penghapusan aset secara permanen.
11. Publikasi proyek.
12. Final release.

Jika Owner belum menyetujui checkpoint yang memerlukan approval, AGY boleh menyelesaikan pekerjaan independen yang tidak mengunci keputusan tersebut.

AGY tidak boleh memberikan persetujuan atas nama Owner.

---

# BAB XIX — FORMAT LAPORAN CHECKPOINT

Gunakan format berikut.

    CHECKPOINT REPORT

    Project:
    Checkpoint:
    Version:
    Status:

    OBJECTIVE
    Tujuan pekerjaan.

    COMPLETED
    Pekerjaan yang terbukti selesai.

    TEST RESULTS
    PASS:
    FAIL:
    BLOCKED:
    NOT RUN:

    EVIDENCE
    Lokasi screenshot, test report, dan hasil build.

    CHANGED FILES
    Daftar file yang diubah.

    DECISIONS
    Keputusan teknis dan alasan.

    KNOWN ISSUES
    Masalah dan keterbatasan.

    COST
    Biaya aktual.

    APPROVAL REQUIRED
    Keputusan yang membutuhkan Owner.

    NEXT ACTION
    Langkah berikutnya.

Jangan menampilkan persentase progres tanpa dasar perhitungan.

Jika menggunakan persentase, hitung berdasarkan pekerjaan atau gate yang dapat diverifikasi, bukan perkiraan subjektif.

---

# BAB XX — FINAL DELIVERABLES

Produk akhir harus mencakup:

1. Source code.
2. Repository atau riwayat versi.
3. Paket build offline.
4. Master storyboard.
5. Asset register.
6. Seluruh aset final.
7. Audio manifest.
8. Dubbing final yang tersedia.
9. SFX dan BGM.
10. Panduan siswa.
11. Panduan guru.
12. Kunci pembahasan terpisah.
13. Rubrik penilaian.
14. Engineering Report template.
15. Automated test suite.
16. Quality assurance report.
17. Daftar pustaka.
18. Kredit.
19. Daftar lisensi.
20. Release notes.
21. Known issues.
22. Petunjuk menjalankan aplikasi.

## Definition of Done

Lab Maya dinyatakan selesai apabila:

- Seluruh misi inti dapat dimainkan.
- Siswa memulai dari greenhouse manual.
- Perangkat dipasang dan dirangkai siswa.
- IoT dikonfigurasi siswa.
- Dashboard dibangun berdasarkan konfigurasi.
- Kode siswa benar-benar dieksekusi.
- Program mengendalikan pompa.
- Hysteresis bekerja.
- Gangguan jaringan dapat ditangani.
- Gangguan sensor dapat ditangani.
- Debugging menghasilkan bukti.
- Nilai berasal dari aktivitas siswa.
- Laporan dapat diekspor.
- Progres dapat disimpan.
- Sesi dapat direset.
- Aset visual konsisten.
- Audio terintegrasi.
- Paket offline berfungsi.
- Seluruh critical tests lulus.
- Owner memberikan final acceptance.

---

# BAB XXI — INITIAL EXECUTION ORDER

Mulai pekerjaan sekarang dengan urutan berikut:

1. Jalankan CP00 Project Audit.
2. Identifikasi kode, aset, dan dokumentasi yang sudah tersedia.
3. Jangan menghapus atau menimpa hasil kerja lama.
4. Buat production registry.
5. Buat checkpoint registry.
6. Buat master asset register.
7. Buat risk register.
8. Susun hasil audit dan bukti.
9. Lanjutkan CP01 dengan menjadikan blueprint ini sebagai acuan.
10. Siapkan master visual concept untuk CP02.
11. Ajukan keputusan yang membutuhkan persetujuan Owner.
12. Bangun vertical slice Bed A melalui CP03–CP08.
13. Jangan mengembangkan Bed B sebelum Bed A lulus.
14. Jangan memproduksi massal seluruh aset sebelum master environment dikunci.
15. Jangan menyatakan proyek selesai berdasarkan tampilan screenshot semata.

EXECUTE, VERIFY, DOCUMENT, THEN PROCEED.

END OF MASTER PRODUCTION MANDATE.

---

# LAMPIRAN — EXECUTION ORDER AKTIF DARI ADI

Gunakan MASTER PRODUCTION BLUEPRINT v1.0 sebagai dokumen acuan utama seluruh produksi.

Mulai eksekusi proyek sekarang. Jangan membuat ulang proyek sebelum mengaudit hasil pekerjaan yang sudah tersedia.

**Target tahap awal: CP00, CP01, dan persiapan CP02.**

1. Audit seluruh repository, source code, aset, dan dokumentasi.
2. Bandingkan kondisi aktual dengan Master Production Blueprint.
3. Identifikasi bagian yang dapat dipertahankan, perlu diperbaiki, perlu dibuat ulang, atau tidak relevan.
4. Buat production registry dan checkpoint registry.
5. Buat dokumentasi produksi di dalam repository.
6. Susun storyboard lengkap berdasarkan enam misi dan 28 scene.
7. Susun asset register berdasarkan prioritas P0, P1, dan P2.
8. Periksa ketersediaan alat image generation dan audio processing.
9. Siapkan konsep master greenhouse beserta peta penempatan objek.
10. Siapkan minimal tiga alternatif konsep visual environment untuk dipilih Owner.
11. Jalankan pengujian terhadap baseline aplikasi.
12. Laporkan bukti pekerjaan dan keputusan yang membutuhkan persetujuan.

Jangan membuat dashboard final terlebih dahulu. Jangan memproduksi seluruh aset sebelum master environment disetujui. Jangan memberikan hasil berupa rencana saja. Buat dokumentasi, audit, registry, dan konsep yang benar-benar dapat diperiksa. Jika menemukan blocker, dokumentasikan dan lanjutkan pekerjaan independen yang aman. Pertahankan batas biaya Rp0. Setiap klaim keberhasilan wajib memiliki bukti.

**STOP pada approval gate CP01 dan CP02** untuk mendapatkan keputusan Owner mengenai storyboard dan master visual. Pekerjaan independen yang tidak mengunci keputusan tersebut dapat diteruskan.

EXECUTE NOW.
