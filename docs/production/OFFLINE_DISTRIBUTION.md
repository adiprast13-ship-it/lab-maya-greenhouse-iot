# Offline Distribution Plan & Verification (`GHS-001`)

- **Mandat Acuan:** `GHS-SUP-005` Bab XV §63 & Bab XVI §64–§66 (*Jangan menganggap folder build otomatis berjalan lewat `file://`; buktikan metode peluncuran aktual*)
- **Tanggal:** `2026-12-13` (WIB)
- **Status Distribusi Final:** **`LOCKED` (`CP14` belum dimulai)** — Dokumen ini menetapkan kontrak teknis offline aktual saat ini (`4080e0b`) dan rencana distribusi sekolah Rp0 untuk `CP14`.

---

## 1. Status Verifikasi Offline Aktual (`4080e0b`)

1. **Nol Ketergantungan Internet/CDN/API Berbayar:**
   - Seluruh pengujian browser (`cp05_r1.test.mjs`, `cp05.test.mjs`, `cp04.test.mjs`, `cp03.test.mjs`) memasang *network request guard* dan membuktikan **`externalRequestsCount === 0`**.
   - CSP aktif di `app/index.html`: `default-src 'self'; script-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; object-src 'none'; base-uri 'self'`.
   - Font memakai `system-ui` lokal, ikon & diagram materi menggunakan SVG safe-DOM lokal, Three.js dibundel di `dist/assets/`, dan broker MQTT berjalan 100% di memori lokal (`virtualMqttBroker.js`).
2. **Alasan Teknis `dist/` Tidak Dapat Diasumsikan Berjalan via `file://`:**
   - Vite menghasilkan `<script type="module">` (ES Modules). Browser modern (Chrome/Edge/Firefox/Safari) memblokir pemuatan ES Module lintas-file pada skema `file://` karena kebijakan CORS `null` origin.
   - Oleh karena itu, paket distribusi `CP14` **wajib** menyertakan mekanisme peluncuran server HTTP lokal `127.0.0.1` tanpa internet dan tanpa `npm install`, ATAU dibundel dalam mode single-file / static portable server yang telah diuji aktual pada lingkungan bersih.

---

## 2. Opsi Metode Distribusi Final `CP14` (Menunggu Keputusan Owner §80)

| Opsi | Mekanisme Peluncuran di Lab Komputer Sekolah (Rp0, Tanpa Internet) | Kelebihan | Keterbatasan |
|---|---|---|---|
| **Opsi A (Direkomendasikan): Paket Static `dist/` + Launcher Lokal Otomatis** | ZIP berisi folder `dist/` siap pakai + skrip peluncur ganda (`Mulai_Lab_Windows.bat` via Python/PowerShell HTTP lokal port `4173`, `Mulai_Lab_Mac_Linux.command` via `python3 -m http.server`) yang otomatis membuka browser ke `http://127.0.0.1:4173/`. | 100% kompatibel dengan ES Modules, WebGL, CSP ketat, dan Web Worker / iframe sandbox `CP06`; ukuran ringkas (`< 25 MB`); tidak perlu `npm install`. | Membutuhkan izin menjalankan skrip `.bat`/`.command` lokal (Windows PowerShell bawaan tidak perlu instalasi tambahan). |
| **Opsi B: Web Static Internal Server Sekolah (LAN Intranet)** | Folder `dist/` disalin langsung ke komputer server lab sekolah (XAMPP / Nginx / Python HTTP) lalu diakses seluruh PC siswa melalui LAN lokal tanpa internet. | Siswa cukup klik bookmark browser LAN sekolah tanpa menyalin file ke tiap PC. | Membutuhkan 1 PC/server LAN aktif di ruang lab. |
| **Opsi C: Kombinasi A + B** | Satu folder `dist/` yang sama dapat langsung dijalankan di server LAN sekolah **maupun** lewat launcher portable offline per-PC. | Paling fleksibel untuk kondisi sekolah yang beragam; biaya tetap **Rp0**. | Wajib menguji kedua metode secara aktual pada lingkungan bersih di `CP14`. |

---

## 3. Batas Keamanan Kunci Jawaban Guru pada Paket Offline (§65)

- Kunci pembahasan guru dan rubrik peninjauan (`REVIEW_REQUIRED`) akan disimpan sebagai **dokumen terpisah khusus guru** di luar bundle aplikasi siswa `dist/`, sehingga tidak pernah muncul pada alur normal siswa.
- Sesuai prinsip kejujuran §65, apabila paket distribusi offline diserahkan dalam satu arsip utuh kepada siswa yang memiliki akses penuh ke seluruh sistem file, tidak ada mekanisme client-side yang dapat mencegah pembacaan file di luar pemisahan paket **ZIP Siswa** vs **ZIP Guru**. Karena itu, `CP14` akan memisahkan paket distribusi menjadi `GHS-001_Student_Offline.zip` dan `GHS-001_Teacher_Guide_And_Key.zip` lengkap dengan checksum `SHA256`.
