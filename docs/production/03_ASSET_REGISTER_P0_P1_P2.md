# Asset Register Berdasarkan Prioritas (P0, P1, P2)

- **Status:** Terverifikasi terhadap aset lokal Starter v0.1 & Addendum v0.2 (`shasum -a 256` 7/7 OK; `ffprobe` & `sips` terverifikasi).
- **Aturan Ketat:** Tidak memproduksi seluruh aset final sebelum **Master Environment disetujui di Gate CP02**. Semua aset wajib berbiaya **Rp0** dan berlisensi jelas (Orisinal / CC0 1.0).

---

## Prioritas P0 — Wajib Jalur Inti, Fungsionalitas & Aksesibilitas (Blocker Rilis)

| ID Aset | Nama & Fungsi | Jenis | Sumber / Lisensi | Status Saat Ini | Lokasi / Catatan Teknis |
|---|---|---|---|---|---|
| `AST-P0-01` | Sampul Hero 16:9 (`1920×1080`) | PNG | Orisinal Starter v0.1 | **TERSEDIA (Placeholder Pilot)** | `app/public/assets/THUMBNAIL_PROTOTIPE_1920x1080.png` (352 KB). Perlu render ulang pasca pilihan Master Environment CP02. |
| `AST-P0-02` | Poster Fallback 2D & Loading (`1920×1080`) | PNG | Orisinal Starter v0.1 | **TERSEDIA (Placeholder Pilot)** | `app/public/assets/POSTER_FALLBACK_1920x1080.png` (490 KB). Wajib tanpa teks/tombol; render ulang pasca CP02. |
| `AST-P0-03` | Shell Greenhouse Kaca Prosedural + Pintu 2 Daun Berpivot | Three.js Procedural | Orisinal (`DENAH_3D.json`) | **TERSEDIA & PASS** | `app/src/scene/GreenhouseScene.js`. Pintu kiri/kanan pivot `[-0.9,0,0]` & `[0.9,0,0]`, terbuka `95°` (`>=80°`) sebelum crossing. |
| `AST-P0-04` | 2 Bedeng Melon + 6 Rambatan Prosedural Ringan | Three.js Procedural | Orisinal (`DENAH_3D.json`) | **TERSEDIA & PASS** | `app/src/scene/GreenhouseScene.js`. Ringan untuk mobile 360px & SwiftShader. |
| `AST-P0-05` | 4 Komponen IoT 3D + Pin Hotspot DOM (`Sensor A/B`, `Pengendali`, `Pompa/Tandon`, `Dasbor`) | Three.js + HTML/CSS | Orisinal | **TERSEDIA & PASS** | Proyeksi layar clamped aman untuk 360px tanpa tumpang tindih; padanan 2D aktif pada WebGL-off. |
| `AST-P0-06` | Tombol `START` Merah Glassy Native | HTML + CSS | Orisinal Addendum v0.2 (`ui/start-button.*`) | **TERSEDIA & PASS** | Terpasang di `app/index.html` & `app/src/styles.css` (`>=48×152px`, kontras tinggi, focus ring `3px #fff`). |
| `AST-P0-07` | Set Ikon & Badge Status Non-Warna (`ON`, `OFF`, `VALID`, `KEDALUWARSA`, `INVALID`, `OFFLINE`, `BELUM ADA DATA`) | Inline SVG + Teks | Orisinal (Belum diproduksi penuh) | **TERTUNDA (Pasca CP02)** | Wajib untuk Misi 2–6 agar status tidak pernah mengandalkan warna saja (WCAG 1.4.1). |
| `AST-P0-08` | Denah Spesifikasi 3D (`DENAH_3D.json`) | JSON | Orisinal Starter v0.1 | **TERSEDIA & PASS** | `app/src/config/denah3d.json`. Menjadi sumber koordinat objek & kamera. |

---

## Prioritas P1 — Kualitas Visual Master Environment & Umpan Balik Simulasi (Pasca Gate CP02)

| ID Aset | Nama & Fungsi | Jenis | Sumber / Lisensi | Status Saat Ini | Lokasi / Catatan Teknis |
|---|---|---|---|---|---|
| `AST-P1-01` | Buah Melon Hero Cantaloupe | GLB v2 | Mint (`melon_cantaloupe_cc0.glb`), CC0 1.0 | **TERSEDIA (Perlu Uji HP)** | `app/public/assets/melon_cantaloupe_cc0.glb` (2,3 MB, 19.012 tris). Dimuat asinkron untuk 1 buah hero Bed A; jangan duplikasi sebelum lulus uji HP nyata. |
| `AST-P1-02` | SFX Klik UI (`START` & Komponen) | WAV (44.1 kHz stereo, 0,094 s) | Kenney (`click_kenney_cc0.wav`), CC0 1.0 | **TERSEDIA & VERIFIED** | `app/public/assets/click_kenney_cc0.wav` (16,6 KB). SHA256 cocok `SHA256SUMS.txt`. |
| `AST-P1-03` | SFX Aksen Melintasi Pintu Warp | WAV (44.1 kHz stereo, 0,197 s) | artisticdude (`warp_accent_artisticdude_cc0.wav`), CC0 1.0 | **TERSEDIA & VERIFIED** | `app/public/assets/warp_accent_artisticdude_cc0.wav` (52,9 KB). Diputar 1× sebelum ambang; dimatikan di mode gerak rendah. |
| `AST-P1-04` | Profil Material & Pencahayaan Master Environment Final | Three.js Theme Config + CSS Tokens | Orisinal (Sesuai pilihan Opsi A/B/C di CP02) | **MENUNGGU GATE CP02** | Akan dikunci setelah Owner memilih salah satu dari 3 alternatif konsep environment. |
| `AST-P1-05` | Animasi Aliran Pipa Irigasi & Indikator LED Lokal/Jarak Jauh | Three.js Material/Shader Ringan | Orisinal | **MENUNGGU CP03+** | Hanya aktif saat pompa `ON` pada Misi 2–5; berhenti total pada mode gerak rendah. |
| `AST-P1-06` | Papan Konsep Visual Environment (Opsi A, B, C) | PNG `1280×720` | Orisinal (Dirender lokal Rp0) | **TERSEDIA (Untuk Gate CP02)** | `docs/production/concepts/concept_{A,B,C}_*.png` (hanya dokumentasi pemilihan, bukan aset runtime). |

---

## Prioritas P2 — Pengayaan & Audio Opsional (Pasca Jalur Inti Lulus)

| ID Aset | Nama & Fungsi | Jenis | Sumber / Lisensi | Status Saat Ini | Lokasi / Catatan Teknis |
|---|---|---|---|---|---|
| `AST-P2-01` | Musik Latar Eksplorasi Opsional | M4A AAC (44.1 kHz, 2:14) | Cleyton Kauffman (`bgm_exploration_kauffman_cc0.m4a`), CC0 1.0 | **TERSEDIA (Lazy-Loaded)** | `app/public/assets/bgm_exploration_kauffman_cc0.m4a` (1,38 MB). Terbukti 0 request saat mute; tidak autoplay. |
| `AST-P2-02` | Paket VO Narasi Adi — Reel 1 Pilot (`VO_02_lobi.wav`, `VO_04A_masuk.wav`, `VO_04B_alur.wav`) | WAV Mono 48 kHz | Rekaman asli Adi (Naskah `01_NASKAH_DUBBING_ADI.md`) | **BELUM DIREKAM** | Dilarang memakai TTS/voice clone. Mastering loudness `-16 LUFS` siap memakai `ffmpeg 9.0.2` lokal bila rekaman mentah tersedia. |
| `AST-P2-03` | Paket VO Narasi Adi — Reel 2 Penuh (`VO_05` s.d. `VO_09`, 6 file) | WAV Mono 48 kHz | Rekaman asli Adi | **BELUM DIREKAM** | Ditunda hingga Misi 2–6 aktif. |
| `AST-P2-04` | Cue Audio Status Gangguan (2 bunyi pendek: peringatan kedaluwarsa & pemulihan) | WAV / M4A | CC0 / Orisinal sintetis ringan | **BELUM DIBUAT** | Opsional untuk Misi 4–5; semua informasi inti tetap wajib tampil sebagai teks. |

---

## Aset Arsip / Ditolak dari Build Runtime

| File | Alasan Penolakan dari Runtime | Status |
|---|---|---|
| `Addendum_Greenhouse_IoT_v0.2/assets/greenhouse_aluminium_ref_cc0.glb` | Ukuran 6×8 ft (`2.54×2.13×1.89 m`), pintu geser menyatu dengan kaca tanpa node pintu terpisah (gagal gate pintu CP02). | Disimpan di arsip Addendum saja; **dikeluarkan** dari `app/public/` dan `app/dist/`. |
| `Greenhouse_IoT_Starter_v0.1/assets/PAPAN_VISUAL_PEMBUKA.png` | Papan referensi komposisi 4 frame (`1600×1070`), bukan background UI runtime. | Referensi dokumentasi saja. |
