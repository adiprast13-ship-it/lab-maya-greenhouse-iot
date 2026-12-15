# Checkpoint Report — CP09: Final Asset Production (`GHS-001`)

- **Checkpoint ID:** `CP09` — Final Asset Production (P0/P1 dari Master Terkunci Opsi D, 4 Paket Rp0)
- **Mandat Acuan:** `MASTER_PRODUCTION_BLUEPRINT_v1.0.md` (Bab XIV & XIX), `GHS-SUP-005` Bab XI §41–§44, `evidence/checkpoints/CP08/FINAL_ASSET_RECOMMENDATION.md`, & Persetujuan Eksplisit Owner (`2026-12-15 16:13 WIB`: *Approve CP08 & Lanjutkan Progress*)
- **Tanggal Laporan:** `2026-12-15` (WIB)
- **Branch:** `pilot/ghs-001`
- **Immutable Code & Assets SHA (`app/`):** `4d148d5` (`4d148d54722877c4b3682db636e79cdd1dbb142d`) — `app v0.9.0`
- **Prior Approved Baseline (`CP08`):** `1b2af99` / `506de66` (`APPROVED_CLOSED 2026-12-15 16:13 WIB`)
- **Status Checkpoint Saat Ini:** **`READY_FOR_OWNER_APPROVAL`** *(Builder AGY 12/12 log PASS + Independent Codex Audit **`APPROVE_WITH_NOTES`** [`0` S0, `0` S1, `0` S2, `1` S3 hygiene `.git/refs/.DS_Store` sudah dibersihkan & `git fsck` lulus bersih, Codex E2E `NOT_RUN / BLOCKED_SANDBOX_EPERM`]; **STOP Gate Owner** sebelum membuka `CP10`–`CP15`)*
- **Biaya Produksi:** **Rp0** (100% generator lokal SVG/Three.js PBR/Playwright + `cwebp` + CC0 1.0 terverifikasi)

---

## 1. Pekerjaan yang Benar-Benar Selesai (4 Paket `CP09`, Biaya Rp0)

Seluruh perubahan dilaksanakan di dalam ruang lingkup `CP09` dengan melindungi penuh Master Visual Opsi D, engine simulasi `S00`–`S22`, isolasi `sessionGuard.js`, rubrik 100 poin (`95/100` aktif M1–M5), dan Scope Lock `CP10`–`CP15`:

1. **Paket A — Karakter Pembina Greenhouse (`CHR-001` / `CHR-002`, 4 Ekspresi WebP `512×512`, Total `86.414` B):**
   - Diproduksi melalui generator deterministik `app/scripts/render_cp09_final_assets.mjs`:
     - `chr_supervisor_neutral.webp` (`22.648` B)
     - `chr_supervisor_explaining.webp` (`21.746` B)
     - `chr_supervisor_concerned.webp` (`19.992` B)
     - `chr_supervisor_approving.webp` (`22.028` B)
   - Diintegrasikan ke bilah narasi materi (`#s02-supervisor-avatar`) dan bilah narasi workspace (`#vo-supervisor-avatar`), dikendalikan secara deterministik oleh `resolveSupervisorExpression()` di `app/src/core/assets/finalAssetCatalog.js` berdasarkan state engine aktual (`explaining` di materi/briefing/perancangan, `concerned` hanya saat galat terlihat aktif atau gangguan aktif/latch, `approving` saat commissioning/misi lulus, `neutral` saat observasi tenang).
2. **Paket B — Peningkatan FX 3D & Plakat Status OLED Non-Warna (`FX-003`..`FX-008`):**
   - `app/src/scene/assetFactory.js`: Menambahkan **3D Control Box OLED Status Plaque + Beacon LED** (`updateControlPanel3DStatus()`) yang menampilkan kode status teks & ikon non-warna secara langsung pada kotak kontrol 3D (`STANDBY`, `STATE 1 • HW OK`, `STATE 2 • MQTT`, `STATE 3 • AUTO`, `STATE 4 • ANDAL`, `⚠ MQTT STALE`, `⛔ FAULT LATCH`) melalui `deriveControlPanel3DStatus()`, sehingga tidak pernah bergantung pada warna semata (aksesibilitas buta warna, `GHS-SUP-005` §12 & §60).
   - `app/src/scene/GreenhouseScene.js`: Menambahkan `derive3DFxState()` yang menjamin seluruh animasi prosedural 3D (denyut air pipa, tetesan dripper, riak tangki, getaran pompa, kedip LED kontrol & beacon) **berhenti total** saat `clock.paused === true` maupun `reducedMotion === true`, dan seluruh resource GPU tetap bersih saat dispose (`478/20 → 0/0`).
3. **Paket C — 4 Backdrop Stasiun Arsitektural (`BG-008`..`BG-011`, `1280×720` WebP, Total `39.750` B) & Meja Kerja `S07`:**
   - `bg_workshop_station_v001.webp` (`10.892` B) — `S07` Engineering Workshop
   - `bg_control_box_wiring_v001.webp` (`8.584` B) — `S09` Wiring Station
   - `bg_control_room_v001.webp` (`10.976` B) — `S12`–`S13` MQTT & Dashboard, `S14`–`S16` Algorithm/OOP/Coding
   - `bg_testing_station_v001.webp` (`9.298` B) — `S18`–`S22` Fault, Debugging & Final Commissioning
   - Ditambahkan panggung interaktif baru **`#s07-workshop-stage-overlay`** (*Engineering Workshop — Meja Kerja Perakitan Perangkat*) yang menampilkan baki 6 slot kartu komponen 3D PBR (`116×84 px`) terpilih secara langsung di panggung kiri saat siswa memilih perangkat di `S07`, dan dibersihkan total saat `Reset Sesi`.
4. **Paket D — Pembersihan Aset, Register, Manifest Lisensi & Lembar Bukti:**
   - Audit nol-yatim pada `app/public/assets/`: tepat **`30` berkas runtime aktif** (`27` WebP visual `934.942` B + `3` audio CC0 `1.457.679` B), **`0` aset legacy / duplikat / yatim**.
   - Auto-embedding penuh `app/vite.config.js` menanamkan **`27 / 27` WebP unik** (`3` Master Opsi D + `16` Item 3D PBR + `4` Pembina + `4` Backdrop Stasiun) + `2` SFX WAV CC0 ke dalam satu berkas mandiri `Smart_Greenhouse_IoT_Premium_Offline.html`.
   - Penjaga anggaran ukuran keras di `app/scripts/package_offline.mjs` (`<= 4.0 MiB` untuk laptop sekolah Core i3 8 GB): hasil aktual **`2.83 MB` (`2.965.627` B)** — masih memiliki ruang `1.17 MB` di bawah batas!
   - Dokumen & bukti visual baru: `docs/production/ASSET_LICENSE_MANIFEST.md` (`30/30` SHA-256 cocok), pembaruan `docs/production/03_ASSET_REGISTER_P0_P1_P2.md` & `docs/production/ASSET_REGISTER.json`, serta lembar bukti `docs/production/assets_cp09_v1/CP09_ASSETS_PROOF_SHEET.png`.

---

## 2. Ringkasan Verifikasi Builder AGY (12/12 Log `exit=0` pada Kode `4d148d5`)

| # | Log Bukti (`evidence/checkpoints/CP09/logs/`) | Perintah / Cakupan | Status | Bukti Kunci Aktual |
|---:|---|---|---|---|
| 00 | `00_environment.log` | Lingkungan & Revisi | **RECORDED** | `Darwin 25.6.0 arm64`, Node `v26.13.0`, npm `11.20.0`, `CODE_SHA=4d148d5`, `app v0.9.0` |
| 01 | `01_unit_test.log` | `npm run test:unit` | **PASS (`exit=0`)** | **`47 / 47` PASS** (`0` fail, `1190.40 ms`), termasuk `4/4` unit test baru `cp09_assets_and_fx.test.js` |
| 02 | `02_build_qa.log` | `npm run build:qa` | **PASS (`exit=0`)** | Build QA terisolasi untuk verifikasi GPU disposal |
| 03 | `03_e2e_qa_hooks.log` | `TEST_PORT=4180 npm run test:e2e:qa` | **PASS (`exit=0`)** | GPU disposal **`478/20 → 0/0`**, `rebuiltOk: true`, digital moisture State 0 `null` |
| 04 | `04_build_prod.log` | `npm run build` | **PASS (`exit=0`)** | `36` modul, `720 ms`; HTML `69.64 kB` (`14.77 kB` gzip), CSS `52.99 kB` (`10.79 kB` gzip), JS IIFE `955.63 kB` (`264.04 kB` gzip) |
| 05 | `05_package_offline.log` | 2× `npm run package:offline` | **PASS (`exit=0`)** | HTML **`2.83 MB` (`2.965.627` B)** SHA-256 `eba2864d6737fbcd5b56edcac7540e20bdb8779a9576b9bfd60123a2ee3b1890` (`HTML_UNDER_4MB=true`), ZIP **`1.63 MB` (`1.705.428` B)** SHA-256 `b5fe2fa96e320cb1a969fdcc9ac63977619f927173b12dd777925e607dc4ff2c`, **`REPRODUCIBLE_HTML_MATCH=EXACT_BYTE_IDENTICAL`**, **`REPRODUCIBLE_ZIP_MATCH=EXACT_BYTE_IDENTICAL`** |
| 06 | `06_e2e_cp09_visual_assets.log` | `TEST_PORT=4196 npm run test:e2e:cp09` | **PASS (`exit=0`)** | `supervisorExpressionsDynamic=true`, `s07WorkshopWorkbenchActive=true`, `allFourStationBackdropsActive=true`, 6 kode status panel 3D (`STATE1_HW..STATE4_RELIABLE`, `STALE`, `FAULT_LATCH`), `zeroBrokenImages=true`, `multiViewportZeroScroll=true` (`1920×1080`, `1366×768`, `1280×720`), `mobileZeroHorizontalOverflow=true` (`360×800`), `6` screenshot, `0` error, `0` external request |
| 07 | `07_e2e_cp08_regression.log` | `TEST_PORT=4195 npm run test:e2e:cp08` | **PASS (`exit=0`)** | Regresi penuh Vertical Slice `VS-01`–`VS-09` (`S00`–`S22`, 2nd student + in-flight reset S21), `95/95`, `M6=LOCKED`, `0` error, `0` external request |
| 08 | `08_e2e_offline_file.log` | `npm run test:e2e:offline-file` | **PASS (`exit=0`)** | Direct `file://` mandiri penuh `S00`–`S22` (`World State 4`, `95/95`, `M6=LOCKED`, WebGL 3D & `localStorage` aktif), `0` error, `0` external request |
| 09 | `09_e2e_cp07_regression.log` | `TEST_PORT=4181 npm run test:e2e:cp07` | **PASS (`exit=0`)** | Regresi Misi 5 `S18`–`S22` (`20/20`, `95/95`, `M6=LOCKED`), `0` error |
| 10 | `10_e2e_cp03_regression.log` | `TEST_PORT=4190 npm run test:e2e` | **PASS (`exit=0`)** | Regresi Misi 1 + C2 door-crossing (`badCount=0`, `minDoorDegAtCrossing=95`), `reducedMotionEntryMs=161`, `productionMutableHookExposed=false`, `harnessResilience=PASS`, `0` error |
| 11 | `11_static_and_integrity.log` | Static, Asset Manifest, Archive & Fixture | **PASS (`exit=0`)** | `PRODUCTION_HTML_QA_HOOK_COUNT=0`, `SOURCE_GUARDED_QA_HOOK_COUNT=1`, `INNERHTML_EXEC=0`, `DISTRAKTOR_COUNT=0`, `UNSAFE_INLINE_SCRIPT=0`, Dual SHA-256 CSP exact (`'sha256-g2cQpz75nYUa9gYoFV7AGz62hwESW2LvMXgEi1GVI2I='` & `'sha256-uJyBcrso2nZD1mgnMMVMF8WnzUXjOwMMMdkLjXPZgv4='`), `ASSET_TOTAL_DISK_FILES=30`, `WEBP_UNIQUE_EMBEDDED_COUNT=27` (`3+16+4+4`), `AUDIO_UNIQUE_EMBEDDED_COUNT=2`, `MANIFEST_SHA256_MATCHED=30/30`, `ARCHIVE_DIRTY=0`, `HACCP_DIRTY=0`, Fixture `14/14` PASS |

---

## 3. Bukti Visual yang Diinspeksi Langsung

1. Lembar bukti 8 aset final baru: `docs/production/assets_cp09_v1/CP09_ASSETS_PROOF_SHEET.png`
2. 6 screenshot runtime terverifikasi (`evidence/checkpoints/CP09/screenshots/`):
   - `01_cp09_s02_materi_supervisor_1366x768.png` — Slide `MAT-01` dengan Pembina (`explaining`) pada bilah narasi.
   - `02_cp09_s07_workshop_workbench_1366x768.png` — Meja Kerja `S07` dengan backdrop ESD + 6 kartu komponen 3D PBR (`116×84 px`).
   - `03_cp09_s09_wiring_backdrop_1366x768.png` — Wiring Station `S09` dengan backdrop boks kontrol DIN-rail.
   - `04_cp09_s13_control_room_backdrop_1366x768.png` — Dashboard Builder `S13` dengan backdrop ruang kontrol server.
   - `05_cp09_s17_3d_control_box_plaque_1366x768.png` — Greenhouse 3D `S17` dengan plakat OLED 3D `▶ STATE 3 • AUTO` + denyut air pipa aktif.
   - `06_cp09_s22_approving_supervisor_1366x768.png` — Final Commissioning `S22` (`12/12`, `95/95`, World State 4) dengan backdrop stasiun uji & Pembina (`approving`).

---

## 4. Pengujian Belum Dijalankan & Batasan Jujur (`GHS-SUP-005` §74–§75)

- **Audit Independen Codex (`CP09`, `evidence/checkpoints/CP09/CODEX_CP09_AUDIT.md`):** **`APPROVE_WITH_NOTES`** (`0` S0, `0` S1, `0` S2; `47/47` unit PASS, `36` modul build, 2× reproducible HTML/ZIP `EXACT_BYTE_IDENTICAL`, dual SHA-256 CSP, `27/27` WebP tertanam, `30/30` SHA-256 manifest, `14/14` fixture PASS, `ARCHIVE_DIRTY=0`, `HACCP_DIRTY=0`; temuan S3 `F-01` berupa `.git/refs/.DS_Store` sudah dibersihkan dan diverifikasi `git fsck --no-dangling --no-reflogs` keluar `0`; Browser E2E independen berstatus jujur **`NOT_RUN / BLOCKED_SANDBOX_EPERM`**).
- **Perangkat Fisik Sekolah & Lintas Browser (`NOT_RUN`):** Laptop sekolah Windows Intel Core i3 RAM 8 GB, Linux, Firefox, Safari fisik macOS/iOS, Android/iPhone fisik, serta uji kelas siswa/guru nyata berstatus **`NOT_RUN`** (target `CP13`).
- **Audio Dubbing Owner (`CP10`, `LOCKED`):** `0 / 46` rekaman suara asli Owner terintegrasi (`PENDING_OWNER_RECORDING`, nol TTS / voice clone).
- **Tahap Terkunci (`CP10`–`CP15`):** Audio Owner (`CP10`), Evaluasi & Ekspor Laporan M6 `S23`/`S25`–`S27` (`CP11`), Bed B `S24` (`CP12`, termasuk aset `BG-006` yang sengaja belum diproduksi sebelum keputusan `CNF-001`), Final QA (`CP13`), Release Candidate (`CP14`), dan Owner Acceptance (`CP15`) tetap **`LOCKED`**.
