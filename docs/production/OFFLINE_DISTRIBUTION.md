# Offline Distribution & Standalone Packaging Verification (`GHS-001`)

- **Mandat Acuan:** `GHS-SUP-005` §63–§66 & `GHS-SUP-006` §14–§15, §18
- **Tanggal Pembaruan:** `2026-12-14` (WIB)
- **Revisi Kode Terverifikasi:** `5fc3dd0` (`app v0.6.0` — `CP06` Misi 1–4 + Zero-Essay `S05` + 5-Layer Isolated Sandbox + `AUD-CP06-01`)
- **Status Distribusi Final (`CP14`):** **`LOCKED`** — namun preview build offline mandiri **`Smart_Greenhouse_IoT_Premium_Offline.html`** dan paket alternatif **`Smart_Greenhouse_IoT_Premium_Offline.zip`** untuk Misi 1–4 (`S00`–`S17`) telah dibangun, diverifikasi byte-reproducible, dan diuji penuh langsung via protokol `file://` (termasuk sandbox iframe + Blob Worker + Mode AUTO World State 3!).

---

## 1. Arsitektur Standalone Single-File HTML (`Smart_Greenhouse_IoT_Premium_Offline.html`)

| Komponen | Metode Pemaketan (`app/vite.config.js` + `app/scripts/package_offline.mjs`) | Status |
|---|---|---|
| JavaScript Bundle + Three.js (`0.174.0`) + Virtual MQTT + Engine + Coding Station | Classic IIFE (`format: 'iife'`, `inlineDynamicImports: true`) di-inline ke 1 `<script>` tanpa `type="module"` atau `crossorigin` | **VERIFIED** |
| Kebijakan Keamanan CSP (Host & Sandbox Iframe) | Dual exact SHA-256 hash tanpa `'unsafe-inline'` di `script-src`: host `'sha256-GnjiCyHa+K51jV9SfBdArTil5pxADdbjoiq8A0P23As='` + sandbox iframe `'sha256-uJyBcrso2nZD1mgnMMVMF8WnzUXjOwMMMdkLjXPZgv4='` + `worker-src 'self' blob:` | **VERIFIED** |
| Runtime Kode Siswa (`CP06` S16–S17) | Null-origin `<iframe sandbox="allow-scripts">` + Dedicated `Blob` Worker + frozen prototypes + watchdog timeout `1500 ms` / `300 ms` — berjalan 100% offline bahkan langsung melalui `file://` tanpa mengorbankan isolasi keamanan | **VERIFIED (`file://` E2E PASS)** |
| CSS (`44.88 kB`) & Font Sistem | Di-inline ke `<style>`, `0` font CDN eksternal | **VERIFIED** |
| 3 Master Visual Opsi D + **16 Aset Item Studio 3D PBR (`item_*.webp`)** | `19` hash WebP unik (`22` referensi tertanam base64; deduplikasi via `ITEM_ASSET_MAP`, dipakai juga pada kartu OOP `S15`) | **VERIFIED** |
| Audio SFX & Chimes | `click_kenney_cc0.wav` & `warp_accent_artisticdude_cc0.wav` tertanam base64 + WebAudio chimes (`0` galat 404 saat unmute di `file://`) | **VERIFIED** |
| Penyimpanan Progres & Jurnal | `localStorage` lokal (`SNAPSHOT_SCHEMA_VERSION = 8`) + fallback bersih bila browser membatasi `file://` storage | **VERIFIED** |

---

## 2. Lokasi Absolut, Ukuran & SHA-256 Deliverable Offline (`5fc3dd0`)

1. **File HTML Mandiri (Klik Ganda Langsung):**
   - Path absolut: `/Volumes/ADI/Lab Maya Greenhouse/Smart_Greenhouse_IoT_Premium_Offline.html`
   - Ukuran aktual: **`2.49 MB`** (`2.611.348` byte)
   - SHA-256: `7510869bd22caaedeadbcbbac5f5f641baf597be25288795774dbe6d0a8d1782`
   - Host CSP Script SHA-256: `sha256-GnjiCyHa+K51jV9SfBdArTil5pxADdbjoiq8A0P23As=`
   - Sandbox Iframe CSP Script SHA-256: `sha256-uJyBcrso2nZD1mgnMMVMF8WnzUXjOwMMMdkLjXPZgv4=`
2. **Paket ZIP Offline Alternatif (User-Only Clean Bundle — Reproducible Byte-Identical):**
   - Path absolut: `/Volumes/ADI/Lab Maya Greenhouse/Smart_Greenhouse_IoT_Premium_Offline.zip`
   - Ukuran aktual: **`1.43 MB`** (`1.503.699` byte)
   - SHA-256 (deterministik via `TZ=UTC`, normalized `mtime`, `zip -X`, diverifikasi `cmp -s` 2× run beruntun): `488c19546cd3de9b8d4a973fb9ec481f35fe0dca175c94613d268e3cc118e213`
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
   - **Klik ganda `Smart_Greenhouse_IoT_Premium_Offline.html` (`2.49 MB`)** dengan **Safari, Google Chrome, Microsoft Edge, atau Firefox**.
   - File dapat disalin sendirian ke USB/Desktop tanpa folder tambahan; seluruh 19 aset WebP, WebGL 3D, virtual MQTT, dan Coding Station Sandbox OOP (`S14`–`S17`) langsung berjalan.
2. **Alternatif Ekstrak ZIP (Untuk PC Lab Sekolah):**
   - Ekstrak `Smart_Greenhouse_IoT_Premium_Offline.zip`, lalu klik ganda `Smart_Greenhouse_IoT_Premium_Offline.html` (atau jalankan `buka_lokal_mac_linux.sh` / `buka_lokal_windows.bat` bila browser sekolah membatasi `localStorage` pada `file://`).
3. **Keterbatasan Uji Lintas Perangkat (`NOT_RUN`):**
   - Uji otomatis `07_e2e_offline_file.log` dijalankan pada Chrome macOS arm64 (`PASS` penuh `S00`–`S17`, termasuk uji file tunggal terisolasi tanpa folder `assets/`).
   - Uji otomatis Safari fisik macOS/iOS, Windows perangkat sekolah (Intel Core i3 / RAM 8 GB), Linux, dan Firefox berstatus **`NOT_RUN`** (dijadwalkan uji langsung oleh Owner & tahap `CP13`).
