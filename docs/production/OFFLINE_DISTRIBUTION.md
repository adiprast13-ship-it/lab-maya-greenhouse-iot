# Offline Distribution & Standalone Packaging Verification (`GHS-001`)

- **Mandat Acuan:** `GHS-SUP-005` §63–§66 & `GHS-SUP-006` §14–§15, §18
- **Tanggal Pembaruan:** `2026-12-15` (WIB)
- **Revisi Kode Terverifikasi:** `4d148d5` (`app v0.9.0` — `CP09` Final Asset Production: 4 Pembina Greenhouse, Plakat Status OLED 3D & Beku Animasi FX, 4 Backdrop Stasiun & Meja Kerja `S07`, Audit `30/30` Aset)
- **Status Distribusi Final (`CP14`):** **`LOCKED`** — namun preview build offline mandiri **`Smart_Greenhouse_IoT_Premium_Offline.html`** dan paket alternatif **`Smart_Greenhouse_IoT_Premium_Offline.zip`** untuk Bed A (`S00`–`S22`, Misi 1–5 + Aset Final `CP09`) telah dibangun, diverifikasi byte-reproducible (`EXACT_BYTE_IDENTICAL`), berada di bawah batas anggaran `4.0 MB` (`2.83 MB`), dan diuji penuh langsung via protokol `file://` dari `S00` hingga `S22` (`World State 4`, `95/95`).

---

## 1. Arsitektur Standalone Single-File HTML (`Smart_Greenhouse_IoT_Premium_Offline.html`)

| Komponen | Metode Pemaketan (`app/vite.config.js` + `app/scripts/package_offline.mjs`) | Status |
|---|---|---|
| JavaScript Bundle + Three.js (`0.174.0`) + Virtual MQTT + Coding & Fault Engine + Final Assets | Classic IIFE (`format: 'iife'`, `inlineDynamicImports: true`, `955.63 kB` / `264.04 kB` gzip) di-inline ke 1 `<script>` tanpa `type="module"` atau `crossorigin` | **VERIFIED** |
| Kebijakan Keamanan CSP (Host & Sandbox Iframe) | Dual exact SHA-256 hash tanpa `'unsafe-inline'` di `script-src`: host `'sha256-g2cQpz75nYUa9gYoFV7AGz62hwESW2LvMXgEi1GVI2I='` + sandbox iframe `'sha256-uJyBcrso2nZD1mgnMMVMF8WnzUXjOwMMMdkLjXPZgv4='` + `worker-src 'self' blob:` | **VERIFIED** |
| Runtime Kode Siswa (`S16`–`S21`: `T01`–`T10`, `F01`–`F06`, Fluktuasi & AUTO) | Null-origin `<iframe sandbox="allow-scripts">` + Dedicated `Blob` Worker + frozen prototypes + watchdog timeout `1500 ms` / `300 ms` — berjalan 100% offline langsung via `file://` | **VERIFIED (`file://` E2E PASS S00–S22)** |
| CSS (`52.99 kB` / `10.79 kB` gzip) & Font Sistem | Di-inline ke `<style>`, `0` font CDN eksternal | **VERIFIED** |
| **27 Aset Visual Final WebP** (`3` Master Opsi D + `16` Item 3D PBR + `4` Pembina + `4` Backdrop Stasiun) | **`27 / 27` aset WebP unik** tertanam base64 (`0` aset yatim; `30/30` cocok di `ASSET_LICENSE_MANIFEST.md`) | **VERIFIED** |
| Audio SFX & Chimes | `click_kenney_cc0.wav` & `warp_accent_artisticdude_cc0.wav` tertanam base64 + WebAudio chimes (`0` galat 404 saat unmute di `file://`; BGM `.m4a` khusus HTTP lokal) | **VERIFIED** |
| Penyimpanan Progres & Jurnal | `localStorage` lokal (`SNAPSHOT_SCHEMA_VERSION = 9`) + fallback bersih bila browser membatasi `file://` storage | **VERIFIED** |

---

## 2. Lokasi Absolut, Ukuran & SHA-256 Deliverable Offline (`4d148d5`)

1. **File HTML Mandiri (Klik Ganda Langsung):**
   - Path absolut: `/Volumes/ADI/Lab Maya Greenhouse/Smart_Greenhouse_IoT_Premium_Offline.html`
   - Ukuran aktual: **`2.83 MB`** (`2.965.627` byte — **`<= 4.0 MiB` budget Core i3 8 GB PASS**)
   - SHA-256 (deterministik, diverifikasi 2× run beruntun `EXACT_BYTE_IDENTICAL`): `eba2864d6737fbcd5b56edcac7540e20bdb8779a9576b9bfd60123a2ee3b1890`
   - Host CSP Script SHA-256: `sha256-g2cQpz75nYUa9gYoFV7AGz62hwESW2LvMXgEi1GVI2I=`
   - Sandbox Iframe CSP Script SHA-256: `sha256-uJyBcrso2nZD1mgnMMVMF8WnzUXjOwMMMdkLjXPZgv4=`
2. **Paket ZIP Offline Alternatif (User-Only Clean Bundle — Reproducible Byte-Identical):**
   - Path absolut: `/Volumes/ADI/Lab Maya Greenhouse/Smart_Greenhouse_IoT_Premium_Offline.zip`
   - Ukuran aktual: **`1.63 MB`** (`1.705.428` byte)
   - SHA-256 (deterministik via `TZ=UTC`, normalized `mtime`, `zip -X`, diverifikasi 2× run beruntun `EXACT_BYTE_IDENTICAL`): `b5fe2fa96e320cb1a969fdcc9ac63977619f927173b12dd777925e607dc4ff2c`
   - Isi paket ZIP (**0 `node_modules`, 0 `.git`, 0 `.DS_Store`, 0 `__GHS_CP03__`, 0 kredensial, 0 aset legacy**):
     - `Smart_Greenhouse_IoT_Premium_Offline.html`
     - `BACA_DULU_OFFLINE.txt`
     - `buka_lokal_mac_linux.sh`
     - `buka_lokal_windows.bat`
     - `SHA256SUMS.txt`

---

## 3. Petunjuk Membuka Aplikasi untuk Owner & Sekolah

1. **Cara Tercepat (Nol Server, Nol Terminal, Nol Internet):**
   - Buka Finder / File Explorer ke `/Volumes/ADI/Lab Maya Greenhouse/`.
   - **Klik ganda `Smart_Greenhouse_IoT_Premium_Offline.html` (`2.83 MB`)** dengan **Safari, Google Chrome, Microsoft Edge, atau Firefox**.
   - File dapat disalin sendirian ke USB/Desktop tanpa folder tambahan; seluruh 27 aset WebP final, WebGL 3D + plakat status OLED, Meja Kerja `S07`, virtual MQTT, Coding Station Sandbox OOP (`S14`–`S17`), dan Fault/Debugging/Commissioning (`S18`–`S22`) langsung berjalan.
2. **Alternatif Ekstrak ZIP (Untuk PC Lab Sekolah):**
   - Ekstrak `Smart_Greenhouse_IoT_Premium_Offline.zip`, lalu klik ganda `Smart_Greenhouse_IoT_Premium_Offline.html` (atau jalankan `buka_lokal_mac_linux.sh` / `buka_lokal_windows.bat` bila browser sekolah membatasi `localStorage` pada `file://`).
3. **Keterbatasan Uji Lintas Perangkat (`NOT_RUN`):**
   - Uji otomatis `08_e2e_offline_file.log` dijalankan pada Chrome macOS arm64 (`PASS` penuh `S00`–`S22` → World State 4, termasuk uji file tunggal terisolasi tanpa folder `assets/`).
   - Uji otomatis Safari fisik macOS/iOS, Windows perangkat sekolah (Intel Core i3 / RAM 8 GB), Linux, dan Firefox berstatus **`NOT_RUN`** (dijadwalkan uji langsung oleh Owner & tahap `CP13`).
