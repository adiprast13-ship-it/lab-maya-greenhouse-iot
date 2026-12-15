# VOICE-OVER SCRIPT (BAHASA INDONESIA) — GHS-001 (46 CUE TEREKONSILIASI)

**Proyek:** Lab Maya Smart Greenhouse IoT (`GHS-001`)  
**Mandat:** `GHS-SUP-005` §45–§49 & `GHS-SUP-006` §12  
**Revisi Kode:** `4d148d5` (`app v0.9.0` — `CP09` Final Asset Production, Bed A `S00`–`S22`)  
**Pengisi Suara Final:** **Suara Asli Owner — Nur Kodrad Adi Prastowo (`CP10`)**  
**Larangan Keras:** Dilarang mengganti rekaman Owner dengan TTS atau AI voice clone.  
**Status Rekaman Saat Ini:** **`0 / 46` direkam (`PENDING_OWNER_RECORDING`)** — seluruh **41 cue runtime aktif** (`S00`, `S01`, `MAT-01..MAT-18`, `S03-LOBBY`, `S03..S22`) tampil sebagai subtitel sinkron di antarmuka dengan tombol **`↻ Ulangi`** dan **`⏭ Lewati`**, sedangkan `5` cue `S23`–`S27` tetap `LOCKED`.

**Panduan Rekaman Owner (CP10):**
- Gaya ngobrol natural seperti guru/mentor mengajak siswa praktik langsung di greenhouse.
- Rekam 1 file per cue (WAV mono 48 kHz mentah → diproses `ffmpeg` di CP10: noise reduction ringan, trim senyap, normalisasi `-16 LUFS`, tanpa mengubah karakter suara Owner).
- Jangan membaca kode cue (`DUB-...`) atau catatan dalam kurung.

---

## BAGIAN I — NARASI SAMPUL & MATERI VISUAL (`MATERI` — 19 CUE)

1. **`DUB-S00`** (`S00` — Sampul):  
   *“Selamat datang di Lab Maya Smart Greenhouse IoT. Dari pertanian manual menuju pertanian cerdas—mari bangun sistem irigasi otomatis langkah demi langkah.”*
2. **`DUB-MAT-01`** (`MAT-01` — Pengenalan Smart Greenhouse):  
   *“Di Lab Maya ini kamu memulai dari greenhouse melon konvensional State 0, lalu secara bertahap membangunnya menjadi sistem IoT otomatis yang andal.”*
3. **`DUB-MAT-02`** (`MAT-02` — Permasalahan Pengairan Konvensional):  
   *“Saat pengairan bergantung pada sakelar manual, petugas pergi terlalu lama membuat media kering, sedangkan lupa mematikan pompa membuat boros air.”*
4. **`DUB-MAT-03`** (`MAT-03` — Input, Process, Output & Feedback):  
   *“Sistem kendali bekerja dalam siklus Input membaca sensor, Process mengambil keputusan di ESP32, Output menggerakkan pompa, dan Feedback membaca hasil siram.”*
5. **`DUB-MAT-04`** (`MAT-04` — Sensor Kelembapan Media Tanam):  
   *“Sensor kapasitif harus dipasang tepat di zona akar Bed A agar pembacaan Kering di bawah 35 persen, Ideal 35 sampai 65 persen, dan Basah di atas 65 persen akurat.”*
6. **`DUB-MAT-05`** (`MAT-05` — Aktuator & Pompa Air DC 12V):  
   *“Pompa DC 12 volt mengalirkan air dari tangki ke selang Bed A hanya jika pompa aktif, tangki berisi air, dan jalur selang terpasang—sementara Bed B tetap terisolasi.”*
7. **`DUB-MAT-06`** (`MAT-06` — ESP32 & Driver MOSFET):  
   *“Pin GPIO ESP32 hanya memberi sinyal kecil 3,3 volt. Gunakan Driver MOSFET dan dioda flyback sebagai perantara aman—jangan sambungkan pompa 12 volt langsung ke GPIO.”*
8. **`DUB-MAT-07`** (`MAT-07` — Instalasi & Wiring Aman):  
   *“Rangkaian aman terdiri dari 10 kabel wajib: jalur daya 5V, 12V, dan 3V3, sinyal GPIO34 dan GPIO26, keluaran MOSFET ke pompa, serta Common Ground bersama.”*
9. **`DUB-MAT-08`** (`MAT-08` — Kalibrasi Perangkat):  
   *“ESP32 membaca sensor sebagai angka mentah ADC. Kalibrasi titik kering dan basah dengan rentang minimal 400 mengubah ADC mentah menjadi persen kelembapan.”*
10. **`DUB-MAT-09`** (`MAT-09` — Jaringan Lokal & IoT):  
    *“Setiap perangkat IoT membutuhkan identitas unik bed-a, segmen jaringan lokal Greenhouse-Lab, alamat broker internal, dan interval telemetri 2 detik.”*
11. **`DUB-MAT-10`** (`MAT-10` — Publish, Subscribe & MQTT Broker):  
    *“Pada protokol MQTT, perangkat mempublish paket JSON ke broker pada topik greenhouse/bed-a/telemetry. Subscriber hanya menerima pesan jika topiknya persis cocok.”*
12. **`DUB-MAT-11`** (`MAT-11` — Dashboard Monitoring):  
    *“Dashboard dimulai kosong. Kamu menyusun empat widget pemantauan lalu menghubungkannya melalui subscribe topic agar seluruh nilai berasal asli dari broker.”*
13. **`DUB-MAT-12`** (`MAT-12` — Algoritma Otomatisasi):  
    *“Algoritma mengubah aturan penyiraman menjadi langkah keputusan flowchart yang jelas—memeriksa kelembapan dan validitas sensor sebelum menyalakan atau mematikan pompa.”*
14. **`DUB-MAT-13`** (`MAT-13` — Histeresis):  
    *“Histeresis memakai dua ambang, 35 dan 45 persen, agar pompa tidak hidup-mati cepat di satu angka. Coba geser simulator interaktif untuk melihat zona tahannya.”*
15. **`DUB-MAT-14`** (`MAT-14` — Class & Object):  
    *“Dalam pemrograman berorientasi objek, Class adalah cetak biru perangkat seperti SoilSensor dan WaterPump, sedangkan Object adalah perangkat nyata yang bekerja di Bed A.”*
16. **`DUB-MAT-15`** (`MAT-15` — Property, Method & Constructor):  
    *“Constructor menyiapkan konfigurasi awal objek, Property menyimpan data statusnya, dan Method menjalankan aksi seperti membaca kelembapan atau menyalakan pompa.”*
17. **`DUB-MAT-16`** (`MAT-16` — Komposisi Program OOP):  
    *“Class IrrigationController menyatukan sensor dan pompa untuk diuji pada Test Runner T01 hingga T10 di CP06—hanya kode lulus uji yang boleh mengendalikan mode AUTO.”*
18. **`DUB-MAT-17`** (`MAT-17` — Fault, Debugging & Fail-Safe):  
    *“Sistem andal menandai data jaringan putus lebih dari 6 detik sebagai stale dan mematikan pompa secara aman jika sensor gagal selama 10 detik.”*
19. **`DUB-MAT-18`** (`MAT-18` — Evaluasi, Skalabilitas & Penugasan):  
    *“Materi pengantar tuntas! Arsitektur OOP kelak memudahkan ekspansi ke Bed B. Sekarang terima tugasmu dan mari melangkah masuk ke greenhouse State 0.”*

---

## BAGIAN II — NARASI INSTRUKSI PRAKTIK (`INSTRUKSI_PRAKTIK` — 21 CUE)

### A. Aktif di Scope `CP05-R1` (`S01`, `S03–S12` — 11 Cue)
20. **`DUB-S01`** (`S01` — Identitas): *“Masukkan nama siswa atau kelompokmu. Data tersimpan lokal di perangkat ini untuk mencatat Engineering Journal praktikum tanpa login server luar.”*
21. **`DUB-S03-LOBBY`** (`S03` Lobi — rekonsiliasi `VO_02_lobi.wav`): *“Hari ini kamu menjaga greenhouse melon sekolah. Amati dua bedeng di balik kaca, lalu tekan tombol START merah untuk membuka pintu dan masuk.”*
22. **`DUB-S03`** (`S03` Explore — rekonsiliasi `VO_04A_masuk.wav`): *“Kita sudah di dalam State 0 Konvensional—belum ada sensor digital maupun dashboard. Periksa ketiga zona: Bed A, Tangki Air, serta Pompa dan Sakelar Manual.”*
23. **`DUB-S04`** (`S04` Penyiraman Manual): *“Inspeksi media Bed A, nyalakan lalu matikan sakelar pompa manual setelah media berubah, kemudian uji skenario petugas pergi 4 jam dan pompa lupa dimatikan.”*
24. **`DUB-S06`** (`S06` Arsitektur IPO — rekonsiliasi `VO_04B_alur.wav`): *“Susun rancangan solusi dengan menempatkan komponen tepat ke slot Input, Process, dan Output. Ingat batas aman arus pin GPIO terhadap beban pompa.”*
25. **`DUB-S07`** (`S07` Workshop): *“Bandingkan spesifikasi teknis setiap perangkat di meja kerja. Pilih tepat enam komponen wajib yang benar-benar diperlukan sistem irigasi Bed A.”*
26. **`DUB-S08`** (`S08` Instalasi): *“Pasang keenam perangkat ke zona snap yang tepat. Pastikan sensor berada di zona akar Bed A, modul kontrol di kotak panel, dan selang mengarah ke Bed A.”*
27. **`DUB-S09`** (`S09` Wiring Station): *“Rangkai 10 kabel wajib: Sensor ke GPIO34, kendali GPIO26 ke Driver MOSFET lalu Pompa 12V, daya 5V/12V/3V3, serta Common Ground bersama.”*
28. **`DUB-S10`** (`S10` Kalibrasi & Uji): *“Ambil referensi ADC kering dan basah untuk mengkalibrasi sensor, lalu uji pompa lewat Driver MOSFET dan pastikan hanya Bed A yang terairi.”*
29. **`DUB-S11`** (`S11` Jaringan): *“Hubungkan perangkat bed-a ke jaringan lokal Greenhouse-Lab dan broker mqtt://lab-broker dengan interval pengiriman telemetri 2 detik.”*
30. **`DUB-S12`** (`S12` MQTT & Salah Topik): *“Atur publish topic greenhouse/bed-a/telemetry, amati paket JSON tiap 2 detik, lalu uji skenario salah topik hingga kamu bisa memperbaikinya kembali.”*

### B. Terkunci untuk `CP06` / `CP07` / `CP12` (`S14–S22, S24` — 10 Cue)
31. **`DUB-S14`** (`S14` Flowchart — rekonsiliasi `VO_05_aturan.wav`): *“Kalau angkanya bolak-balik dekat satu batas, pompa bisa menyala dan mati terus. Susun flowchart dengan dua batas: di bawah 35 pompa menyala, di atas 45 pompa mati, dan di antaranya pertahankan status sebelumnya.”*
32. **`DUB-S15`** (`S15` OOP Learning): *“Sekarang petakan perangkat yang sudah kamu rakit menjadi class SoilSensor, WaterPump, dan IrrigationController agar kode mencerminkan perangkat nyata.”*
33. **`DUB-S16`** (`S16` Coding Station): *“Lengkapi program pengendali OOP pada editor, jalankan Test Runner T01 sampai T10, dan perbaiki setiap kesalahan logika hingga seluruh pengujian lulus.”*
34. **`DUB-S17`** (`S17` System Integration): *“Programmu sudah lulus uji. Aktifkan mode AUTO dan amati bagaimana logika kodemu langsung mengendalikan pompa di greenhouse Bed A.”*
35. **`DUB-S18`** (`S18` Normal Operation): *“Sistem otomatis berjalan stabil. Catat baseline kelembapan, siklus pompa, dan telemetri normal sebelum kita menguji ketahanannya terhadap gangguan.”*
36. **`DUB-S19`** (`S19` Network Failure — rekonsiliasi `VO_07B_dasbor.wav`): *“Putuskan koneksi jaringan dashboard. Amati: apakah kontrol lokal berhenti, atau hanya tampilan jarak jauh yang menandai data stale setelah 6 detik?”*
37. **`DUB-S20`** (`S20` Sensor Failure — rekonsiliasi `VO_07A_sensor.wav`): *“Sekarang hentikan kiriman sensor saat pompa menyala. Pastikan data invalid tidak dianggap nol persen dan sistem mematikan pompa aman setelah timeout 10 detik.”*
38. **`DUB-S21`** (`S21` Debugging Station — rekonsiliasi `VO_08_patch.wav`): *“Baca log gangguan, diagnosis penyebabnya, perbaiki logika fail-safe pada kode, lalu uji ulang sampai pemulihan sistem tercatat lulus.”*
39. **`DUB-S22`** (`S22` Final Commissioning): *“Lakukan pemeriksaan commissioning menyeluruh dari hardware, jaringan, program otomatis, hingga respons fault untuk memastikan sistem benar-benar andal.”*
40. **`DUB-S24`** (`S24` Bed B Expansion — rekonsiliasi `VO_06_dua_bedeng.wav`): *“Sekarang perluas sistem ke Bed B dengan menginstansiasi ulang class dan topik MQTT unik tanpa mengubah operasi Bed A.”*

---

## BAGIAN III — NARASI EVALUASI & LAPORAN (`EVALUASI` — 6 CUE)

41. **`DUB-S05`** (`S05` Aktif — Laporan Masalah M1): *“Catat hasil observasimu, pilih minimal dua kelemahan pengairan manual, dan tulis usulan otomatisasi untuk melengkapi Problem Identification Report.”*
42. **`DUB-S13`** (`S13` Aktif — Dashboard Builder & Laporan M3): *“Tambahkan empat widget pada dashboard kosong, hubungkan ke broker melalui subscribe topic yang tepat, dan verifikasi data live masuk lewat MQTT.”*
43. **`DUB-S23`** (`S23` Terkunci `CP11` — Evaluasi Data): *“Bandingkan data pengairan manual dan otomatis milikmu sendiri: penggunaan air, jumlah siklus pompa, serta kestabilan kelembapan Bed A.”*
44. **`DUB-S25`** (`S25` Terkunci `CP11` — rekonsiliasi `VO_09_laporan.wav`): *“Periksa kelengkapan Engineering Report dan ekspor laporan hasil pengembanganmu dalam format PDF, HTML, atau JSON secara offline.”*
45. **`DUB-S26`** (`S26` Terkunci `CP11` — Ringkasan & Refleksi): *“Tuliskan refleksimu tentang bagaimana perjalanan dari pengairan manual hingga sistem IoT otomatis membantu memecahkan masalah nyata.”*
46. **`DUB-S27`** (`S27` Terkunci `CP11` — Penutup): *“Selamat! Kamu telah menuntaskan seluruh rangkaian Lab Maya Smart Greenhouse IoT. Pastikan laporan sudah disimpan sebelum menekan Reset Sesi.”*

---

## BAGIAN IV — NARASI UMPAN BALIK (`FEEDBACK` — 3 CUE WEBAUDIO)

- **`FB-SUCCESS`** *(chime harmonis C5–E5–G5)*: *“Langkah tepat! Bukti tindakanmu tercatat di Engineering Journal.”*
- **`FB-ERROR`** *(nada peringatan lembut)*: *“Periksa kembali konfigurasi atau sambunganmu sesuai umpan balik sistem.”*
- **`FB-MISSION-COMPLETE`** *(fanfare C5–E5–G5–C6)*: *“Misi tuntas! Laporan praktikum dan bukti telah tersimpan.”*
