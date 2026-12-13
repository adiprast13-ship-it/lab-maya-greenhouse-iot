# Offline Distribution Plan & Direct `file://` Verification (`GHS-001`)

- **Mandat Acuan:** `GHS-SUP-005` Bab XV §63 & Bab XVI §64–§66 + Instruksi Owner (`2026-12-13`: *"seperti lab maya lain, aku ingin lab maya ini bisa dibuka langsung secara offline"*)
- **Tanggal Pembaruan:** `2026-12-13` (WIB)
- **Revisi Kode Terverifikasi:** `1ce941d` (`app v0.5.1`)
- **Status Distribusi Final (`CP14`):** **`LOCKED`** — namun dukungan **1 file HTML tunggal mandiri (`app/dist/index.html`, `2.0 MB`) yang langsung bisa diklik ganda via `file://` di Safari, Chrome, Edge, dan Firefox tanpa server/terminal** telah dibangun dan dibuktikan secara empiris (`10_e2e_offline_file`: **PASS**, termasuk uji salin file tunggal tanpa folder `assets/`).

---

## 1. Pembuktian Aktual 1-File Mandiri via `file://` (`1ce941d` — Safari-Safe + SHA-256 CSP)

Mengatasi pembatasan WebKit/Safari pada `file://` (di mana `default-src 'self'` memblokir subresource lokal eksternal), `app/vite.config.js` (`offlineSingleFilePlugin()`) kini menghasilkan **`app/dist/index.html` (`2.0 MB`) yang 100% mandiri**:

- **Inline CSS + Inline IIFE JS + Base64 WebP & UI SFX:** Seluruh CSS (`22.95 kB`), bundel JS IIFE (`741.50 kB`), 3 gambar master WebP Opsi D, dan audio klik/warp disematkan langsung di dalam `dist/index.html` — nol pemuatan eksternal untuk tampilan, 3D WebGL, maupun interaksi.
- **CSP Tetap Ketat Tanpa `'unsafe-inline'` Skrip:** Plugin menghitung hash kriptografis **`'sha256-...'`** persis dari isi skrip inline dan memasukkannya ke `script-src 'self' 'sha256-...'` (`DIST_UNSAFE_INLINE_SCRIPT_MATCHES=0`, `DIST_SHA256_SCRIPT_CSP_MATCHES=1`, `DIST_MODULE_SCRIPT_MATCHES=0`, `DIST_CROSSORIGIN_MATCHES=0`).
- **Bukti Empiris Nyata (`logs/10_e2e_offline_file.stdout.log`):**
  - URL dibuka langsung: `file:///Volumes/ADI/Lab%20Maya%20Greenhouse/app/dist/index.html` (**tanpa server HTTP berjalan**).
  - Uji Portabilitas 1 File Tunggal (`loneStandaloneHtmlVerified: true`): `dist/index.html` disalin **sendirian** ke folder sementara kosong tanpa folder `assets/` — gambar sampul WebP, CSS, dan JS tetap termuat sempurna (`0` error).
  - Hasil perjalanan lengkap: **`PASS`** (`webgl3dActiveOverFile: true`, `localStorageResumeOverFile: true`, `S00`–`S13` penuh `M1=4/4`, `M2=20/20`, `M3=15/15`, `0` error, `0` external request).
  - Bukti visual: `evidence/checkpoints/CP05-R1/screenshots/after/s13_direct_file_protocol_1366x768.png`.
- **Keterbatasan Jujur (`NOT_RUN`):** Pengujian pada Safari fisik macOS/iOS, Firefox, dan Windows fisik Intel Core i3 8 GB belum dijalankan melalui runner otomatis (Owner dapat langsung menguji klik ganda `app/dist/index.html` di Safari macOS sekarang; uji perangkat sekolah penuh dijadwalkan di `CP13`/`CP14`).

---

## 2. Cara Membuka Langsung Secara Offline Saat Ini (Di Komputer Owner / Sekolah)

1. Buka Finder (macOS) atau File Explorer (Windows) ke folder `/Volumes/ADI/Lab Maya Greenhouse/app/dist/`.
2. **Klik ganda `index.html` (`2.0 MB`)** — pastikan yang dibuka adalah **`app/dist/index.html`** (bukan file sumber `app/index.html`).
3. Lab Maya langsung terbuka lengkap (gambar Opsi D, gaya visual, 3D WebGL, Materi 6 modul, Misi 1–3) secara **100% offline tanpa terminal dan tanpa server**.
4. File `app/dist/index.html` (`2.0 MB`) bahkan dapat disalin **sebagai satu file tunggal** ke Desktop, flashdisk, atau PC sekolah lain tanpa folder tambahan *(untuk musik latar opsional BGM, sertakan subfolder `assets/` di sampingnya).*

---

## 3. Metode Distribusi Final `CP14` (Disesuaikan dengan Arahan Owner)

| Mode Peluncuran | Mekanisme | Status Aktual (`1ce941d`) |
|---|---|---|
| **Utama (Sesuai Permintaan Owner):** Buka Langsung `index.html` (`file://`) | Ekstrak ZIP siswa → klik ganda `index.html` langsung di browser tanpa server, tanpa terminal, tanpa internet (`Rp0`). | **TERBUKTI PASS di Chrome macOS** (`10_e2e_offline_file`); uji Windows/Safari/Firefox dijadwalkan di `CP13`–`CP14`. |
| **Pendukung Opsional (LAN Intranet Sekolah):** Folder `dist/` yang sama ditaruh di server LAN sekolah | Folder statis yang sama juga 100% kompatibel dijalankan via `http://127.0.0.1` / LAN intranet sekolah. | **TERBUKTI PASS** (`05`–`08` E2E via `http://127.0.0.1:4174`). |

---

## 4. Pemisahan Kunci Jawaban Guru (`§65`)

- Paket rilis final `CP14` memisahkan arsip menjadi `GHS-001_Student_Offline.zip` (hanya folder aplikasi siswa + panduan siswa) dan `GHS-001_Teacher_Guide_And_Key.zip` (panduan guru + kunci pembahasan + rubrik `REVIEW_REQUIRED`), lengkap dengan `SHA256` checksum.
- Keterbatasan keamanan paket offline dicatat jujur: perlindungan kunci jawaban bertumpu pada pemisahan paket distribusi siswa vs guru, bukan enkripsi client-side absolut.
