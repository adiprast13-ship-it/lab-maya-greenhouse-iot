# Offline Distribution Plan & Direct `file://` Verification (`GHS-001`)

- **Mandat Acuan:** `GHS-SUP-005` Bab XV §63 & Bab XVI §64–§66 + Instruksi Owner (`2026-12-13`: *"seperti lab maya lain, aku ingin lab maya ini bisa dibuka langsung secara offline"*)
- **Tanggal Pembaruan:** `2026-12-13` (WIB)
- **Revisi Kode Terverifikasi:** `85a2559` (`app v0.5.1`)
- **Status Distribusi Final (`CP14`):** **`LOCKED`** — namun dukungan **buka langsung `app/dist/index.html` via `file://` (tanpa server / tanpa terminal)** telah dibangun dan dibuktikan secara empiris pada Chrome nyata (`10_e2e_offline_file`: **PASS**).

---

## 1. Pembuktian Aktual Buka Langsung via `file://` (`85a2559`)

Mengikuti pola **Lab Maya HACCP** (`<script defer src="...">`) dan **Lab Maya Coffeepreneur** (buka langsung offline tanpa terminal), `app/vite.config.js` kini menghasilkan paket produksi klasik IIFE (`dist/index.html` + `dist/assets/greenhouse-app-*.js` + `dist/assets/style-*.css` + aset lokal WebP/WAV/M4A):

- **Nol `type="module"` & Nol `crossorigin`:** `DIST_MODULE_SCRIPT_MATCHES=0`, `DIST_CROSSORIGIN_MATCHES=0` sehingga browser tidak memblokir pemuatan skrip akibat CORS `null` origin pada protokol `file://`.
- **CSP Tetap Ketat:** `script-src 'self'` tetap dipertahankan tanpa `'unsafe-inline'` pada skrip (keamanan XSS tidak dikompromikan).
- **Bukti Empiris Nyata (`logs/10_e2e_offline_file.stdout.log`):**
  - URL dibuka langsung: `file:///Volumes/ADI/Lab%20Maya%20Greenhouse/app/dist/index.html` (**tanpa server HTTP berjalan**).
  - Browser: Chrome `159.0.8154.58` (macOS arm64), viewport `1366×768`.
  - Hasil aktual: **`PASS`** — 3D WebGL greenhouse aktif (`webgl3dActiveOverFile: true`), gambar WebP & CSS termuat penuh, `localStorage` simpan & *resume* pasca-reload bekerja (`localStorageResumeOverFile: true`), seluruh perjalanan siswa `S00` → `S02-M1..M6` → `S03`–`S13` selesai (`M1=4/4`, `M2=20/20 PASSED`, `M3=15/15 PASSED`), **`0` console/page/CSP error**, **`0` external network requests**.
  - Bukti visual: `evidence/checkpoints/CP05-R1/screenshots/after/s13_direct_file_protocol_1366x768.png`.
- **Keterbatasan Jujur (`NOT_RUN`):** Pengujian buka langsung `file://` pada Safari fisik macOS/iOS, Firefox, dan Edge/Chrome Windows fisik Intel Core i3 8 GB belum dijalankan (dijadwalkan di `CP13`/`CP14`). Selain itu, pada `CP06` kelak, sandbox kode siswa (`<iframe sandbox="allow-scripts" srcdoc="...">`) akan diuji secara eksplisit baik pada `file://` maupun `http://127.0.0.1`!

---

## 2. Cara Membuka Langsung Secara Offline Saat Ini (Di Komputer Owner / Sekolah)

1. Pastikan folder `app/dist/` hasil `npm run build` sudah tersedia (pada workspace ini sudah langsung siap pakai).
2. Buka Finder (macOS) atau File Explorer (Windows) ke folder `app/dist/`.
3. **Klik ganda `index.html`** — Lab Maya langsung terbuka di browser (Chrome/Edge) secara **100% offline tanpa terminal dan tanpa server lokal**.
4. Untuk membagikan ke komputer lain tanpa internet, cukup salin seluruh folder `app/dist/` (ukuran `3.5 MB`) — jangan memisahkan `index.html` dari subfolder `assets/` (sama seperti aturan `BACA_DULU.txt` pada Lab Maya HACCP).

---

## 3. Metode Distribusi Final `CP14` (Disesuaikan dengan Arahan Owner)

| Mode Peluncuran | Mekanisme | Status Aktual (`85a2559`) |
|---|---|---|
| **Utama (Sesuai Permintaan Owner):** Buka Langsung `index.html` (`file://`) | Ekstrak ZIP siswa → klik ganda `index.html` langsung di browser tanpa server, tanpa terminal, tanpa internet (`Rp0`). | **TERBUKTI PASS di Chrome macOS** (`10_e2e_offline_file`); uji Windows/Safari/Firefox dijadwalkan di `CP13`–`CP14`. |
| **Pendukung Opsional (LAN Intranet Sekolah):** Folder `dist/` yang sama ditaruh di server LAN sekolah | Folder statis yang sama juga 100% kompatibel dijalankan via `http://127.0.0.1` / LAN intranet sekolah. | **TERBUKTI PASS** (`05`–`08` E2E via `http://127.0.0.1:4174`). |

---

## 4. Pemisahan Kunci Jawaban Guru (`§65`)

- Paket rilis final `CP14` memisahkan arsip menjadi `GHS-001_Student_Offline.zip` (hanya folder aplikasi siswa + panduan siswa) dan `GHS-001_Teacher_Guide_And_Key.zip` (panduan guru + kunci pembahasan + rubrik `REVIEW_REQUIRED`), lengkap dengan `SHA256` checksum.
- Keterbatasan keamanan paket offline dicatat jujur: perlindungan kunci jawaban bertumpu pada pemisahan paket distribusi siswa vs guru, bukan enkripsi client-side absolut.
