# Storyboard Produksi Lengkap — 6 Misi & 28 Scene (`SC-01` s.d. `SC-28`)

- **Status:** `DRAFT v1.0 — MENUNGGU APPROVAL GATE CP01` (disusun dari kurikulum KKA XII `Materi_Greenhouse_IoT_Sekolah.md`, `STORYBOARD.md` S01–S09, `qa/fixtures.json`, dan `01_NASKAH_DUBBING_ADI.md`; akan diselaraskan kembali bila dokumen `MASTER PRODUCTION BLUEPRINT v1.0` diserahkan Owner).
- **Target Kurikulum:** KKA SMA/MA Kelas XII, Fase F, Elemen Algoritma Pemrograman (BSKAP 2025 hlm. 16 & 47).
- **Durasi Sesi Belajar:** 20–30 menit (interaktif berbasis aksi siswa; hanya transisi yang berdurasi tetap).
- **Batas Simulasi:** Indeks `0–100` adalah indeks latihan (bukan persen kadar air volumetrik tanah); `35/45` dan `10 s` bukan rekomendasi budidaya melon nyata.

---

## Ringkasan Arsitektur 6 Misi (Total: 28 Scene)

| Misi | Judul Misi | Rentang Scene | Jumlah | Pemetaan Starter v0.1 | Status Baseline (`fc4689d`) |
|---|---|---|---:|---|---|
| **Misi 1** | Orientasi & Eksplorasi Sistem IoT | `SC-01` – `SC-05` | 5 | S01, S02, S03, S04 | **Terimplementasi & PASS** |
| **Misi 2** | Rancang Algoritma: Satu Ambang vs Histeresis Dua Ambang | `SC-06` – `SC-10` | 5 | S05, S06 (bagian 1) | Belum (Menunggu Gate CP01/CP02) |
| **Misi 3** | OOP: Kelas `PengendaliIrigasi` & Dua Instans Bedeng | `SC-11` – `SC-14` | 4 | S06 (bagian 2) | Belum (Menunggu Gate CP01/CP02) |
| **Misi 4** | Diagnosis Gangguan: Sensor Putus vs Dasbor Offline | `SC-15` – `SC-19` | 5 | S07 | Belum (Menunggu Gate CP01/CP02) |
| **Misi 5** | Rekayasa Patch Validasi & Uji Deterministik | `SC-20` – `SC-24` | 5 | S08 | Belum (Menunggu Gate CP01/CP02) |
| **Misi 6** | Laporan Rekayasa, Refleksi & Evaluasi Kelas | `SC-25` – `SC-28` | 4 | S09 | Belum (Menunggu Gate CP01/CP02) |
| **Total** | | `SC-01` – `SC-28` | **28** | S01 – S09 | 5/28 siap di pilot; 23/28 terkunci menunggu gate |

---

## Misi 1 — Orientasi & Eksplorasi Sistem IoT (`SC-01` – `SC-05`)
*Tujuan Belajar (TP-1):* Siswa mengenali komponen greenhouse IoT dan membedakan **alur kendali** (`Sensor → Pengendali → Pompa`) dari **alur pemantauan** (`Pengendali → Jaringan → Dasbor`).

| Scene | Judul Scene | Kamera & Visual | Interaksi Siswa & State | Copy UI / Cue Audio | Kriteria Lulus (QA) |
|---|---|---|---|---|---|
| **SC-01** | Sampul Hero 16:9 | Render hero 16:9 di desktop; poster tanpa teks + judul HTML di mobile `360px` | Fokus keyboard pertama di tombol HTML `BUKA LAB`; klik/tap/`Enter` → `SC-02` | `GREENHOUSE IoT SEKOLAH`; `LAB MAYA • KKA XII`; `BUKA LAB`. Audio: hening (0 autoplay) | P01: Fokus awal benar, tanpa judul ganda pembaca layar, bebas gulir horizontal |
| **SC-02** | Lobi Diorama Kaca Transparan | Kamera `lobby` 3/4 (`[8,5,11]`), 2 bedeng + 6 rambatan melon samar di balik kaca teal; tombol `START` merah glassy di bawah | Status `Memuat greenhouse…` saat init; toggle `Gerak Rendah`, `Tampilan 2D`, `Suara`; tekan `START` (idempoten) | `START`, `Gunakan tampilan 2D`; VO opsional `VO_02_lobi.wav` hanya setelah suara aktif | P02: `START` selalu di bawah diorama, fallback WebGL-off tidak menggantung |
| **SC-03** | Transisi Warp Melewati Pintu | Pintu 2 daun membuka `>=80°` sebelum `z<=0`; warp 1,55 s garis tepi tanpa flash putih; berhenti di `interior_stop` | Double-tap `START` diabaikan; tombol `Lewati animasi`; mode gerak rendah = potong 160 ms tanpa warp | `Masuk greenhouse…`, `Lewati animasi`; SFX `click` + `warp_accent` (tanpa VO, sunyi di reduced motion) | P03 & P04: `badCrossings=0`, fokus otomatis ke `#mission-heading` |
| **SC-04** | Inspeksi 4 Komponen di Lorong | Kamera diam di lorong; 4 hotspot 3D/2D (`Sensor A`, `Pengendali`, `Pompa`, `Dasbor`) + bar tombol keyboard | Siswa memilih keempat komponen; tiap klik menampilkan definisi & menyorot simpul diagram alur | `Temukan Sensor A & Alur Data`; VO opsional `VO_04A_masuk.wav` | P06: 4/4 dapat diakses lewat touch & Tab/Enter, pin mobile 360px tidak tumpang tindih |
| **SC-05** | Kuis Pemetaan Dua Alur | Diagram ringkasan alur kendali vs alur pantau + 3 pilihan jawaban | Terbuka setelah 4/4 ditinjau; salah → petunjuk tanpa reset eksplorasi; benar → kunci Misi 1 tuntas | `Uji Pemahaman Dua Alur`; VO opsional `VO_04B_alur.wav` | P06: Jawaban salah tidak mereset progres; benar membuka Misi 2 (pada pilot berhenti di akhir pilot) |

---

## Misi 2 — Rancang Algoritma: Satu Ambang vs Histeresis Dua Ambang (`SC-06` – `SC-10`)
*Tujuan Belajar (TP-2 awal):* Siswa memahami masalah *chattering* pada satu ambang dan menyusun logika dua ambang (`<35 ON`, `≥45 OFF`, `35–<45 TETAP`).

| Scene | Judul Scene | Kamera & Visual | Interaksi Siswa & State | Copy UI / Cue Audio | Kriteria Lulus (QA) |
|---|---|---|---|---|---|
| **SC-06** | Masalah Osilasi Dekat Batas | Kamera `aisle_bed_a` menyorot Bedeng A & indikator pompa | Pengantar kasus nilai media berfluktuasi di sekitar angka `35` (`34, 36, 34, 36, 45`) | `Kenapa pompa menyala-mati terus?`; VO opsional `VO_05_aturan.wav` | Teks & ikon status terbaca tanpa bergantung warna |
| **SC-07** | Prediksi Satu Ambang | Panel prediksi deret 5 sampel (`34, 36, 34, 36, 45`) berangkat dari `OFF` | Siswa memprediksi status pompa sebelum simulasi dijalankan | `Prediksi aturan 1 ambang (<35 ON)` | Prediksi tersimpan untuk dibandingkan dengan hasil aktual |
| **SC-08** | Simulasi Satu Ambang | Animasi aliran pipa ON/OFF hanya saat pompa aktif; log langkah demi langkah | Siswa menjalankan langkah per langkah (`ON, OFF, ON, OFF, OFF`) dan melihat frekuensi switching | `Hasil 1 ambang: 4 kali pindah status!` | Cocok `fixtures.json -> thresholdComparison.single` |
| **SC-09** | Rakit Aturan Dua Ambang (Histeresis) | Panel blok/templat kondisi Python (`<35 ON`, `>=45 OFF`, tengah `tetap`) | Siswa mengisi/memilih ambang bawah, ambang atas, dan aksi zona tengah (tidak hanya menonton) | `Rakit aturan dua ambang` + cuplikan Python sinkron | Validasi aturan lengkap sebelum tombol `Jalankan uji` aktif |
| **SC-10** | Komparasi Dua Ambang vs Satu Ambang | Kartu perbandingan sejajar deret identik `34, 36, 34, 36, 45` | Siswa menjalankan uji dan membandingkan `ON, ON, ON, ON, OFF` terhadap satu ambang | `Di antara 35 hingga <45, status sebelumnya dipertahankan.` | Cocok `fixtures.json -> thresholdComparison.dual` |

---

## Misi 3 — Pemrograman Berorientasi Objek: Dua Instans Bedeng (`SC-11` – `SC-14`)
*Tujuan Belajar (TP-2 inti):* Siswa menerapkan konsep kelas dan objek (`PengendaliIrigasi`) dengan dua instans independen (`bedeng_a`, `bedeng_b`).

| Scene | Judul Scene | Kamera & Visual | Interaksi Siswa & State | Copy UI / Cue Audio | Kriteria Lulus (QA) |
|---|---|---|---|---|---|
| **SC-11** | Anatomi Kelas `PengendaliIrigasi` | Fokus pada unit `Pengendali` + kartu cetak biru kelas Python | Siswa mencocokkan bagian kelas: atribut `self.pompa` dan metode `evaluasi()` | `Satu kelas, banyak objek pengendali` | Pemetaan atribut vs metode lulus validasi |
| **SC-12** | Instansiasi Bedeng A & Bedeng B | Kamera `aisle_dual_beds` memperlihatkan Bedeng A (kiri) dan Bedeng B (kanan) | Tab `Bedeng A` dan `Bedeng B` menampilkan objek & atribut `pompa` masing-masing | `bedeng_a = PengendaliIrigasi()`, `bedeng_b = PengendaliIrigasi()`; VO `VO_06_dua_bedeng.wav` | Perubahan state di Bedeng A tidak pernah mengubah Bedeng B |
| **SC-13** | Prediksi Kontras Zona Tengah (`40`) | Sorot angka `40` identik di A (`prior=ON`) dan B (`prior=OFF`) | Siswa memprediksi status akhir A dan B sebelum eksekusi | `Sama-sama 40 — apakah hasilnya sama?` | Memvalidasi pemahaman state historis tiap objek |
| **SC-14** | Uji Isolasi 5 Langkah Antar Bedeng | Tabel & pipa Bedeng A/B berjalan berurutan (`A:30, B:40, A:40, B:34, A:45`) | Siswa mengeksekusi tiap langkah (`Langkah berikutnya`) dan memeriksa log independen | `Bukti isolasi state dua objek` | Cocok persis `fixtures.json -> beds` (5 baris) |

---

## Misi 4 — Diagnosis Gangguan: Sensor Putus vs Dasbor Offline (`SC-15` – `SC-19`)
*Tujuan Belajar (TP-3):* Siswa menguji gangguan input & komunikasi serta membedakan **sensor berhenti mengirim** dari **dasbor terputus jaringan**.

| Scene | Judul Scene | Kamera & Visual | Interaksi Siswa & State | Copy UI / Cue Audio | Kriteria Lulus (QA) |
|---|---|---|---|---|---|
| **SC-15** | Kondisi Awal Normal (`t=0s`) | Bedeng A indeks `30`, Pompa `ON`, Dasbor `ONLINE`; dua panel jelas terpisah (`Lokal` vs `Jarak Jauh`) | Siswa memverifikasi data awal sinkron antara pengendali lokal dan dasbor | `Indeks: 30 • Umur: 0 s • Pompa: ON` | Panel lokal dan dasbor jarak jauh terpisah tegas |
| **SC-16** | Kasus A — Hentikan Data Sensor (Baseline) | Tombol kontrol `Hentikan data sensor` + loncat waktu simulasi (`0 s → 9 s → 10 s`) tanpa menunggu nyata | Siswa melihat pompa baseline tetap `ON` pada `t=10s` meski tidak ada paket baru | `Hentikan data sensor`; VO `VO_07A_sensor.wav` | Cocok `fixtures.json -> silence.steps[].baseline` (`true` di `t=10s`) |
| **SC-17** | Refleksi Kritis Umur Data | Simulasi dijeda otomatis pada `t=10s` dengan sorotan stempel waktu `0 s` | Siswa menjawab pertanyaan refleksi mengapa angka `30` berbahaya jika sudah kedaluwarsa | `Angkanya masih 30, tapi kapan angka itu diukur?` | Siswa memilih kebutuhan validasi umur data sebelum lanjut |
| **SC-18** | Kasus B — Putus Koneksi Dasbor | Tombol kontrol terpisah `Putus dasbor`; sensor mengirim nilai baru `46` pada `t=2s` | Pompa lokal berubah `OFF`, sedangkan dasbor menampilkan `OFFLINE · DATA TERAKHIR (30, ON)` | `Putus dasbor`, `OFFLINE · DATA TERAKHIR`; VO `VO_07B_dasbor.wav` | Cocok `fixtures.json -> telemetryOnly.disconnected` |
| **SC-19** | Pemulihan Dasbor & Pengayaan MQTT | Dasbor tersambung kembali (`t=3s`) memperbarui snapshot `(46, OFF)` + kartu pengayaan topik MQTT | Siswa merangkum perbedaan gangguan sensor vs gangguan dasbor | `Sensor putus ≠ Dasbor offline` | Cocok `fixtures.json -> telemetryOnly.freshSnapshotAfterReconnect` |

---

## Misi 5 — Rekayasa Patch Validasi & Uji Deterministik (`SC-20` – `SC-24`)
*Tujuan Belajar (TP-4):* Siswa menyisipkan validasi data sebelum aturan irigasi, menguji kasus batas & invalid, lalu membandingkan hasil sebelum/sesudah secara deterministik.

| Scene | Judul Scene | Kamera & Visual | Interaksi Siswa & State | Copy UI / Cue Audio | Kriteria Lulus (QA) |
|---|---|---|---|---|---|
| **SC-20** | Rakit Urutan Guard Validasi | Panel editor/blok urutan pemeriksaan: (1) `no_data`, (2) `invalid`, (3) `stale >= 10s`, baru (4) aturan `35/45` | Siswa menempatkan blok validasi **sebelum** cabang ambang irigasi | `Periksa data sebelum memutuskan`; VO `VO_08_patch.wav` | Menolak jika validasi diletakkan sesudah aturan ambang |
| **SC-21** | Uji Kasus Batas & Data Invalid | Kartu uji interaktif: `null`, `120`, `waktu_data=2 > now=1`, `30 @ 9s` vs `30 @ 10s` | Siswa menjalankan tiap kasus dan mengamati status `OFF + alasan spesifik` | Label non-warna: `BELUM ADA DATA`, `INVALID`, `KEDALUWARSA` | Cocok `fixtures.json -> independent` (kasus batas & invalid) |
| **SC-22** | Komparasi Sebelum vs Sesudah Patch | Panel sejajar `Sebelum (Baseline)` vs `Sesudah (Patched)` pada input silence identik | Siswa menjalankan ulang input gangguan yang sama; `t=10s` berubah dari `ON` → `OFF (kedaluwarsa)` | `Sebelum / Sesudah` pada input identik | Cocok `fixtures.json -> silence.steps[].patched` |
| **SC-23** | Uji Pemulihan Sensor | Sensor mengirim paket segar `32` pada `t=11s` | Pengendali memverifikasi umur `0 s`, status kembali `VALID`, pompa menyala kembali `ON` | `Data baru 32 (umur 0 s) → Pompa ON` | Cocok `fixtures.json -> silence.steps[3]` & `independent[13]` |
| **SC-24** | Batch Run 14 Kasus & Uji Ulang Deterministik | Panel `Jalankan semua uji` + `Ulangi kasus` menampilkan 14/14 baris hasil | Siswa mengeksekusi batch penuh & mengulang uji; hasil dan waktu simulasi identik 100% | `14/14 kasus lulus deterministik` | B01: 14/14 lulus identik saat diulang dari kondisi awal |

---

## Misi 6 — Laporan Rekayasa, Refleksi & Evaluasi Kelas (`SC-25` – `SC-28`)
*Tujuan Belajar (Penutup & Asesmen):* Siswa menyusun bukti rekayasa (rubrik 20/35/30/15), menyatakan batas simulasi secara jujur, dan mengekspor/menyalin laporan.

| Scene | Judul Scene | Kamera & Visual | Interaksi Siswa & State | Copy UI / Cue Audio | Kriteria Lulus (QA) |
|---|---|---|---|---|---|
| **SC-25** | Ringkasan Laporan Uji | Kamera `overview_report` diam di dalam greenhouse; panel **Laporan Uji** dominan | Menampilkan diagram dua alur, konfigurasi ambang, ringkasan 14 kasus, dan komparasi sebelum/sesudah | `Laporan Uji`; VO opsional `VO_09_laporan.wav` | Semua data aktual berasal dari sesi simulasi (tanpa hardcode palsu) |
| **SC-26** | Catatan Revisi & Pernyataan Batas | Kolom catatan satu perubahan + kotak batas simulasi yang tidak dapat dihapus | Siswa menuliskan 1 alasan perubahan logika; batas simulasi tampil wajib | `Yang diuji adalah logika simulasi, bukan hasil panen atau perangkat fisik.` | Laporan menyertakan revisi & alasan siswa |
| **SC-27** | Refleksi Kritis & Rubrik | 3 pertanyaan refleksi guru + ringkasan rubrik usulan (`Alur 20 • Kode/Objek 35 • Uji 30 • Revisi 15`) | Siswa meninjau pertanyaan refleksi (*"Kenapa angka 40 bisa memberi dua keputusan?"*) | Rubrik transparan & bebas data pribadi siswa | Tanpa penyimpanan data siswa eksternal / tanpa login |
| **SC-28** | Salin Laporan, Reset Eksplisit & Kembali ke Lobi | Tombol `Salin laporan` (plus area teks manual), `Ulangi eksperimen`, dan `Kembali ke lobi` | Salin ke clipboard/manual; reset hanya menghapus log & mengembalikan `OFF` setelah konfirmasi eksplisit | `Salin laporan`, `Ulangi eksperimen`, `Kembali ke lobi` | B02: Laporan dapat disalin manual & reset aman secara eksplisit |

---

## Keputusan yang Dibutuhkan di Gate CP01
1. Mohon Owner mengunggah atau menempelkan **`MASTER PRODUCTION BLUEPRINT v1.0`** agar pemetaan 6 misi / 28 scene di atas dapat diselaraskan 100% dengan nama misi dan batas scene pada dokumen Blueprint.
2. Konfirmasi apakah urutan 6 misi / 28 scene ini disetujui sebagai kontrak produksi resmi sebelum implementasi kode Misi 2–6 dimulai.
