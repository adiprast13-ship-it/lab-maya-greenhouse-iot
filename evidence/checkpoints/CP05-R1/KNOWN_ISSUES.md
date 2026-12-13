# Known Issues & Open Limitations — `CP05-R1` (`1ce941d`)

- **Open S0 (Blocker):** **`0`**
- **Open S1 (Critical):** **`0`**
- **Open S2 dalam cakupan `CP05-R1` (`S00`–`S13`):** **`0`** *(seluruh `GAP-01`..`GAP-05` telah ditutup dan diverifikasi pada `4080e0b`)*

| ID | Severity | Kategori | Status | Penjelasan Jujur & Mitigasi |
|---|---|---|---|---|
| **GHS-REV-007** | S3 | Cross-Device / OS (`NOT_RUN`) | **OPEN (`NOT_RUN`)** | Pengujian baru dijalankan di macOS arm64 (Chrome 159) + emulasi mobile `360×800`. Perangkat fisik Windows Intel Core i3 8 GB, Linux runner, Firefox, Safari, Android, dan iPhone fisik dijadwalkan pada `CP13`. |
| **CP05R1-LIM-01** | S3 | Benchmark Ruang Murid | **OPEN (Access Boundary)** | Aplikasi interaktif internal `rumah.pendidikan.go.id` berada di balik sesi web portal dan tidak dapat dibuka langsung secara headless. Hanya metadata & struktur resmi terverifikasi yang dicatat di `RUANG_MURID_BENCHMARK.md`. |
| **CP05R1-LIM-02** | Info | Audio Dubbing Owner (`CP10`) | **PENDING (`CP10` LOCKED)** | **34** cue naskah & register selesai (`20` cue aktif di katalog kode `voiceOverCatalog.js`, `18` tampil di UI `S02-M1..M6` & `S03`–`S13`), namun **`0/34`** rekaman suara asli Owner terintegrasi (`PENDING_OWNER_RECORDING`; nol TTS/clone). |
| **CP05R1-S3-01** | S3 | Ukuran 1-File Mandiri (`CP09`/`CP13`) | **OPEN (Non-Blocker)** | Agar `dist/index.html` dapat dibuka langsung via `file://` di Safari/Chrome/Edge/Firefox tanpa server, seluruh CSS, JS IIFE (`741.50 kB` / `200.98 kB` gzip), 3 WebP Opsi D, dan SFX klik/warp disematkan ke 1 file (`dist/index.html = 2.0 MB`; build `639 ms`, `0` warning Vite). Evaluasi beban parse/memori pada laptop fisik Intel Core i3 RAM 8 GB dijadwalkan pada `CP13`. |
| **CP05R1-LIM-03** | Info | Uji Coba Siswa/Guru Nyata | **NOT_RUN (`CP08`/`CP15`)** | Walkthrough pedagogis pada `CP05-R1` baru dilakukan oleh Builder/AI dan belum merupakan *user testing* dengan siswa/guru nyata. |
| **CP05R1-LIM-04** | S3 | Headless Reduced-Motion Timing Jitter | **OBSERVED / PASSED** | Pada sesi multi-suite berat beruntun di headless Chrome, timer `setTimeout(160)` reduced-motion sempat mencatat `364 ms` vs batas `350 ms`, dan pada rerun bersih lulus `307 ms`. Akan dipertimbangkan menurunkan durasi fade cut reduced-motion (mis. `120 ms`) pada iterasi CP06 jika perlu. |
| **CNF-001 / CNF-002 / CNF-003** | Governance | Konflik Dokumen | **OPEN_OWNER_DECISION** | Memerlukan keputusan eksplisit Owner di Gate `CP05-R1` (Bed B wajib/opsional, JS sandbox + posisi Kuis Akhir CP11, dan pengesahan **34** cue dubbing). |
