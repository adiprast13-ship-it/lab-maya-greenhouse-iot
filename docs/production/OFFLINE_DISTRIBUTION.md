# Offline Distribution & Standalone Packaging Verification (`GHS-001`)

- **Mandat Acuan:** `GHS-SUP-005` §63–§66 & `GHS-SUP-006` §14–§15, §18
- **Tanggal Pembaruan:** `2026-12-14` (WIB)
- **Revisi Kode Terverifikasi:** `9a2d69d` (`app v0.7.0` — `CP07` Misi 1–5 `S00`–`S22`, World State 4 `Reliable Smart`, Schema `v9` + Hardening `AUD-CP07-01`/`02`)
- **Status Distribusi Final (`CP14`):** **`LOCKED`** — namun preview build offline mandiri **`Smart_Greenhouse_IoT_Premium_Offline.html`** dan paket alternatif **`Smart_Greenhouse_IoT_Premium_Offline.zip`** untuk Misi 1–5 (`S00`–`S22`) telah dibangun, diverifikasi byte-reproducible (`EXACT_BYTE_IDENTICAL`), dan diuji penuh langsung via protokol `file://` dari `S00` hingga `S22` (`World State 4`, `95/95`).

---

## 1. Arsitektur Standalone Single-File HTML (`Smart_Greenhouse_IoT_Premium_Offline.html`)

| Komponen | Metode Pemaketan (`app/vite.config.js` + `app/scripts/package_offline.mjs`) | Status |
|---|---|---|
| JavaScript Bundle + Three.js (`0.174.0`) + Virtual MQTT + Coding & Fault Engine | Classic IIFE (`format: 'iife'`, `inlineDynamicImports: true`, `948.00 kB` / `261.29 kB` gzip) di-inline ke 1 `<script>` tanpa `type="module"` atau `crossorigin` | **VERIFIED** |
| Kebijakan Keamanan CSP (Host & Sandbox Iframe) | Dual exact SHA-256 hash tanpa `'unsafe-inline'` di `script-src`: host `'sha256-tWIQE2YFQ6dHONr8z9eWoEuuXrSB2a7574/jkcK3iZc='` + sandbox iframe `'sha256-uJyBcrso2nZD1mgnMMVMF8WnzUXjOwMMMdkLjXPZgv4='` + `worker-src 'self' blob:` | **VERIFIED** |
| Runtime Kode Siswa (`S16`–`S21`: `T01`–`T10`, `F01`–`F06`, Fluktuasi & AUTO) | Null-origin `<iframe sandbox="allow-scripts">` + Dedicated `Blob` Worker + frozen prototypes + watchdog timeout `1500 ms` / `300 ms` — berjalan 100% offline langsung via `file://` | **VERIFIED (`file://` E2E PASS S00–S22)** |
| CSS (`51.39 kB`) & Font Sistem | Di-inline ke `<style>`, `0` font CDN eksternal | **VERIFIED** |
| 3 Master Visual Opsi D + **16 Aset Item Studio 3D PBR (`item_*.webp`)** | `19/19` aset WebP (`3` master + `16` item studio) tertanam base64 | **VERIFIED** |
| Audio SFX & Chimes | `click_kenney_cc0.wav` & `warp_accent_artisticdude_cc0.wav` tertanam base64 + WebAudio chimes (`0` galat 404 saat unmute di `file://`) | **VERIFIED** |
| Penyimpanan Progres & Jurnal | `localStorage` lokal (`SNAPSHOT_SCHEMA_VERSION = 9`) + fallback bersih bila browser membatasi `file://` storage | **VERIFIED** |

---

## 2. Lokasi Absolut, Ukuran & SHA-256 Deliverable Offline (`9a2d69d`)

1. **File HTML Mandiri (Klik Ganda Langsung):**
   - Path absolut: `/Volumes/ADI/Lab Maya Greenhouse/Smart_Greenhouse_IoT_Premium_Offline.html`
   - Ukuran aktual: **`2.59 MB`** (`2.715.724` byte)
   - SHA-256: `191e5c177d07727cb155dca45101c45796c9465a037980400c66cc94754dccd3`
   - Host CSP Script SHA-256: `sha256-tWIQE2YFQ6dHONr8z9eWoEuuXrSB2a7574/jkcK3iZc=`
   - Sandbox Iframe CSP Script SHA-256: `sha256-uJyBcrso2nZD1mgnMMVMF8WnzUXjOwMMMdkLjXPZgv4=`
2. **Paket ZIP Offline Alternatif (User-Only Clean Bundle — Reproducible Byte-Identical):**
   - Path absolut: `/Volumes/ADI/Lab Maya Greenhouse/Smart_Greenhouse_IoT_Premium_Offline.zip`
   - Ukuran aktual: **`1.46 MB`** (`1.530.674` byte)
   - SHA-256 (deterministik via `TZ=UTC`, normalized `mtime`, `zip -X`, diverifikasi 2× run beruntun `EXACT_BYTE_IDENTICAL`): `be86ddec7d0c6629b297f1e6e9c10421180e5d80bbf79cb598c2561dafd1d737`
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
   - **Klik ganda `Smart_Greenhouse_IoT_Premium_Offline.html` (`2.59 MB`)** dengan **Safari, Google Chrome, Microsoft Edge, atau Firefox**.
   - File dapat disalin sendirian ke USB/Desktop tanpa folder tambahan; seluruh 19 aset WebP, WebGL 3D, virtual MQTT, Coding Station Sandbox OOP (`S14`–`S17`), dan Fault, Debugging & Commissioning Station (`S18`–`S22`) langsung berjalan.
2. **Alternatif Ekstrak ZIP (Untuk PC Lab Sekolah):**
   - Ekstrak `Smart_Greenhouse_IoT_Premium_Offline.zip`, lalu klik ganda `Smart_Greenhouse_IoT_Premium_Offline.html` (atau jalankan `buka_lokal_mac_linux.sh` / `buka_lokal_windows.bat` bila browser sekolah membatasi `localStorage` pada `file://`).
3. **Keterbatasan Uji Lintas Perangkat (`NOT_RUN`):**
   - Uji otomatis `07_e2e_offline_file.log` dijalankan pada Chrome macOS arm64 (`PASS` penuh `S00`–`S22` → World State 4, termasuk uji file tunggal terisolasi tanpa folder `assets/`).
   - Uji otomatis Safari fisik macOS/iOS, Windows perangkat sekolah (Intel Core i3 / RAM 8 GB), Linux, dan Firefox berstatus **`NOT_RUN`** (dijadwalkan uji langsung oleh Owner & tahap `CP08`/`CP13`).
