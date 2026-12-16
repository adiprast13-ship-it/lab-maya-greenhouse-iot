# Offline Distribution & Standalone Packaging Verification (`GHS-001`)

- **Mandat Acuan:** `GHS-SUP-005` §63–§66 & `GHS-SUP-006` §14–§15, §18
- **Tanggal Pembaruan:** `2026-12-16` (WIB)
- **Revisi Kode Terverifikasi:** `21fed6c` (`app v0.10.0` — `CP10` Audio Integration: `46/46` MP3 Narasi Suara Berbasis Sampel Suara Owner + Multi-Channel Audio Engine, `CP09 APPROVED_CLOSED 2026-12-15 22:28 WIB`)
- **Status Distribusi Final (`CP14`):** **`LOCKED`** — namun preview build offline mandiri **`Smart_Greenhouse_IoT_Premium_Offline.html`** dan paket alternatif **`Smart_Greenhouse_IoT_Premium_Offline.zip`** untuk Bed A (`S00`–`S22`, Misi 1–5 + `27/27` Aset Visual Final `CP09` + `46/46` MP3 Narasi Suara `CP10`) telah dibangun, diverifikasi byte-reproducible (`EXACT_BYTE_IDENTICAL`), berada jauh di bawah batas anggaran audio `25.0 MiB` (`7.96 MB`), dan diuji penuh langsung via protokol `file://` dari `S00` hingga `S22` (`World State 4`, `95/95`).

---

## 1. Arsitektur Standalone Single-File HTML (`Smart_Greenhouse_IoT_Premium_Offline.html`)

| Komponen | Metode Pemaketan (`app/vite.config.js` + `app/scripts/package_offline.mjs`) | Status |
|---|---|---|
| JavaScript Bundle + Three.js (`0.174.0`) + Virtual MQTT + Coding & Fault Engine + Final Assets + Multi-Channel Audio | Classic IIFE (`format: 'iife'`, `inlineDynamicImports: true`, `973.61 kB` / `269.59 kB` gzip) di-inline ke 1 `<script>` tanpa `type="module"` atau `crossorigin` | **VERIFIED** |
| Kebijakan Keamanan CSP (Host & Sandbox Iframe) | Dual exact SHA-256 hash tanpa `'unsafe-inline'` di `script-src`: host `'sha256-+WHZKqHVse8MXsdQLlF2DJCkRAChu7TQ0CeT3Pc04S0='` + sandbox iframe `'sha256-uJyBcrso2nZD1mgnMMVMF8WnzUXjOwMMMdkLjXPZgv4='` + `worker-src 'self' blob:` | **VERIFIED** |
| Runtime Kode Siswa (`S16`–`S21`: `T01`–`T10`, `F01`–`F06`, Fluktuasi & AUTO) | Null-origin `<iframe sandbox="allow-scripts">` + Dedicated `Blob` Worker + frozen prototypes + watchdog timeout `1500 ms` / `300 ms` — berjalan 100% offline langsung via `file://` | **VERIFIED (`file://` E2E PASS S00–S22)** |
| CSS (`54.36 kB` / `11.01 kB` gzip) & Font Sistem | Di-inline ke `<style>`, `0` font CDN eksternal | **VERIFIED** |
| **27 Aset Visual Final WebP** (`3` Master Opsi D + `16` Item 3D PBR + `4` Pembina + `4` Backdrop Stasiun) | **`27 / 27` aset WebP unik** tertanam base64 (`0` aset yatim; `30/30` cocok di `ASSET_LICENSE_MANIFEST.md`) | **VERIFIED** |
| Audio Multi-Kanal (**46/46 MP3 Narasi Suara Owner** + 2 SFX + Ambience Auto-Ducking 30%) | **`46 / 46` MP3 unik** (`3.83 MB`, `0` clipping) + `2` WAV SFX CC0 tertanam base64 ke HTML mandiri (**`7.96 MB` `<= 25 MiB`**); pemutaran live via `file://` & HTTP lulus E2E (`0` galat) | **VERIFIED (`46/46` EMBEDDED)** |
| Penyimpanan Progres & Jurnal | `localStorage` lokal (`SNAPSHOT_SCHEMA_VERSION = 9`) + fallback bersih bila browser membatasi `file://` storage | **VERIFIED** |

---

## 2. Lokasi Absolut, Ukuran & SHA-256 Deliverable Offline (`21fed6c`, `app v0.10.0`)

1. **File HTML Mandiri (Klik Ganda Langsung — Termasuk 46/46 Narasi Suara & 27/27 WebP):**
   - Path absolut: `/Volumes/ADI/Lab Maya Greenhouse/Smart_Greenhouse_IoT_Premium_Offline.html`
   - Ukuran aktual: **`7.96 MB`** (`8.345.718` byte — **`<= 25.0 MiB` budget dengan audio PASS**)
   - SHA-256 (deterministik, diverifikasi 2× run beruntun `EXACT_BYTE_IDENTICAL`): `fcd529699ff3b68d1fad1b95610415c87ff80859dee8174c10ec8f8c8d662091`
   - Host CSP Script SHA-256: `sha256-+WHZKqHVse8MXsdQLlF2DJCkRAChu7TQ0CeT3Pc04S0=`
   - Sandbox Iframe CSP Script SHA-256: `sha256-uJyBcrso2nZD1mgnMMVMF8WnzUXjOwMMMdkLjXPZgv4=`
2. **Paket ZIP Offline Alternatif (User-Only Clean Bundle — Reproducible Byte-Identical):**
   - Path absolut: `/Volumes/ADI/Lab Maya Greenhouse/Smart_Greenhouse_IoT_Premium_Offline.zip`
   - Ukuran aktual: **`5.45 MB`** (`5.719.616` byte)
   - SHA-256 (deterministik 2× run beruntun `EXACT_BYTE_IDENTICAL`): `44c85eb14de10e169f5be825f625f580d6e2fa9be0168d008e63b6af9f8b7dc6`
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
   - **Klik ganda `Smart_Greenhouse_IoT_Premium_Offline.html` (`7.96 MB`)** dengan **Safari, Google Chrome, Microsoft Edge, atau Firefox**.
   - File dapat disalin sendirian ke USB/Desktop tanpa folder tambahan; seluruh 27 aset WebP final, **46/46 narasi suara MP3**, WebGL 3D + plakat status OLED, Meja Kerja `S07`, virtual MQTT, Coding Station Sandbox OOP (`S14`–`S17`), dan Fault/Debugging/Commissioning (`S18`–`S22`) langsung berjalan.
2. **Alternatif Ekstrak ZIP (Untuk PC Lab Sekolah):**
   - Ekstrak `Smart_Greenhouse_IoT_Premium_Offline.zip`, lalu klik ganda `Smart_Greenhouse_IoT_Premium_Offline.html` (atau jalankan `buka_lokal_mac_linux.sh` / `buka_lokal_windows.bat` bila browser sekolah membatasi `localStorage` pada `file://`).
3. **Keterbatasan Uji Lintas Perangkat (`NOT_RUN`):**
   - Uji otomatis `evidence/checkpoints/CP10/logs/09_e2e_offline_file.log` & `06_e2e_cp10_audio_controls.log` dijalankan pada Chrome macOS arm64 (`PASS` penuh `S00`–`S22` → World State 4 + pemutaran live MP3 tertanam langsung via `file://`).
   - Uji otomatis Safari fisik macOS/iOS, Windows perangkat sekolah (Intel Core i3 / RAM 8 GB), Linux, dan Firefox berstatus **`NOT_RUN`** (dijadwalkan uji langsung oleh Owner & tahap `CP13`).
