# Asset License & Provenance Manifest (`GHS-001` — `CP09` Final Asset Production)

- **Project:** Lab Maya Smart Greenhouse IoT (`GHS-001`)
- **Mandat Acuan:** `GHS-SUP-005` Bab XI §41–§44 & Bab XVI §65 (*Asset License Manifest & Cleanup Verification*)
- **Master Visual Terkunci:** **Opsi D — Bright School Practical Greenhouse** (`CP02 APPROVED_LOCKED 2026-12-08`)
- **Tanggal Audit:** `2026-12-15` (WIB)
- **Biaya Total Seluruh Aset:** **Rp0** (100% original lokal Three.js/SVG/WebP + CC0 1.0 terverifikasi)
- **Hasil Audit Kebersihan Aset (`app/public/assets/`):**
  - Total berkas runtime aktif di `app/public/assets/`: **`30` berkas** (`27` WebP visual `934.942` B / `913,0 KB` + `3` audio CC0 `1.457.679` B).
  - Total aset tertanam di `Smart_Greenhouse_IoT_Premium_Offline.html`: **`27 / 27` WebP unik** + **`2` SFX WAV CC0** (BGM `.m4a` dimuat malas khusus mode HTTP lokal agar bundel HTML tunggal tetap ramping di bawah `4,0 MB` untuk laptop sekolah Intel Core i3 RAM 8 GB).
  - Aset yatim / duplikat / placeholder tidak dilaporkan / aset legacy di `app/public/assets/`: **`0`**.
  - Aset legacy pilot (`docs/archive/legacy_pilot_public_assets/`) dan aset ditolak (`greenhouse_aluminium_ref_cc0.glb`) **tidak masuk** `app/public/`, `app/dist/`, maupun `Smart_Greenhouse_IoT_Premium_Offline.{html,zip}`.

---

## 1. Master Visual Opsi D (`3` Berkas WebP — `518.986` B)

| Asset ID | File Aktif (`app/public/assets/`) | Dimensi | Ukuran | SHA-256 (Prefix 16) | Metode Produksi (Rp0) | Lisensi / Hak Pakai | Scene Pengguna | Status |
|---|---|---|---:|---|---|---|---|---|
| `BG-002` | `bg_greenhouse_exterior_v002.webp` | `1280×720` | `119.488 B` | `8289ebf873a546c5` | Three.js PBR Render lokal (`render_realistic_assets_v002.mjs`) | Original-GHS-001 (Internal Proyek) | `S00` Cover, Fallback 2D Lobi `S03` | **ACTIVE_EMBEDDED** |
| `BG-004` | `bg_greenhouse_master_v002.webp` | `1280×720` | `194.508 B` | `2263796267ca1152` | Three.js PBR Render lokal (`render_realistic_assets_v002.mjs`) | Original-GHS-001 (Internal Proyek) | Fallback 2D Interior `S03`–`S22` | **ACTIVE_EMBEDDED** |
| `BG-005` | `bg_bed_a_closeup_v002.webp` | `1280×720` | `204.990 B` | `7e89c16c26f0ca01` | Three.js PBR Render lokal (`render_realistic_assets_v002.mjs`) | Original-GHS-001 (Internal Proyek) | Fallback 2D Close-up `S04`, `S10` | **ACTIVE_EMBEDDED** |

---

## 2. Aset Item Studio 3D PBR (`16` Berkas WebP — `289.792` B)

Seluruh 16 item dirender secara deterministik menggunakan `app/scripts/render_all_lab_item_assets.mjs` (Three.js PBR studio lokal, **Rp0**, lisensi **Original-GHS-001**; lembar bukti: `docs/production/assets_items_v1/ALL_16_ITEMS_PROOF_SHEET.png`):

| Asset ID | File Aktif (`app/public/assets/items/`) | Ukuran | SHA-256 (Prefix 16) | Scene Pengguna | Status |
|---|---|---:|---|---|---|
| `ITM-001` | `item_greenhouse_exterior.webp` | `27.326 B` | `7f3a6363e4f44034` | `MAT-01`, `S03` | **ACTIVE_EMBEDDED** |
| `ITM-002` | `item_melon_plant.webp` | `19.822 B` | `73558d511c863864` | `MAT-01/02/18`, `S03` | **ACTIVE_EMBEDDED** |
| `ITM-003` | `item_soil_states.webp` | `16.076 B` | `df70adbc02b7df80` | `MAT-02/04`, `S03` | **ACTIVE_EMBEDDED** |
| `ITM-004` | `item_manual_switch.webp` | `5.420 B` | `6fbd2a8b44c4a9ed` | `MAT-02/05`, `S03` | **ACTIVE_EMBEDDED** |
| `ITM-005` | `item_capacitive_sensor.webp` | `24.104 B` | `f9fd9c39910549eb` | `MAT-03/04/07/08/14/17`, `S06`–`S08`, `S15` | **ACTIVE_EMBEDDED** |
| `ITM-006` | `item_water_pump_12v.webp` | `7.140 B` | `5d565da382f6921f` | `MAT-03/05/07/12/14`, `S03`, `S06`–`S08`, `S15` | **ACTIVE_EMBEDDED** |
| `ITM-007` | `item_water_tank.webp` | `4.456 B` | `c376fa709749e95b` | `MAT-05/17`, `S03` | **ACTIVE_EMBEDDED** |
| `ITM-008` | `item_drip_hose.webp` | `31.104 B` | `0ff5dbd4ff88b803` | `MAT-05/07`, `S03`, `S07`, `S08` | **ACTIVE_EMBEDDED** |
| `ITM-009` | `item_esp32_devkit.webp` | `24.204 B` | `1b78f2f0bbc6b468` | `MAT-03/06/07/09/12/15/16`, `S06`–`S08`, `S15` | **ACTIVE_EMBEDDED** |
| `ITM-010` | `item_mosfet_driver.webp` | `15.944 B` | `4dcc33b1ce340a6f` | `MAT-06/07`, `S06`–`S08` | **ACTIVE_EMBEDDED** |
| `ITM-011` | `item_power_supply.webp` | `17.690 B` | `35d5606bbb951b77` | `MAT-06/07`, `S07`, `S08` | **ACTIVE_EMBEDDED** |
| `ITM-012` | `item_control_box.webp` | `18.618 B` | `bfedbe4f7851bf4c` | `MAT-07/09/17`, `S08` | **ACTIVE_EMBEDDED** |
| `ITM-013` | `item_rgb_lamp.webp` | `6.558 B` | `4a8f976245fe5e22` | `S07` Workshop | **ACTIVE_EMBEDDED** |
| `ITM-014` | `item_decor_buzzer.webp` | `9.250 B` | `1e7c77407fd75162` | `S07` Workshop | **ACTIVE_EMBEDDED** |
| `ITM-015` | `item_iot_mqtt_hub.webp` | `15.152 B` | `aa91c7d674c909b4` | `MAT-09/10/11/17` | **ACTIVE_EMBEDDED** |
| `ITM-016` | `item_smart_greenhouse_scaled.webp` | `46.928 B` | `8e5ee25c9306f9b2` | `MAT-11/18` | **ACTIVE_EMBEDDED** |

---

## 3. Aset Karakter Pembina Greenhouse — `CP09` Paket A (`4` Berkas WebP — `86.414` B)

Diproduksi lokal (`app/scripts/render_cp09_final_assets.mjs` + `cwebp`, **Rp0**, lisensi **Original-GHS-001**; lembar bukti: `docs/production/assets_cp09_v1/CP09_ASSETS_PROOF_SHEET.png`):

| Asset ID | File Aktif (`app/public/assets/characters/`) | Dimensi | Ukuran | SHA-256 (Prefix 16) | Kondisi Ekspresi Runtime | Status |
|---|---|---|---:|---|---|---|
| `CHR-001` / `CHR-002a` | `chr_supervisor_neutral.webp` | `512×512` | `19.190 B` | `a5d63d9e8d295782` | Orientasi & kondisi normal (`S00`, `S01`, `S03`, `S04` normal, `S10`, `S18`) | **ACTIVE_EMBEDDED** |
| `CHR-002b` | `chr_supervisor_explaining.webp` | `512×512` | `23.340 B` | `2bbd914daf4907b1` | Penyampaian materi & instruksi praktik (`S02`, `S06`–`S09`, `S11`–`S12`, `S14`–`S16`, `S21`) | **ACTIVE_EMBEDDED** |
| `CHR-002c` | `chr_supervisor_concerned.webp` | `512×512` | `23.412 B` | `07e467459058bd8c` | Gangguan aktif, error validasi, media jenuh `S04`, `STALE`, `FAULT_LATCH` | **ACTIVE_EMBEDDED** |
| `CHR-002d` | `chr_supervisor_approving.webp` | `512×512` | `20.472 B` | `8c63a075fe0c4970` | Lulus misi (`S05`, `S10`, `S13`, `S17`, `S22` Commissioning State 4, `18/18` Materi) | **ACTIVE_EMBEDDED** |

---

## 4. Aset Latar Ruang Kerja Stasiun — `CP09` Paket C (`4` Berkas WebP — `39.750` B)

Diproduksi lokal (`app/scripts/render_cp09_final_assets.mjs` + `cwebp`, **Rp0**, lisensi **Original-GHS-001**; lembar bukti: `docs/production/assets_cp09_v1/CP09_ASSETS_PROOF_SHEET.png`):

| Asset ID | File Aktif (`app/public/assets/backdrops/`) | Dimensi | Ukuran | SHA-256 (Prefix 16) | Ruang Pengguna | Status |
|---|---|---|---:|---|---|---|
| `BG-008` | `bg_workshop_station_v001.webp` | `1280×720` | `10.570 B` | `9761801da11551b3` | `S07` Engineering Workshop Workbench | **ACTIVE_EMBEDDED** |
| `BG-009` | `bg_control_box_wiring_v001.webp` | `1280×720` | `7.396 B` | `539126ba31c5bebf` | `S09` Control Box & DIN-Rail Wiring Station | **ACTIVE_EMBEDDED** |
| `BG-010` | `bg_control_room_v001.webp` | `1280×720` | `9.494 B` | `9cff4f546940a890` | `S12`–`S13` Control Room (MQTT & Dashboard) | **ACTIVE_EMBEDDED** |
| `BG-011` | `bg_testing_station_v001.webp` | `1280×720` | `12.290 B` | `6ce9c5930217e0cb` | `S14`–`S16` & `S18`–`S22` Coding, Fault & Commissioning Station | **ACTIVE_EMBEDDED** |

---

## 5. Aset Prosedural 3D Runtime & Efek Fisik (`app/src/scene/*`)

- **Geometri & Tekstur Prosedural Three.js (`GreenhouseScene.js`, `assetFactory.js`, `pbrTextures.js`):** 100% original kode internal proyek (**Rp0**, lisensi **Original-GHS-001**), mencakup struktur kaca Opsi D, pintu kaca pivot `>= 95°`, 2 bedeng melon (6 tanaman rambatan daun 5-lobus + buah jaring cantaloupe), 3 set tekstur tanah PBR (`DRY`/`MOIST`/`WET`), tangki HDPE + *sight glass*, pompa DC + getaran mikro (`FX-003`), sakelar manual IP65, selang + tetesan drip emitter (`FX-001`/`FX-002`), paket perangkat keras virtual (`ESP32`, sensor kapasitif, driver MOSFET + flyback, PSU 12V/5V), serta **plakat status OLED 3D + lampu beacon non-warna (`FX-004`/`FX-006`)** yang seluruhnya menghormati jeda (`pause`), `reducedMotion`, dan bersih `0/0` GPU pasca `dispose()`.

---

## 6. Aset Audio CC0 Aktif (`3` Berkas — `1.457.679` B; Dubbing Owner `CP10` Tetap `LOCKED`)

| Asset ID | File Aktif (`app/public/assets/`) | Ukuran | SHA-256 (Prefix 16) | Sumber & Lisensi | Mode Muat |
|---|---|---:|---|---|---|
| `AUD-007`/`015` | `click_kenney_cc0.wav` | `16.596 B` | `359c8c98ecd48368` | Kenney Interface Sounds — **CC0 1.0 Public Domain** | **EMBEDDED (HTML & HTTP)** |
| `AUD-003` | `warp_accent_artisticdude_cc0.wav` | `52.906 B` | `123883f006ce55fe` | Artisticdude — **CC0 1.0 Public Domain** | **EMBEDDED (HTML & HTTP)** |
| `AUD-001` | `bgm_exploration_kauffman_cc0.m4a` | `1.388.177 B` | `5a9fba62d1847902` | Cleyton Kauffman — **CC0 1.0 Public Domain** | Lazy HTTP only (nonaktif di `file://` mandiri agar 0 error 404) |
| `DUB-S00..S27` | `0 / 46` rekaman suara asli Owner | `—` | `—` | **Suara Asli Owner (`CP10`, dilarang TTS/clone)** | **`PENDING_OWNER_RECORDING` (`CP10 LOCKED`)** |
