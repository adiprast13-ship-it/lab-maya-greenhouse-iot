# Device Compatibility & Performance Matrix (`GHS-001`)

- **Mandat Acuan:** `GHS-SUP-005` Bab XV §61–§62 (*Pengujian emulasi tidak boleh dilaporkan sebagai pengujian perangkat fisik; performa MacBook tidak mewakili Intel Core i3*)
- **Tanggal Pembaruan:** `2026-12-13` (WIB)
- **Revisi Kode:** `85a2559` (`app v0.5.1`) — Ukuran paket build produksi `app/dist/`: **`3.5 MB`** (termasuk Three.js + aset WebP Opsi D v002 + audio lokal; mendukung buka langsung `file://`).

---

## 1. Matriks Perangkat & Browser (Pemisahan Jujur Aktual vs Emulasi vs `NOT_RUN`)

| Lingkungan / Perangkat | Tipe Pengujian | Browser / Engine | Viewport Diuji | Status Aktual | Catatan & Temuan |
|---|---|---|---|---|---|
| **MacBook Air Apple Silicon (macOS 25.6.0 arm64)** | Fisik Lokal (AGY) | Chrome `159.0.8154.58` (Playwright) | `1920×1080`, `1366×768`, `1280×720` | **PASS** | Seluruh 20 langkah `S00`–`S13` bebas page vertical scroll & horizontal overflow; **buka langsung `file://` PASS** (3D WebGL + `localStorage` resume); `0` console error; `0` external request; GPU disposal `478/20 → 0/0`; build `642 ms` (`0` warning chunk). |
| **MacBook Air Apple Silicon (WebGL Disabled)** | Simulasi Lokal (AGY) | Chrome `159` (`getContext = null`) | `1280×720` | **PASS** | Fallback otomatis ke aset 2D WebP Opsi D (`bg_bed_a_closeup_v002.webp`), interaksi penuh berjalan tanpa error. |
| **Mobile Touch Emulation** | **Emulasi Desktop** *(BUKAN perangkat fisik)* | Chrome `159` (`hasTouch: true`) | `360×800` | **PASS (Emulasi)** | `0` horizontal overflow pada `S00`, `S02-M1`, `S03`, `S04`, `S13`; hotspot `S03` disjoint tanpa tumpang tindih. |
| **Windows Laptop Sekolah (Intel Core i3, RAM 8 GB)** | Fisik Target Sekolah | Chrome / Edge | `1366×768`, `1280×720` | **`NOT_RUN`** | **Target wajib CP13.** Performa Apple Silicon tidak diklaim mewakili Intel Core i3. |
| **Linux Desktop / CI Runner** | OS Target | Chromium / Firefox | `1366×768` | **`NOT_RUN`** | Belum tersedia runner Linux/Docker lokal gratis (tercatat sejak `CP03-R1`). |
| **Firefox (macOS/Windows)** | Browser Target | Gecko | `1366×768` | **`NOT_RUN`** | Dijadwalkan pada `CP13`. |
| **Safari (macOS & iPhone fisik)** | Browser / Perangkat Fisik | WebKit | Desktop & iOS | **`NOT_RUN`** | Dijadwalkan pada `CP13`. |
| **Android Fisik & Tablet Fisik** | Perangkat Fisik | Chrome Android | `360×800` / Tablet | **`NOT_RUN`** | Dijadwalkan pada `CP13`. |

---

## 2. Anggaran Ukuran Paket & Target Performa Pra-CP13

| Metrik | Nilai Terukur Saat Ini (`4080e0b`, macOS arm64) | Target Realistis Sekolah (Core i3 8 GB, CP13) | Status |
|---|---|---|---|
| Ukuran `app/dist/` total | `3.5 MB` (bundle tunggal IIFE `greenhouse-app-*.js` `741.34 kB` / gzip `200.95 kB`; CSS `22.95 kB` / gzip `5.26 kB`; `0` warning Vite) | `<= 25 MB` termasuk aset final CP09 + audio terkompresi OGG/WebM CP10 | Terkendali |
| Permintaan jaringan eksternal | `0` request | `0` request (100% offline) | **PASS** |
| Pembersihan memori GPU WebGL | `478 geometries / 20 textures → 0 / 0` + clean rebuild | `0` leak saat reset/recreate | **PASS** |
| FPS & memori sesi panjang pada Core i3 8 GB | `NOT_RUN` | `>= 30 FPS` pada 3D (atau mulus 60 FPS pada fallback 2D), RAM tab `< 400 MB` | **`NOT_RUN` (CP13)** |
