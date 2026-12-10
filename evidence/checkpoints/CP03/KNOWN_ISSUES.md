# Known Issues & Batasan — CP03 (Pasca Perbaikan Audit Codex v0.2.2)

Tidak ada bug **S0 (Blocker)**, **S1 (Critical)**, maupun **S2 (Major)** yang terbuka pada ruang lingkup CP03 (Misi 1 `S00`–`S05`).
Seluruh temuan teknis Codex **`GHS-REV-001` (S1 Stored XSS)**, **`GHS-REV-002` (S2 Modal Focus Trap/Restoration)**, **`GHS-REV-003` (S3 GPU Disposal)**, **`GHS-REV-004` (S3 Reset Simulasi)**, **`GHS-REV-005` (S3 Snapshot Schema Validation)**, dan **`GHS-REV-006` (S3 Bundle Hygiene)** telah ditutup dan diuji regresi pada `app v0.2.2`.

| ID | Severity | Kategori | Deskripsi & Dampak | Rencana Tindak Lanjut |
|---|---|---|---|---|
| **KI-CP03-01 / GHS-REV-007** | S3 (Minor / Test Scope) | Perangkat & Browser | Pengujian E2E baru dijalankan di macOS Apple Silicon Chrome v158 headless (1366×768, 1920×1080, 1280×720, emulasi 360×800). Pengukuran FPS/memori pada perangkat fisik Intel Core i3 8 GB, Firefox, dan iPhone/Safari fisik masih berstatus `NOT RUN`. | Dijadwalkan saat perangkat fisik tersedia sebelum gerbang CP08/CP13. |
| **KI-CP03-02** | S3 (Minor / Perf) | Chunk Size Three.js | Chunk `three` hasil minifikasi `505.17 kB` (`127.86 kB` gzip) sedikit di atas ambang warning default Vite `500 kB`, meski `index.js` kecil (`81.22 kB`) dan total `dist/` kini hanya `3.3 MB`. | Pertimbangkan lazy `import()` modul Three.js setelah `S00` pada optimasi performa CP09/CP13. |
| **KI-CP03-03** | S4 (Planned Scope) | Fitur Misi 2–6 | Misi 2–6 (`S06`–`S27`: hardware drag-and-drop/wiring, MQTT, JS sandbox AST, fault debugging, dubbing asli Owner, export laporan lengkap) belum dibangun karena berada di checkpoint CP04–CP11. | Dikerjakan berurutan mulai CP04 setelah Codex delta audit & persetujuan Owner. |
| **KI-CP03-04** | S4 (Legacy Test Files) | Tes Lama Pilot | File `app/tests/e2e/pilot.test.mjs` dan `cp02.test.mjs` masih merujuk struktur DOM pilot v0.1 (`data-stage`); `npm run test:e2e` aktif diarahkan ke `tests/e2e/cp03.test.mjs`. | Dipertahankan sebagai arsip riwayat pilot atau dikonsolidasi pada CP13. |
