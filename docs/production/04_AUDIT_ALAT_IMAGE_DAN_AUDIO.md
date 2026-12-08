# Audit Ketersediaan Alat Image Generation & Audio Processing (Lokal, Rp0)

- **Tanggal Uji:** 2026-12-08 WIB
- **Lingkungan:** macOS arm64 (Apple Silicon), Python 3.12, Node `v26.13.0`, npm `11.20.0`
- **Batas Biaya:** Rp0 (tanpa API berbayar, tanpa instalasi global baru)

---

## 1. Alat Visual, Rendering & Pemrosesan Gambar

| Alat / Library | Status Aktual | Versi / Lokasi Terverifikasi | Peran dalam Produksi (Rp0) |
|---|---|---|---|
| **Playwright + Google Chrome + Three.js WebGL2** | **TERSEDIA** | Chrome `158.0.8127.108` + Three.js `0.174.0` (lokal di `app/`) | Merender konsep visual 3D environment (`1280×720` / `1920×1080`), poster fallback 2D, sampul final, serta verifikasi visual otomatis |
| **Python Pillow (`PIL`)** | **TERSEDIA** | `13.0.0` (Python 3.12) | Komposisi papan konsep, pemotongan rasio aman 16:9, optimasi ukuran PNG/WebP lokal |
| **macOS `sips`** | **TERSEDIA** | `/usr/bin/sips` (`sips-316`) | Konversi cepat, pengecekan dimensi piksel, dan resize gambar tanpa instalasi tambahan |
| **Blender** | **TIDAK TERPASANG** | `NOT_FOUND` (CLI maupun `/Applications`) | Tidak dipakai di pilot; geometri 3D memakai Three.js prosedural + GLB CC0 terverifikasi |
| **Local AI Image Diffusion (`diffusers`, `torch`, `ComfyUI`)** | **TIDAK TERPASANG** | `NOT_FOUND` | Tidak tersedia generator AI gambar lokal. Papan konsep & visual 2D/3D diproduksi 100% deterministik via Three.js + SVG/Canvas + Pillow (konsisten, orisinal, Rp0) |
| **ImageMagick (`magick`/`convert`), `inkscape`, `cairosvg`, `matplotlib`, `cv2`** | **TIDAK TERPASANG** | `NOT_FOUND` | Tidak diperlukan karena seluruh kebutuhan raster & vektor sudah ditangani Chrome/HTML5 Canvas/SVG + Pillow + `sips` |
| **MCP `apex-openkatana`** | Terdaftar (Lazy) | Tidak dipanggil | Tidak diaktifkan untuk pilot interaktif (sesuai `03_SKILL_PLUGIN_MANIFEST.md`) |

---

## 2. Alat Pemrosesan Audio

| Alat / Library | Status Aktual | Versi / Lokasi Terverifikasi | Peran dalam Produksi (Rp0) |
|---|---|---|---|
| **`ffmpeg` & `ffprobe`** | **TERSEDIA** | `/opt/homebrew/bin/ffmpeg` & `ffprobe` **v9.0.2** | Inspeksi codec/durasi/bitrate, normalisasi loudness (`loudnorm=-16 LUFS`), pemotongan senyap, fade-in/out, serta konversi WAV ↔ M4A/AAC |
| **macOS `afconvert` & `afplay`** | **TERSEDIA** | `/usr/bin/afconvert`, `/usr/bin/afplay` | Encoding AAC native macOS & pratinjau lokal cepat |
| **Python `wave` (stdlib)** | **TERSEDIA** | Python 3.12 stdlib | Inspeksi/sintesis cue audio pendek deterministik bila dibutuhkan |
| **`edge-tts`** | Terpasang (**DILARANG UNTUK VO**) | `/Library/Frameworks/Python.framework/Versions/3.12/bin/edge-tts` | **TIDAK BOLEH DIPAKAI** untuk VO produksi. Sesuai `00_ASET_UNDUH_DAN_BUAT.md` & `01_NASKAH_DUBBING_ADI.md`, VO wajib rekaman asli Adi (tanpa TTS/clone) |
| **`sox`, `whisper`, `pydub`, `soundfile`, `librosa`, `Audacity`** | **TIDAK TERPASANG** | `NOT_FOUND` | Seluruh fungsi pemrosesan audio yang dibutuhkan sudah tercakup penuh oleh `ffmpeg 9.0.2` |

---

## 3. Hasil Audit Media Audio Eksisting (`ffprobe`)

| File | Codec | Sample Rate & Kanal | Durasi | Ukuran | Status |
|---|---|---|---:|---:|---|
| `click_kenney_cc0.wav` | `pcm_s16le` | 44.1 kHz, Stereo | `0,094 s` | `16.596 B` | Siap pakai (`PASS`) |
| `warp_accent_artisticdude_cc0.wav` | `pcm_s24le` | 44.1 kHz, Stereo | `0,197 s` | `52.906 B` | Siap pakai (`PASS`); bisa diturunkan ke 16-bit/mono via `ffmpeg` jika ingin menghemat ~50% ukuran |
| `bgm_exploration_kauffman_cc0.m4a` | `aac` | 44.1 kHz, Stereo | `134,400 s` | `1.388.177 B` | Siap pakai, lazy-load saat unmute (`PASS`) |

---

## 4. Kesimpulan Kelayakan Pipeline Rp0
Pipeline produksi lokal **100% layak pada biaya Rp0**:
- **Visual 3D & 2D:** Three.js prosedural + HTML5 Canvas/SVG via Playwright Chrome + Pillow `13.0.0` + `sips` cukup untuk menghasilkan konsep environment, poster 2D final, sampul 16:9, dan UI interaktif tanpa Blender atau layanan AI berbayar.
- **Audio:** `ffmpeg 9.0.2` siap memproses SFX maupun hasil rekaman VO mentah Adi di tahap lanjutan tanpa instalasi perangkat lunak tambahan.
