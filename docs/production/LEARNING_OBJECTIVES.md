# Capaian & Tujuan Pembelajaran (`LEARNING_OBJECTIVES.md`) — CP01

- **Acuan Kanonis:** `docs/MASTER_PRODUCTION_BLUEPRINT_v1.0.md` (Bab II & Bab VII)
- **Mata Pelajaran / Target:** Koding dan Kecerdasan Artifisial (KKA) — Fase F SMA/MA (Kelas XII)
- **Model Pembelajaran:** Kombinasi *Problem-Based Learning*, *Project-Based Learning*, *Experiential Learning*, dan *Engineering Design Process* (`3 pertemuan × 2 JP`, mendukung simpan & lanjut progres lokal).

## 1. Rumusan Capaian Pembelajaran (CP)
> Memahami algoritma dan menerapkan pemrograman berorientasi objek, menerapkan *engineering process*, dan mengembangkan aplikasi untuk perangkat IoT atau aplikasi kompleks lainnya.

*(Catatan Bab II §2.1: Cocokkan kembali rumusan ini dengan dokumen CP resmi yang digunakan sekolah sebelum finalisasi identitas pembelajaran.)*

## 2. Sebelas Tujuan Pembelajaran Turunan (TP-01 s.d. TP-11)
1. **TP-01:** Mengidentifikasi masalah dalam sistem penyiraman konvensional (Misi 1: `S03–S05`).
2. **TP-02:** Merancang algoritma berbasis kondisi dan pengulangan (Misi 4: `S14`).
3. **TP-03:** Memahami hubungan *input, process, output,* dan *feedback* (Misi 2: `S06`).
4. **TP-04:** Membedakan sensor, mikrokontroler (ESP32), driver (MOSFET), dan aktuator (pompa DC) (Misi 2: `S07–S09`).
5. **TP-05:** Merancang sistem IoT sederhana (Misi 2–3: `S06–S13`).
6. **TP-06:** Mengonfigurasi komunikasi berbasis pola MQTT *publish/subscribe* (Misi 3: `S11–S13`).
7. **TP-07:** Menerapkan *class, object, attribute, method, encapsulation,* dan *composition* (Misi 4 & 6: `S15–S16`, `S24`).
8. **TP-08:** Mengembangkan program pengendali otomatis (Misi 4: `S16–S18`).
9. **TP-09:** Menguji program dengan berbagai kondisi normal, batas, dan fluktuasi (Misi 4–5: `S16–S20`).
10. **TP-10:** Melakukan *debugging* dan perbaikan sistem terhadap gangguan jaringan dan sensor (Misi 5: `S19–S22`).
11. **TP-11:** Mengomunikasikan hasil pengembangan melalui laporan rekayasa (Misi 6: `S23–S26`).

## 3. Pemetaan Kompetensi → Aktivitas → Bukti
| Kompetensi | Aktivitas Siswa | Bukti Terverifikasi |
|---|---|---|
| Engineering process | Identifikasi masalah → desain → bangun → uji → revisi → evaluasi | Engineering Journal (`S05`, `S25`) |
| Algoritma | Flowchart `IF/ELSE IF/ELSE` dan logika histeresis `35/45` | Artefak flowchart & logika siswa (`S14`, `S16`) |
| OOP | Kelas `SensorKelembapan`, `Pompa`, `PengendaliIrigasi` + objek Bed A (dan Bed B opsional) | Source code JavaScript + hasil test runner (`S15–S17`, `S24`) |
| IoT | Konfigurasi `device_id`, broker, publish/subscribe MQTT 2 s, & Dashboard Builder | MQTT Communication Log & IoT Config Report (`S11–S13`) |
| Problem solving | Fault injection (jaringan 6 s, sensor timeout 10 s, fault latch) & debugging | Riwayat revisi kode & bukti tes gagal/berhasil (`S19–S22`) |
| Evaluasi | Perbandingan simulasi manual vs otomatis kondisi awal identik | Laporan Rekayasa akhir (`S23`, `S25`) |
