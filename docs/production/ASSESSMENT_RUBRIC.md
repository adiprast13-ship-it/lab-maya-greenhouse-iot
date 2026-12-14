# Rubrik Penilaian Kanonis (`ASSESSMENT_RUBRIC.md`) — CP01

- **Acuan Kanonis:** `docs/MASTER_PRODUCTION_BLUEPRINT_v1.0.md` (Bab VII)
- **Ketuntasan Usulan Awal:** **75 poin** **DAN** seluruh *critical functional tests* lulus.
- **Aturan Integritas Nilai:**
  1. Nilai otomatis dan nilai yang membutuhkan **review guru** (`REVIEW_REQUIRED`) wajib ditampilkan terpisah.
  2. Dilarang menampilkan nilai final seolah-olah jawaban reflektif sudah dinilai bila review guru belum dilakukan.
  3. Penggunaan *hint* dan pengulangan tidak boleh otomatis mengurangi nilai tanpa kebijakan penilaian yang disetujui Owner.
  4. Tantangan opsional **Bed B (`S24`)** tidak boleh mengubah skor inti atau menghalangi kelulusan Bed A.

## Rekap Bobot 6 Misi (Total = 100 Poin)

| Misi | Fokus Penilaian | Komponen & Poin | Jenis Penilaian | Subtotal |
|---|---|---|---|---:|
| **Misi 1** | Identifikasi Masalah (`S03–S05`) | Praktik manual (`4`), Observasi terstruktur tanpa esai (`3`), Analisis kelemahan & kebutuhan otomatisasi terstruktur (`3`) *(Owner Approval `2026-12-13`: seluruh isian esai tertulis S05 diganti pilihan terstruktur otomatis)* | Otomatis berbasis bukti praktik & pilihan terstruktur (`10`) | **10** |
| **Misi 2** | Perancangan & Perakitan (`S06–S10`) | Arsitektur (`4`), Pemilihan & pemasangan komponen (`5`), Wiring (`5`), Kalibrasi sensor (`3`), Pengujian perangkat (`3`) | Otomatis berbasis validator hardware/wiring | **20** |
| **Misi 3** | Konfigurasi IoT (`S11–S13`) | Konfigurasi jaringan (`4`), MQTT publish & subscribe (`5`), Dashboard Builder (`3`), Perbaikan kesalahan topik (`3`) | Otomatis berbasis broker virtual & log MQTT | **15** |
| **Misi 4** | Algoritma & OOP (`S14–S18`) | Flowchart (`6`), Implementasi OOP 3 kelas (`8`), Logika pengendali (`8`), Histeresis & pengujian `T01–T10` + hidden (`8`) | Otomatis berbasis sandbox JS runtime & test runner | **30** |
| **Misi 5** | Testing & Debugging (`S19–S22`) | Gangguan jaringan 6 s (`5`), Penanganan timeout sensor 10 s (`7`), Debugging & retest (`5`), Pemulihan terkunci (`3`) | Otomatis (`17`) + Review Guru penjelasan fluktuasi/kesimpulan (`3`) | **20** |
| **Misi 6** | Evaluasi (`S23–S27`) | Perbandingan data manual vs otomatis (`3`), Kesimpulan berbasis data (`2`) | Otomatis cek kelengkapan data (`3`) + Review Guru kesimpulan (`2`) | **5** |
| **TOTAL** | | | **Otomatis Terverifikasi + Review Guru Terpisah** | **100** |
