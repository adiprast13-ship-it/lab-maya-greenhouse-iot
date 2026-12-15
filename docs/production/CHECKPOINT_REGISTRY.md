# Checkpoint Registry Kanonis (`CP00`–`CP15`) — Selaras Blueprint v1.0

- **Acuan:** `docs/MASTER_PRODUCTION_BLUEPRINT_v1.0.md` (Bab XIV & XIX)
- **Sumber Status Terkini:** `docs/production/CURRENT_STATUS.md`
- **Blocker `BLK-001`:** **`CLOSED_VERIFIED`** (`docs/MASTER_PRODUCTION_BLUEPRINT_v1.0.md`, SHA256 `c14ea434…4a7bef`).
- **Persetujuan Owner Terkunci:**
  - **CP02:** **`APPROVED_LOCKED`** (`2026-12-08 14:28 WIB`) pada **Opsi D (*Bright School Practical Greenhouse*)**.
  - **CP01:** **`APPROVED_LOCKED`** (`2026-12-08 15:17 WIB`) untuk Storyboard `S00`–`S27`, Rubrik 100 poin, & Master Asset Register.
  - **CP03-R1:** **`APPROVED_CLOSED`** (`2026-12-11 09:58 WIB`).
  - **CP04:** **`APPROVED_CLOSED`** (`2026-12-11 11:06 WIB`).
  - **CP05 & CP05-R1:** **`APPROVED_CLOSED`** (`2026-12-13 23:57 WIB`) + penghapusan seluruh esai tertulis di `S05` & pembukaan `CP06`.
  - **CP06:** **`APPROVED_CLOSED`** (`2026-12-14 10:04 WIB`) + pembukaan `CP07`.
  - **CP07:** **`APPROVED_CLOSED`** (`2026-12-15 12:27 WIB`) + pembukaan `CP08`.
  - **CP08:** **`APPROVED_CLOSED`** (`2026-12-15 16:13 WIB`) + pembukaan `CP09`.
- **Gate Aktif:** **`CP09` — Final Asset Production (4 Paket Rp0, kode `4d148d5` / audit `b54c7a6`, `app v0.9.0`) berstatus `READY_FOR_OWNER_APPROVAL`** *(Builder AGY 12/12 log PASS + Independent Codex Audit **`APPROVE_WITH_NOTES`**, `0` S0–S2, `F-01` `.git/refs/.DS_Store` dibersihkan & `git fsck` bersih, `47/47` unit PASS, `27/27` WebP unik tertanam, HTML `2.83 MB` / ZIP `1.63 MB` reproducible byte-identical, `30/30` SHA-256 cocok di `ASSET_LICENSE_MANIFEST.md`; **STOP Gate Owner** sebelum `CP10`; `CP10`–`CP15` tetap `LOCKED`)*.

| ID | Nama Checkpoint (Blueprint v1.0) | Status | Bukti / Artefak | Gate / Persetujuan |
|---|---|---|---|---|
| **CP00** | Project Audit | **PASS** | `01_AUDIT_DAN_GAP_ANALYSIS.md`, `07_ALIGNMENT_DELTA_BLUEPRINT_v1.0.md`, `RISK_REGISTER.md`, `evidence/checkpoints/CP00/REPORT.md` | Selesai (`BLK-001` ditutup) |
| **CP01** | Learning Design Lock | **APPROVED_LOCKED** | `LEARNING_OBJECTIVES.md`, `02_STORYBOARD_6_MISI_28_SCENE.md`, `manifests/scenes_v1.0.json`, `ASSESSMENT_RUBRIC.md`, `ASSET_REGISTER.json`, `evidence/checkpoints/CP01/REPORT.md` | **Disetujui Owner (`2026-12-08 15:17 WIB`)** |
| **CP02** | Master World Design Lock | **APPROVED_LOCKED (Opsi D)** | `CP02_MASTER_VISUAL_LOCK_OPTION_D.md`, `master_visual_D/*.webp`, `evidence/checkpoints/CP02/REPORT.md` | **Disetujui Owner (`2026-12-08 14:28 WIB`) — Opsi D terkunci** |
| **CP03** | Core Simulation (Misi 1 — Baseline `1cc8703`) | **HISTORICAL (HOLD → CP03-R1)** | `evidence/checkpoints/CP03/REPORT.md`, `CODEX_FINAL_GATE_AUDIT_b1d8b25.md` | Arsip historis |
| **CP03-R1** | Learning Integrity & Reproducibility Hardening (`155177b`) | **APPROVED_CLOSED (`2026-12-11 09:58 WIB`)** | `evidence/checkpoints/CP03-R1/{REPORT.md,CODEX_CP03_R1_AUDIT.md,TEST_RESULTS.json,logs/09_owner_independent_e2e.log}` | **Disetujui Owner (`2026-12-11 09:58 WIB`)** |
| **CP04** | Virtual Hardware (Misi 2 `S06`–`S10`, `683a190`) | **APPROVED_CLOSED (`2026-12-11 11:06 WIB`)** | `app/src/core/hardware/*`, `evidence/checkpoints/CP04/{REPORT.md,CODEX_CP04_REAUDIT_683a190.md,TEST_RESULTS.json}` | **Disetujui Owner (`2026-12-11 11:06 WIB`)** |
| **CP05** | IoT and MQTT (Misi 3 `S11`–`S13`, `23836f5`) | **APPROVED_CLOSED (`2026-12-13 23:57 WIB`)** | `app/src/core/iot/*`, `evidence/checkpoints/CP05/{REPORT.md,CODEX_CP05_REAUDIT_23836f5.md,TEST_RESULTS.json}` | **Disetujui Owner (`2026-12-13 23:57 WIB`)** |
| **CP05-R1** | Product Transformation, 18 Materi + 16 Studio 3D Items & Offline HTML/ZIP (`fb08c40` / `56c52a9` / `cf90a47`) | **APPROVED_CLOSED (`2026-12-13 23:57 WIB`)** | `evidence/checkpoints/CP05-R1/{REPORT.md,TEST_RESULTS.json,CP05-R1_walkthrough_S00_S13.mp4,CODEX_CP05_R1_GHS_SUP_006_AUDIT.md}` | **Disetujui Owner (`2026-12-13 23:57 WIB`)** |
| **CP06** | Algorithm and OOP Runtime (Misi 4 `S14`–`S17`, 5-Layer Sandbox, `T01`–`T10`, Mode AUTO World State 3 + Zero-Essay `S05` + `AUD-CP06-01`, `5fc3dd0` / `f621900`) | **APPROVED_CLOSED (`2026-12-14 10:04 WIB`)** | `app/src/core/coding/*`, `app/src/ui/codingStation.js`, `evidence/checkpoints/CP06/{REPORT.md,TEST_RESULTS.json,CP06_demo_S14_S17.mp4,CODEX_CP06_AUDIT.md}` | **Disetujui Owner (`2026-12-14 10:04 WIB`)** |
| **CP07** | Fault and Debugging (Misi 5 `S18`–`S22`, Stale `>6s`, Timeout `10s`, Debugging IDE `F01`–`F06` + `T01`–`T10`, Fault Latch, Commissioning 12 Checks → World State 4 + Hardening `AUD-CP07-01`..`04`, `9a2d69d` / `4135ee0`) | **APPROVED_CLOSED (`2026-12-15 12:27 WIB`)** | `app/src/core/faults/*`, `app/src/core/coding/faultTestRunner.js`, `app/src/ui/faultStation.js`, `evidence/checkpoints/CP07/{REPORT.md,TEST_RESULTS.json,CP07_demo_S18_S22.mp4,CODEX_CP07_AUDIT.md}` | **Disetujui Owner (`2026-12-15 12:27 WIB`)** |
| **CP08** | Vertical Slice Acceptance (Bed A End-to-End `S00`–`S22`, `VS-01`–`VS-09`, `sessionGuard.js`, 21 Screenshots, Video Walkthrough, Authentic Engineering Journal `116` Entries, `1b2af99` / `506de66`) | **APPROVED_CLOSED (`2026-12-15 16:13 WIB`)** | `evidence/checkpoints/CP08/{REPORT.md,TEST_RESULTS.json,CP08_vertical_slice_S00_S22.mp4,SAMPLE_ENGINEERING_JOURNAL.{json,md},CODEX_CP08_AUDIT.md}` | **Disetujui Owner (`2026-12-15 16:13 WIB`)** |
| **CP09** | Final Asset Production (4 Paket Rp0: 4 Pembina Greenhouse, Plakat OLED 3D & Beku FX, 4 Backdrop Stasiun & Meja Kerja `S07`, Audit `30/30` Aset & Manifest Lisensi, `4d148d5`) | **READY_FOR_OWNER_APPROVAL (`4d148d5` / `b54c7a6`)** | `app/src/core/assets/finalAssetCatalog.js`, `app/public/assets/{characters,backdrops}/*`, `docs/production/ASSET_LICENSE_MANIFEST.md`, `docs/production/assets_cp09_v1/CP09_ASSETS_PROOF_SHEET.png`, `Smart_Greenhouse_IoT_Premium_Offline.{html,zip}`, `evidence/checkpoints/CP09/{REPORT.md,TEST_RESULTS.json,CODEX_CP09_AUDIT.md,screenshots/*.png,logs/*}` | AGY 12/12 PASS + Independent Codex Audit **`APPROVE_WITH_NOTES`** (`0` S0–S2, `F-01` cleaned); **STOP Owner Approval** sebelum `CP10` |
| **CP10** | Audio Integration (`46` cue Dubbing Owner + `15` Audio + Subtitle) | **LOCKED** | — | Menunggu `CP09` & Rekaman Owner |
| **CP11** | Assessment and Report (Misi 6 Rubrik 100 + Journal + Export) | **LOCKED** | — | Menunggu persetujuan Owner |
| **CP12** | Optional Bed B Expansion (`S24`) | **LOCKED** | — | Hanya setelah keputusan scope `CNF-001` |
| **CP13** | Final QA (`QA01`–`QA50`) | **LOCKED** | — | Nol S0/S1 terbuka |
| **CP14** | Release Candidate (Paket Offline + Panduan) | **LOCKED** | — | Menunggu `CP13` |
| **CP15** | Owner Acceptance | **LOCKED** | — | Persetujuan final Owner |
