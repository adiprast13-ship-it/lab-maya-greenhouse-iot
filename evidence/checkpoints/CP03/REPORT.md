CHECKPOINT REPORT

Project: Lab Maya Smart Greenhouse IoT (GHS-001)
Checkpoint: CP03 — Core Simulation (Misi 1: Manual Irrigation, S00–S05)
Version: pilot/ghs-001 (app v0.2.0 — locked Option D Master Visual + locked CP01 Storyboard)
Status: PASS (macOS Chrome headless verified; perangkat fisik eksternal/Firefox/Codex berstatus NOT RUN)

OBJECTIVE
Mengimplementasikan inti simulasi deterministik (Single Source of Truth, virtual clock monotonik, model kelembapan tanah [0..100], pompa manual, dinamika tangki air, percepatan waktu & jeda, perubahan visual media) serta keseluruhan alur Misi 1 (S00 Cover, S01 Identitas Lokal, S02 Briefing, S03 Masuk Greenhouse State 0 Konvensional lewat pintu, S04 Praktik Penyiraman Manual tanpa angka sensor digital, S05 Problem Identification Report dengan pemisahan skor otomatis vs REVIEW_REQUIRED) berbasis Master Visual Opsi D yang terkunci pada CP02.

COMPLETED
- Penguncian status CP01 = APPROVED_LOCKED (persetujuan Owner 2026-12-08 15:17 WIB) pada registry & artefak produksi.
- Mesin simulasi inti di app/src/core/:
  - clock/virtualClock.js: jam virtual monotonik (Hari 1 07:00:00), fase pencahayaan Pagi/Siang/Sore/Malam, percepatan waktu mengeksekusi setiap tick logika 1 detik, pause membekukan waktu.
  - simulation/moistureModel.js: model deterministik kelembapan tanah & tangki air strictly clamped [0, 100]; klasifikasi visual kualitatif (DRY <35 Kering, MOIST 35..75 Lembap Cukup, WET >75 Terlalu Basah); tangki kosong menghentikan aliran meski sakelar ON.
  - simulation/greenhouseStore.js: Single Source of Truth State 0 (worldState=0, nol sensor/ESP32/dashboard aktif, Bed B terisolasi, angka kelembapan digital disembunyikan pada State 0 via getStudentVisibleBedAStatus()); validator Misi 1 nyata (ON->OFF, perubahan media oleh penyiraman, skenario petugas pergi 4 jam -> Kering, skenario pompa lupa dimatikan 45 menit -> Terlalu Basah); pemisahan skor praktik otomatis (4/4) dari jawaban terbuka bertanda REVIEW_REQUIRED (6 poin).
  - storage/localSession.js: simpan/lanjutkan sesi offline di localStorage & hapus bersih total saat reset.
- Upgrade 3D Scene & UI 5 Zona Opsi D (app/src/scene/GreenhouseScene.js, app/index.html, app/src/styles.css, app/src/main.js):
  - Palet terkunci Opsi D (#DDE7DC, rangka #506066, kaca #FAFDFB, selang #1D6FA5, HUD gelap-kontras #142622, START merah glassy #B91C2E).
  - Perubahan visual Bed A real-time (warna & roughness tanah DRY/MOIST/WET), ketinggian air tangki dinamis, tuas sakelar manual fisik merah/hijau, pulsa aliran air sepanjang selang hanya saat pompa aktif mengalir, dan pergeseran cahaya siang/sore/malam.
  - Tata letak 5 zona Bab VIII §8.3 terkunci pada 100dvh di desktop (1366x768 & 1920x1080) dengan panel kanan scrollable mandiri, target sentuh >=44px, mode Gerak Rendah, fallback 2D WebP Opsi D, serta layout responsif mobile 360x800.
  - Code splitting Three.js pada app/vite.config.js (manualChunks).
- Suite pengujian terotomasi lengkap: app/tests/unit/cp03_simulation.test.js & app/tests/e2e/cp03.test.mjs (port isolasi 4174).

TEST RESULTS
PASS:
- Unit Tests (node --test tests/unit/*.test.js): 10/10 PASS (59.08 ms) — mencakup QA02, QA03, QA04, QA05, QA06, QA07, QA36 (Bed B isolation), QA38 (REVIEW_REQUIRED), QA40, QA41, serta preflight & door-open math.
- Production Build (vite build): PASS (556 ms) — dist/ total 6.8 MB (<< 100 MB target offline), index.js 91.48 kB (gzip 30.26 kB), three chunk terpisah 549.77 kB (gzip 139.90 kB), 3 master WebP Opsi D terbundel.
- E2E Playwright Suite (node tests/e2e/cp03.test.mjs pada macOS Chrome v158.0.8127.108, port 4174): PASS — mencakup QA01, QA02, QA03, QA04, QA05, QA06, QA07, QA38, QA40, QA41, QA46, QA47, QA48 di 1366x768, 1920x1080, 1280x720 (Reduced Motion & WebGL-Off 2D), dan 360x800 Mobile Touch.
  - Door-Open Warp: entryCount=1 (idempoten), 50 frame, 37 crossing frame, badCount=0, minDoorDegAtCrossing=95 deg (>=80 deg), actualEntryMs=1584 ms.
  - Reduced Motion: actualEntryMs=162 ms (<=350 ms), traceLen=0.
  - Runtime Errors / HTTP >=400 / External Requests / Muted BGM Fetches: 0 / 0 / 0 / 0.
- Inspeksi Visual Manual 10 Screenshot CP03: PASS (seluruh 5 zona, kontras, pin tanpa tumpang tindih, perubahan visual tanah/aliran air/tangki, fallback 2D, dan mobile 360px diverifikasi langsung).
- Isolasi Repositori Lain (git -C "/Volumes/ADI/Lab_Maya_HACCP_K3" status --short): PASS (bersih, 0 perubahan).

FAIL: 0
BLOCKED: 0
NOT RUN:
- Uji perangkat fisik laptop Intel Core i3 RAM 8 GB (Bab XVII §17.1 — perangkat tidak tersedia lokal).
- Uji browser Firefox / Safari fisik / iPhone fisik (hanya Chrome macOS headless & emulasi mobile 360x800 yang tersedia lokal).
- Tinjauan independen Codex.
- Fitur Misi 2–6 (QA08–QA35, QA37, QA39, QA42–QA45, QA49–QA50) — dijadwalkan pada CP04–CP13.

EVIDENCE
- evidence/checkpoints/CP03/TEST_RESULTS.json
- evidence/checkpoints/CP03/CHANGED_FILES.md
- evidence/checkpoints/CP03/KNOWN_ISSUES.md
- evidence/checkpoints/CP03/screenshots/s00_cover.png
- evidence/checkpoints/CP03/screenshots/s01_identity.png
- evidence/checkpoints/CP03/screenshots/s02_briefing.png
- evidence/checkpoints/CP03/screenshots/s03_lobby_option_d.png
- evidence/checkpoints/CP03/screenshots/s03_warp_crossing.png
- evidence/checkpoints/CP03/screenshots/s03_state0_explore.png
- evidence/checkpoints/CP03/screenshots/s04_manual_sim.png
- evidence/checkpoints/CP03/screenshots/s05_problem_report.png
- evidence/checkpoints/CP03/screenshots/s04_webgl_off_2d.png
- evidence/checkpoints/CP03/screenshots/s04_mobile_360.png
- CHECKPOINT_REPORTS/CP03-CORE-SIM-2026-12-08.md

CHANGED FILES
Lihat evidence/checkpoints/CP03/CHANGED_FILES.md untuk daftar lengkap.

DECISIONS
- Memisahkan chunk three pada Vite manualChunks agar entry script aplikasi ringan (91.48 kB) tanpa mengubah arsitektur offline-first.
- Menambahkan inline SVG data-URI favicon di index.html agar nol error 404 pada console browser.
- Mengunci tinggi workspace desktop (min-width: 960px) ke 100dvh dengan grid-template-rows: minmax(0, 1fr) dan panel kanan scrollable mandiri agar panggung 3D, top bar, dan bottom dock selalu terlihat utuh di resolusi laptop sekolah 1366x768.
- Menyembunyikan angka kelembapan digital secara ketat di State 0 melalui getStudentVisibleBedAStatus() sesuai Blueprint v1.0 Bab V Misi 1.

KNOWN ISSUES
Lihat evidence/checkpoints/CP03/KNOWN_ISSUES.md (tidak ada S0/S1 terbuka pada cakupan CP03).

COST
Rp0

APPROVAL REQUIRED
Tidak ada persetujuan penguncian baru yang wajib di CP03 (CP01 & CP02 sudah dikunci Owner). Menunggu arahan Owner untuk lanjut ke CP04 — Virtual Hardware (Misi 2: Inventory, Drag-and-Drop, Snap Zone, Wiring Graph, MOSFET Driver Wajib, Sensor Virtual & Kalibrasi).

NEXT ACTION
Setelah dikonfirmasi Owner, mulai CP04 — Virtual Hardware (Misi 2, S06–S10) di atas Single Source of Truth greenhouseStore.js tanpa merusak uji CP03.
