# Rekomendasi Produksi Aset Final (`CP09`) — Pasca Vertical Slice Bed A (`CP08`)

- **Checkpoint Asal:** `CP08` — Vertical Slice Acceptance (`1b2af99`, `app v0.8.0`)
- **Mandat Acuan:** `GHS-SUP-005` Bab X §40 & Bab XI §41–§44; Blueprint v1.0 Bab IX & Bab XIV (`CP09`)
- **Master Visual Terkunci:** **Opsi D — Bright School Practical Greenhouse** (`CP02 APPROVED_LOCKED 2026-12-08`)
- **Batasan Biaya:** **Rp0** (100% alat lokal: Three.js PBR renderer, Canvas/SVG prosedural, ImageMagick/Sharp/WebP, lisensi Original/CC0 terverifikasi)
- **Status `CP09` Saat Ini:** **`LOCKED`** — Dokumen ini adalah rekomendasi persiapan yang menunggu persetujuan Owner pada Gate `CP08` sebelum produksi aset dimulai.

---

## 1. Inventaris Aset Aktif Saat Ini (`app/public/assets/` pada `1b2af99`)

Dari hasil audit berkas aktual pada `1b2af99`, aplikasi standalone `Smart_Greenhouse_IoT_Premium_Offline.html` saat ini berukuran **`2.59 MB`** (`Smart_Greenhouse_IoT_Premium_Offline.zip = 1.46 MB`) dengan komposisi aset:

| Kelompok Aset | Jumlah Berkas | Total Ukuran Disk | Kondisi Aktual di Vertical Slice (`CP08`) | Penilaian Kualitas Visual |
|---|---:|---:|---|---|
| **Master Visual 3D/2D Opsi D (`bg_*_v002.webp`)** | `3` | `507 KB` | Aktif tertanam (Cover `S00`, Fallback 2D exterior/interior/closeup) | **BAIK — PERTAHANKAN** (sudah selaras Master Lock Opsi D) |
| **Aset Item Studio 3D PBR (`items/item_*.webp`)** | `16` | `283 KB` | Aktif tertanam (Materi `MAT-01..MAT-18`, `S03`, `S06`, `S07`, `S08`, `S15`) | **BAIK — PERTAHANKAN & SEMPURNAKAN MINOR** (jernih, konsisten pencahayaan studio PBR, 0 placeholder) |
| **Dunia 3D Interaktif Three.js (`GreenhouseScene.js`)** | Prosedural | Bagian JS (`262.15 kB` gzip) | Aktif di `S03`, `S04`, `S05`, `S08`, `S10`, `S17` (Bed A/B, 6 tanaman melon, pintu kaca pivot, tangki, pompa, selang, sensor, panel kontrol) | **BAIK — LAYAK DIPOLES DETAIL P0/P1** (tanaman, daun, tekstur media kering/lembap/basah, efek tetesan drip emitter & LED indikator) |
| **Audio CC0 (`click`, `warp`, `bgm`)** | `3` | `1.37 MB` (`68 KB` tertanam di HTML) | 2 SFX tertanam base64; BGM hanya di mode HTTP (`CP10` masih terkunci) | **PERTAHANKAN** (ekspansi SFX & 46 VO Owner masuk `CP10`, bukan `CP09`) |

---

## 2. Rekomendasi Aset Prioritas untuk `CP09` (Gap Nyata vs Blueprint v1.0)

Berdasarkan perbandingan hasil inspeksi visual seluruh 21 tangkapan layar `CP08` terhadap `docs/production/03_ASSET_REGISTER_P0_P1_P2.md`, **tidak diperlukan rebuild besar-besaran** karena fondasi Opsi D + 16 item PBR sudah kuat. Produksi `CP09` direkomendasikan difokuskan secara efisien pada **4 paket bernilai pedagogis tertinggi**:

### Paket A — Karakter Petugas Pendamping (`CHR-001`, `CHR-002` — P1)
- **Gap Aktual:** Saat ini briefing & narasi hanya berupa bilah subtitel teks tanpa avatar petugas greenhouse dewasa Indonesia seperti yang direncanakan pada Blueprint (`CHR-001` & 4 ekspresi `CHR-002`: *neutral, explaining, concerned, approving*).
- **Rekomendasi Rp0:** Buat 4 potret ilustrasi vektor/semi-realistis berlatar transparan (`WebP` ~15–25 KB/ekspresi, total ≤100 KB) dengan gaya seragam, tampil kompak di samping kartu briefing/subtitel tanpa menutupi panggung 3D maupun memicu scroll vertikal.

### Paket B — Pemolesan Visual 3D & Efek Fisik P0 (`GreenhouseScene.js` + `FX-001..FX-008`)
- **Gap Aktual:** Pada `S04`/`S08`/`S10`/`S17`, bentuk geometri dasar pompa, panel kontrol, kotak sakelar, dan semburan/tetesan drip emitter sudah fungsional, tetapi dapat ditingkatkan agar makin mudah dikenali siswa dari jarak pandang `1366×768`:
  1. **Efek Tetesan Air & Aliran Selang (`FX-001`/`FX-002`):** Partikel tetesan ringan yang terikat ketat ke `irrigation.isFlowing` (langsung mati saat pause/OFF/tangki habis, menghormati `reducedMotion`).
  2. **Tekstur 3 Status Media Tanam (`OBJ-002`/`003`/`004`):** Kontras visual lebih tegas antara media kering retak-pucat, lembap gembur gelap, dan jenuh tergenang pada Bed A (sambil menjaga Bed B terisolasi).
  3. **Indikator LED Status 3D pada Panel Kontrol (`FX-004`/`FX-006`):** LED hijau/kuning/merah + ikon simbol non-warna (`OK / STALE / FAULT`) langsung pada kotak kontrol 3D di dalam greenhouse untuk State 1–4.
  4. **Getaran Halus Pompa (`FX-003`):** Animasi mikro hanya ketika pompa menyala & `reducedMotion === false`.

### Paket C — Aset Latar Stasiun Kerja & Diagram Edukasi P1 (`BG-008`..`BG-011`, `OBJ-018`, `OBJ-019`)
- **Gap Aktual:** Stasiun Workshop (`S07`), Control Room (`S11`–`S13`), dan Testing/Debugging Station (`S16`, `S18`–`S22`) saat ini menggunakan latar gelap gradien bersih.
- **Rekomendasi Rp0:** Tambahkan aksen latar ilustrasi halus ber-opacity rendah atau kartu visual header stasiun (render WebP terkompresi ~40–60 KB/aset) agar transisi ruang antara Greenhouse → Workshop → Control Room → Coding/Debugging Station terasa makin imersif setara Lab Maya HACCP & Coffeepreneur, tanpa mengurangi keterbacaan teks (rasio kontras ≥ 4.5:1 tetap dijaga).

### Paket D — Cleanup Aset & Penguncian Asset License Manifest (`GHS-SUP-005` §42 & §44)
- Audit seluruh berkas di `app/public/assets/` vs `docs/archive/` untuk memastikan **0 aset yatim/duplikat** yang terbawa ke bundel pengguna.
- Lengkapi 14 field `ASSET_REGISTER.json` & buat `ASSET_LICENSE_MANIFEST.md` (menyiapkan prasyarat `CP14`) yang mencatat sumber, metode produksi Rp0, SHA-256, dimensi, dan status hak pakai tiap aset.

---

## 3. Anggaran Ukuran Paket & Target Performa Sekolah (Intel Core i3 / RAM 8 GB)

Agar aplikasi tetap ringan dibuka langsung via USB/offline pada laptop/PC lab sekolah kelas **Intel Core i3 RAM 8 GB** (target `GHS-SUP-005` §43 & §62):

| Metrik Anggaran | Kondisi Aktual `CP08` (`1b2af99`) | Batas Maksimum Rekomendasi `CP09` | Strategi Optimasi |
|---|---:|---:|---|
| **Ukuran `Smart_Greenhouse_IoT_Premium_Offline.html`** | `2.59 MB` | **≤ `4.0 MB`** (ideal ≤ `3.5 MB`) | Semua gambar baru wajib `WebP` (`quality 78–82`), resolusi tepat guna (`512–1280 px`), deduplikasi 1× per aset |
| **Ukuran `Smart_Greenhouse_IoT_Premium_Offline.zip`** | `1.46 MB` | **≤ `2.5 MB`** | Tetap 100% user-only clean bundle (tanpa `node_modules`, tanpa aset legacy) |
| **Jumlah Draw Call & Memori GPU 3D** | `478` geom / `20` tex → `0/0` pasca-dispose | **≤ `600` geom / ≤ `30` tex** (`0/0` pasca-dispose wajib lulus `test:e2e:qa`) | Geometri & tekstur dibagikan (*shared geometry/material*), tetap sediakan tombol `Tampilan 2D` untuk GPU i3 lawas |
| **Waktu Startup Awal (`file://` load)** | `< 1.5 s` (MacBook arm64) | **Target ≤ `3.0 s`** pada Core i3 RAM 8 GB *(wajib diukur pada perangkat fisik di `CP13`)* | Lazy decode WebP & nol dependensi jaringan eksternal |

---

## 4. Keputusan yang Diperlukan Sebelum Memulai `CP09`

1. **Persetujuan Vertical Slice Bed A (`CP08`):** Apakah Owner menyetujui pengalaman penuh Bed A (`S00`–`S22`, Misi 1–5) sebagai fondasi fungsional yang sah sebelum produksi aset final?
2. **Arah Produksi Aset Final (`CP09`):** Apakah Owner menyetujui 4 paket fokus di atas (karakter pendamping 4 ekspresi, pemolesan efek 3D/media/LED, aksen ruang kerja, dan pembersihan manifest lisensi dalam anggaran ≤ `4.0 MB` & biaya **Rp0**), serta apakah ada catatan visual khusus dari preview langsung?
