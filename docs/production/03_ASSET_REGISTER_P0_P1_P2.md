# Master Asset Register Selaras Blueprint v1.0 (Prioritas P0, P1, P2)

- **Acuan Kanonis:** `docs/MASTER_PRODUCTION_BLUEPRINT_v1.0.md` (Bab IX §9.1–9.6, Bab XI, Bab XII; `BLK-001` **CLOSED_VERIFIED**).
- **Status:** **`CP01 & CP02 APPROVED_LOCKED (Opsi D)` + `CP05-R1` (16 Item Studio 3D PBR) + `CP09` Final Asset Production (4 Ekspresi Karakter Pembina `CHR-001/002`, 4 Latar Ruang Kerja `BG-008..011`, Plakat Status OLED 3D + Freeze Pause `FX-001..006`, & `ASSET_LICENSE_MANIFEST.md` — Total `27` WebP aktif tertanam, biaya Rp0; `CP10`–`CP15` tetap `LOCKED`)**
- **Manifest Lisensi & SHA-256 Lengkap:** [`ASSET_LICENSE_MANIFEST.md`](./ASSET_LICENSE_MANIFEST.md) & Lembar Bukti `CP09` [`assets_cp09_v1/CP09_ASSETS_PROOF_SHEET.png`](./assets_cp09_v1/CP09_ASSETS_PROOF_SHEET.png).
- **Manifest JSON:** [ASSET_REGISTER.json](./ASSET_REGISTER.json) (memuat 14 field wajib Bab IX §9.5 untuk **45 aset visual/UI/FX** + **16 aset item studio 3D PBR aktif `ITM-001..016`** + **15 audio `AUD-001..015`** + **46 cue dubbing terekonsiliasi** di `AUDIO_CUE_REGISTER.md` [`26` baseline Blueprint + `20` ekspansi sampul/identitas/18 slide materi/lobi]).
- **Aturan Pemisahan Wajib (Bab IX §9.2):** Background (`BG-*`), tanaman/tanah (`OBJ-001..004`), perangkat elektronik (`OBJ-010..017`), pompa/selang/sakelar (`OBJ-005..009`), karakter (`CHR-*`), efek (`FX-*`), dan UI (`UI-*`) **tidak boleh menyatu permanen**.

---

## Ringkasan Distribusi Prioritas Aset Kanonis (Blueprint v1.0)

| Kategori | P0 (Gameplay Inti) | P1 (Visual Final) | P2 (Pengayaan) | Total |
|---|---:|---:|---:|---:|
| Backgrounds (`BG-001`–`BG-011`) | 7 | 3 | 1 | **11** |
| Objects (`OBJ-001`–`OBJ-019`) | 17 | 2 | 0 | **19** |
| Characters (`CHR-001`–`CHR-002`) | 0 | 2 | 0 | **2** |
| Effects (`FX-001`–`FX-008`) | 5 | 3 | 0 | **8** |
| UI Components (`UI-001`–`UI-005`) | 5 | 0 | 0 | **5** |
| **Subtotal Visual & UI** | **34** | **10** | **1** | **45** *(+ 2 sub-varian = 47 entri termasuk pemetaan lokal)* |
| Audio SFX / BGM / Ambience (`AUD-001`–`AUD-015`) | 7 | 6 | 2 | **15** (3 CC0 tersedia lokal, 12 menunggu CP10) |
| Dubbing Owner (`DUB-S02`–`DUB-S27`) | 0 | 26 | 0 | **26** (rekaman asli Adi, dilarang TTS/clone) |

---

## Prioritas P0 — Wajib Gameplay Inti (34 Aset Visual/UI + 7 Audio Inti)

### 1. Backgrounds P0 (7 Aset)
| ID | Nama Aset | Konvensi Nama File | Metode (Rp0) | Status Aktual |
|---|---|---|---|---|
| `BG-002` | Greenhouse exterior (pintu terpisah) | `bg_greenhouse_exterior_v001.webp` | Three.js/Chrome render + pintu layer terpisah | **Mockup CP02 siap** (baseline 3D + poster placeholder ada) |
| `BG-003` | Entrance view (bukaan pintu) | `bg_entrance_view_v001.webp` | Three.js/Chrome render | **Tersedia di baseline 3D**; menunggu lock CP02 |
| `BG-004` | **Master greenhouse interior (State 0 konvensional, TANPA IoT terpasang)** | `bg_greenhouse_master_v001.webp` | Three.js/Chrome render | **Mockup CP02 siap (prioritas Opsi B)**; menunggu lock CP02 |
| `BG-005` | Bed A close-up (tanpa sensor permanen) | `bg_bed_a_closeup_v001.webp` | Three.js/Chrome render dari master | **Preview tampak dalam CP02 siap**; menunggu lock CP02 |
| `BG-007` | Pump station (pompa & sakelar terpisah) | `bg_pump_station_v001.webp` | Three.js/Chrome render dari master | **Terkunci pasca CP02** |
| `BG-008` | Engineering workshop (`S07` workbench) | `bg_workshop_station_v001.webp` | Render lokal Rp0 (`render_cp09_final_assets.mjs`) | **ACTIVE_EMBEDDED (`CP09`)** |
| `BG-009` | Control box area (`S09` DIN-rail & wiring) | `bg_control_box_wiring_v001.webp` | Render lokal Rp0 (`render_cp09_final_assets.mjs`) | **ACTIVE_EMBEDDED (`CP09`)** |

### 2. Objects P0 — Terpisah dari Background (17 Aset)
| ID | Nama Aset | Metode (Rp0) | Pemetaan Aset Lokal / Status |
|---|---|---|---|
| `OBJ-001` | Melon plants (6 rambatan) | Procedural Three.js + `melon_cantaloupe_cc0.glb` (1 hero opsional) | Prosedural tersedia di `GreenhouseScene.js`; GLB CC0 terverifikasi SHA256 |
| `OBJ-002` | Dry soil (layer media kering) | Procedural/Canvas texture layer | Belum diproduksi (CP03) |
| `OBJ-003` | Moist soil (layer media lembap) | Procedural/Canvas texture layer | Placeholder tanah tunggal ada di baseline |
| `OBJ-004` | Wet soil (layer media basah) | Procedural/Canvas texture layer | Belum diproduksi (CP03) |
| `OBJ-005` | Water tank | Procedural Three.js / SVG | Geometri dasar tersedia di `GreenhouseScene.js` |
| `OBJ-006` | Manual switch (sakelar pompa manual State 0) | SVG / Three.js | **Baru dari Delta Blueprint v1.0** — wajib di Misi 1 (`S04`) |
| `OBJ-007` | Water pump DC | Procedural Three.js / SVG | Geometri dasar tersedia; dipisah untuk Misi 1–2 |
| `OBJ-008` | Irrigation hose (jalur selang Bed A/B) | Three.js Tube / SVG | Terpreview di mockup CP02 (`concept_B_daylight_conservatory.png`) |
| `OBJ-009` | Drip emitter (cabang drip ke akar) | Three.js Tube / SVG | Terpreview di mockup CP02 |
| `OBJ-010` | **ESP32 board klasik (`GPIO34`, `GPIO26`)** | Vector SVG akurat berbasis datasheet (pinout terverifikasi) | **Delta Blueprint v1.0** — diproduksi di CP04 |
| `OBJ-011` | **Capacitive moisture sensor** | Vector SVG + 3D probe terpisah | Geometri dasar ada; pinout & snap zone di CP04 |
| `OBJ-012` | **MOSFET pump driver** (proteksi beban induktif) | Vector SVG akurat berbasis datasheet | **Delta Blueprint v1.0** — wajib di CP04 |
| `OBJ-013` | Power supply + GND rail | Vector SVG | **Delta Blueprint v1.0** — wajib di CP04 |
| `OBJ-014` | Control enclosure (bisa dibuka `AN-009`) | Procedural Three.js / SVG | Geometri kotak dasar ada; pintu enclosure di CP04 |
| `OBJ-015` | Electrical wires (sinyal, daya, ground) | Dynamic SVG paths | **Delta Blueprint v1.0** — wiring station `S09` (CP04) |
| `OBJ-016` | Connector terminals (snap terminal) | Interactive SVG | **Delta Blueprint v1.0** — wiring station `S09` (CP04) |
| `OBJ-017` | Wi-Fi device indicator | SVG/CSS state-driven | **Delta Blueprint v1.0** — Misi 3 (`S11–S13`, CP05) |

### 3. Effects & UI P0 (10 Aset)
- **Effects P0 (5):** `FX-001` Water flow (CSS/SVG, hanya saat pompa ON), `FX-002` Water droplets (CSS/SVG), `FX-004` LED activity (CSS, hanya saat event publish/aktif), `FX-005` Network activity (SVG/CSS), `FX-006` Fault indicator (SVG/CSS non-warna).
- **UI P0 (5):** `UI-001` Icon set (Licensed/Original SVG), `UI-002` Inventory elements (SVG/CSS + tombol `START` merah glassy native yang sudah PASS), `UI-003` Dashboard widgets (HTML/CSS — dimulai kosong di `S13`, dibangun siswa!), `UI-004` Flowchart nodes (SVG/HTML untuk `S14`), `UI-005` Wiring interface (SVG/HTML + alternatif keyboard untuk `S09`).

---

## Prioritas P1 — Pengalaman Visual Final & Audio (10 Visual + 26 Dubbing + Audio)

| ID | Nama Aset | Metode / Sumber | Status |
|---|---|---|---|
| `BG-001` | Cover Smart Greenhouse (`1920×1080`, tanpa teks tertanam) | Render lokal dari master terpilih | Placeholder pilot ada (`THUMBNAIL_PROTOTIPE_1920x1080.png`); render ulang pasca CP02 tanpa teks tertanam |
| `BG-010` | Control room (`S12`–`S13` MQTT & dashboard) | Render lokal Rp0 (`bg_control_room_v001.webp`) | **ACTIVE_EMBEDDED (`CP09`)** |
| `BG-011` | Testing station (`S14`–`S16`, `S18`–`S22`) | Render lokal Rp0 (`bg_testing_station_v001.webp`) | **ACTIVE_EMBEDDED (`CP09`)** |
| `OBJ-018` | Desktop monitor / Control room rack accent | Terintegrasi pada `BG-010` & `iotMonitorStage.js` | **ACTIVE (`CP09`)** |
| `OBJ-019` | Tools & pegboard meja kerja workshop | Terintegrasi pada `BG-008` & `#s07-workshop-stage-overlay` | **ACTIVE (`CP09`)** |
| `CHR-001` | Greenhouse supervisor (pembina dewasa Indonesia) | Ilustrasi editorial lokal Rp0 (`chr_supervisor_neutral.webp`) | **ACTIVE_EMBEDDED (`CP09`)** |
| `CHR-002` | Supervisor expressions (4 ekspresi: neutral, explaining, concerned, approving) | 4 WebP konsisten (`chr_supervisor_{neutral,explaining,concerned,approving}.webp`) + lembar bukti | **ACTIVE_EMBEDDED (`CP09`)** |
| `FX-003`, `FX-007`, `FX-008` | Pump vibration + Pause freeze (`FX-003`), Door pivot 3D (`FX-007`), Daylight (`FX-008`), & 3D Control Box OLED/Beacon (`FX-004`/`006`) | Three.js + `derive3DFxState` | **ACTIVE & VERIFIED (`CP09`)** |
| `DUB-S02`–`DUB-S27` | 26 cue dubbing Bahasa Indonesia (Bab XII §12.3) | Rekaman asli Owner (Adi) + mastering `ffmpeg 9.0.2` | Belum direkam; **dilarang TTS/clone** |

---

## Prioritas P2 — Pengayaan & Ekspansi Opsional

| ID | Nama Aset | Metode / Sumber | Status |
|---|---|---|---|
| `BG-006` | Bed B close-up (untuk Optional Challenge `S24` / CP12) | Render lokal dari master | Terkunci hingga Bed A lulus (`CP08`) |
| `AUD-001` | Main menu instrumental BGM (`bgm_exploration_kauffman_cc0.m4a`) | CC0 1.0 (Cleyton Kauffman), terverifikasi SHA256 | **TERSEDIA & LAZY-LOADED** (0 request saat mute) |
| `AUD-002`–`AUD-015` | Ambience daytime + 13 SFX (termasuk `click_kenney_cc0.wav` → `AUD-007`/`AUD-015` dan `warp_accent_artisticdude_cc0.wav` → `AUD-003` terverifikasi SHA256) | CC0 1.0 terverifikasi + koleksi CC0 lokal Rp0 di CP10 | 3 tersedia & verified; 12 sisanya disiapkan pada CP10 |

## Aset Item Studio 3D PBR Aktif — `CP05-R1 / GHS-SUP-006` (`ITM-001`–`ITM-016`)

Menjawab umpan balik langsung Owner (*"untuk materi baru diawal tdak terdapat aset yang bagus sehingga terkesan jelek. buat aset untuk semua item yang ada pada lab maya ini"*), seluruh **16 item** di Lab Maya telah dirender ulang menggunakan studio PBR Three.js lokal (**Rp0**, `app/scripts/render_all_lab_item_assets.mjs`), disematkan 1× (terdeduplikasi via `ITEM_ASSET_MAP`) ke `Smart_Greenhouse_IoT_Premium_Offline.html`, dan diverifikasi utuh melalui lembar bukti 4×4 [`docs/production/assets_items_v1/ALL_16_ITEMS_PROOF_SHEET.png`](./assets_items_v1/ALL_16_ITEMS_PROOF_SHEET.png) (total `289.792` byte / `283.0 KB`):

| ID | File Aktif (`app/public/assets/items/`) | Item & Fungsi | Ukuran | Scene Pengguna | Status |
|---|---|---|---:|---|---|
| `ITM-001` | `item_greenhouse_exterior.webp` | Greenhouse Kaca Sekolah 3/4 (Opsi D) | `27,3 KB` | `S00`, `MAT-01`, `S03` | **ACTIVE_EMBEDDED** |
| `ITM-002` | `item_melon_plant.webp` | Tanaman Melon Rambatan & Buah Jaring | `19,8 KB` | `MAT-01/02/18`, `S03` | **ACTIVE_EMBEDDED** |
| `ITM-003` | `item_soil_states.webp` | 3 Kondisi Media Tanam (Kering/Lembap/Basah) | `16,1 KB` | `MAT-02/04`, `S03` | **ACTIVE_EMBEDDED** |
| `ITM-004` | `item_manual_switch.webp` | Sakelar Pompa Manual IP65 (State 0) | `5,4 KB` | `MAT-02/05`, `S03` | **ACTIVE_EMBEDDED** |
| `ITM-005` | `item_capacitive_sensor.webp` | Sensor Kelembapan Tanah Kapasitif v1.2 | `24,1 KB` | `MAT-03/04/07/08/14/17`, `S06`, `S07`, `S08` | **ACTIVE_EMBEDDED** |
| `ITM-006` | `item_water_pump_12v.webp` | Pompa Air DC 12V Aktuator Irigasi | `7,1 KB` | `MAT-03/05/07/12/14`, `S03`, `S06`, `S07`, `S08` | **ACTIVE_EMBEDDED** |
| `ITM-007` | `item_water_tank.webp` | Tangki Air HDPE + Sight Glass & Kran | `4,5 KB` | `MAT-05/17`, `S03` | **ACTIVE_EMBEDDED** |
| `ITM-008` | `item_drip_hose.webp` | Selang Irigasi LDPE & Emiter Tetes | `31,1 KB` | `MAT-05/07`, `S03`, `S07`, `S08` | **ACTIVE_EMBEDDED** |
| `ITM-009` | `item_esp32_devkit.webp` | Mikrokontroler ESP32 DevKit (`GPIO34`/`GPIO26`) | `24,2 KB` | `MAT-03/06/07/09/12/15/16`, `S06`, `S07`, `S08` | **ACTIVE_EMBEDDED** |
| `ITM-010` | `item_mosfet_driver.webp` | Modul Driver MOSFET Proteksi Induktif | `15,9 KB` | `MAT-06/07`, `S06`, `S07`, `S08` | **ACTIVE_EMBEDDED** |
| `ITM-011` | `item_power_supply.webp` | Catu Daya DC 12V/5V & Common GND | `17,7 KB` | `MAT-06/07`, `S07`, `S08` | **ACTIVE_EMBEDDED** |
| `ITM-012` | `item_control_box.webp` | Kotak Panel Kontrol IP65 DIN-Rail | `18,6 KB` | `MAT-07/09/17`, `S08` | **ACTIVE_EMBEDDED** |
| `ITM-013` | `item_rgb_lamp.webp` | Lampu LED RGB (Komponen Non-Esensial `S07`) | `6,6 KB` | `S07` | **ACTIVE_EMBEDDED** |
| `ITM-014` | `item_decor_buzzer.webp` | Buzzer Musik (Komponen Non-Esensial `S07`) | `9,3 KB` | `S07` | **ACTIVE_EMBEDDED** |
| `ITM-015` | `item_iot_mqtt_hub.webp` | Router Wi-Fi & Broker MQTT Virtual | `15,2 KB` | `MAT-09/10/11/17` | **ACTIVE_EMBEDDED** |
| `ITM-016` | `item_smart_greenhouse_scaled.webp` | Smart Greenhouse Multi-Bed (Bed A & Bed B) | `46,9 KB` | `MAT-11/18` | **ACTIVE_EMBEDDED** |

> Lihat daftar lengkap klasifikasi aset aktif vs arsip legacy (`docs/archive/legacy_pilot_public_assets/`) di [`FILE_INVENTORY_AND_RECONCILIATION.md`](./FILE_INVENTORY_AND_RECONCILIATION.md).

## Aset Ditolak dari Build Runtime (Tetap di Arsip)
- `Addendum_Greenhouse_IoT_v0.2/assets/greenhouse_aluminium_ref_cc0.glb` — ukuran 6×8 ft, pintu geser menyatu dengan kaca tanpa node pintu terpisah (gagal gate lintas pintu). Tidak masuk `app/public/` maupun `app/dist/`.
