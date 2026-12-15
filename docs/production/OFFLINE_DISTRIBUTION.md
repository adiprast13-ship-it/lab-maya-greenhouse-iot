# Offline Distribution & Standalone Packaging Verification (`GHS-001`)

- **Mandat Acuan:** `GHS-SUP-005` §63–§66 & `GHS-SUP-006` §14–§15, §18
- **Tanggal Pembaruan:** `2026-12-15` (WIB)
- **Revisi Kode Terverifikasi:** `app v0.10.0-alpha.1` (`CP10` Audio Integration Phase 1 Ready — `BLOCKED_PENDING_OWNER_RECORDING`, `CP09 APPROVED_CLOSED 2026-12-15 22:28 WIB`)
- **Status Distribusi Final (`CP14`):** **`LOCKED`** — namun preview build offline mandiri **`Smart_Greenhouse_IoT_Premium_Offline.html`** dan paket alternatif **`Smart_Greenhouse_IoT_Premium_Offline.zip`** untuk Bed A (`S00`–`S22`, Misi 1–5 + Aset Final `CP09`) telah dibangun, diverifikasi byte-reproducible (`EXACT_BYTE_IDENTICAL`), berada di bawah batas anggaran `4.0 MB` (`2.83 MB`), dan diuji penuh langsung via protokol `file://` dari `S00` hingga `S22` (`World State 4`, `95/95`).

---

## 1. Arsitektur Standalone Single-File HTML (`Smart_Greenhouse_IoT_Premium_Offline.html`)

| Komponen | Metode Pemaketan (`app/vite.config.js` + `app/scripts/package_offline.mjs`) | Status |
|---|---|---|
| JavaScript Bundle + Three.js (`0.174.0`) + Virtual MQTT + Coding & Fault Engine + Final Assets + Multi-Channel Audio | Classic IIFE (`format: 'iife'`, `inlineDynamicImports: true`, `962.46 kB` / `266.17 kB` gzip) di-inline ke 1 `<script>` tanpa `type="module"` atau `crossorigin` | **VERIFIED** |
| Kebijakan Keamanan CSP (Host & Sandbox Iframe) | Dual exact SHA-256 hash tanpa `'unsafe-inline'` di `script-src`: host `'sha256-6TXaJfse5QdFHjyAMsMtvhb3ESUDak8wK5GkNlVQ0tA='` + sandbox iframe `'sha256-uJyBcrso2nZD1mgnMMVMF8WnzUXjOwMMMdkLjXPZgv4='` + `worker-src 'self' blob:` | **VERIFIED** |
| Runtime Kode Siswa (`S16`–`S21`: `T01`–`T10`, `F01`–`F06`, Fluktuasi & AUTO) | Null-origin `<iframe sandbox="allow-scripts">` + Dedicated `Blob` Worker + frozen prototypes + watchdog timeout `1500 ms` / `300 ms` — berjalan 100% offline langsung via `file://` | **VERIFIED (`file://` E2E PASS S00–S22)** |
| CSS (`54.36 kB` / `11.01 kB` gzip) & Font Sistem | Di-inline ke `<style>`, `0` font CDN eksternal | **VERIFIED** |
| **27 Aset Visual Final WebP** (`3` Master Opsi D + `16` Item 3D PBR + `4` Pembina + `4` Backdrop Stasiun) | **`27 / 27` aset WebP unik** tertanam base64 (`0` aset yatim; `30/30` cocok di `ASSET_LICENSE_MANIFEST.md`) | **VERIFIED** |
| Audio Multi-Kanal (VO + SFX + Ambience Auto-Ducking 30%) | `click_kenney_cc0.wav` & `warp_accent_artisticdude_cc0.wav` tertanam base64 + auto-embed MP3 dubbing Owner siap di `vite.config.js` (`0/46` rekaman Owner terpasang, batas `<= 25 MiB` saat dubbing terpasang) | **READY (`0/46` Owner VO Pending)** |
| Penyimpanan Progres & Jurnal | `localStorage` lokal (`SNAPSHOT_SCHEMA_VERSION = 9`) + fallback bersih bila browser membatasi `file://` storage | **VERIFIED** |

---

## 2. Lokasi Absolut, Ukuran & SHA-256 Deliverable Offline (`app v0.10.0-alpha.1`)

1. **File HTML Mandiri (Klik Ganda Langsung):**
   - Path absolut: `/Volumes/ADI/Lab Maya Greenhouse/Smart_Greenhouse_IoT_Premium_Offline.html`
   - Ukuran aktual: **`2.84 MB`** (`2.974.151` byte — **`<= 4.0 MiB` baseline / `<= 25.0 MiB` pasca dubbing Owner**)
   - SHA-256: `945a73fbbd7088aa622f4cb9df3ea9b5a3c5f817b54a845859f6148f6b817a50`
   - Host CSP Script SHA-256: `sha256-6TXaJfse5QdFHjyAMsMtvhb3ESUDak8wK5GkNlVQ0tA=`
   - Sandbox Iframe CSP Script SHA-256: `sha256-uJyBcrso2nZD1mgnMMVMF8WnzUXjOwMMMdkLjXPZgv4=`
2. **Paket ZIP Offline Alternatif (User-Only Clean Bundle — Reproducible Byte-Identical):**
   - Path absolut: `/Volumes/ADI/Lab Maya Greenhouse/Smart_Greenhouse_IoT_Premium_Offline.zip`
   - Ukuran aktual: **`1.63 MB`** (`1.707.934` byte)
   - SHA-256: `f492399c367d54010642adf44674b77f448b5aa8978e9b8982170460a50c7eb5`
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
