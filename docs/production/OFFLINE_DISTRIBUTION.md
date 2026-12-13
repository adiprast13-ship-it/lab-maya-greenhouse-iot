# Offline Distribution & Standalone Packaging Verification (`GHS-001`)

- **Mandat Acuan:** `GHS-SUP-005` §63–§66 & `GHS-SUP-006` §14–§15, §18
- **Tanggal Pembaruan:** `2026-12-13` (WIB)
- **Revisi Kode Terverifikasi:** `fb08c40` (`app v0.5.2`; test helper HEAD `b19a157`, `0` perubahan `app/src/`)
- **Status Distribusi Final (`CP14`):** **`LOCKED`** — namun preview build offline mandiri **`Smart_Greenhouse_IoT_Premium_Offline.html`** dan paket alternatif **`Smart_Greenhouse_IoT_Premium_Offline.zip`** sudah dibangun, diuji langsung via `file://`, dan diverifikasi integritasnya.

---

## 1. Feasibility & Arsitektur Standalone Single-File HTML (`Smart_Greenhouse_IoT_Premium_Offline.html`)

Hasil uji kelayakan `GHS-SUP-006 §14`: **FORMAT SINGLE HTML 100% LAYAK & TERBUKTI BERJALAN LANGSUNG VIA `file://`** (setara `cofeepreneur-spa.html`, dengan tambahan 16 aset 3D studio WebP & Three.js WebGL2 penuh):

| Komponen | Metode Pemaketan (`app/vite.config.js` + `app/scripts/package_offline.mjs`) | Status |
|---|---|---|
| JavaScript Bundle + Three.js (`0.174.0`) + Virtual MQTT + Engine | Classic IIFE (`format: 'iife'`, `inlineDynamicImports: true`) di-inline ke `<script>` tanpa `type="module"` atau `crossorigin` | **VERIFIED** |
| Kebijakan Keamanan CSP | Hash kriptografis tepat `script-src 'self' 'sha256-xAT9rHtiqrLfCN5E3KvHkcxOvv5ixKr4AaYN3PzJrBk='` (**0 `'unsafe-inline'` skrip**) | **VERIFIED** |
| CSS (`36.21 kB`) & Font Sistem | Di-inline ke `<style>`, 0 font CDN eksternal | **VERIFIED** |
| 3 Master Visual Opsi D + **16 Aset Item Studio 3D PBR (`item_*.webp`)** | 16 item studio di-inline tepat **1× per aset** (deduplikasi via `ITEM_ASSET_MAP`) + 3 Master Opsi D tertanam penuh sebagai `data:image/webp;base64,...` (**`19` hash WebP unik** / `22` referensi tertanam: `BG-002` pada 4 slot sampul/overlay/lobi/fallback + `BG-004` + `BG-005`; Safari `file://` safe!) | **VERIFIED** |
| Audio SFX & Chimes | `click_kenney_cc0.wav` & `warp_accent_artisticdude_cc0.wav` tertanam base64 + WebAudio chimes (0 galat 404 saat unmute di `file://`) | **VERIFIED** |
| Penyimpanan Progres & Jurnal | `localStorage` lokal (`SNAPSHOT_SCHEMA_VERSION = 7`) + fallback bersih bila browser membatasi `file://` storage | **VERIFIED** |
| Runtime Kode Siswa (`CP06` mendatang) | Tetap `LOCKED`; saat CP06 dibuka, isolasi sandbox tetap diprioritaskan (tidak dikorbankan demi single-HTML) | **LOCKED CP06** |

---

## 2. Lokasi Absolut, Ukuran & SHA-256 Deliverable Offline (`fb08c40`)

1. **File HTML Mandiri (Klik Ganda Langsung):**
   - Path absolut: `/Volumes/ADI/Lab Maya Greenhouse/Smart_Greenhouse_IoT_Premium_Offline.html`
   - Ukuran aktual: **`2.39 MB`** (`2.505.843` byte)
   - SHA-256: `0125ff9366402e10b05edb5e554655a55b90100a19dc70e1e758e36a41a4bf8a`
   - CSP Script SHA-256: `sha256-xAT9rHtiqrLfCN5E3KvHkcxOvv5ixKr4AaYN3PzJrBk=`
2. **Paket ZIP Offline Alternatif (User-Only Clean Bundle — Reproducible Byte-Identical):**
   - Path absolut: `/Volumes/ADI/Lab Maya Greenhouse/Smart_Greenhouse_IoT_Premium_Offline.zip`
   - Ukuran aktual: **`1.40 MB`** (`1.472.559` byte)
   - SHA-256 (deterministik via `TZ=UTC`, normalized `mtime`, `zip -X`): `ed88e8361a67f2d084bb126f8c8fa7026352593a2fe69c2ac34a606fbe326449`
   - Isi paket ZIP (diverifikasi **0 `node_modules`, 0 `.git`, 0 `.DS_Store`, 0 `__GHS_CP03__`, 0 kredensial, 0 aset legacy**):
     - `Smart_Greenhouse_IoT_Premium_Offline.html`
     - `BACA_DULU_OFFLINE.txt`
     - `buka_lokal_mac_linux.sh` (launcher HTTP lokal opsional nol-unduhan)
     - `buka_lokal_windows.bat` (launcher Windows opsional nol-unduhan)
     - `SHA256SUMS.txt`

---

## 3. Petunjuk Membuka Aplikasi untuk Owner & Sekolah

1. **Cara Tercepat (Nol Server, Nol Terminal, Nol Internet):**
   - Buka Finder / File Explorer ke `/Volumes/ADI/Lab Maya Greenhouse/`.
   - **Klik ganda `Smart_Greenhouse_IoT_Premium_Offline.html` (`2.39 MB`)** dengan **Safari, Google Chrome, Microsoft Edge, atau Firefox**.
   - File ini dapat disalin **sendirian** ke USB/Desktop tanpa folder tambahan dan seluruh 16 aset item 3D + 3 master Opsi D tetap tampil penuh.
2. **Alternatif Ekstrak ZIP (Untuk Distribusi ke PC Lab Sekolah):**
   - Ekstrak `Smart_Greenhouse_IoT_Premium_Offline.zip`, lalu klik ganda `Smart_Greenhouse_IoT_Premium_Offline.html` (atau jalankan `buka_lokal_mac_linux.sh` / `buka_lokal_windows.bat` apabila kebijakan browser sekolah membatasi `localStorage` pada protokol `file://`).
3. **Keterbatasan Uji Lintas Perangkat (`NOT_RUN`):**
   - Uji otomatis `10_e2e_offline_file` dijalankan pada Chrome macOS arm64 (`PASS`, termasuk uji file tunggal terisolasi tanpa folder `assets/`).
   - Uji otomatis Safari fisik macOS/iOS, Windows perangkat sekolah (Intel Core i3 / RAM 8 GB), dan Firefox berstatus **`NOT_RUN`** (dijadwalkan uji langsung oleh Owner & tahap `CP13`).
