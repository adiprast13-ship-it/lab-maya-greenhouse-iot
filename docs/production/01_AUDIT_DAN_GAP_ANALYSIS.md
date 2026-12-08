# Audit Repository & Gap Analysis — Smart Greenhouse IoT

- **Tanggal Audit:** 2026-12-08 WIB
- **Workspace:** `/Volumes/ADI/Lab Maya Greenhouse`
- **Cabang & Revisi Baseline:** `pilot/ghs-001` @ `fc4689d`
- **Pelaksana:** AGY Production Audit (CP00)

---

## 1. Blocker Kritis Teridentifikasi (`BLK-001`)

> [!CAUTION]
> **Dokumen `MASTER PRODUCTION BLUEPRINT v1.0` tidak ditemukan di repository maupun Drive sumber.**

### Bukti Pencarian
Pemeriksaan dilakukan pada:
1. Root workspace `/Volumes/ADI/Lab Maya Greenhouse`
2. Paket ekstrak `Greenhouse_IoT_Starter_v0.1/` dan `Addendum_Greenhouse_IoT_v0.2/`
3. Folder Google Drive sumber (`https://drive.google.com/drive/folders/1ON-4EwWN1cyfrwWeol9JfBrXM6apb7W3`) — berisi 12 file (8 Markdown, 2 ZIP, 1 DOCX, 1 PNG) + subfolder `CHECKPOINT_REPORTS`
4. Folder lokal `~/Downloads`, `~/Desktop`, `~/Documents/ChatGPT/lab maya` (kosong), `~/Documents/Codex`, `/Volumes/ADI`, OneDrive, dan indeks Spotlight (`mdfind`).

**Dampak:** Perbandingan baris-per-baris terhadap teks dokumen `MASTER PRODUCTION BLUEPRINT v1.0` belum dapat dilakukan (`BLOCKED_MISSING_DOC`). Sesuai instruksi Execution Order (*"Jika menemukan blocker, dokumentasikan dan lanjutkan pekerjaan independen yang aman"*), seluruh pekerjaan independen CP00, CP01 (draft), dan persiapan CP02 tetap dikerjakan menggunakan:
- Kriteria eksplisit dari Execution Order (6 misi, 28 scene, prioritas aset P0/P1/P2, master greenhouse + peta objek, minimal 3 konsep visual environment, batas biaya Rp0, stop di Gate CP01 & CP02), dan
- Dokumen kanonis yang tersedia di workspace (`Materi_Greenhouse_IoT_Sekolah.md`, `STORYBOARD.md` S01–S09, `DENAH_3D.json`, `qa/fixtures.json`, `qa/QA_GATE.md`, `00_ASET_UNDUH_DAN_BUAT.md`, `01_NASKAH_DUBBING_ADI.md`).

Begitu Owner mengunggah/menaruh `MASTER PRODUCTION BLUEPRINT v1.0` ke repo (disarankan di `docs/MASTER_PRODUCTION_BLUEPRINT_v1.0.md`), seluruh dokumen draft di `docs/production/` siap diselaraskan ulang sebelum Gate CP01 ditutup.

---

## 2. Inventaris Aktual Repository

| Area | Lokasi | Ukuran | Jumlah / Ringkasan Isi | Status Verifikasi |
|---|---|---:|---|---|
| Dokumen Root Drive | `/Volumes/ADI/Lab Maya Greenhouse/*.md, *.docx, *.png` | ~160 KB | 8 MD, 1 DOCX, 1 PNG (`PAPAN_VISUAL_PEMBUKA.png`) | Terunduh & terbaca |
| Arsip Starter v0.1 | `Greenhouse_IoT_Starter_v0.1/` | 1,1 MB | 38 entri: `AGENTS.md`, `01_MANDAT_PRODUKSI.md`, `04_GRANDPLAN_CHECKPOINTS.md`, `materials/` (materi, storyboard 9 scene), `assets/` (3 PNG + `DENAH_3D.json`), `qa/` (`fixtures.json`, `validate_fixture.py`, `QA_GATE.md`), `agents/` (9 brief) | `validate_fixture.py` **PASS** |
| Arsip Addendum v0.2 | `Addendum_Greenhouse_IoT_v0.2/` | 4,0 MB | 14 entri: 2 GLB CC0, 2 WAV CC0, 1 M4A CC0, `ui/start-button.*`, `SHA256SUMS.txt`, naskah dubbing Adi, routing model AGY | `shasum -a 256 -c` **7/7 OK** |
| Aplikasi Baseline | `app/` (`src/`, `public/`, `tests/`) | 78 MB (`node_modules` ~71 MB; `src` 72 KB; `public` 4,5 MB; `dist` 6,7 MB) | 2.835 baris kode & tes: `index.html` (211), `main.js` (433), `styles.css` (755), `GreenhouseScene.js` (606), `pilotState.js` (261), `audioManager.js` (59), 4 file tes (510) | `npm test` **PASS** (revisi `fc4689d`) |
| Laporan Checkpoint | `CHECKPOINT_REPORTS/` | 1,3 MB | `CP00`–`CP04` MD + 10 tangkapan layar bukti (`screenshots/`) | Terverifikasi lokal |

### Riwayat Git Lokal (`pilot/ghs-001`)
- `f98f7bc` — `chore(cp01): preflight workspace, toolchain, and fallback strategy for GHS-001`
- `2447248` — `feat(cp02): S01 cover and S02 translucent 3D/2D greenhouse lobby with glassy START`
- `fc4689d` — `feat(cp03): S03 door-open warp 1.55s, reduced-motion cut, S04 hotspots and two-flow quiz`

---

## 3. Perbandingan Kondisi Aktual vs Target Master Production (Execution Order + Kurikulum)

| Dimensi | Kondisi Aktual (`fc4689d`) | Target Master Production | Celah (Gap) |
|---|---|---|---|
| Dokumen Acuan Utama | Starter v0.1 (`04_GRANDPLAN_CHECKPOINTS.md`, `STORYBOARD.md` 9 scene) | `MASTER PRODUCTION BLUEPRINT v1.0` | **Blocker `BLK-001`**: File blueprint v1.0 belum ada di repo |
| Struktur Misi & Scene | Implementasi baru mencakup **S01–S04** (4 scene pilot); S05–S09 baru ada di spesifikasi & fixture Python | **6 Misi & 28 Scene** terstruktur penuh | Gap 24 scene belum diimplementasi; storyboard 28 scene disusun sebagai draft Gate CP01 |
| Engine Simulasi Irigasi | Referensi Python `validate_fixture.py` + `fixtures.json` (14 kasus, 1 vs 2 ambang, isolasi bedeng, 9s/10s timeout, sensor vs dasbor) | Engine deterministik JS di aplikasi untuk Misi 2–6 (tanpa membuat dashboard final dulu) | Belum diporting ke `app/src/sim/` (sengaja ditahan sampai Gate CP01–CP02 & persetujuan Owner) |
| Environment 3D & Aset Visual | Shell kaca prosedural orisinal (`DENAH_3D.json`) + 1 buah hero `melon_cantaloupe_cc0.glb` (19.012 tris, 2,3 MB) + 5 melon prosedural | Master Greenhouse terkonsep + peta objek + pilihan 1 dari ≥3 konsep visual environment oleh Owner | 3 alternatif visual & peta objek disiapkan di `docs/production/` untuk Gate CP02; GLB melon perlu evaluasi performa HP nyata |
| Audio & VO | `click_kenney_cc0.wav`, `warp_accent_artisticdude_cc0.wav`, `bgm_exploration_kauffman_cc0.m4a` (lazy load, default mute). VO Adi = 0 file | Audio terkelola & naskah VO siap produksi (rekaman asli Adi, bukan TTS) | 9 file VO (`VO_02` s.d. `VO_09`) belum direkam; alat `ffmpeg 9.0.2` lokal siap mastering |
| Performa Bundle JS | Single bundle `dist/assets/index-*.js` = **619,35 KB** (162 KB gzip; peringatan Vite >500 KB karena Three.js digabung) | Kode bersih, cepat dimuat di ponsel 360px | Perlu code-splitting (`manualChunks` atau dynamic import `GreenhouseScene` agar sampul S01 super ringan) |
| Pengujian & QA | Unit test `4/4 PASS`, Playwright Chrome headless `P01–P06, P08 PASS`, fixture Python `PASS` | Uji menyeluruh termasuk perangkat nyata iPhone/Safari (`P07`) & review Codex | `P07` (iPhone nyata) & review independen Codex masih `NOT_RUN` |
| Registry & Dokumentasi Produksi | Tersebar di dokumen Starter/Addendum & `CHECKPOINT_REPORTS/` | Production Registry, Checkpoint Registry, Storyboard 28 scene, Asset Register P0/P1/P2 terpusat di repo | Dibuat di `docs/production/` pada tahap CP00/CP01 ini |

---

## 4. Klasifikasi Komponen: Pertahankan / Perbaiki / Buat Ulang / Tidak Relevan

| Komponen / File | Klasifikasi | Alasan Teknis & Rencana Tindak Lanjut |
|---|---|---|
| `app/src/state/pilotState.js` | **PERTAHANKAN** (lalu perluas di fase lanjut) | State machine bersih, deterministik, bebas DOM, lulus unit test invariant `doorAngleDeg >= 80°` sebelum `z <= 0` dan idempotensi `START`. |
| `app/src/scene/GreenhouseScene.js` | **PERBAIKI** (pasca Gate CP02) | Geometri shell + pintu berpivot terpisah + proyeksi hotspot 360px sudah solid & lulus uji; perlu diselaraskan palet/material/pencahayaan setelah Owner memilih Master Environment di Gate CP02, serta di-lazy-load agar chunk awal < 50 KB. |
| `app/src/main.js` & `app/index.html` | **PERBAIKI** (modularisasi pasca Gate CP01) | Bekerja baik untuk pilot S01–S04, namun untuk skala 6 misi / 28 scene perlu dipecah menjadi router scene & modul panel per misi agar tidak membengkak menjadi monolit. |
| `app/src/styles.css` | **PERBAIKI** (pasca Gate CP02) | Layout responsif 360px & aksesibilitas fokus/tap target >=44–48px sudah baik; token warna CSS (`:root`) perlu disesuaikan dengan Master Environment terpilih. |
| `app/src/audio/audioManager.js` | **PERTAHANKAN** (lalu tambah kanal VO opsional) | Mematuhi nol-autoplay dan lazy-load BGM; siap diperluas untuk pemutaran cue VO lokal hasil rekaman Adi tanpa menumpuk SFX. |
| `app/public/assets/THUMBNAIL_PROTOTIPE_1920x1080.png` & `POSTER_FALLBACK_1920x1080.png` | **PERBAIKI / GANTI PASCA CP02** | Baik sebagai placeholder pilot P0 saat ini; setelah Master Environment disetujui pada Gate CP02, poster fallback & sampul perlu dirender ulang agar selaras 100% dengan visual final. |
| `app/public/assets/melon_cantaloupe_cc0.glb` | **PERBAIKI (OPTIMASI / UJI HP)** | Valid sebagai buah hero CC0, tetapi berukuran 2,3 MB (19.012 segitiga). Pertahankan asinkron dengan fallback prosedural; pertimbangkan desimasi atau tetap 1 instans saja sampai lulus uji HP fisik. |
| `app/public/assets/*.wav` & `bgm_exploration_kauffman_cc0.m4a` | **PERTAHANKAN** | Terverifikasi SHA256, CC0, format valid (`ffprobe`), BGM tidak dimuat sebelum audio dinyalakan. |
| `Addendum_Greenhouse_IoT_v0.2/assets/greenhouse_aluminium_ref_cc0.glb` | **TIDAK RELEVAN UNTUK RUNTIME** | Gagal gate CP02: ukuran 6×8 ft, pintu geser menyatu dengan mesh kaca (tidak bisa dibuka untuk lintasan warp). Tetap simpan di arsip referensi, keluarkan dari `app/public/` dan `dist/`. |
| `app/vite.config.js` | **PERBAIKI** | Tambahkan konfigurasi `manualChunks` (`three`) agar build tidak memicu warning chunk >500 KB dan mempercepat muat sampul S01. |
| `app/tests/unit/*` & `app/tests/e2e/pilot.test.mjs` | **PERTAHANKAN** | Suite regresi otomatis berharga untuk menjaga S01–S04 tidak rusak saat masuk Misi 2–6. |
| `app/tests/e2e/cp02.test.mjs` | **TIDAK RELEVAN (REDUNDAN)** | Cakupannya sudah terwakili penuh oleh `pilot.test.mjs`; dapat diarsipkan atau digabung setelah Gate CP01 agar tidak duplikat perawatan. |
| `Greenhouse_IoT_Starter_v0.1/qa/fixtures.json` & `validate_fixture.py` | **PERTAHANKAN** | Sumber kebenaran deterministik (14 kasus + 4 skenario) yang harus dijadikan acuan langsung bagi engine simulasi Misi 2–5. |
| Salinan dokumen duplikat di root vs `Greenhouse_IoT_Starter_v0.1/` | **PERBAIKI (TATA KELOLA)** | File MD di root adalah unduhan langsung Drive untuk referensi cepat; tetapkan `docs/production/` sebagai sumber dokumentasi produksi aktif di git agar tidak terjadi konflik dua versi. |
| `Lab_Maya_HACCP_K3` (repo sebelah) | **TIDAK RELEVAN / DILARANG SENTUH** | Proyek terpisah yang sudah selesai. Terverifikasi bersih (`0` perubahan). |
