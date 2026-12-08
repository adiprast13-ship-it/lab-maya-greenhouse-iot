# Known Issues & Batasan — CP03

Tidak ada bug **S0 (Blocker)** maupun **S1 (Critical)** yang terbuka pada ruang lingkup CP03 (Misi 1 `S00`–`S05`).

| ID | Severity | Kategori | Deskripsi & Dampak | Rencana Tindak Lanjut |
|---|---|---|---|---|
| **KI-CP03-01** | S3 (Minor / Test Scope) | Perangkat & Browser | Pengujian E2E baru dijalankan di macOS Chrome v158 headless (1366×768, 1920×1080, 1280×720, emulasi 360×800). Perangkat fisik Intel Core i3 8 GB, Firefox, iPhone fisik, dan tinjauan Codex berstatus `NOT RUN`. | Dijadwalkan saat perangkat fisik tersedia & gerbang CP13. |
| **KI-CP03-02** | S3 (Minor / Perf) | Chunk Size Three.js | Chunk `three` hasil minifikasi sebesar `549.77 kB` (`139.90 kB` gzip) memicu peringatan default Vite `>500 kB`, meski entry script aplikasi sendiri kecil (`91.48 kB`) dan total `dist/` hanya `6.8 MB`. | Pertimbangkan lazy `import()` untuk modul Three.js saat pengguna meninggalkan cover `S00` pada tahap optimasi performa (CP09/CP13). |
| **KI-CP03-03** | S4 (Planned Scope) | Fitur Misi 2–6 | Tombol/status Misi 2 (`AVAILABLE`) belum memiliki ruang kerja hardware/wiring (`S06`–`S10`), MQTT (`CP05`), editor JS sandbox (`CP06`), fault debugging (`CP07`), dubbing rekaman asli Owner (`CP10`), dan export laporan lengkap (`CP11`). | Sesuai tahapan Blueprint v1.0 Bab XIV: dikerjakan berurutan pada CP04–CP11. |
| **KI-CP03-04** | S4 (Legacy Test Files) | Tes Lama Pilot | File `app/tests/e2e/pilot.test.mjs` dan `cp02.test.mjs` masih merujuk struktur DOM pilot v0.1 (`data-stage`) sebelum Blueprint v1.0; `npm run test:e2e` kini diarahkan ke `tests/e2e/cp03.test.mjs`. | Pertahankan sebagai arsip riwayat pilot atau bersihkan pada konsolidasi QA CP13. |
