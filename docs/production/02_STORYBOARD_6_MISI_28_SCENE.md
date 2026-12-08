# Storyboard Kerja — 6 Misi & 28 Scene (`SC-01` s.d. `SC-28`)

> [!WARNING]
> **STATUS: STRUKTUR KERJA (WORKING DRAFT) — BELUM PERSETUJUAN FINAL CP01**
> - **Blocker `BLK-001` tetap OPEN:** Dokumen `MASTER PRODUCTION BLUEPRINT v1.0` belum tersedia di workspace. Dokumen ini **bukan pengganti** `MASTER PRODUCTION BLUEPRINT v1.0` dan **tidak menggunakan Starter v0.1 sebagai pengganti blueprint**.
> - Enam misi dan 28 scene dipakai sebagai struktur kerja awal. Setelah `MASTER PRODUCTION BLUEPRINT v1.0` tersedia, seluruh penyelarasan (delta) akan dilaporkan sebelum kunci final CP01.

## Prinsip Pedagogis Inti (Bukan Sekadar Klik Hotspot)
Sepanjang 6 misi dan 28 scene, siswa wajib menjalankan 4 pilar praktik rekayasa nyata secara virtual:
1. **Memasang perangkat virtual:** Menempatkan sensor kelembapan media, unit pengendali, pompa, tandon, kabel sinyal, dan jalur selang irigasi ke titik/port yang tepat pada Bedeng A & Bedeng B (validasi koneksi fisik virtual).
2. **Menyetel koneksi IoT:** Mengatur kanal/topik telemetri, interval pengiriman paket sensor, dan tautan dasbor jarak jauh serta memverifikasi paket data masuk/putus secara terpisah dari kendali lokal.
3. **Mengubah kode:** Menulis/menyunting aturan ambang (`<35 ON`, `>=45 OFF`, zona tengah tetap), struktur kelas & objek (`PengendaliIrigasi` untuk `bedeng_a` & `bedeng_b`), serta guard validasi (`no_data`, `invalid`, `stale >= 10 s`) pada editor/blok kode interaktif.
4. **Menguji dan memperbaiki:** Membuat prediksi, menjalankan skenario normal/batas/gangguan (`9 s` vs `10 s`, data invalid `120`, sensor putus vs dasbor offline), menambal logika, lalu membuktikan perubahan dengan uji ulang deterministik pada input identik.

---

## Ringkasan 6 Misi (28 Scene)

| Misi | Fokus Praktik Nyata Siswa | Rentang Scene | Jumlah |
|---|---|---|---:|
| **Misi 1** | Orientasi, Masuk Greenhouse & Pemasangan Perangkat Virtual | `SC-01` – `SC-05` | 5 |
| **Misi 2** | Penyetelan Koneksi IoT & Pemetaan Alur Kendali vs Pantau | `SC-06` – `SC-10` | 5 |
| **Misi 3** | Pengubahan Kode Algoritma: Satu Ambang vs Histeresis Dua Ambang | `SC-11` – `SC-15` | 5 |
| **Misi 4** | Pengubahan Kode OOP: Kelas `PengendaliIrigasi` & Dua Instans Bedeng A/B | `SC-16` – `SC-19` | 4 |
| **Misi 5** | Uji Gangguan IoT (Sensor Putus vs Dasbor Offline) & Perbaikan Kode (Patch) | `SC-20` – `SC-24` | 5 |
| **Misi 6** | Uji Ulang Deterministik, Laporan Rekayasa & Refleksi | `SC-25` – `SC-28` | 4 |
| **Total** | | `SC-01` – `SC-28` | **28** |

---

## Misi 1 — Orientasi, Masuk Greenhouse & Pemasangan Perangkat Virtual (`SC-01` – `SC-05`)

| Scene | Judul Scene | Apa yang Siswa Lakukan (Aksi Nyata) | Syarat Lulus Scene | Bukti Hasil Siswa |
|---|---|---|---|---|
| **SC-01** | Sampul & Pembukaan Lab | Membaca judul & konteks misi irigasi melon, lalu menekan tombol HTML `BUKA LAB` (klik, sentuh, atau `Enter` dari fokus awal). | Transisi bersih ke lobi tanpa autoplay audio dan tanpa gulir horizontal (desktop & 360px). | State berpindah `COVER → LOBBY_READY`, log waktu mulai sesi tercatat. |
| **SC-02** | Lobi Greenhouse Transparan | Mengamati mockup greenhouse transparan (2 bedeng, 6 rambatan melon samar), memilih mode aksesibilitas bila perlu (`Gerak Rendah` / `Mode 2D` / `Suara`), lalu menekan tombol `START` merah glassy di bawah diorama. | Tombol `START` memicu tepat 1 transisi masuk (idempoten terhadap tap ganda); fallback 2D tetap dapat melanjutkan. | `entryCount === 1`, mode tampilan & preferensi gerak tersimpan pada state sesi. |
| **SC-03** | Masuk Melalui Pintu (Warp 1,55 s / Potong 160 ms) | Mengamati pintu dua daun membuka keluar dan kamera melaju lurus melalui ambang pintu menuju lorong tengah (atau menekan `Lewati animasi` / jalur gerak rendah 160 ms). | Pintu terbuka `>= 80°` sebelum kamera melintasi `z = 0`, tanpa menembus kaca dan tanpa kilatan putih; fokus pindah ke judul misi. | Jejak lintasan (`badCrossings === 0`) dan state tiba di `EXPLORE` dengan fokus di `#mission-heading`. |
| **SC-04** | Pemasangan Perangkat Keras Virtual di Bedeng A | **Memasang langsung perangkat virtual** dari baki komponen ke slot yang tepat: tancapkan **Sensor A** ke zona akar Bedeng A, pasang **Pengendali** di dinding lorong kiri, hubungkan **Pompa** ke output **Tandon**, dan pasang **jalur selang irigasi** dari pompa menuju Bedeng A. | Keempat slot perangkat terpasang benar pada titik fisik yang sesuai (salah pasang memberi umpan balik korektif tanpa mengulang lobi). | Status instalasi `hardwareInstalled = { sensorA: true, controller: true, pumpTank: true, hoseA: true }` + skema topologi fisik aktif. |
| **SC-05** | Verifikasi Pengkabelan Sinyal & Jalur Air | Menyambungkan **kabel sinyal** (`Sensor A → Pengendali`) dan **kabel aktuator** (`Pengendali → Pompa`), lalu menjalankan *uji kontinuitas* singkat untuk memastikan sensor terbaca dan katup selang tidak bocor/terbalik. | Kabel sinyal dan aktuator terhubung pada port yang benar (`IN` sensor, `OUT` pompa) dan uji kontinuitas lulus. | Log verifikasi rakitan fisik (`wiringPass: true`, pembacaan awal indeks media tampil di unit pengendali lokal). |

---

## Misi 2 — Penyetelan Koneksi IoT & Pemetaan Dua Alur (`SC-06` – `SC-10`)

| Scene | Judul Scene | Apa yang Siswa Lakukan (Aksi Nyata) | Syarat Lulus Scene | Bukti Hasil Siswa |
|---|---|---|---|---|
| **SC-06** | Konfigurasi Kanal & Topik Telemetri IoT | **Menyetel konfigurasi koneksi IoT** pada panel Pengendali: menetapkan ID perangkat (`gh-bedeng-a`), topik telemetri (`sekolah/greenhouse/bedengA/telemetri`), dan memilih interval kirim sensor (`1 s` simulasi). | Parameter ID perangkat, topik valid, dan interval kirim tersimpan tanpa konflik format. | Objek konfigurasi `iotConfig` tersimpan dan status `LINK_CONFIGURED` aktif. |
| **SC-07** | Pairing Dasbor Pemantauan Jarak Jauh | **Menghubungkan Dasbor** ke topik telemetri yang sama (simulasi *subscribe* ke topik yang dipublikasikan Pengendali) agar nilai sensor dan status pompa muncul di panel jarak jauh. | Topik subscribe Dasbor cocok dengan topik publish Pengendali; paket pertama diterima dasbor dengan stempel waktu `t = 0 s`. | Status `dashboardConnected = true` + log paket pertama (`{ deviceId, index, sampledAt, pump }`). |
| **SC-08** | Eksperimen Pemisahan Jalur Kendali vs Pantau | Mengirim satu sinyal uji dari Sensor A, melacak animasi paket pada dua jalur berbeda (jalur lokal `Sensor → Pengendali → Pompa` vs jalur jaringan `Pengendali → Jaringan → Dasbor`), lalu melabeli fungsi tiap perangkat. | Siswa melabeli keempat peran (`Pembaca`, `Pemutus`, `Aktuator`, `Pemantau`) dengan benar. | Tabel peran komponen terisi 4/4 benar dalam log sesi. |
| **SC-09** | Uji Koneksi Putus-Sementara (Smoke Test IoT) | Memutus tautan jaringan Dasbor sejenak pada mode uji koneksi untuk mengamati bahwa **Pengendali lokal tetap menerima paket dari Sensor A**, kemudian menyambungkannya kembali. | Siswa mengamati dan mencatat bahwa putus jaringan dasbor tidak memutus pembacaan sensor lokal. | Log event `networkToggleTest: passed` (tercatat status lokal vs status dasbor). |
| **SC-10** | Kuis Pemetaan Dua Alur (Gerbang Misi 2) | Memilih pasangan alur kendali dan alur pantau yang benar dari 3 pilihan berdasarkan praktik pemasangan dan konfigurasi IoT yang baru dilakukan. | Jawaban benar terpilih; jawaban salah menampilkan petunjuk spesifik tanpa mereset rakitan & konfigurasi sebelumnya. | `twoFlowQuizPassed = true` + bukti pemetaan alur tersimpan untuk komponen rubrik 20%. |

---

## Misi 3 — Pengubahan Kode Algoritma: Satu Ambang vs Histeresis Dua Ambang (`SC-11` – `SC-15`)

| Scene | Judul Scene | Apa yang Siswa Lakukan (Aksi Nyata) | Syarat Lulus Scene | Bukti Hasil Siswa |
|---|---|---|---|---|
| **SC-11** | Analisis Masalah Osilasi (*Chattering*) | Memeriksa log deret nilai kelembapan `34, 36, 34, 36, 45` dan membuat **prediksi awal** status pompa untuk aturan satu ambang (`<35 ON`, lainnya `OFF`) dari keadaan awal `OFF`. | Seluruh 5 prediksi diisi siswa sebelum tombol jalankan simulasi terbuka. | Array prediksi siswa tersimpan untuk dibandingkan dengan eksekusi mesin. |
| **SC-12** | Uji Kode Baseline Satu Ambang | Menjalankan kode satu ambang langkah demi langkah pada deret `34, 36, 34, 36, 45` sambil mengamati aliran selang menyala-mati berulang kali dan menghitung jumlah perpindahan status (*switching count*). | Simulasi selesai 5 langkah menghasilkan `ON, OFF, ON, OFF, OFF` dan siswa mengidentifikasi jumlah perpindahan status (4 kali). | Log tabel langkah 1–5 + perbandingan `predicted vs actual` tersimpan. |
| **SC-13** | **Mengubah Kode:** Rakit Aturan Dua Ambang (Histeresis) | **Menyunting kode/blok logika** metode `evaluasi` dengan mengisi kondisi ambang bawah (`nilai < 35 -> ON`), ambang atas (`nilai >= 45 -> OFF`), dan mempertahankan state di zona tengah (`35..44 -> tetap`). | Kode lolos pemeriksaan sintaks & struktur dua ambang lengkap (bukan sekadar menonton demo). | Potongan kode hasil edit siswa (`dualThresholdCode`) tervalidasi dan tersimpan. |
| **SC-14** | Uji Kode Dua Ambang pada Deret Identik | Menjalankan kode dua ambang hasil edit siswa pada deret yang sama persis (`34, 36, 34, 36, 45`) berangkat dari `OFF`, lalu mengamati selang irigasi mengalir stabil hingga nilai mencapai `45`. | Output kode siswa cocok persis dengan `ON, ON, ON, ON, OFF` (`switching count` turun dari 4 menjadi 2). | Log perbandingan `single vs dual` pada input identik berstatus `PASS`. |
| **SC-15** | Uji Kasus Batas Bawah & Atas (`34, 35, 44, 45`) | Memasukkan empat nilai batas (`34`, `35`, `44`, `45`) pada kode dua ambang dan memverifikasi perubahan status pompa sesuai operator `<` dan `>=` (mengoreksi kode jika siswa salah memakai `<=` atau `>`). | Keempat kasus batas lulus sesuai spesifikasi (`34→ON`, `35 dari OFF→OFF`, `44 dari ON→ON`, `45 dari ON→OFF`). | Tabel hasil uji 4 kasus batas berstatus `4/4 PASS` beserta kode final Misi 3. |

---

## Misi 4 — Pengubahan Kode OOP: Kelas `PengendaliIrigasi` & Dua Instans Bedeng (`SC-16` – `SC-19`)

| Scene | Judul Scene | Apa yang Siswa Lakukan (Aksi Nyata) | Syarat Lulus Scene | Bukti Hasil Siswa |
|---|---|---|---|---|
| **SC-16** | Pemasangan Perangkat Bedeng B & Pengenalan Kelas | Memasang **Sensor B** dan menyambungkan cabang selang **Bedeng B** secara virtual, lalu **melengkapi definisi kelas `PengendaliIrigasi`** (`__init__` menyimpan `self.pompa = False` sebagai atribut instans, bukan variabel global bersama). | Perangkat Bedeng B terpasang dan kelas memakai atribut instans `self.pompa` (menolak desain variabel global yang membuat A & B saling menimpa). | Definisi kelas tervalidasi (`instanceStateIsolated = true`) + perangkat Bedeng B aktif. |
| **SC-17** | **Mengubah Kode:** Instansiasi `bedeng_a` & `bedeng_b` | **Menulis/menyunting baris instansiasi** dua objek terpisah (`bedeng_a = PengendaliIrigasi()`, `bedeng_b = PengendaliIrigasi()`) dan menautkannya masing-masing ke kanal `Sensor A / Selang A` dan `Sensor B / Selang B`. | Dua instans objek terdaftar independen dengan referensi memori/state berbeda. | Log instansiasi (`bedeng_a !== bedeng_b`) dan dua panel status bedeng tampil terpisah. |
| **SC-18** | Prediksi & Uji Kontras Nilai Identik `40` | Memasukkan angka `40` secara bersamaan ke Bedeng A (status awal `ON`) dan Bedeng B (status awal `OFF`), membuat prediksi terlebih dahulu, lalu menjalankan evaluasi kedua objek. | Siswa memprediksi lalu membuktikan Bedeng A **tetap ON** sementara Bedeng B **tetap OFF** pada input sama `40`. | Catatan bukti kontras (`A(40, prior=ON)→ON`, `B(40, prior=OFF)→OFF`) tersimpan. |
| **SC-19** | Uji Urutan 5 Langkah Isolasi Dua Bedeng | Menjalankan urutan 5 sampel bergantian (`A:30`, `B:40`, `A:40`, `B:34`, `A:45`) dan memeriksa aliran selang Bedeng A vs Bedeng B bergerak independen tanpa saling mengubah state. | Kelima langkah menghasilkan pasangan `(A, B)` tepat: `(T,F) → (T,F) → (T,F) → (T,T) → (F,T)`. | Log uji 5 langkah isolasi bedeng berstatus `5/5 PASS` (komponen rubrik OOP 35%). |

---

## Misi 5 — Uji Gangguan IoT & Perbaikan Kode / Patch (`SC-20` – `SC-24`)

| Scene | Judul Scene | Apa yang Siswa Lakukan (Aksi Nyata) | Syarat Lulus Scene | Bukti Hasil Siswa |
|---|---|---|---|---|
| **SC-20** | Simulasi Gangguan A — Sensor Berhenti Mengirim | Dari kondisi normal (`indeks = 30`, `pompa = ON`), siswa menekan `Hentikan data sensor` dan memajukan waktu virtual (`0 s → 9 s → 10 s`) pada kode sebelum patch, lalu mengamati pompa tetap `ON` meski data sudah tua. | Siswa menjalankan loncat waktu hingga `t = 10 s` dan mengidentifikasi bug (*angka 30 tetap dipakai tanpa cek umur data*). | Log bug baseline tercatat (`t=10s, sampledAt=0, baselinePump=ON`) + diagnosis siswa. |
| **SC-21** | Simulasi Gangguan B — Dasbor Offline vs Lokal Aktif | Memulihkan sensor lalu menekan `Putus dasbor` (kontrol terpisah), mengirim nilai baru `46` ke Sensor A (`t = 2 s`), mengamati **Pompa lokal berubah `OFF`** sementara **Dasbor menampilkan `OFFLINE · DATA TERAKHIR (30, ON)`**, lalu menyambungkan ulang dasbor (`t = 3 s`). | Siswa memverifikasi perbedaan output panel lokal vs panel jarak jauh sebelum & sesudah rekoneksi. | Log terpisah `localPump=OFF` vs `dashboard=(30, ON, OFFLINE)` lalu sinkron `(46, OFF, ONLINE)`. |
| **SC-22** | **Memperbaiki Kode (Patch):** Urutan Guard Validasi | **Menyunting kode metode `evaluasi(nilai, waktu_data, sekarang)`** untuk menambahkan pemeriksaan berurutan **sebelum** cabang ambang: (1) `waktu_data is None → OFF ("Belum ada data")`, (2) nilai di luar `0–100` atau `waktu_data > sekarang → OFF ("Data tidak valid")`, (3) `sekarang - waktu_data >= 10 → OFF ("Data kedaluwarsa")`. | Guard validasi berada di atas aturan ambang dan ketiga syarat gagal aman (`fail-safe OFF`) terpasang benar. | Diff kode `Sebelum vs Sesudah Patch` tersimpan dan lolos validasi struktur. |
| **SC-23** | Uji Kasus Batas `9 s` vs `10 s`, Data Invalid & Pemulihan | Menguji kode hasil patch pada kasus kritis: `30 @ 9s → ON`, `30 @ 10s → OFF (KEDALUWARSA)`, `120 @ 0s → OFF (INVALID)`, `waktu_data=2 > now=1 → OFF (INVALID)`, dan paket segar `32 @ t=11s → ON (VALID)`. | Seluruh 5 kasus gangguan & pemulihan lulus; jika gagal, siswa diarahkan memperbaiki bagian kode yang keliru tanpa mengulang dari lobi. | Log bukti 5 kasus kritis + status pemulihan `PASS`. |
| **SC-24** | Komparasi Sebelum/Sesudah pada Input Identik | Menjalankan skenario gangguan identik secara berdampingan antara kode **Sebelum Patch (Baseline)** dan **Sesudah Patch**, lalu menuliskan 1 kalimat alasan perbaikan logika. | Perbedaan perilaku pada `t = 10 s` (`ON → OFF + peringatan kedaluwarsa`) terbukti jelas dan catatan alasan perubahan terisi. | Kartu bukti komparasi `Before vs After` + catatan alasan revisi siswa tersimpan. |

---

## Misi 6 — Uji Ulang Deterministik, Laporan Rekayasa & Refleksi (`SC-25` – `SC-28`)

| Scene | Judul Scene | Apa yang Siswa Lakukan (Aksi Nyata) | Syarat Lulus Scene | Bukti Hasil Siswa |
|---|---|---|---|---|
| **SC-25** | Batch Uji Ulang Deterministik (14 Kasus + 4 Skenario) | Menekan `Jalankan semua uji` lalu menekan `Ulangi kasus` untuk membuktikan bahwa kode hasil perbaikan memberi hasil dan stempel waktu yang identik 100% pada setiap pengulangan. | 14/14 kasus independen + komparasi ambang + 2 bedeng + gangguan/pemulihan + telemetri lulus identik pada run ulang. | Tabel bukti uji deterministik `PASS` dengan hash/ringkasan konfigurasi sesi. |
| **SC-26** | Penyusunan Laporan Rekayasa & Batas Simulasi | Meninjau isi **Laporan Uji** (diagram 2 alur, hasil instalasi perangkat & konfigurasi IoT, kode hasil edit, tabel uji, diff revisi) dan mengonfirmasi pemahaman pernyataan batas: *"Yang diuji adalah logika simulasi, bukan hasil panen atau perangkat fisik."* | Seluruh bagian laporan terisi dari bukti sesi aktual (tidak kosong/palsu) dan batas simulasi tercantum jelas. | Draf laporan teks/Markdown lengkap siap salin (tanpa data pribadi siswa). |
| **SC-27** | Refleksi Kritis & Peninjauan Rubrik | Menjawab singkat 3 pertanyaan refleksi (mengapa angka `40` menghasilkan dua status berbeda, dampak dasbor putus saat sensor aktif, dan batas pembuktian simulasi) serta melihat rincian rubrik (`Alur 20 • Kode/Objek 35 • Uji 30 • Revisi 15`). | Ketiga refleksi terisi dan ringkasan capaian rubrik tampil transparan. | Jawaban refleksi tersimpan dalam bundel laporan siswa. |
| **SC-28** | Ekspor/Salin Laporan, Reset Eksplisit atau Kembali ke Lobi | Menekan `Salin laporan` (atau menyalin dari kotak teks manual) untuk dikumpulkan ke guru, lalu memilih `Ulangi eksperimen` (reset eksplisit ke kondisi `OFF` setelah konfirmasi) atau `Kembali ke lobi`. | Laporan berhasil disalin; reset hanya menghapus log setelah konfirmasi eksplisit siswa. | Bukti aksi salin berhasil / state reset bersih sesuai pilihan pengguna. |

---

## Status Gerbang CP01 (Menunggu Persetujuan Terpisah Owner)
- **Syarat sebelum persetujuan final CP01:**
  1. Penyerahan dokumen **`MASTER PRODUCTION BLUEPRINT v1.0`** (`BLK-001`) untuk cek keselarasan penuh.
  2. Persetujuan terpisah Owner terhadap struktur **6 Misi & 28 Scene** di atas serta [Asset Register P0/P1/P2](./03_ASSET_REGISTER_P0_P1_P2.md).
