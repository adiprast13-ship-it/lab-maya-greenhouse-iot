# Naskah Voice-Over Lengkap Bahasa Indonesia (`DUB-S00` s.d. `DUB-S27`)

- **Mandat Acuan:** `GHS-SUP-005` Bab XII §45–§47 & konsolidasi gaya bahasa natural dari `01_NASKAH_DUBBING_ADI.md`
- **Pengisi Suara Final:** **Nur Kodrad Adi Prastowo (Owner)** — rekaman asli di `CP10` (tanpa TTS / tanpa voice clone).
- **Gaya Penyampaian:** Natural, hangat, mentor praktikum SMA/MA Fase F, tempo sedang (~130 kata/menit), artikulasi istilah teknis jelas (ESP32, MOSFET, MQTT, *publish*, *subscribe*, *histeresis*, *fail-safe*).
- **Panduan Pemrosesan Audio (`CP10` §48):** Noise reduction ringan, trimming jeda berlebih, normalisasi `-16 LUFS` / true peak `<= -1.0 dBTP`, fade in/out `15 ms`, bebas clipping, tetap menjaga karakter asli suara Owner.

---

## Bagian I — Sampul, Identitas & 6 Modul Materi Pengantar (`S00`–`S02`)

### `DUB-S00` (`S00` — Cover)
> **Naskah:** "Selamat datang di Lab Maya Smart Greenhouse IoT. Di sini kamu tidak memakai greenhouse pintar yang sudah jadi—kamu akan membangunnya sendiri dari greenhouse konvensional, langkah demi langkah."
> **Subtitle UI:** "Selamat datang di Lab Maya Smart Greenhouse IoT. Kita akan membangun sistem irigasi otomatis dari greenhouse konvensional langkah demi langkah."

### `DUB-S01` (`S01` — Identitas)
> **Naskah:** "Sebelum memulai praktikum, tuliskan nama atau kelompokmu. Data ini hanya tersimpan lokal di perangkatmu untuk mencatat Engineering Journal dan laporan akhir."
> **Subtitle UI:** "Masukkan nama siswa atau kelompokmu. Data tersimpan lokal di perangkat ini untuk mencatat Engineering Journal praktikum."

### `DUB-S02-M1` (`S02-M1` — Materi 1/6: Smart Greenhouse & Masalah Konvensional)
> **Naskah:** "Greenhouse melon sekolah kita dimulai dari State Nol, artinya semuanya masih serba manual. Kalau petugas terlambat menyiram, media tanam keburu kering. Sebaliknya, kalau pompa lupa dimatikan, air terbuang dan akar bisa jenuh. Itulah alasan nyata kita membangun Smart Greenhouse IoT secara bertahap."
> **Subtitle UI:** "Greenhouse melon sekolah kita masih manual. Mari pahami mengapa penyiraman bergantung petugas sering membuat tanaman kekeringan atau boros air."

### `DUB-S02-M2` (`S02-M2` — Materi 2/6: Kelembapan Media & Konsep IPO)
> **Naskah:** "Supaya penyiraman tepat sasaran, kita mengenal tiga kondisi media tanam: kering di bawah tiga puluh lima persen, ideal di tiga puluh lima sampai enam puluh lima persen, dan terlalu basah di atas enam puluh lima persen. Semua sistem kendali mengikuti alur Input, Process, dan Output: sensor membaca, mikrokontroler memutuskan, dan pompa bertindak."
> **Subtitle UI:** "Sistem kendali selalu mengikuti pola Input, Process, dan Output. Sensor membaca kondisi media tanam agar mikrokontroler bisa memutuskan kapan pompa bekerja."

### `DUB-S02-M3` (`S02-M3` — Materi 3/6: Sensor Kapasitif, ESP32, MOSFET & Pompa)
> **Naskah:** "Sekarang kenali empat perangkat utamanya. Sensor kelembapan kapasitif dihubungkan ke pin ADC GPIO tiga empat pada ESP32. Untuk menyalakan pompa air dua belas volt, pin GPIO dua enam tidak boleh langsung disambung ke pompa—harus lewat Driver MOSFET dengan dioda flyback dan Common Ground agar aman."
> **Subtitle UI:** "Kenali peran tiap perangkat: Sensor Kapasitif ke GPIO34, ESP32 sebagai pemroses, dan Driver MOSFET wajib sebagai perantara aman ke pompa DC 12 volt."

### `DUB-S02-M4` (`S02-M4` — Materi 4/6: Jaringan, MQTT & Dashboard)
> **Naskah:** "Setelah perangkat bekerja, bagaimana kita memantaunya dari ruang kontrol? ESP32 akan mengirim paket data JSON setiap dua detik ke broker MQTT melalui topik tertentu. Dashboard yang kamu susun hanya menerima data bila topik subscribe-nya sama persis dengan topik publish perangkat."
> **Subtitle UI:** "Pada tahap IoT, ESP32 mempublish data JSON setiap 2 detik ke broker MQTT. Dashboard hanya menerima data bila topik subscribe-nya persis sama."

### `DUB-S02-M5` (`S02-M5` — Materi 5/6: Algoritma, Histeresis & OOP)
> **Naskah:** "Untuk otomatisasi nanti di Misi Empat, kita memakai histeresis: pompa menyala saat kelembapan di bawah tiga puluh lima persen dan baru mati di atas empat puluh lima persen supaya pompa tidak hidup-mati terlalu cepat. Kode kita juga dirapikan dengan konsep OOP: class SoilSensor, WaterPump, dan IrrigationController."
> **Subtitle UI:** "Histeresis menjaga pompa tidak hidup-mati terlalu cepat di satu batas, sedangkan OOP merapikan perangkat menjadi class SoilSensor, WaterPump, dan IrrigationController."

### `DUB-S02-M6` (`S02-M6` — Materi 6/6: Keandalan, Fail-Safe & Briefing Tugas)
> **Naskah:** "Terakhir, sistem yang hebat harus tetap aman saat terjadi gangguan. Jika jaringan putus lebih dari enam detik, dashboard menandai data sudah basi. Jika sensor gagal sepuluh detik, pompa wajib mati otomatis demi keselamatan. Materi pengantar tuntas! Sekarang terima tugasmu sebagai Junior IoT Engineer dan mari kita masuk ke greenhouse State Nol."
> **Subtitle UI:** "Sistem andal harus aman saat jaringan putus atau sensor gagal. Materi pengantar selesai—terima tugas dan mari masuk ke greenhouse State 0!"

---

## Bagian II — Praktik Aktif Misi 1–3 (`S03`–`S13`)

### `DUB-S03-LOBBY` (`S03` Lobi)
> **Naskah:** "Ini tampak luar greenhouse kaca praktik sekolah kita. Di balik kaca terlihat dua bedeng melon yang masih dikelola manual. Tekan tombol START merah di bawah untuk membuka pintu dan masuk."
> **Subtitle UI:** "Perhatikan tampak luar greenhouse kaca dengan dua bedeng melon di dalamnya. Tekan tombol START merah untuk membuka pintu dan melangkah masuk."

### `DUB-S03` (`S03` Eksplorasi State 0)
> **Naskah:** "Kita sudah di dalam greenhouse State Nol. Perhatikan, belum ada sensor maupun dashboard di sini. Coba periksa tiga zona utamanya: Bed A, Tangki Air, serta Pompa dan Sakelar Manual."
> **Subtitle UI:** "Kita berada di State 0 Konvensional—belum ada sensor atau dashboard. Periksa ketiga zona: Bed A, Tangki Air, serta Pompa dan Sakelar Manual."

### `DUB-S04` (`S04` Penyiraman Manual)
> **Naskah:** "Sekarang rasakan sendiri cara kerja penyiraman manual. Inspeksi media Bed A dulu, nyalakan sakelar pompa, majukan waktu sampai media berubah, lalu matikan lagi. Setelah itu, uji dua skenario kelemahan: saat petugas pergi empat jam dan saat pompa lupa dimatikan."
> **Subtitle UI:** "Inspeksi media Bed A, nyalakan lalu matikan sakelar pompa manual setelah media berubah, kemudian uji skenario petugas pergi dan pompa lupa dimatikan."

### `DUB-S05` (`S05` Problem Identification)
> **Naskah:** "Bagus! Kamu sudah mengalami langsung keterbatasan penyiraman manual. Sekarang rangkum hasil pengamatanmu, pilih minimal dua kelemahan utama, dan tuliskan usulan otomatisasinya untuk Problem Identification Report."
> **Subtitle UI:** "Catat hasil observasimu, pilih minimal dua kelemahan sistem manual, dan tulis usulan otomatisasi untuk menyusun Problem Identification Report."

### `DUB-S06` (`S06` Design Solution — IPO)
> **Naskah:** "Selamat datang di Misi Dua! Sebelum merakit alat, rancang dulu arsitektur Input, Process, dan Output. Pastikan kamu memilih aktuator berdriver MOSFET—bukan menghubungkan pompa langsung ke pin GPIO."
> **Subtitle UI:** "Susun rancangan solusi dengan menempatkan komponen yang tepat ke slot Input, Process, dan Output. Ingat batas aman pin GPIO terhadap beban pompa."

### `DUB-S07` (`S07` Engineering Workshop)
> **Naskah:** "Di meja kerja ini tersedia delapan perangkat dengan fungsi berbeda. Baca spesifikasinya baik-baik, lalu pilih tepat enam komponen wajib yang benar-benar diperlukan sistem irigasi Bed A."
> **Subtitle UI:** "Bandingkan spesifikasi teknis setiap perangkat di meja kerja. Pilih tepat enam komponen wajib yang benar-benar dibutuhkan sistem irigasi Bed A."

### `DUB-S08` (`S08` Installation)
> **Naskah:** "Waktunya memasang perangkat ke greenhouse! Pasang sensor tepat di zona akar Bed A, masukkan modul elektronik ke kotak kontrol, dudukkan pompa di dekat tangki, dan arahkan selang distribusi ke Bed A."
> **Subtitle UI:** "Pasang keenam perangkat ke zona yang tepat. Pastikan sensor berada di zona akar Bed A, modul kontrol di kotak panel, dan selang mengarah ke Bed A."

### `DUB-S09` (`S09` Wiring Station)
> **Naskah:** "Sekarang kita masuk ke Wiring Station. Hubungkan catu daya lima volt ke ESP32, dua belas volt ke Driver MOSFET, satukan Common Ground, sambungkan keluaran sensor ke GPIO tiga empat, dan kendali GPIO dua enam ke Driver MOSFET lalu pompa."
> **Subtitle UI:** "Rangkai kabel sinyal Sensor ke GPIO34, kendali GPIO26 ke Driver MOSFET lalu Pompa 12V, catu daya 5V/12V/3V3, serta Common Ground bersama."

### `DUB-S10` (`S10` Hardware Testing & Kalibrasi)
> **Naskah:** "Rangkaian sudah siap diuji. Ambil dulu nilai ADC referensi kering, jalankan pompa lewat Driver MOSFET untuk membasahi Bed A sambil memastikan Bed B tetap terisolasi, lalu ambil referensi basah dan simpan kalibrasinya."
> **Subtitle UI:** "Ambil referensi ADC kering dan basah untuk mengkalibrasi sensor, lalu uji pompa lewat Driver MOSFET dan pastikan hanya Bed A yang terairi."

### `DUB-S11` (`S11` Network Configuration)
> **Naskah:** "Masuk ke Misi Tiga: konektivitas IoT! Hubungkan perangkat bed-a ke jaringan lokal virtual Greenhouse-Lab dan broker mqtt://lab-broker dengan interval telemetri dua detik."
> **Subtitle UI:** "Hubungkan perangkat bed-a ke jaringan virtual Greenhouse-Lab dan broker mqtt://lab-broker dengan interval pengiriman telemetri 2 detik."

### `DUB-S12` (`S12` MQTT Communication)
> **Naskah:** "Kita sudah di World State Dua. Atur topik publish ke greenhouse/bed-a/telemetry dan amati paket JSON masuk setiap dua detik. Lalu uji skenario salah topik—perhatikan broker tetap terhubung, tetapi nol pesan diterima sampai topiknya kamu perbaiki."
> **Subtitle UI:** "Atur publish topic greenhouse/bed-a/telemetry, amati paket JSON tiap 2 detik, lalu uji skenario salah topik hingga kamu bisa memperbaikinya kembali."

### `DUB-S13` (`S13` Dashboard Builder)
> **Naskah:** "Dashboard monitoring selalu dimulai dari nol. Pasang keempat widget pemantauan, hubungkan ke broker dengan topik subscribe yang benar, dan buktikan perubahan data masuk langsung melalui pesan MQTT."
> **Subtitle UI:** "Tambahkan empat widget pada dashboard kosong, hubungkan ke broker melalui subscribe topic yang tepat, dan verifikasi data live masuk lewat MQTT."

---

## Bagian III — Naskah Siap Rekam untuk Scene Terkunci (`S14`–`S27`, `CP06`–`CP12`)

- **`DUB-S14` (`S14` Algorithm Design):** "Masuk ke Misi Empat! Sebelum menulis kode, susun dulu flowchart otomatisasi dengan pita histeresis tiga puluh lima sampai empat puluh lima persen, lalu uji berbagai nilai kelembapan untuk melihat keputusan pompanya."
- **`DUB-S15` (`S15` OOP Learning):** "Sekarang lihat bagaimana perangkat fisik greenhouse dipetakan menjadi tiga class OOP: SoilSensor, WaterPump, dan IrrigationController. Pahami hubungan properti, method, dan instansiasinya."
- **`DUB-S16` (`S16` Coding Station):** "Saatnya menulis dan menguji program pengendali irigasimu di Coding Station! Jalankan kode, baca pesan error bila ada, perbaiki logikanya, dan luluskan seluruh sepuluh uji otomatis T01 sampai T10."
- **`DUB-S17` (`S17` System Integration):** "Selamat! Programmu telah lulus uji. Aktifkan mode AUTO dan amati bagaimana kodemu sendiri yang kini mengendalikan pompa Bed A secara otomatis di World State Tiga."
- **`DUB-S18` (`S18` Normal Operation):** "Sistem otomatis berjalan lancar di kondisi normal, tapi apakah sudah cukup andal? Catat dulu baseline operasi normal sebelum kita menguji skenario gangguan nyata di Misi Lima."
- **`DUB-S19` (`S19` Network Failure):** "Jaringan tiba-tiba terputus! Amati bahwa kontrol lokal di greenhouse tetap bekerja menjaga tanaman, sementara dashboard menandai data sudah basi setelah enam detik tanpa paket baru."
- **`DUB-S20` (`S20` Sensor Failure):** "Sekarang sensor gagal mengirim data valid. Sistem tidak boleh menganggap data rusak sebagai nol persen! Setelah timeout sepuluh detik, mekanisme fail-safe wajib mematikan pompa demi keamanan."
- **`DUB-S21` (`S21` Debugging Station):** "Saatnya menjadi insinyur pemecah masalah di Debugging Station. Baca log gangguan, temukan akar penyebabnya, perbaiki kode atau konfigurasi, lalu uji ulang hingga sistem pulih."
- **`DUB-S22` (`S22` Final Commissioning):** "Lakukan pemeriksaan commissioning menyeluruh dari hardware, jaringan, program otomatis, hingga respons gangguan. Jika seluruh indikator aktual lulus, sistemmu resmi mencapai World State Empat: Andal."
- **`DUB-S23` (`S23` Evaluation):** "Mari bandingkan data aktual pengairan manualmu di Misi Satu dengan sistem otomatis yang kamu bangun sendiri—perhatikan penggunaan air, kestabilan kelembapan, dan keandalannya."
- **`DUB-S24` (`S24` Scalability Bed B):** "Inilah kekuatan OOP dan topik MQTT yang rapi! Tanpa menulis ulang program dari awal, instansiasi perangkat untuk Bed B dan buktikan kedua bedeng bekerja mandiri tanpa saling mengganggu."
- **`DUB-S25` (`S25` Engineering Report):** "Seluruh perjalanan praktikmu tercatat di Engineering Journal. Periksa kelengkapan data lalu ekspor Engineering Report secara offline dalam format PDF, HTML, atau JSON untuk diserahkan kepada guru."
- **`DUB-S26` (`S26` Refleksi):** "Luangkan sejenak untuk meninjau ringkasan pembelajaran dan menuliskan refleksimu—pelajaran rekayasa apa yang paling berkesan dari perjalanan membangun Smart Greenhouse ini?"
- **`DUB-S27` (`S27` Penutup):** "Selamat telah menyelesaikan Lab Maya Smart Greenhouse IoT! Pastikan laporanmu sudah tersimpan sebelum menekan Reset Sesi bila perangkat akan dipakai teman berikutnya. Sampai jumpa di proyek rekayasa selanjutnya!"
