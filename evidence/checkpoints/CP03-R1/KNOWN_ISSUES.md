# Known Issues & Batasan — CP03-R1 (`155177b`, `app v0.3.0`)

Tidak ada defect **S0 (Blocker)** maupun **S1 (Critical)** yang terbuka pada ruang lingkup CP03-R1 (`S00`–`S05`).

## 1. Temuan Yang Ditutup Pada CP03-R1 (`155177b`)

| ID | Severity | Status Sebelumnya | Status Terkini | Catatan Penutupan |
|---|---|---|---|---|
| **GHS-SUP-001** | S1 | OPEN | **CLOSED** *(menunggu Codex/Supervisor)* | Pemisahan penuh provenance `STUDENT` vs `SIMULATOR_SCENARIO`; `REG-001`..`REG-005` PASS di store & browser + rekaman video. |
| **GHS-SUP-002** | S2 | OPEN | **CLOSED** *(menunggu Codex/Supervisor)* | Harness E2E portabel (`harness.mjs`), Playwright Chromium default + `CHROME_EXECUTABLE`, strict port, preview failure detection, cleanup saat browser gagal, configurable `EVIDENCE_DIR`, metadata lingkungan lengkap. |
| **GHS-SUP-003** | S2 | OPEN | **CLOSED (within offline client boundary)** | `schemaVersion = 3` strict typing (tidak mengonversi `"false"` ke `true`), validasi evidence/progres/laporan/skor, `window.__GHS_CP03__` dihapus total dari student production build (`0` kecocokan di `app/dist/`). |
| **GHS-SUP-004** | S2 | OPEN | **CLOSED** *(menunggu Codex/Supervisor)* | Single derivation `deriveWaterFlowState()` di `flowModel.js` + interface ekstensi CP04; 7 skenario pause/refill/resume/tank-empty/hose/paused-scenario PASS. |
| **GHS-DELTA-001** | S3 | OPEN | **CLOSED** *(menunggu Codex/Supervisor)* | `attemptId` & `archived: true` pada entri journal percobaan lama saat `Reset Simulasi` (tidak dihitung ulang, arsip audit dipertahankan); `Reset Sesi` menghapus seluruh identitas & journal. |
| **GHS-REV-004** | S3 | **PARTIAL** | **CLOSED** *(diperbaiki dari PARTIAL)* | Reset Simulasi kini mereset seluruh state fisik + evidence aktif + skor + menandai arsip percobaan lama secara konsisten. |

## 2. Isu Terbuka / Cakupan `NOT_RUN` & Batasan Jujur

| ID | Severity | Kategori | Status | Deskripsi & Rencana Tindak Lanjut |
|---|---|---|---|---|
| **KI-CP03R1-01 / GHS-REV-007** | S3 (Test Scope) | Perangkat & Browser | `NOT_RUN` | E2E baru diverifikasi pada macOS arm64 Chrome v159 (`1366×768`, `1920×1080`, `1280×720`, emulasi touch `360×800`). Pengujian pada perangkat fisik Intel Core i3 8 GB, Mozilla Firefox, dan iPhone/Safari fisik berstatus `NOT_RUN` hingga fase CP08/CP13. |
| **KI-CP03R1-02** | S3 (Test Scope) | Runner Linux | `NOT_RUN` | Runner Linux / Docker lokal tidak tersedia di host tanpa biaya tambahan (Rp0). `harness.mjs` telah dirancang portabel (`chromium.executablePath()` default Playwright Chromium + fallback `/usr/bin/chromium*` + `CHROME_EXECUTABLE`), siap diuji segera bila Linux runner gratis tersedia. |
| **KI-CP03R1-03** | S3 (Security Boundary) | Batas Offline Client-Side | `ACCEPTED_DESIGN_LIMIT` | Sesuai sifat aplikasi 100% offline tanpa backend, tidak ada klaim anti-cheat absolut terhadap payload JSON v3 yang disusun manual di DevTools secara konsisten penuh. Mitigasi utama: Engineering Journal audit trail (`actor`, `attemptId`, `archived`) + 6 poin review guru (`REVIEW_REQUIRED`). Lihat `docs/production/SNAPSHOT_POLICY.md`. |
| **KI-CP03R1-04** | S3 (Performance) | Chunk Three.js | `MONITORED` | Chunk `three` terkompresi `505.17 kB` (`127.86 kB` gzip), sedikit di atas ambang warning default Vite `500 kB` (total `dist/` `3.3M`). Rencana optimasi lazy `import()` Three.js pasca `S00` di CP09/CP13. |
| **KI-CP03R1-05** | S4 (Planned Scope) | Misi 2–6 (CP04–CP11) | `HOLD` | Virtual hardware ESP32/MOSFET/wiring, MQTT, OOP runtime, fault debugging, Bed B, dan dashboard aktif sengaja ditahan sampai CP03-R1 disetujui Supervisor & Owner. |
| **KI-CP03R1-06** | S4 (Legacy Tests) | Skrip Tes Pilot v0.1 | `ARCHIVED` | `app/tests/e2e/pilot.test.mjs` dan `app/tests/e2e/cp02.test.mjs` adalah arsip era pilot v0.1; suite aktif CP03-R1 adalah `app/tests/e2e/cp03.test.mjs` dan `cp03_qa_hooks.test.mjs`. |
