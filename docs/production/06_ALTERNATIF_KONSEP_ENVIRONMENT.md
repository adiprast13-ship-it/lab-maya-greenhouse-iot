# 3 Alternatif Konsep Visual Environment — Persiapan Gate CP02

Dokumen ini menyajikan **tiga alternatif konsep visual environment** untuk Master Greenhouse beserta papan konsep visual nyata (`1280×720` PNG) yang dirender secara lokal (**Rp0**) memakai geometri orisinal `DENAH_3D.json` agar Owner dapat memilih satu arah visual sebelum produksi aset final atau dasbor dimulai.

> [!IMPORTANT]
> **Keputusan Gate CP02 dibutuhkan:** Mohon Owner memilih **Opsi A**, **Opsi B**, atau **Opsi C** (atau memberi catatan kombinasi) sebelum produksi aset P0/P1 final dilanjutkan.

---

## Ringkasan Perbandingan 3 Alternatif

| Kriteria | Opsi A: **Teal Glass Lab** *(Rekomendasi)* | Opsi B: **Daylight Agritech Conservatory** | Opsi C: **Cyber-Botanical Blueprint Studio** |
|---|---|---|---|
| **Suasana / Mood** | Diorama kaca tembus pandang gelap-hangat (evolusi *Bungalow Bay* + palet Starter v0.1) | Greenhouse sekolah pagi hari yang terang, segar, dan naturalistis | Studio teknis IoT kontras tinggi dengan garis sinyal telemetri & kendali menonjol |
| **Latar & Kaca** | Latar `#091A1E`, Kaca `#76D5CB`, Rangka `#26343A`, Cahaya dalam `#FFE1A8` | Latar `#D8ECE9` → `#B5D6D2`, Kaca `#FFFFFF` / `#79C2B8`, Rangka `#3B5056`, Matahari `#FFF7DE` | Latar `#06111F`, Grid `#12344D`, Kaca `#38BDF8`, Rangka `#182330`, Aksen `#F59E0B` & `#22D3EE` |
| **Tombol START** | Merah glassy `#B91C2E` teks `#FFFFFF` (kontras sangat tinggi di latar gelap) | Merah glassy `#B91C2E` teks `#FFFFFF` (berdiri kuat di latar kabut pagi) | Merah glassy `#B91C2E` teks `#FFFFFF` (kontras tajam di latar biru malam) |
| **Keterbacaan Proyektor Kelas & HP 360px** | **Sangat Tinggi** (kontras teks `#F7FAFA` di `#091A1E` > 15:1, siluet melon langsung terbaca) | **Tinggi di ruang terang**, tetapi panel HUD wajib diberi alas gelap/buram agar angka & tombol tetap >= 4.5:1 | **Sangat Tinggi** untuk alur data IoT; sedikit lebih teknis/gelap bagi siswa yang mengharapkan nuansa tanaman alami |
| **Biaya Migrasi dari Baseline `fc4689d`** | **Minimal** (hanya pemolesan pencahayaan, dedaunan, & render ulang sampul/poster) | **Sedang** (ubah tema terang CSS + uji ulang kontras WCAG semua panel & badge status) | **Rendah–Sedang** (ubah token warna + tambah garis grid & jalur sinyal 2 warna) |
| **Papan Konsep Visual** | `concepts/concept_A_teal_glass_lab.png` | `concepts/concept_B_daylight_conservatory.png` | `concepts/concept_C_cyber_botanical.png` |

---

## Detail Konsep Visual

### Opsi A — *Teal Glass Lab* (Deep Botanical Dusk — Rekomendasi Baseline)
![Konsep A — Teal Glass Lab](./concepts/concept_A_teal_glass_lab.png)
- **Arah Seni:** Mempertahankan identitas asli Starter v0.1 (`#091A1E` + kaca teal `#76D5CB` + cahaya hangat `#FFE1A8` di interior) sambil memperhalus kedalaman alas diorama, siluet 6 rambatan melon, dan kejelasan 4 komponen IoT di dalam lorong.
- **Alasan Rekomendasi:** Konsisten 100% dengan `STORYBOARD.md`, `DENAH_3D.json`, dan `PAPAN_VISUAL_PEMBUKA.png`; kontras tinggi untuk aksesibilitas; waktu eksekusi paling cepat menuju Misi 2–6.

### Opsi B — *Daylight Agritech Conservatory* (Greenhouse Pagi Sekolah)
![Konsep B — Daylight Agritech Conservatory](./concepts/concept_B_daylight_conservatory.png)
- **Arah Seni:** Pencahayaan matahari pagi yang lembut (`#FFF7DE`) menembus kaca bening berangka aluminium abu-slate (`#3B5056`) di atas kabut taman pagi (`#D8ECE9`), membuat daun hijau melon (`#4A9A4E`) dan tanah bedeng terasa akrab seperti proyek sekolah nyata.
- **Catatan Teknis:** Karena latar terang, semua kartu data, hotspot pin, dan label status (`ON`, `OFF`, `KEDALUWARSA`, `OFFLINE`) tetap memakai kartu kaca gelap-semi-buram (`rgba(11, 31, 36, 0.90)`) supaya tidak kehilangan kontras pada layar proyektor maupun ponsel di luar ruangan.

### Opsi C — *Cyber-Botanical Blueprint Studio* (IoT Schematic Contrast)
![Konsep C — Cyber-Botanical Blueprint Studio](./concepts/concept_C_cyber_botanical.png)
- **Arah Seni:** Lantai bergaris grid presisi halus di atas latar biru malam teknis (`#06111F`), kaca biru-es transparan (`#38BDF8`), dengan jalur sinyal **Kendali** (amber `#F59E0B`) dan **Pemantauan** (cyan `#22D3EE`) divisualisasikan kontras terhadap tanaman melon organik.
- **Catatan Teknis:** Paling kuat menonjolkan konsep pembelajaran KKA XII (*Algoritma & IoT* — pemisahan dua alur kendali vs telemetri) tanpa kehilangan konteks kebun melon.
