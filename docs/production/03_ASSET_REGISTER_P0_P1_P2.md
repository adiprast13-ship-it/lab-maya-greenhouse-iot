# Master Asset Register Selaras Blueprint v1.0 (Prioritas P0, P1, P2)

- **Acuan Kanonis:** `docs/MASTER_PRODUCTION_BLUEPRINT_v1.0.md` (Bab IX §9.1–9.6, Bab XI, Bab XII; `BLK-001` **CLOSED_VERIFIED**).
- **Status:** **`ALIGNED_DRAFT — MENUNGGU APPROVAL TERPISAH CP01 & CP02`** (**belum ada produksi aset massal**; biaya **Rp0**).
- **Manifest 14-Field JSON:** [ASSET_REGISTER.json](./ASSET_REGISTER.json) (memuat 14 field wajib Bab IX §9.5 untuk seluruh **47 aset visual/UI/FX** + **15 audio `AUD-001..015`** + **26 cue dubbing `DUB-S02..S27`**).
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
| `BG-008` | Engineering workshop (meja kosong) | `bg_engineering_workshop_v001.webp` | Three.js/SVG/Chrome render lokal | **Terkunci pasca CP02** |
| `BG-009` | Control box area (kosong sebelum pasang ESP32) | `bg_control_box_area_v001.webp` | Three.js/SVG/Chrome render lokal | **Terkunci pasca CP02** |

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
| `BG-010` | Control room (monitor terpisah) | Render lokal pasca CP02 | Terkunci pasca CP02/CP08 |
| `BG-011` | Testing station | Render lokal pasca CP02 | Terkunci pasca CP02/CP08 |
| `OBJ-018` | Desktop monitor (foreground terpisah untuk Control Room) | SVG / Render lokal | Terkunci pasca CP08 |
| `OBJ-019` | Tools (dekorasi meja kerja workshop) | SVG / Render lokal | Terkunci pasca CP08 |
| `CHR-001` | Greenhouse supervisor (petugas dewasa Indonesia) | Vector/ilustrasi semi-realistis lokal Rp0 (transparent) | Belum diproduksi (CP09; laporkan jujur karena tidak ada generator AI lokal) |
| `CHR-002` | Supervisor expressions (4 ekspresi: neutral, explaining, concerned, approving) | Sheet konsisten dari `CHR-001` | Belum diproduksi (CP09) |
| `FX-003`, `FX-007`, `FX-008` | Pump vibration (CSS), Door animation (sudah ada pivot 3D!), Daylight transition (CSS/Overlay) | CSS/Three.js | `FX-007` pintu 3D sudah PASS; `FX-003` & `FX-008` di CP03/CP09 |
| `DUB-S02`–`DUB-S27` | 26 cue dubbing Bahasa Indonesia (Bab XII §12.3) | Rekaman asli Owner (Adi) + mastering `ffmpeg 9.0.2` | Belum direkam; **dilarang TTS/clone** |

---

## Prioritas P2 — Pengayaan & Ekspansi Opsional

| ID | Nama Aset | Metode / Sumber | Status |
|---|---|---|---|
| `BG-006` | Bed B close-up (untuk Optional Challenge `S24` / CP12) | Render lokal dari master | Terkunci hingga Bed A lulus (`CP08`) |
| `AUD-001` | Main menu instrumental BGM (`bgm_exploration_kauffman_cc0.m4a`) | CC0 1.0 (Cleyton Kauffman), terverifikasi SHA256 | **TERSEDIA & LAZY-LOADED** (0 request saat mute) |
| `AUD-002`–`AUD-015` | Ambience daytime + 13 SFX (termasuk `click_kenney_cc0.wav` → `AUD-007`/`AUD-015` dan `warp_accent_artisticdude_cc0.wav` → `AUD-003` terverifikasi SHA256) | CC0 1.0 terverifikasi + koleksi CC0 lokal Rp0 di CP10 | 3 tersedia & verified; 12 sisanya disiapkan pada CP10 |

## Aset Ditolak dari Build Runtime (Tetap di Arsip)
- `Addendum_Greenhouse_IoT_v0.2/assets/greenhouse_aluminium_ref_cc0.glb` — ukuran 6×8 ft, pintu geser menyatu dengan kaca tanpa node pintu terpisah (gagal gate lintas pintu). Tidak masuk `app/public/` maupun `app/dist/`.
