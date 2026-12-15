# Device Compatibility & Performance Matrix (`GHS-001`)

- **Mandat Acuan:** `GHS-SUP-005` Bab XV §61–§62 (*Pengujian emulasi tidak boleh dilaporkan sebagai pengujian perangkat fisik; performa MacBook tidak mewakili Intel Core i3*)
- **Tanggal Pembaruan:** `2026-12-15` (WIB)
- **Revisi Kode:** `1b2af99` (`app v0.8.0` — `CP08` Vertical Slice Bed A `S00`–`S22`) — File tunggal mandiri `Smart_Greenhouse_IoT_Premium_Offline.html` = **`2.59 MB`** (`2.718.317` byte) & paket ZIP bersih `Smart_Greenhouse_IoT_Premium_Offline.zip` = **`1.46 MB`** (`1.531.790` byte).

---

## 1. Matriks Perangkat & Browser (Pemisahan Jujur Aktual vs Emulasi vs `NOT_RUN`)

| Lingkungan / Perangkat | Tipe Pengujian | Browser / Engine | Viewport Diuji | Status Aktual | Catatan & Temuan |
|---|---|---|---|---|---|
| **MacBook Air Apple Silicon (macOS 25.6.0 arm64)** | Fisik Lokal (AGY) | Chrome `159.0.8154.59` (Playwright) | `1920×1080`, `1366×768`, `1280×720` | **PASS** | Vertical Slice penuh Bed A `S00`–`S22` (`VS-01`–`VS-09`, termasuk sesi siswa #2 `S01`→`S21` & reset *in-flight* S21) bebas page vertical scroll & horizontal overflow; **1-file mandiri `file://` PASS** (`2.59 MB`, dual SHA-256 CSP, 19 WebP + Sandbox OOP + Fault Engine + `localStorage` resume + uji salin file tunggal tanpa `assets/`); `0` console error; `0` external request; GPU disposal `478/20 → 0/0`; build `720 ms`. |
| **MacBook Air Apple Silicon (WebGL Disabled)** | Simulasi Lokal (AGY) | Chrome `159` (`getContext = null`) | `1280×720` | **PASS** | Fallback otomatis ke aset 2D WebP Opsi D (`bg_bed_a_closeup_v002.webp`), interaksi penuh berjalan tanpa error. |
| **Mobile Touch Emulation** | **Emulasi Desktop** *(BUKAN perangkat fisik)* | Chrome `159` (`hasTouch: true`) | `360×800` | **PASS (Emulasi)** | `0` horizontal overflow pada `S00`, `S02`, `S03`, `S04`, `S13`, `S22`; hotspot `S03` disjoint tanpa tumpang tindih. |
| **Windows Laptop Sekolah (Intel Core i3, RAM 8 GB)** | Fisik Target Sekolah | Chrome / Edge | `1366×768`, `1280×720` | **`NOT_RUN`** | **Target wajib CP13.** Performa Apple Silicon tidak diklaim mewakili Intel Core i3. |
| **Linux Desktop / CI Runner** | OS Target | Chromium / Firefox | `1366×768` | **`NOT_RUN`** | Belum tersedia runner Linux/Docker lokal gratis (tercatat sejak `CP03-R1`). |
| **Firefox (macOS/Windows)** | Browser Target | Gecko | `1366×768` | **`NOT_RUN`** | Dijadwalkan pada `CP13`. |
| **Safari (macOS & iPhone fisik)** | Browser / Perangkat Fisik | WebKit | Desktop & iOS | **`NOT_RUN`** | Dijadwalkan pada `CP13`. |
| **Android Fisik & Tablet Fisik** | Perangkat Fisik | Chrome Android | `360×800` / Tablet | **`NOT_RUN`** | Dijadwalkan pada `CP13`. |

---

## 2. Anggaran Ukuran Paket & Target Performa Pra-CP13

| Metrik | Nilai Terukur Saat Ini (`1b2af99`, macOS arm64) | Target Realistis Sekolah (Core i3 8 GB, CP13) | Status |
|---|---|---|---|
| Ukuran `Smart_Greenhouse_IoT_Premium_Offline.html` / `.zip` | `2.59 MB` HTML tunggal mandiri (JS inline IIFE `950.54 kB` / gzip `262.15 kB` + CSS `51.45 kB` / gzip `10.51 kB` + 19 WebP & 2 SFX base64); `1.46 MB` ZIP user-only byte-reproducible | `<= 4.0 MB` pasca `CP09` aset final (`<= 25 MB` termasuk audio terkompresi `CP10`) | Terkendali |
| Permintaan jaringan eksternal | `0` request | `0` request (100% offline) | **PASS** |
| Pembersihan memori GPU WebGL | `478 geometries / 20 textures → 0 / 0` + clean rebuild | `0` leak saat reset/recreate | **PASS** |
| FPS & memori sesi panjang pada Core i3 8 GB | `NOT_RUN` | `>= 30 FPS` pada 3D (atau mulus 60 FPS pada fallback 2D), RAM tab `< 400 MB` | **`NOT_RUN` (CP13)** |
