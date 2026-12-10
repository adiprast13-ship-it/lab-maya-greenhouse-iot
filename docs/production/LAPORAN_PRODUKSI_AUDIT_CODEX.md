# LAPORAN PRODUKSI & PAKET HANDOFF AUDIT CODEX
## Lab Maya Smart Greenhouse IoT (`GHS-001`) — *From Manual Farming to Smart Farming*

---

## 1. Identitas Handoff & Lingkup Audit (Format `00_ROSTER_DAN_HANDOFF.md` + Bab XIX)

| Field | Nilai Terverifikasi |
|---|---|
| **Task ID** | `GHS-001` / `GHS-TECH-REVIEW` |
| **Tanggal Laporan (WIB)** | `2026-12-10 12:20 WIB` |
| **Pelaksana / Penyusun** | AGY (Builder operasional lokal) |
| **Pemilik Berikut yang Diusulkan** | **Codex** (Reviewer teknis independen — `Greenhouse_IoT_Starter_v0.1/agents/07_CODEX_REVIEW.md`), kemudian **Adi (Owner)** untuk keputusan lanjut CP04 |
| **Workspace Lokal** | `/Volumes/ADI/Lab Maya Greenhouse` |
| **Cabang Git** | `pilot/ghs-001` |
| **Revisi Kode & Aset Tetap yang Diaudit** | **`26392a9`** (kode `app/`, aset PBR, & master visual `v002` dibekukan pada `26392a9`; commit sesudahnya khusus menambahkan dokumen laporan produksi ini — dapat diverifikasi `git diff 26392a9..HEAD -- app/` kosong) |
| **Dokumen Acuan Utama** | `docs/MASTER_PRODUCTION_BLUEPRINT_v1.0.md` (SHA256 `c14ea4341e662d21c19db0d9cf129b5d329440e0fcb9335f18c425ee054a7bef`, 2.506 baris, 71.977 byte) |
| **Checkpoint Tercapai** | `CP00` (`PASS`), `CP01` (`APPROVED_LOCKED`), `CP02` (`APPROVED_LOCKED` Opsi D), **`CP03` (`PASS` + Upgrade Aset Realistis `v002`)** |
| **Status Audit Codex** | **`NOT RUN`** (menunggu eksekusi audit independen oleh Codex; self-test AGY bukan pengganti audit Codex) |
| **Biaya Aktual** | **Rp0** (100% lokal, tanpa layanan cloud/API berbayar, tanpa TTS/voice clone) |
| **Status Deploy / Push** | **TIDAK ADA** (hanya preview lokal offline `127.0.0.1`, nol git push, nol hosting publik) |
| **Isolasi Repositori Lain** | `git -C "/Volumes/ADI/Lab_Maya_HACCP_K3" status --short` → **bersih (`0` perubahan)** |

---

## 2. Progres Checkpoint & Riwayat Revisi Git

### 2.1 Status Papan Checkpoint (`CP00`–`CP15` — Blueprint v1.0 Bab XIV)

| CP | Nama Checkpoint | Status | Persetujuan / Gate | Bukti Utama |
|---|---|---|---|---|
| **CP00** | Project Audit | **PASS** | `BLK-001` ditutup & diverifikasi | `evidence/checkpoints/CP00/REPORT.md`, `docs/production/01_AUDIT_DAN_GAP_ANALYSIS.md`, `07_ALIGNMENT_DELTA_BLUEPRINT_v1.0.md` |
| **CP01** | Learning Design Lock (`S00`–`S27`, Rubrik 100, Asset Register) | **APPROVED_LOCKED** | Disetujui Owner (`2026-12-08 15:17 WIB`) | `evidence/checkpoints/CP01/REPORT.md`, `docs/production/02_STORYBOARD_6_MISI_28_SCENE.md`, `manifests/scenes_v1.0.json`, `ASSESSMENT_RUBRIC.md`, `ASSET_REGISTER.json` |
| **CP02** | Master World Design Lock | **APPROVED_LOCKED (Opsi D)** | Disetujui Owner (`2026-12-08 14:28 WIB`) — *Bright School Practical Greenhouse* | `evidence/checkpoints/CP02/REPORT.md`, `docs/production/CP02_MASTER_VISUAL_LOCK_OPTION_D.md`, `docs/production/master_visual_D/*v001.webp` |
| **CP03** | Core Simulation (Misi 1: Manual Irrigation `S00`–`S05`) + Upgrade Aset Realistis `v002` | **PASS** *(siap audit Codex)* | Menunggu audit independen Codex pada revisi `26392a9` | `evidence/checkpoints/CP03/REPORT.md`, `TEST_RESULTS.json`, `CHANGED_FILES.md`, `KNOWN_ISSUES.md`, 11 screenshot di `evidence/checkpoints/CP03/screenshots/` |
| **CP04** | Virtual Hardware (Misi 2 `S06`–`S10`: ESP32/MOSFET/Wiring/Kalibrasi) | **READY_NEXT (BELUM DIMULAI)** | Menunggu hasil audit Codex & konfirmasi Owner | — |
| **CP05–CP15** | IoT/MQTT, Algorithm/OOP JS Sandbox, Fault/Debug, Vertical Slice, Final Assets, Audio Owner, Assessment/Export, Bed B, QA50, RC, Acceptance | **LOCKED (BELUM DIMULAI)** | Berurutan sesuai Bab XIV | — |

### 2.2 Kronologi Commit Git (`pilot/ghs-001`)

1. `f98f7bc` — Preflight workspace, verifikasi paket Starter v0.1 + Addendum v0.2 (`SHA256SUMS.txt` 7/7 OK, `validate_fixture.py` PASS).
2. `2447248` — Pilot S01–S02 awal (konsep lobi kaca 3D/2D & tombol START merah glassy).
3. `fc4689d` — Pilot S03–S04 awal (door-open warp 1,55 s, reduced motion, fallback 2D, kuis 2 alur).
4. `248da29` — Audit awal CP00, registry, storyboard 28 scene, asset register, audit alat image/audio, 3 papan konsep visual.
5. `83a5e15` — Penajaman storyboard hands-on & perbandingan kamera identik A/B/C + peta rute pintu.
6. `2aaa568` — Penutupan `BLK-001`, pengarsipan & penyelarasan penuh ke `MASTER_PRODUCTION_BLUEPRINT_v1.0.md`, pembuatan ZIP review `2aaa568`.
7. `ca578bc` — Penguncian resmi **CP02 pada Opsi D** (*Bright School Practical Greenhouse*) + render master WebP `v001` + UI wireframe 5 zona.
8. `795b716` — Pencatatan penguncian **CP01** + implementasi penuh **CP03 Core Simulation & Misi 1 (`S00`–`S05`)** + unit & E2E suite.
9. **`26392a9`** *(Revisi kode & aset aktif)* — Upgrade total desain visual & aset 3D + tekstur PBR lokal Rp0 (`pbrTextures.js`, `assetFactory.js`, `GreenhouseScene.js`, master WebP `v002`, Asset Proof Sheet 4-panel) merespons masukan Owner agar seluruh benda tampil sesuai wujud aslinya (melon berjaring, daun melon 5-lobus bergerigi, tanah 3 kondisi, tangki berusuk + sight-glass, pompa DC bersirip, sakelar IP65, drip emitter + tetesan air).

---

## 3. Arsitektur Teknis & Ringkasan Implementasi (`26392a9`)

### 3.1 Core Simulation Engine (`app/src/core/`)
- **`clock/virtualClock.js` (87 baris):** Jam virtual monotonik dimulai **Hari 1, `07:00:00` (`Pagi`)**. Metode `advanceSeconds` / `advanceMinutes` / `advanceHours` wajib mengeksekusi setiap tick logika `1` detik secara eksplisit agar ambang/timeout tidak pernah terlewati. `setPaused(true)` membekukan jam (`advanceSeconds` mengembalikan `0`). Menghitung fase siang (`Pagi`, `Siang`, `Sore`, `Malam`) beserta `sunlightFactor`.
- **`simulation/moistureModel.js` (81 baris):** Fungsi murni deterministik `stepMoisture()` dengan clamping ketat `[0, 100]` untuk `moistureIndex` dan `tankLevelPct`. Parameter awal: `initialMoistureBedA = 28` (`DRY`), `initialMoistureBedB = 48` (`MOIST`), `initialTankLevelPct = 100`. Klasifikasi kualitatif: `DRY < 35` (*Kering*), `MOIST 35..75` (*Lembap Cukup*), `WET > 75` (*Terlalu Basah*). Saat tangki mencapai `0%`, aliran berhenti (`isFlowing = false`, `waterDepleted = true`) meski sakelar pompa ON.
- **`simulation/greenhouseStore.js` (554 baris):** Single Source of Truth (Bab VI §6.2):
  - Dimulai ketat pada **`worldState = 0` (Konvensional)**: `hardware.installed = false`, `wiring.valid = false`, `network.connected = false`, `broker.connected = false`, `dashboard.active = false`, `bedA.sensor.installed = false`.
  - **Perlindungan Anti-Kebocoran Angka Digital State 0 (Bab V Misi 1):** `getStudentVisibleBedAStatus()` mengembalikan `moistureNumber: null` selama `bedA.sensor.installed === false`, sehingga UI hanya menampilkan kondisi visual kualitatif.
  - **Isolasi Bed B (`QA36`):** Penyiraman Bed A hanya mengubah `bedA` dan `tank`; `bedB.moistureIndex` tidak ikut berubah.
  - **Validator Misi 1 Nyata (`S00`–`S05`):**
    - `S01`: menolak nama `< 2` karakter.
    - `S03`: tidak membuka `S04` sebelum 3 zona State 0 (`bedA`, `tank`, `pumpStation`) diamati.
    - `S04`: tidak membuka `S05` sebelum 4 bukti praktik nyata terpenuhi dari perubahan state sistem: (1) siklus pompa ON → OFF, (2) media berubah akibat penyiraman, (3) skenario petugas pergi 4 jam → media menjadi `DRY`, (4) skenario pompa lupa dimatikan 45 menit → media menjadi `WET`.
    - `S05`: menolak form kosong / `< 2` kelemahan / catatan & usulan `< 10` karakter. Saat valid, menghitung skor praktik otomatis **`4/4`** terpisah dari **`6` poin jawaban terbuka bertanda `REVIEW_REQUIRED`** (tidak menilai penuh 10/10 secara otomatis), membuka status `M2 = AVAILABLE`, dan menyertakan *simulation boundary notice* pada Engineering Journal.
- **`storage/localSession.js` (38 baris):** Simpan/muat/hapus sesi lokal ke `localStorage` (`ghs_smart_greenhouse_session_v1`), nol pengiriman jaringan eksternal.

### 3.2 Mesin 3D, Generator Tekstur PBR, & Aset Realistis (`app/src/scene/`)
- **`pbrTextures.js` (543 baris):** Generator tekstur prosedural berbasis Canvas deterministik (seeded PRNG `mulberry32`, 100% lokal Rp0):
  - `createMelonLeafTextureSet()` (`512×512` RGBA + bump): siluet daun *Cucumis melo* 5-lobus bergerigi dengan pangkal jantung (*cordate*), tulang daun menjari primer & sekunder.
  - `createMelonFruitTextureSet()` (`1024×512` albedo + bump + roughness): kulit rockmelon/cantaloupe 10-rusuk hijau sage + pola jaring gabus (*reticulated cork netting*) timbul & kasar.
  - `createSoilTextureSet(band)` (`512×512` albedo + bump + roughness, seed identik untuk `DRY`/`MOIST`/`WET` sesuai Bab X §10.9): retakan poligonal kering (`DRY`), humus/cocopeat gembur gelap (`MOIST`), dan lumpur jenuh dengan genangan air reflektif roughness rendah (`WET`).
  - `createConcreteFloorTextureSet()`, `createRaisedBedPanelTextureSet()`, `createGrassGroundTexture()`, dan `createMorningSkyTexture()` (equirectangular sky dome + PMREM IBL reflection).
- **`assetFactory.js` (694 baris):** Geometri & rakitan 3D:
  - Tanaman melon rambat (`createMelonVinePlant`): tali ajir nilon putih ke kawat trellis, batang melilit, 20 daun 3D melengkung (`4×4` subdivisi) pada tangkai daun, sulur spiral, bunga melon kuning 5-kelopak, dan buah melon 10-rusuk (`24×16`) + kelopak bintang 5 + tangkai + tali penyangga buah.
  - Bedeng galvanis bergelombang berbingkai kayu (4 dinding berongga agar permukaan tanah 3D bergelombang tampil utuh 100%).
  - Tangki air HDPE berusuk (`LatheGeometry`) di atas dudukan baja 4 kaki, tutup ulir biru tua, kolom air internal + tabung *sight-glass* luar sinkron `tankLevelPct`, bulkhead kuningan & katup bola merah.
  - Pompa air 12V DC bersirip pendingin di atas plint beton + dudukan karet + rumah volute + fitting kuningan + getaran halus saat menyala (`FX-003`).
  - Boks sakelar manual IP65 bertiang galvanis + 4 sekrup + PG9 cable gland + kabel ke pompa + tuas fisik ON/OFF + lampu pilot LED hijau/merah.
  - Pipa PE biru flush + fitting PVC siku/T + selang mikro 4 mm + pasak drip emitter di akar Bed A + pulsa aliran (`FX-001`) + tetesan air jatuh & riak basah (`FX-002`) hanya saat `isFlowing === true`.
  - Arsitektur greenhouse sekolah (lantai beton bernat, pondasi keliling, rangka baja galvanis + kuda-kuda, pintu kaca ganda berbingkai aluminium berengsel di `[-0.9,0,0]` & `[0.9,0,0]` terbuka `95° >= 80°` sebelum `z <= 0`, halaman rumput & dinding pembatas rendah, nol pohon kartun).
- **`GreenhouseScene.js` (315 baris):** Renderer WebGL dengan `ACESFilmicToneMapping`, `BasicShadowMap` (`512×512`), PMREM environment map, sinkronisasi langsung dari state simulasi, proyeksi pin hotspot terpisah, serta optimasi single-pass `MeshStandardMaterial` (menghapus `transmission` multi-pass berat demi kelancaran laptop kelas Core i3).
- **Master 2D WebP `v002` (`app/scripts/render_realistic_assets_v002.mjs`):** Merender `bg_greenhouse_exterior_v002.webp` (`117 KB`), `bg_greenhouse_master_v002.webp` (`190 KB`), `bg_bed_a_closeup_v002.webp` (`200 KB`) tanpa menimpa `v001` terkunci (Bab IX §9.6), plus Asset Proof Sheet 4-panel (`asset_showcase_realistic.png`).

### 3.3 UI 5 Zona, Aksesibilitas, & Bundel Produksi (`app/`)
- **Layout 5 Zona (Bab VIII §8.3):** `index.html`, `styles.css`, `main.js`. Pada desktop `>= 960px`, workspace terkunci `100dvh` (`grid-template-rows: minmax(0, 1fr)`) dengan top bar, bottom dock, panggung dominan, kartu instruksi kiri collapsible, dan panel kanan scrollable mandiri. Pada mobile `<= 520px`, instruksi kiri default terlipat, nol gulir horizontal (`scrollWidth <= innerWidth`), seluruh tombol/checkbox memenuhi target sentuh `>= 44px`.
- **Fallback & Aksesibilitas:** Fallback 2D WebP `v002` otomatis saat WebGL tidak tersedia (`getContext = () => null`), `prefers-reduced-motion: reduce` (potong `~161 ms`, nol trace warp), navigasi keyboard (`Enter`, `Tab`, `Escape`), status tidak hanya warna (ikon + label + warna), `favicon` inline SVG data-URI (nol 404), dan audio `muted` default tanpa autoplay/fetch BGM saat sunyi.
- **Hasil Build Offline (`app/dist/`):** Total ukuran direktori `app/dist/` = **`5.8 MB`** (`<< 100 MB` target Bab XVII §17.2):
  - `dist/index.html`: `18.55 kB` (`5.26 kB` gzip)
  - `dist/assets/index-BDQeFD8Z.css`: `11.78 kB` (`3.11 kB` gzip)
  - `dist/assets/index-BFwU3J2g.js`: `72.05 kB` (`25.83 kB` gzip)
  - `dist/assets/three-DlVd2uYm.js`: `505.17 kB` (`127.86 kB` gzip) — terpisah lewat Vite `manualChunks`
  - Aset WebP `v002`: `117 KB + 190 KB + 200 KB` (`~507 KB`)
  - Audio lokal CC0: `bgm_exploration_kauffman_cc0.m4a` (`1.3 MB`, lazy-load), `warp_accent_artisticdude_cc0.wav` (`52 KB`), `click_kenney_cc0.wav` (`16 KB`)
  - Catatan aset legacy di `app/public/assets/` yang masih terikut di `dist/`: lihat `KI-CP03-05` di Bagian 7.

---

## 4. Perintah Verifikasi Independen untuk Codex

Codex dapat menjalankan seluruh perintah berikut secara lokal di `/Volumes/ADI/Lab Maya Greenhouse` tanpa koneksi internet dan tanpa mengganggu preview Owner di port `4173`:

```bash
# 1. Verifikasi revisi & kebersihan kode app terhadap 26392a9
cd "/Volumes/ADI/Lab Maya Greenhouse"
git log --oneline -n 5
git diff 26392a9..HEAD -- app/

# 2. Verifikasi isolasi repositori lain (harus kosong)
git -C "/Volumes/ADI/Lab_Maya_HACCP_K3" status --short

# 3. Validasi fixture paket Starter v0.1
python3 Greenhouse_IoT_Starter_v0.1/qa/validate_fixture.py

# 4. Validasi seluruh JSON registry & hasil tes
node -e '
const fs = require("fs");
for (const f of [
  "docs/production/PRODUCTION_REGISTRY.json",
  "docs/production/CHECKPOINT_REGISTRY.json",
  "docs/production/ASSET_REGISTER.json",
  "docs/production/manifests/scenes_v1.0.json",
  "evidence/checkpoints/CP03/TEST_RESULTS.json"
]) { JSON.parse(fs.readFileSync(f, "utf8")); console.log("OK:", f); }
'

# 5. Jalankan Unit Test + Production Build + E2E Playwright (port isolasi 4174)
cd "/Volumes/ADI/Lab Maya Greenhouse/app"
npm run test:unit
npm run build
TEST_PORT=4174 npm run test:e2e
```

---

## 5. Hasil Pengujian Aktual AGY & Pemisahan Status (`PASS` / `FAIL` / `BLOCKED` / `NOT RUN`)

**Lingkungan Uji AGY:** macOS Apple Silicon (MacBook Air), Node `v26.13.0`, Vite `6.4.6`, Three.js `0.174.0`, Google Chrome `158.0.8127.108` (Playwright headless + SwiftShader WebGL), port isolasi `127.0.0.1:4174`.

### 5.1 Ringkasan Eksekusi Otomatis Terakhir (Revisi `26392a9`)
- **Unit Test (`npm run test:unit`):** **10/10 PASS** (`58.11 ms`) — `app/tests/unit/cp03_simulation.test.js` (6 tes), `pilotState.test.js` (3 tes), `preflight.test.js` (1 tes).
- **Production Build (`npm run build`):** **PASS** (`497 ms`, `dist/` = `5.8 MB`).
- **E2E Playwright (`npm run test:e2e`, 5 konteks browser):** **PASS**:
  - `1366×768` (alur penuh `S00`→`S05` + Resume + Reset), `1920×1080`, `1280×720` (`prefers-reduced-motion: reduce`), `1280×720` (WebGL-off `getContext = null`), dan `360×800` (mobile touch).
  - Door-Open Warp: `entryCount = 1`, `totalFrames = 12`, `crossedCount = 8`, `badCount = 0`, `minDoorDegAtCrossing = 95°` (`>= 80°`), `actualEntryMs = 1658 ms`.
  - Reduced Motion: `actualEntryMs = 161 ms` (`<= 350 ms`), `traceLen = 0`.
  - Error & Jaringan: `errorsCount = 0` (0 `pageerror`, 0 `console.error`, 0 HTTP `>= 400`), `externalRequestsCount = 0`, `bgmRequestsWhenMuted = 0`.
- **Inspeksi Visual Manual:** 10/10 screenshot live app + 3 master `v002` + 4-panel `asset_showcase_realistic.png` diperiksa langsung.

### 5.2 Matriks QA Master Blueprint v1.0 (`QA01`–`QA50`)

| ID QA | Kriteria | Status | Catatan / Bukti |
|---|---|---|---|
| **QA01** | Cover & navigasi `S00`→`S01` | **PASS** *(Chrome headless)* | Fokus `open-lab-btn`, Enter navigasi, WebP `1920×1080`, nol autoplay (`s00_cover.png`) |
| **QA02** | Input identitas lokal `S01`→`S02` | **PASS** *(Chrome headless)* | Tolak `< 2` karakter, simpan lokal, nol pengiriman keluar (`s01_identity.png`, `s02_briefing.png`) |
| **QA03** | Greenhouse dimulai State 0 manual | **PASS** *(Chrome headless)* | `worldState = 0`, nol IoT, nol angka kelembapan digital, pintu `95° >= 80°` sebelum `z <= 0` (`s03_lobby_option_d.png`, `s03_warp_crossing.png`, `s03_state0_explore.png`) |
| **QA04** | Dashboard awal tidak aktif | **PASS** *(Unit + E2E)* | `dashboard.active = false` terverifikasi di store & DOM |
| **QA05** | Pompa manual ON/OFF berfungsi | **PASS** *(Unit + E2E)* | ON alirkan air + pulsa + tetesan drip + tuas hijau + kuras tangki; OFF langsung hentikan aliran (`s04_manual_sim.png`) |
| **QA06** | Moisture model `[0..100]`, kering, & tangki kosong | **PASS** *(Unit + E2E)* | 10.000 langkah kekeringan → clamp `0`, tangki `0%` hentikan aliran, skenario 4 jam → `DRY`, 45 menit → `WET` |
| **QA07** | Percepatan waktu konsisten & jeda membekukan jam | **PASS** *(Unit + E2E)* | Selisih `advanceVirtualSeconds(1200)` vs `1200×1s` `< 1e-9`; `Jeda` blokir `+10 Menit` |
| **QA36** | Isolasi Bed B (parsial pada Misi 1) | **PASS** *(Unit + Visual)* | `bedB.moistureIndex` tetap `48` saat Bed A disiram/jenuh (`s05_problem_report.png`); ekspansi penuh Bed B tetap dijadwalkan di CP12 |
| **QA38** | Pemisahan skor otomatis vs `REVIEW_REQUIRED` (Misi 1) | **PASS** *(Unit + E2E)* | Tolak laporan kosong; valid → skor otomatis `4/4` terpisah dari `6` poin `REVIEW_REQUIRED` (`s05_problem_report.png`) |
| **QA40** | Save & Resume progres lokal | **PASS** *(Unit + E2E)* | Reload halaman tampilkan `Lanjutkan Sesi`, pulihkan scene `S05` & identitas siswa |
| **QA41** | Reset sesi dengan konfirmasi | **PASS** *(Unit + E2E)* | Modal konfirmasi wajib; setelah konfirmasi, `localStorage = null`, `studentIdentity = ''`, `entries = 0`, kembali ke `S00` |
| **QA46** | Aksesibilitas keyboard, fokus, kontras, tap target `>= 44px` | **PASS** *(Chrome emulasi)* | Enter/Escape OK, pin S03 disjoint & `>= 44px`, 0 overflow horizontal `360px` (`s04_mobile_360.png`) |
| **QA47** | Reduced motion & fallback 2D WebGL-off | **PASS** *(Chrome emulasi)* | `reducedMotionEntryMs = 161 ms`, WebGL-off otomatis muat WebP `v002` & interaktif penuh (`s04_webgl_off_2d.png`) |
| **QA48** | Offline runtime & nol runtime error | **PASS** *(Chrome headless)* | `0` request eksternal, `0` error konsol/halaman, `0` HTTP `>= 400` |
| **QA08–QA35, QA37, QA39, QA42–QA45, QA49–QA50** | Fitur Misi 2–6, dubbing rekaman Owner, export laporan penuh, & audit rilis final | **NOT RUN** | Belum masuk ruang lingkup CP03; dijadwalkan berurutan pada CP04–CP14 |
| **Target Perangkat Fisik & Browser Alternatif** | Laptop Intel Core i3 8 GB, Firefox, iPhone/Safari fisik (`P07`), & Review Independen Codex | **NOT RUN** | Perangkat/browser tersebut tidak tersedia di sesi AGY; dicatat jujur tanpa klaim lulus |

**FAIL:** `0` • **BLOCKED:** `0`

---

## 6. Inventaris Bukti & Artefak yang Dapat Diperiksa Codex

- **Evidence CP03:**
  - `evidence/checkpoints/CP03/REPORT.md`
  - `evidence/checkpoints/CP03/TEST_RESULTS.json`
  - `evidence/checkpoints/CP03/CHANGED_FILES.md`
  - `evidence/checkpoints/CP03/KNOWN_ISSUES.md`
  - `CHECKPOINT_REPORTS/CP03-CORE-SIM-2026-12-08.md`
- **Bukti Visual CP03 (`evidence/checkpoints/CP03/screenshots/`):**
  - `asset_showcase_realistic.png` (close-up 4 panel: Melon & Daun Melon, Tanah 3 Kondisi, Tangki + Sight-Glass + Pompa DC + Sakelar IP65, Drip Emitter + Genangan Basah)
  - `s00_cover.png`, `s01_identity.png`, `s02_briefing.png`, `s03_lobby_option_d.png`, `s03_warp_crossing.png`, `s03_state0_explore.png`, `s04_manual_sim.png`, `s05_problem_report.png`, `s04_webgl_off_2d.png`, `s04_mobile_360.png`
- **Master Visual Opsi D (`docs/production/master_visual_D/`):**
  - Terkunci CP02 (`v001`, tidak ditimpa): `bg_greenhouse_exterior_v001.webp`, `bg_greenhouse_master_v001.webp`, `bg_bed_a_closeup_v001.webp`, `cp02_ui_wireframe_option_d.png`
  - Upgrade Realistis (`v002`, dipakai runtime): `bg_greenhouse_exterior_v002.webp`, `bg_greenhouse_master_v002.webp`, `bg_bed_a_closeup_v002.webp`
- **Dokumentasi & Registry Produksi (`docs/production/`):**
  - `PRODUCTION_REGISTRY.json`, `CHECKPOINT_REGISTRY.md/.json`, `ASSET_REGISTER.json`, `RISK_REGISTER.md`, `LEARNING_OBJECTIVES.md`, `02_STORYBOARD_6_MISI_28_SCENE.md`, `manifests/scenes_v1.0.json`, `MISSION_MATRIX.md`, `ASSESSMENT_RUBRIC.md`, `CP02_MASTER_VISUAL_LOCK_OPTION_D.md`.

---

## 7. Known Issues, Risiko Terbuka, & Catatan Kejujuran Teknis

Tidak ada cacat **S0 (Blocker)** maupun **S1 (Critical)** yang diketahui terbuka pada cakupan CP03.

| ID | Severity | Kategori | Penjelasan Jujur |
|---|---|---|---|
| **KI-CP03-01** | S3 (Test Scope) | Perangkat & Browser | Pengujian E2E baru berjalan di macOS Apple Silicon Chrome v158 headless (`SwiftShader`). Laptop Intel Core i3 8 GB, Firefox, iPhone/Safari fisik (`P07`), dan audit Codex berstatus **`NOT RUN`**. |
| **KI-CP03-02** | S3 (Perf) | Chunk Three.js | Chunk `three` minifikasi `505.17 kB` (`127.86 kB` gzip) masih sedikit di atas ambang warning default Vite `500 kB`, meski `index.js` hanya `72.05 kB` dan total `dist/` hanya `5.8 MB`. Dynamic `import()` modul 3D setelah `S00` direkomendasikan sebelum CP13. |
| **KI-CP03-03** | S4 (Scope) | Fitur CP04–CP13 | Misi 2–6 (hardware drag-and-drop/wiring, MQTT, JS sandbox AST, fault debugging, dubbing asli Owner, export laporan lengkap) belum dibangun karena memang berada di checkpoint CP04–CP11. |
| **KI-CP03-04** | S4 (Legacy Tests) | File E2E Pilot v0.1 | `app/tests/e2e/pilot.test.mjs` dan `cp02.test.mjs` masih merujuk struktur DOM pilot v0.1 (`data-stage`); `npm run test:e2e` aktif diarahkan ke `tests/e2e/cp03.test.mjs`. |
| **KI-CP03-05** | S3 (Bundle Hygiene) | Aset Legacy di `app/public/assets/` | File pilot lama `melon_cantaloupe_cc0.glb` (`2.3 MB`), `POSTER_FALLBACK_1920x1080.png` (`490 KB`), `THUMBNAIL_PROTOTIPE_1920x1080.png` (`352 KB`), dan `bg_*_v001.webp` (`118 KB`) masih tersimpan di `app/public/assets/` sehingga ikut tersalin ke `app/dist/assets/` (~`3.26 MB` dari total `5.8 MB`). Sengaja belum dihapus tanpa persetujuan Owner (Bab XVIII #10); Codex dapat merekomendasikan pemindahan dari `public/assets/` ke arsip luar `dist/` agar bundel turun menjadi ~`2.5 MB`. |
| **RSK-002** | S3 (Toolchain Rp0) | Aset Visual Lokal | Mesin lokal tidak memiliki Blender, ComfyUI, atau model image diffusion lokal. Seluruh aset `v002` dibangun memakai generator tekstur PBR & geometri botanis/mekanis 3D lokal Rp0 (`pbrTextures.js` + `assetFactory.js`) dan diverifikasi visualnya secara jujur pada `asset_showcase_realistic.png`. |

---

## 8. Daftar Fokus Audit yang Diminta dari Codex (`07_CODEX_REVIEW.md`)

Mohon Codex mengaudit secara independen revisi kode tetap **`26392a9`** terhadap 10 poin berikut dan mencatat **`PASS / FAIL / NOT RUN`** beserta langkah reproduksi bila ada cacat:

1. **Reproduksibilitas Build & Tes:** Apakah `npm run test:unit`, `npm run build`, dan `TEST_PORT=4174 npm run test:e2e` lulus bersih di lingkungan Codex?
2. **Integritas State 0 (`QA03`, `QA04`):** Apakah ada celah di mana angka kelembapan digital, sensor IoT, ESP32, atau dashboard muncul sebelum Misi 2?
3. **Lintasan Pintu & Idempotensi `START` (`S03`):** Apakah double-click/double-tap `START` benar-benar idempoten (`entryCount === 1`) dan daun pintu selalu terbuka `>= 80°` sebelum kamera melintasi `z <= 0`?
4. **Akurasi Model Simulasi & Jam Virtual (`QA05`–`QA07`, `QA36`):** Apakah `moistureModel.js`, `virtualClock.js`, dan `greenhouseStore.js` memiliki edge-case (mis. pause saat live ticker berjalan, tangki kosong saat skenario, isolasi Bed B, atau drift determinisme)?
5. **Integritas Penilaian & Privasi (`QA02`, `QA38`, `QA40`, `QA41`):** Apakah Misi 1 tidak bisa diluluskan dengan klik singkat tanpa perubahan sistem nyata, apakah skor otomatis `4/4` benar-benar terpisah dari `6` poin `REVIEW_REQUIRED`, dan apakah `Reset Sesi` menghapus 100% identitas/jawaban/audio?
6. **Kualitas Visual & Performa Aset `v002` (`pbrTextures.js`, `assetFactory.js`, `GreenhouseScene.js`):** Apakah ada kebocoran memori WebGL/CanvasTexture saat `dispose()`, bottleneck frame-rate di GPU terintegrasi/SwiftShader, atau cacat geometri/tekstur pada melon, daun, tanah, tangki, pompa, sakelar, dan drip emitter?
7. **Fallback 2D & `prefers-reduced-motion` (`QA47`):** Apakah WebGL-off dan Gerak Rendah dapat menuntaskan seluruh Misi 1 (`S00`–`S05`) tanpa macet atau kehilangan informasi?
8. **Aksesibilitas & Responsif `360px` (`QA46`):** Apakah kontras WCAG AA, fokus keyboard, `aria-*`, label modal, tap target `>= 44px`, dan tata letak desktop `1366×768` maupun mobile `360×800` sudah memadai?
9. **Keamanan Offline & Kebersihan Aset (`QA48`, `KI-CP03-05`):** Apakah benar 0 request eksternal, 0 penggunaan `eval`/`innerHTML` berisiko XSS (periksa `showJournalModal()` pada `main.js` bila `studentIdentity` memuat karakter HTML khusus!), dan apakah aset legacy di `app/public/assets/` sebaiknya dipindah dari output `dist/`?
10. **Rekomendasi Gate CP03 → CP04:** Apakah revisi `26392a9` layak lulus gate audit untuk lanjut ke **CP04 (Virtual Hardware / Misi 2)**, atau ada temuan wajib diperbaiki AGY terlebih dahulu?

---

## 9. Aksi Berikutnya

- **STOP di gerbang audit Codex.** AGY tidak mengubah file di `app/` selama Codex mengaudit revisi tetap **`26392a9`** agar tidak terjadi dua penulis mengubah berkas yang sama (`07_CODEX_REVIEW.md`).
- Setelah Codex menyerahkan laporan audit independen:
  - Jika ada temuan `FAIL` / S0–S2 → AGY perbaiki pada revisi baru dan uji ulang penuh.
  - Jika audit Codex diterima & Owner (Adi) menyetujui → mulai **CP04 — Virtual Hardware (Misi 2 `S06`–`S10`)**.
