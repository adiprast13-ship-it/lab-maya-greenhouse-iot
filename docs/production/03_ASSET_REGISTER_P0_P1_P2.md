# Asset Register Berdasarkan Prioritas (P0, P1, P2)

- **Status:** `WORKING REGISTER — MENUNGGU APPROVAL TERPISAH CP01 & CP02` (`BLK-001` masih `OPEN`; **belum ada produksi aset massal**).
- **Batas Biaya:** **Rp0** (hanya aset orisinal lokal dan aset CC0 1.0 terverifikasi SHA256).
- **Cakupan:** Diselaraskan dengan kebutuhan praktik 6 Misi / 28 Scene (pemasangan perangkat virtual, penyetelan koneksi IoT, pengubahan kode, jalur selang irigasi, serta pengujian/perbaikan).

---

## Prioritas P0 — Wajib Jalur Inti, Praktik Siswa & Aksesibilitas (Blocker Rilis)

| ID Aset | Nama & Fungsi | Jenis | Sumber / Lisensi | Status Saat Ini | Lokasi / Catatan Teknis |
|---|---|---|---|---|---|
| `AST-P0-01` | Sampul Hero 16:9 (`1920×1080`) | PNG | Orisinal | **PLACEHOLDER PILOT** | `app/public/assets/THUMBNAIL_PROTOTIPE_1920x1080.png` (352 KB). Akan dirender ulang setelah Master Environment disetujui di CP02. |
| `AST-P0-02` | Poster Fallback 2D & Loading (`1920×1080`, tanpa teks) | PNG | Orisinal | **PLACEHOLDER PILOT** | `app/public/assets/POSTER_FALLBACK_1920x1080.png` (490 KB). Wajib tanpa teks/tombol; dirender ulang sesuai Master Environment CP02. |
| `AST-P0-03` | Shell Greenhouse Kaca Prosedural + Pintu 2 Daun Berpivot | Three.js Procedural | Orisinal (`DENAH_3D.json`) | **TERSEDIA DI BASELINE** | `app/src/scene/GreenhouseScene.js`. Pintu kiri/kanan pivot `[-0.9,0,0]` & `[0.9,0,0]`, terbuka `95°` (`>=80°`) sebelum crossing. |
| `AST-P0-04` | 2 Bedeng Melon (`Bed A` & `Bed B`) + 6 Rambatan Prosedural Ringan | Three.js Procedural | Orisinal | **TERSEDIA DI BASELINE** | Ringan untuk mobile 360px & SwiftShader; akan dipoles pencahayaan & daun pasca pilihan CP02. |
| `AST-P0-05` | Kit Perangkat Virtual Interaktif untuk Pemasangan (`Sensor A/B`, `Pengendali`, `Pompa`, `Tandon`, `Dasbor`, Slot Pemasangan & Port Kabel) | Three.js + DOM Drag/Select | Orisinal | **SEBAGIAN (Visual Statis Ada; Slot Instalasi Misi 1 Belum)** | Diperlukan untuk `SC-04`, `SC-05`, `SC-16` agar siswa benar-benar memasang perangkat & menyambungkan kabel (bukan sekadar klik hotspot). |
| `AST-P0-06` | Sistem Jalur Selang Irigasi 3D/2D (Manifold Belakang + Pipa Bed A/B + 6 Cabang Drip ke Akar Melon) | Three.js Procedural + SVG 2D | Orisinal | **TERPREVIEW DI MOCKUP CP02; BELUM FINAL** | Jalur selang terlihat jelas di mockup interior Opsi B (`concept_B_daylight_conservatory.png`). Produksi interaktif menunggu persetujuan CP02. |
| `AST-P0-07` | Tombol `START` Merah Glassy Native (Teks Putih) | HTML + CSS | Orisinal | **TERSEDIA & PASS** | `app/src/styles.css` (`>=48×152px`, `#c13c4b -> #8a1123`, teks `#fff`, focus ring `3px #fff`). |
| `AST-P0-08` | Set Ikon & Badge Status Non-Warna (`ON`, `OFF`, `VALID`, `KEDALUWARSA`, `INVALID`, `OFFLINE`, `BELUM ADA DATA`, `TERPASANG`, `BELUM TERPASANG`) | Inline SVG + Teks | Orisinal | **TERTUNDA (Pasca CP01/CP02)** | Wajib untuk WCAG 1.4.1 (tidak mengandalkan warna saja) di Misi 1–6. |
| `AST-P0-09` | Komponen Panel Penyetelan Koneksi IoT & Editor/Blok Kode `PengendaliIrigasi` | Semantic HTML/CSS/JS | Orisinal | **TERTUNDA (Pasca CP01/CP02)** | Menunjang `SC-06..07`, `SC-13`, `SC-16..17`, `SC-22` (tanpa membangun dasbor final sebelum gerbang disetujui). |

---

## Prioritas P1 — Kualitas Visual Master Environment & Umpan Balik Simulasi (Pasca Gate CP02)

| ID Aset | Nama & Fungsi | Jenis | Sumber / Lisensi | Status Saat Ini | Lokasi / Catatan Teknis |
|---|---|---|---|---|---|
| `AST-P1-01` | Buah Melon Hero Cantaloupe | GLB v2 | Mint (`melon_cantaloupe_cc0.glb`), CC0 1.0 | **TERSEDIA (Perlu Uji HP Nyata)** | `app/public/assets/melon_cantaloupe_cc0.glb` (2,3 MB, 19.012 tris). Dimuat asinkron untuk 1 buah hero Bed A; 5 lainnya prosedural ringan. |
| `AST-P1-02` | SFX Klik UI (`START`, pemasangan perangkat, & panel) | WAV (44.1 kHz stereo, 0,094 s) | Kenney (`click_kenney_cc0.wav`), CC0 1.0 | **TERSEDIA & SHA256 OK** | `app/public/assets/click_kenney_cc0.wav` (16,6 KB). |
| `AST-P1-03` | SFX Aksen Melintasi Pintu Warp | WAV (44.1 kHz stereo, 0,197 s) | artisticdude (`warp_accent_artisticdude_cc0.wav`), CC0 1.0 | **TERSEDIA & SHA256 OK** | `app/public/assets/warp_accent_artisticdude_cc0.wav` (52,9 KB). Mati otomatis pada mode gerak rendah. |
| `AST-P1-04` | Profil Material, Pencahayaan & Token UI Master Environment Final (Prioritas Mockup: Opsi B) | Three.js Theme + CSS Tokens | Orisinal | **MOCKUP CP02 SIAP; BELUM FINAL** | Papan mockup Opsi B + perbandingan A/B/C tersedia di `docs/production/concepts/`. |
| `AST-P1-05` | Animasi Aliran Air di Selang (Hanya saat Pompa ON) & Paket Data Telemetri (Jalur Kendali vs Pantau) | Three.js Material/Pulses | Orisinal | **TERTUNDA (Pasca CP02)** | Mati saat `reducedMotion = true` dan saat pompa `OFF`. |
| `AST-P1-06` | Papan Mockup Konsep Visual Environment & Peta Rute Kamera (`1280×720`) | PNG (Render Lokal Rp0) | Orisinal | **TERSEDIA (Untuk Gate CP02)** | `docs/production/concepts/*.png` (artefak review, tidak masuk bundle `dist/`). |

---

## Prioritas P2 — Pengayaan & Audio Opsional (Pasca Jalur Inti Lulus)

| ID Aset | Nama & Fungsi | Jenis | Sumber / Lisensi | Status Saat Ini | Lokasi / Catatan Teknis |
|---|---|---|---|---|---|
| `AST-P2-01` | Musik Latar Eksplorasi Opsional | M4A AAC (44.1 kHz, 2:14) | Cleyton Kauffman (`bgm_exploration_kauffman_cc0.m4a`), CC0 1.0 | **TERSEDIA (Lazy-Loaded)** | `app/public/assets/bgm_exploration_kauffman_cc0.m4a` (1,38 MB). Terbukti 0 request saat mute. |
| `AST-P2-02` | Paket VO Narasi Adi — Reel 1 & Reel 2 (9 cue) | WAV Mono 48 kHz | Rekaman asli Adi | **BELUM DIREKAM** | Dilarang memakai TTS/clone. `ffmpeg 9.0.2` lokal siap mastering `-16 LUFS` saat rekaman tersedia. |
| `AST-P2-03` | Cue Audio Status Sistem (2 efek pendek: berhasil pasang/patch & peringatan gangguan) | WAV / M4A | CC0 / Orisinal sintetis ringan | **BELUM DIBUAT** | Opsional pasca inti lulus; seluruh informasi inti tetap hadir sebagai teks. |

---

## Aset Arsip / Tidak Masuk Build Runtime

| File | Alasan | Status |
|---|---|---|
| `Addendum_Greenhouse_IoT_v0.2/assets/greenhouse_aluminium_ref_cc0.glb` | Ukuran 6×8 ft, pintu geser menyatu dengan kaca tanpa node pintu terpisah (gagal syarat lintasan pintu). | Arsip referensi saja; dikeluarkan dari `app/public/` & `app/dist/`. |
| `Greenhouse_IoT_Starter_v0.1/assets/PAPAN_VISUAL_PEMBUKA.png` | Sketsa referensi 4 frame awal, bukan aset runtime. | Arsip dokumentasi saja. |
