# Known Issues & Open Limitations — `CP05-R1 / GHS-SUP-006` (`fb08c40`)

- **Open S0 (Blocker):** **`0`**
- **Open S1 (Critical):** **`0`**
- **Open S2 dalam cakupan `CP05-R1` (`S00`–`S13`):** **`0`** *(seluruh `GAP-01`..`GAP-05`, pemotongan tombol S04, serta kekurangan aset item materi/workshop telah ditutup pada `43ea93f` & `fb08c40`)*

| ID | Severity | Kategori | Status | Penjelasan Jujur & Mitigasi |
|---|---|---|---|---|
| **GHS-REV-007** | S3 | Cross-Device / OS (`NOT_RUN`) | **OPEN (`NOT_RUN`)** | Pengujian otomatis baru dijalankan di macOS arm64 (Chrome 159) + emulasi mobile `360×800`. Perangkat fisik Windows Intel Core i3 8 GB, Linux runner, Firefox, Safari fisik otomatis, Android, dan iPhone fisik dijadwalkan pada `CP13`. |
| **CP05R1-LIM-01** | S3 | Benchmark Ruang Murid | **OPEN (Access Boundary)** | Aplikasi interaktif internal `rumah.pendidikan.go.id` berada di balik sesi web portal dan tidak dapat dibuka langsung secara headless. Hanya metadata & struktur resmi terverifikasi yang dicatat di `RUANG_MURID_BENCHMARK.md`. |
| **CP05R1-LIM-02** | Info | Audio Dubbing Owner (`CP10`) | **PENDING (`CP10` LOCKED)** | **46** cue naskah & register selesai (`32` cue VO runtime aktif + `3` WebAudio feedback cues di `voiceOverCatalog.js`), namun **`0/46`** rekaman suara asli Owner terintegrasi (`PENDING_OWNER_RECORDING`; nol TTS/clone). |
| **CP05R1-S3-01** | S3 | Ukuran 1-File Mandiri (`CP09`/`CP13`) | **OPEN (Non-Blocker)** | Agar `Smart_Greenhouse_IoT_Premium_Offline.html` berjalan langsung via `file://` di Safari/Chrome/Edge/Firefox tanpa server, seluruh CSS (`36.21 kB`), JS IIFE (`774.74 kB` / `210.88 kB` gzip), 3 Master Opsi D, **16 aset item studio 3D WebP** (terdeduplikasi via `ITEM_ASSET_MAP`), dan SFX klik/warp disematkan ke 1 file (**`2.39 MB`**; ZIP **`1.40 MB`**; build `642 ms`, `0` warning Vite). Evaluasi beban parse/memori pada laptop fisik Intel Core i3 RAM 8 GB dijadwalkan pada `CP13`. |
| **CP05R1-LIM-03** | Info | Uji Coba Siswa/Guru Nyata | **NOT_RUN (`CP08`/`CP15`)** | Walkthrough pedagogis pada `CP05-R1` baru dilakukan oleh Builder/AI dan belum merupakan *user testing* dengan siswa/guru nyata. |
| **CP05R1-LIM-04** | S3 | BGM `bgm_exploration_kauffman_cc0.m4a` pada Protokol `file://` | **DOCUMENTED_BY_DESIGN** | Demi menjaga ukuran standalone HTML tetap `2.39 MB` dan mencegah error 404 pada `file://`, file BGM opsional (`1.3 MB`) hanya dimuat saat unmuted over HTTP lokal, sedangkan SFX klik/warp & WebAudio chimes aktif 100% di `file://`. |
| **CNF-001 / CNF-002 / CNF-003** | Governance | Konflik Dokumen | **OPEN_OWNER_DECISION** | Memerlukan keputusan eksplisit Owner di Gate `CP05-R1` (Bed B wajib/opsional, JS sandbox + posisi Kuis Akhir CP11, dan pengesahan **46** cue dubbing). |
