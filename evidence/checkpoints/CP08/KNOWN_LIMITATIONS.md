# Daftar Keterbatasan Aktual — `CP08` Vertical Slice Acceptance (Bed A `S00`–`S22`)

- **Checkpoint:** `CP08` — Vertical Slice Acceptance (Bed A End-to-End `S00`–`S22`)
- **Revisi Kode Teruji:** `1b2af99` (`app v0.8.0`)
- **Tanggal:** `2026-12-15` (WIB)
- **Prinsip Kejujuran (`GHS-SUP-005` §75):** Seluruh keterbatasan lingkungan, pengujian yang belum dijalankan, batas keamanan offline, serta fitur tahap berikutnya yang masih terkunci dicatat secara eksplisit tanpa klaim berlebihan.

---

## 1. Keterbatasan Lingkungan Uji & Cakupan Perangkat (`NOT_RUN` / `BLOCKED`)

1. **Pengujian Browser & OS Lintas Perangkat (`NOT_RUN`):**
   - Seluruh E2E otomatis AGY pada `CP08` (`VS-01`–`VS-09`, `offline-file`, regresi `CP07`/`CP03-R1`, `qa`) dieksekusi pada **macOS arm64** menggunakan **Google Chrome via Playwright**.
   - Pengujian pada perangkat fisik **Windows sekolah kelas Intel Core i3 RAM 8 GB**, **Linux desktop**, **Mozilla Firefox**, **Safari fisik macOS/iOS**, serta perangkat **Android / iPhone fisik** berstatus **`NOT_RUN`** (pengecekan `360×800` pada `VS-09` adalah emulasi viewport browser desktop, bukan pengujian perangkat ponsel fisik).
2. **Keterbatasan Sandbox Lingkungan Auditor Independen (`BLOCKED_SANDBOX_EPERM` yang Diantisipasi):**
   - Berdasarkan riwayat lingkungan sandbox Codex CLI pada tahap sebelumnya (`CP03-R1`–`CP07`), peluncuran proses Chromium/HTTP bind di dalam sandbox OS kerap ditolak dengan galat `EPERM`. Pengujian browser/Playwright pada lingkungan non-sandbox dijalankan oleh Builder (AGY) dan dicatat pada log `06`–`10`, sementara status aktual setiap pengujian yang dijalankan Auditor Independen Codex dicatat secara eksklusif dan jujur pada laporan audit independen Codex (`CODEX_CP08_AUDIT.md`) setelah audit dilaksanakan.
3. **Uji Pengguna Nyata Kelas Sekolah (`NOT_RUN`):**
   - Evaluasi pedagogis pada [`PEDAGOGICAL_WALKTHROUGH.md`](./PEDAGOGICAL_WALKTHROUGH.md) adalah **walkthrough sistematis oleh Builder/AI** berdasarkan pengujian aktual aplikasi (`S00`–`S22`), **BUKAN** uji coba pengguna (*user testing*) dengan siswa SMA/MA atau guru KKA nyata di kelas. Uji coba terbatas dengan siswa dan guru sesungguhnya berstatus **`NOT_RUN`**.

---

## 2. Keterbatasan Aset & Audio (Terkunci Menunggu Tahap Berikutnya)

1. **Aset Visual Final (`CP09` — `LOCKED`):**
   - Visual greenhouse 3D Opsi D (Three.js prosedural + 3 poster WebP master) dan 16 aset item studio 3D PBR (`item_*.webp`) sudah aktif dan jelas dikenali siswa, tetapi karakter petugas pendamping (`CHR-001`–`CHR-002` dengan 4 ekspresi), latar stasiun kerja khusus (`BG-008`, `BG-009`, `BG-010`, `BG-011`), dan pemolesan tekstur akhir P0/P1 masih menunggu persetujuan Owner untuk membuka `CP09`.
2. **Dubbing Suara Asli Owner (`CP10` — `LOCKED` / `PENDING_OWNER_RECORDING`):**
   - Sebanyak **`0 / 46`** rekaman suara asli Owner telah terintegrasi (`41/46` cue aktif berjalan sebagai bilah subtitel Bahasa Indonesia sinkron lengkap dengan tombol `↻ Ulangi`, `⏭ Lewati`, dan toggle `Narasi`/`Suara`).
   - Sesuai aturan mandat, tidak ada penggunaan TTS atau *voice clone* sebagai pengganti suara Owner.
   - BGM eksplorasi (`bgm_exploration_kauffman_cc0.m4a`) tidak di-inline ke HTML mandiri agar ukuran paket tetap ramping (`2.59 MB`) dan otomatis dinonaktifkan pada protokol `file://` demi mencegah error 404 ketika file HTML disalin sendirian; 2 SFX CC0 (`click`, `warp`) dan 3 nada umpan balik WebAudio tetap aktif 100% offline.

---

## 3. Keterbatasan Fitur Scope Lock (`CP11`–`CP15` Tetap `LOCKED`)

1. **Misi 6 (`S23`–`S27`) & Ekspor Laporan (`CP11` — `LOCKED`):**
   - Evaluasi perbandingan data aktual manual vs otomatis (`S23`), Kuis Akhir formal pasca-praktik, ekspor laporan offline (`PDF`, `HTML`, `JSON` pada `S25`), serta halaman ringkasan/refleksi/penutup (`S26`–`S27`) belum diaktifkan (`M6.status = 'LOCKED'`, `5` poin tersisa belum dibuka; skor otomatis aktif M1–M5 = `95/100`).
2. **Bed B Expansion (`S24` — `CP12` — `LOCKED`):**
   - Bed B tampil terisolasi secara fisik dan state di greenhouse (bukti isolasi `QA36` lulus), belum menerima instalasi sensor/pompa/controller mandiri sampai keputusan resmi Owner atas konflik `CNF-001` (Bed B wajib sebagai World State 5 atau opsional) dan pembukaan `CP12`.

---

## 4. Batas Keamanan Aplikasi Offline Sisi Klien

1. **Batas Anti-Cheat Client-Side (`GHS-SUP-003`):**
   - Aplikasi berjalan **100% offline di browser sisi klien** tanpa server autentikasi, database terpusat, atau tanda tangan kriptografis server-side.
   - Validasi ketat Snapshot Schema `v9` dan Sandbox 5 Lapis mencegah kerusakan data, ketidakkonsistenan evidence, manipulasi naif pada `localStorage`, injeksi XSS, serta pelarian kode adversarial di editor, tetapi **tidak mengklaim jaminan anti-manipulasi absolut** terhadap pengguna yang memiliki akses penuh DevTools lokal atau menyunting berkas HTML langsung.
2. **Kebijakan `localStorage` pada `file://` di Beberapa Browser Sekolah:**
   - Pada Chrome/Edge/Safari macOS modern, `Smart_Greenhouse_IoT_Premium_Offline.html` bekerja langsung via `file://` lengkap dengan persistensi sesi, namun beberapa konfigurasi browser sekolah (khususnya profil kebijakan ketat atau Safari/Firefox tertentu) dapat mengisolasi atau membatasi `localStorage` per-file pada skema `file://`.
   - Mitigasi sudah disediakan: aplikasi memiliki fallback aman tanpa crash, serta `Smart_Greenhouse_IoT_Premium_Offline.zip` menyertakan skrip launcher lokal (`buka_lokal_mac_linux.sh` dan `buka_lokal_windows.bat`) untuk menjalankan server lokal 127.0.0.1 secara offline.
3. **Batas Edukasi Kelistrikan & Budidaya:**
   - Rangkaian wiring `S09`, kalibrasi ADC `S10`, broker virtual `mqtt://lab-broker` (`S11`–`S13`), dan Sertifikat Commissioning Internal (`S22`) adalah simulasi pembelajaran virtual — bukan petunjuk instalasi listrik lapangan maupun sertifikasi kelayakan perangkat fisik/agronomi nyata.
