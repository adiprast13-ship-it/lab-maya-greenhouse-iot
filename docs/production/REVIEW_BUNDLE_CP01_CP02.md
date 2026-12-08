# Bundel Review CP01 & CP02 (Selaras `MASTER_PRODUCTION_BLUEPRINT_v1.0.md`)

- **Tanggal/WIB:** 2026-12-08 13:08 WIB
- **Status `BLK-001`:** **`CLOSED_VERIFIED`** — `MASTER_PRODUCTION_BLUEPRINT_v1.0.md` diverifikasi dapat dibaca (`2.506` baris, `71.977` byte, SHA256 `c14ea4341e662d21c19db0d9cf129b5d329440e0fcb9335f18c425ee054a7bef`) dan diarsipkan di `docs/MASTER_PRODUCTION_BLUEPRINT_v1.0.md`.
- **Biaya:** **Rp0** • **Kode Baseline `app/src/`:** Utuh (`fc4689d`, 0 perubahan) • **Tidak mulai ulang, tidak produksi aset massal, tidak bangun dasbor final, tidak deploy.**

## 1. Laporan Penyelarasan (Delta vs Blueprint v1.0)
Lihat rincian 9 area penyelarasan di [07_ALIGNMENT_DELTA_BLUEPRINT_v1.0.md](./07_ALIGNMENT_DELTA_BLUEPRINT_v1.0.md):
1. **State 0 Konvensional:** Tidak menampilkan sensor/ESP32/dashboard sebelum dipasang siswa; hanya tanaman, media, pompa, tangki, selang, & sakelar manual (perangkat IoT dipisah ke layer foreground).
2. **Storyboard Kanonis `S00`–`S27`:** Menambahkan `S01` Player Identity, `S02` Briefing, `S04` Manual Irrigation tanpa angka digital sensor, `S07–S10` Workshop/ESP32/MOSFET/Wiring/Kalibrasi, `S11–S13` MQTT 2s + Dashboard Builder kosong, `S14–S18` Flowchart + OOP 3 kelas + **JavaScript sandbox** `T01–T10`, `S19–S22` Stale 6s / Sensor Timeout 10s / **Fault Latch terkunci**, `S23–S27` Evaluasi manual vs auto + **Bed B opsional (`S24`)**.
3. **Rubrik 100 Poin:** Diubah dari 20/35/30/15 ke **10 / 20 / 15 / 30 / 20 / 5** (KKM 75 + pisah nilai otomatis vs review guru).
4. **Master Asset Register:** Diperluas ke 45 aset visual/UI/FX (`BG-001..011`, `OBJ-001..019`, `CHR-001..002`, `FX-001..008`, `UI-001..005`) + 15 audio (`AUD-001..015`) + 26 dubbing (`DUB-S02..S27`) lengkap dengan 14 metadata wajib.
5. **Art Direction Bab VIII & X:** Opsi C lama (*Cyber-Botanical* grid neon) melanggar larangan neon/cyberpunk sehingga diganti **Opsi D (*Bright School Practical Greenhouse*)**.
6. **Workflow & Evidence:** Selaras `CP00`–`CP15`, `QA01`–`QA50`, dan laporan Bab XIX di `evidence/checkpoints/CP00..CP02/REPORT.md`.

## 2. Paket Persetujuan Terpisah — CP01 (`Learning Design Lock`)
- [LEARNING_OBJECTIVES.md](./LEARNING_OBJECTIVES.md)
- [02_STORYBOARD_6_MISI_28_SCENE.md](./02_STORYBOARD_6_MISI_28_SCENE.md) (`S00`–`S27`) & [manifests/scenes_v1.0.json](./manifests/scenes_v1.0.json) (17 field/scene)
- [MISSION_MATRIX.md](./MISSION_MATRIX.md) & [ASSESSMENT_RUBRIC.md](./ASSESSMENT_RUBRIC.md)
- [03_ASSET_REGISTER_P0_P1_P2.md](./03_ASSET_REGISTER_P0_P1_P2.md) & [ASSET_REGISTER.json](./ASSET_REGISTER.json) (14 metadata/aset)
- Laporan Bab XIX: `evidence/checkpoints/CP01/REPORT.md`

## 3. Paket Persetujuan Terpisah — CP02 (`Master World Design Lock`)
- **3 Preview Visual Kamera Identik (Patuh Natural Tropical Greenhouse, Tanpa Neon/Cyberpunk):**
  1. **Opsi B — *Daylight Agritech Conservatory* ★ *(Prioritas Mockup CP02)*:** [concept_B_daylight_conservatory.png](./concepts/concept_B_daylight_conservatory.png)
  2. **Opsi A — *Warm Tropical Shadehouse (Teal)*:** [concept_A_teal_glass_lab.png](./concepts/concept_A_teal_glass_lab.png)
  3. **Opsi D — *Bright School Practical Greenhouse* *(Pengganti Opsi C non-neon)*:** [concept_D_bright_school_lab.png](./concepts/concept_D_bright_school_lab.png)
- **Papan Perbandingan 3 Kolom Kamera Identik:** [concept_ABC_same_camera_compare.png](./concepts/concept_ABC_same_camera_compare.png)
- **Peta Dunia 11 Lokasi & Rute Kamera Melewati Pintu (`95° >= 80°` sebelum `z = 0`):** [concept_B_map_and_camera_route.png](./concepts/concept_B_map_and_camera_route.png)
- Dokumen & Laporan: [05_KONSEP_MASTER_GREENHOUSE_DAN_PETA_OBJEK.md](./05_KONSEP_MASTER_GREENHOUSE_DAN_PETA_OBJEK.md), [06_ALTERNATIF_KONSEP_ENVIRONMENT.md](./06_ALTERNATIF_KONSEP_ENVIRONMENT.md), `evidence/checkpoints/CP02/REPORT.md`.

## 4. Verifikasi Baseline Aplikasi
- `npm run test:unit` (4/4 PASS), `npm run build` (PASS), `npm run test:e2e` (`PILOT E2E PASS P01-P06, P08`), `validate_fixture.py` (PASS), `git diff fc4689d -- app/src/` (0 perubahan), `Lab_Maya_HACCP_K3` (0 perubahan).
- `NOT_RUN`: iPhone/Safari fisik (`P07`), Laptop Core i3 8 GB, Firefox, dan review independen Codex.
