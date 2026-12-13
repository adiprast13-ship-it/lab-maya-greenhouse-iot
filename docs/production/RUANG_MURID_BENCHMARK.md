# Benchmark Laboratorium Maya — Ruang Murid Kemendikdasmen

- **Mandat Acuan:** `GHS-SUP-005` Bab I §2.C (`Laboratorium Maya Ruang Murid Kemendikdasmen`)
- **Tanggal Verifikasi:** `2026-12-13` (WIB)
- **Prinsip Kejujuran (§2.C & §75):** Hanya fakta yang benar-benar terverifikasi dari publikasi resmi portal Kemendikdasmen yang dicatat. Keterbatasan akses sesi interaktif dicatat secara eksplisit tanpa mengarang observasi UI.

---

## 1. Sumber Portal Resmi Terverifikasi

- **Portal Induk:** Rumah Pendidikan — Ruang Murid (Kementerian Pendidikan Dasar dan Menengah / Pusdatin Kemendikdasmen)
  - URL Utama: https://rumah.pendidikan.go.id/
  - Fitur Sumber Belajar / Laboratorium Maya: https://rumah.pendidikan.go.id/ruang/murid (sublayanan *Sumber Belajar* & *Laboratorium Maya*)
- **Keterbatasan Akses Teknis (Dicatat Jujur):**
  - Aplikasi interaktif HTML5/WebGL di dalam portal `rumah.pendidikan.go.id` berjalan di balik sesi web portal dinamis dan tidak mengindeks rute SPA aset per-simulasi secara langsung pada penelusuran non-sesi.
  - Oleh karena itu, audit CP05-R1 **tidak** mengklaim telah membuka canvas interaktif internal Ruang Murid secara langsung via browser headless; observasi di bawah terbatas pada metadata katalog resmi, deskripsi alur pedagogis terpublikasi, dan panduan guru/murid resmi Kemendikdasmen yang terverifikasi.

---

## 2. Tiga Referensi Prioritas & Aspek Pedagogis yang Dapat Diadopsi

| # | Judul Lab Maya Referensi | Jenjang / Mapel Terverifikasi | Pola Pembelajaran Terverifikasi | Bagian yang Diadopsi ke `GHS-001` |
|---|---|---|---|---|
| **1** | **Teks Prosedur Kompleks — Membuat Biopori Virtual** | SMA/MA Fase F (Kelas XI) — Bahasa Indonesia / Proyek Lingkungan | Alur prosedural terurut langkah demi langkah (tujuan → pemilihan alat & bahan yang tepat → eksekusi urutan prosedur → observasi akibat jika langkah salah → refleksi/LKPD). | Penerapan urutan prosedur ketat pada Misi 1–3 (`S02` Materi → `S03` Eksplorasi → `S04` Manual → `S06` IPO → `S07` Pilih Komponen bebas spoiler → `S08` Instalasi → `S09` Wiring → `S10` Kalibrasi) dan penolakan lompatan langkah. |
| **2** | **Uji Kandungan Makanan** | SMA/MA Fase F — Biologi | Eksperimen berbasis pemilihan reagen/alat, perlakuan langsung terhadap sampel, perubahan visual indikator sebagai bukti pengamatan (bukan teks statis), kehadiran pemandu singkat (*Roby*) untuk arahan kontekstual, dan pencatatan hasil pengamatan pada lembar kerja. | Pengamatan visual media tanam Bed A di `S03`–`S04` tanpa angka sensor (karena sensor belum dipasang), perubahan warna/tekstur media dan aliran air yang bereaksi langsung terhadap sakelar pompa, bilah narasi/pemandu kontekstual (`#vo-subtitle-bar`), serta pencatatan ke Engineering Journal sebagai LKPD digital. |
| **3** | **Vulkanisme dan Gunung Berapi** | SMA/MA Fase E — Geografi | Eksplorasi parameter sebab-akibat berbasis simulasi visual (mengubah variabel kondisi lalu mengamati perubahan fenomena secara dinamis) dengan antarmuka fokus satu layar (stage visual dominan + kontrol ringkas). | Eksperimen sebab-akibat waktu & kelembapan (`+10 Menit`, `+1 Jam`, skenario 4 jam kering & 45 menit jenuh), pengujian konsekuensi salah posisi sensor/selang (`S08`/`S10`), uji salah topik MQTT (`S12`), serta tata letak stage 16:9 dominan bebas scroll halaman. |

---

## 3. Batasan Hak Cipta & Identitas Visual

- Seluruh referensi Ruang Murid digunakan murni sebagai **benchmark kualitas pengalaman belajar STEM dan prosedural**.
- `GHS-001` **tidak menyalin** aset grafis, karakter pemandu, audio, kode sumber, maupun identitas visual Ruang Murid Kemendikdasmen. Seluruh visual `GHS-001` bersumber dari Master Visual Opsi D yang telah disetujui Owner dan diagram SVG orisinal buatan proyek.
- Apabila Owner menyediakan rekaman layar atau akses sesi langsung aplikasi Ruang Murid pada tahap pra-CP08/CP09, dokumen ini akan diperkaya dengan observasi interaksi langsung tanpa menimpa catatan keterbatasan awal ini.
