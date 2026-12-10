CHECKPOINT REPORT

Project: Lab Maya Smart Greenhouse IoT (GHS-001)
Checkpoint: CP03 — Core Simulation (Misi 1: Manual Irrigation, S00–S05)
Version: pilot/ghs-001 (app v0.2.2 — remediated Codex findings GHS-REV-001..006 + v002 realistic PBR assets)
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
- Upgrade 3D Scene, Aset Realistis PBR v002, & UI 5 Zona Opsi D (app/src/scene/pbrTextures.js, assetFactory.js, GreenhouseScene.js, index.html, styles.css, main.js):
  - Aset botanis & mekanis realistis sesuai wujud benda nyata (Rp0, 100% lokal/offline):
    - Melon (OBJ-001): melon rockmelon/cantaloupe 10-rusuk dengan tekstur jaring gabus (albedo+bump+roughness 1024x512), kelopak bintang 5, tangkai melengkung, dan tali penyangga nilon putih menggantung ke kawat trellis.
    - Daun & Tanaman Melon (OBJ-001): 20 daun melon 5-lobus bergerigi bertulang daun (512x512 RGBA+bump) melengkung 3D pada tangkai daun, batang rambat melilit tali ajir, sulur spiral, dan bunga melon kuning 5-kelopak.
    - Media Tanam 3 Kondisi (OBJ-002/003/004): bedeng galvanis bergelombang berbingkai kayu berisi tanah 3D bergelombang — Kering retak-retak pucat, Lembap gembur gelap, dan Terlalu Basah dengan genangan air reflektif mengilap.
    - Tangki Air (OBJ-005): toren HDPE berusuk di atas dudukan baja 4 kaki, tutup ulir biru tua, kolom air dinamis, sight-glass indikator level luar, bulkhead kuningan & katup bola merah.
    - Pompa DC (OBJ-007): motor DC biru bersirip pendingin di atas plint beton + dudukan karet, rumah volute, fitting kuningan, klem selang, dan getaran halus saat menyala (FX-003).
    - Sakelar Manual IP65 (OBJ-006): boks enclosure IP65 di tiang galvanis, 4 sekrup, kelenjar kabel PG9 + kabel ke pompa, tuas sakelar fisik miring ON/OFF, dan lampu pilot LED hijau/merah.
    - Selang & Drip Emitter (OBJ-008/009/FX-001/FX-002): pipa PE biru flush dengan fitting siku/T PVC hitam, selang mikro 4mm, pasak dripper di akar Bed A, pulsa air & tetesan air jatuh + riak basah hanya saat mengalir.
    - Arsitektur Greenhouse & Halaman Sekolah: lantai beton bertekstur dengan nat, pondasi keliling, rangka baja galvanis + kuda-kuda atap, pintu kaca ganda berbingkai aluminium + engsel + gagang, halaman rumput & langit pagi (PMREM IBL reflection), nol pohon kartun.
  - Render ulang master 2D WebP v002 (bg_greenhouse_exterior_v002.webp, bg_greenhouse_master_v002.webp, bg_bed_a_closeup_v002.webp) tanpa menimpa v001 terkunci (Bab IX §9.6), plus Asset Proof Sheet 4-panel (asset_showcase_realistic.png).
  - Tata letak 5 zona Bab VIII §8.3 terkunci pada 100dvh di desktop (1366x768 & 1920x1080) dengan panel kanan scrollable mandiri, target sentuh >=44px, mode Gerak Rendah, fallback 2D WebP v002 Opsi D, serta layout responsif mobile 360x800.
  - Code splitting Three.js pada app/vite.config.js (manualChunks).
- Penutupan temuan Audit Independen Codex (GHS-REV-001 s.d. GHS-REV-006):
  - GHS-REV-001 (S1 Stored XSS): seluruh innerHTML dihapus 100% dari app/src/; modal Panduan/Peta/Jurnal/Reset dibangun murni dengan createElement() + textContent; ditambah CSP ketat pada index.html dan regression test XSS (payload <img onerror>/<script> sebelum & sesudah reload/resume).
  - GHS-REV-002 (S2 Modal Focus): penyimpanan elemen pemicu, background inert/aria-hidden saat modal terbuka, focus trap Tab/Shift+Tab siklis di dalam .modal-card, dan pemulihan fokus otomatis setelah Escape / klik backdrop.
  - GHS-REV-003 (S3 GPU Disposal): GreenhouseScene.dispose() kini men-traverse dan membuang seluruh BufferGeometry, Material, Texture prosedural, directional light shadow.map, envRT, serta pagehide teardown (terbukti E2E: 482 geometries & 23 textures -> 0 & 0, lalu recreate bersih).
  - GHS-REV-004 (S3 Reset Simulasi): resetManualSimulation() kini mereset tuntas kondisi fisik + counter + flag bukti M1 + skor otomatis + status laporan ke kondisi awal S04 (teruji deepEqual).
  - GHS-REV-005 (S3 Snapshot Validation): SNAPSHOT_SCHEMA_VERSION = 2, allowlist ketat di restoreSnapshot(), clamping angka [0, 100], penegakan invarian State 0, recompute skor murni dari evidence, dan banner pemulihan aman (#corrupt-session-notice) di S00 untuk snapshot rusak.
  - GHS-REV-006 (S3 Bundle Hygiene): aset legacy pilot v0.1 dipindahkan (diarsipkan, bukan dihapus permanen) ke docs/archive/legacy_pilot_public_assets/ sehingga app/dist/ turun dari 5.8 MB menjadi 3.3 MB.
- Suite pengujian terotomasi lengkap: app/tests/unit/cp03_simulation.test.js (11/11 PASS) & app/tests/e2e/cp03.test.mjs (port isolasi 4174).

TEST RESULTS
PASS:
- Unit Tests (node --test tests/unit/*.test.js): 11/11 PASS (65.88 ms) — mencakup QA02, QA03, QA04, QA05, QA06, QA07, QA36 (Bed B isolation), QA38 (REVIEW_REQUIRED), QA40, QA41, deep-reset GHS-REV-004, snapshot schema & anti-tamper GHS-REV-005, serta preflight & door-open math.
- Production Build (vite build): PASS (515 ms) — dist/ total 3.3 MB (<< 100 MB target offline), index.js 81.22 kB (gzip 28.33 kB), three chunk terpisah 505.17 kB (gzip 127.86 kB), hanya 9 aset aktif di dist/assets/ (aset legacy diarsipkan di luar public/).
- E2E Playwright Suite (node tests/e2e/cp03.test.mjs pada macOS Chrome v158.0.8127.108, port 4174): PASS — mencakup QA01–QA07, QA38, QA40–QA41, QA46–QA48, plus regresi Stored XSS (GHS-REV-001), Modal Focus Trap & Restoration (GHS-REV-002), GPU Disposal 482/23 -> 0/0 (GHS-REV-003), dan pemulihan snapshot rusak (GHS-REV-005) di 1366x768, 1920x1080, 1280x720 (Reduced Motion & WebGL-Off 2D), dan 360x800 Mobile Touch.
  - Door-Open Warp: entryCount=1 (idempoten), 12 frame, 8 crossing frame, badCount=0, minDoorDegAtCrossing=95 deg (>=80 deg), actualEntryMs=1646 ms.
  - GPU Disposal Lifecycle: before=(482 geometries, 23 textures) -> after=(0 geometries, 0 textures), rebuiltOk=true.
  - Reduced Motion: actualEntryMs=161 ms (<=350 ms), traceLen=0.
  - Runtime Errors / CSP Violations / HTTP >=400 / External Requests / Muted BGM Fetches: 0 / 0 / 0 / 0 / 0.
- Inspeksi Visual Manual 10 Screenshot CP03 + Asset Proof Sheet 4-panel (asset_showcase_realistic.png): PASS.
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
- evidence/checkpoints/CP03/screenshots/asset_showcase_realistic.png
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
