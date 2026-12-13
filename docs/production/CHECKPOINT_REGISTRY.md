# Checkpoint Registry Kanonis (`CP00`–`CP15`) — Selaras Blueprint v1.0

- **Acuan:** `docs/MASTER_PRODUCTION_BLUEPRINT_v1.0.md` (Bab XIV & XIX)
- **Sumber Status Terkini:** `docs/production/CURRENT_STATUS.md`
- **Blocker `BLK-001`:** **`CLOSED_VERIFIED`** (`docs/MASTER_PRODUCTION_BLUEPRINT_v1.0.md`, SHA256 `c14ea434…4a7bef`).
- **Persetujuan Owner Terkunci:**
  - **CP02:** **`APPROVED_LOCKED`** (`2026-12-08 14:28 WIB`) pada **Opsi D (*Bright School Practical Greenhouse*)**.
  - **CP01:** **`APPROVED_LOCKED`** (`2026-12-08 15:17 WIB`) untuk Storyboard `S00`–`S27`, Rubrik 100 poin, & Master Asset Register.
- **Gate Aktif:** **CP05-R1 — Learning Experience Alignment + Safari-Safe 1-File Mandiri `file://` (`1ce941d`, `app v0.5.1`) berstatus `READY_FOR_OWNER_APPROVAL`** *(AGY 10/10 PASS termasuk uji 1-file tunggal tanpa `assets/` + Codex Delta Re-Audit **`APPROVE_WITH_NOTES`**, `0` S0–S2; STOP Gate Owner bersama `CP05` `23836f5`; `CP06`–`CP15` tetap `LOCKED`)*.

| ID | Nama Checkpoint (Blueprint v1.0) | Status | Bukti / Artefak | Gate / Persetujuan |
|---|---|---|---|---|
| **CP00** | Project Audit | **PASS** | `01_AUDIT_DAN_GAP_ANALYSIS.md`, `07_ALIGNMENT_DELTA_BLUEPRINT_v1.0.md`, `RISK_REGISTER.md`, `04_AUDIT_ALAT_IMAGE_DAN_AUDIO.md`, `evidence/checkpoints/CP00/REPORT.md` | Selesai (`BLK-001` ditutup) |
| **CP01** | Learning Design Lock | **APPROVED_LOCKED** | `LEARNING_OBJECTIVES.md`, `02_STORYBOARD_6_MISI_28_SCENE.md` (`S00–S27`), `manifests/scenes_v1.0.json`, `MISSION_MATRIX.md`, `ASSESSMENT_RUBRIC.md`, `03_ASSET_REGISTER_P0_P1_P2.md`, `ASSET_REGISTER.json`, `evidence/checkpoints/CP01/REPORT.md` | **Disetujui Owner (`2026-12-08 15:17 WIB`)** |
| **CP02** | Master World Design Lock | **APPROVED_LOCKED (Opsi D)** | `CP02_MASTER_VISUAL_LOCK_OPTION_D.md`, `master_visual_D/bg_greenhouse_{exterior,master}_v001.webp`, `bg_bed_a_closeup_v001.webp`, `cp02_ui_wireframe_option_d.png`, `concepts/concept_B_map_and_camera_route.png`, `evidence/checkpoints/CP02/REPORT.md` | **Disetujui Owner (`2026-12-08 14:28 WIB`) — Opsi D terkunci** |
| **CP03** | Core Simulation (Misi 1 Manual Irrigation — Baseline `1cc8703`) | **HISTORICAL (HOLD -> CP03-R1)** | `evidence/checkpoints/CP03/REPORT.md`, `CODEX_AUDIT_REPORT_26392a9.md`, `CODEX_DELTA_AUDIT_1cc8703.md`, `CODEX_FINAL_GATE_AUDIT_b1d8b25.md` | Arsip historis; temuan Supervisor (`GHS-SUP-001`..`004`) & `GHS-DELTA-001` diselesaikan di `CP03-R1` |
| **CP03-R1** | Learning Integrity & Reproducibility Hardening (`155177b`) | **APPROVED_CLOSED (`2026-12-11 09:58 WIB`)** | `docs/production/CURRENT_STATUS.md`, `docs/production/SNAPSHOT_POLICY.md`, `evidence/checkpoints/CP03-R1/REPORT.md`, `CODEX_CP03_R1_AUDIT.md`, `TEST_RESULTS.json`, `REGRESSION_MATRIX.md`, `logs/09_owner_independent_e2e.log`, `screenshots/cp03_r1_walkthrough.mp4` | **Disetujui Owner (`2026-12-11 09:58 WIB`)** setelah AGY PASS, Codex `APPROVE_WITH_NOTES`, & Owner Non-Sandbox E2E PASS (`4483f05`) |
| **CP04** | Virtual Hardware (Misi 2 `S06`–`S10` ESP32/MOSFET/Wiring/Kalibrasi) | **APPROVED_CLOSED (`2026-12-11 11:06 WIB`)** | `app/src/core/hardware/*`, `app/src/ui/wiringBoard.js`, `evidence/checkpoints/CP04/REPORT.md`, `CODEX_CP04_REAUDIT_683a190.md`, `TEST_RESULTS.json`, `logs/*`, `screenshots/*.png` | **Disetujui Owner (`2026-12-11 11:06 WIB`)** setelah AGY PASS & Codex Delta Re-Audit `APPROVE_WITH_NOTES` (`683a190`) |
| **CP05** | IoT and MQTT (Misi 3 `S11`–`S13` Virtual Broker 2s & Dashboard Builder + Transisi C2 Kamera Pintu `START`) | **READY_FOR_OWNER_APPROVAL (`23836f5`)** | `app/src/core/iot/*`, `app/src/ui/iotMonitorStage.js`, `app/src/scene/GreenhouseScene.js`, `evidence/checkpoints/CP05/REPORT.md`, `CODEX_CP05_REAUDIT_23836f5.md`, `TEST_RESULTS.json`, `logs/*`, `screenshots/*.png` | AGY 8/8 PASS + Codex Final Delta Audit **`APPROVE_WITH_NOTES`** (`23836f5`, `0` S0–S3); dipertahankan utuh |
| **CP05-R1** | Learning Experience Alignment & 1-File Mandiri `file://` (`GHS-SUP-005` — Materi `S02-M1..M6`, No-Spoiler `S07`, SVG Icons, VO Cue Bar, Zero-Scroll, 1-File SHA-256 CSP & Spesifikasi `CP06`) | **READY_FOR_OWNER_APPROVAL (`1ce941d`)** | `app/vite.config.js`, `app/src/core/learning/materiCatalog.js`, `app/src/core/audio/voiceOverCatalog.js`, `app/src/ui/componentIcons.js`, `docs/production/*`, `evidence/checkpoints/CP05-R1/*`, `CODEX_CP05_R1_REAUDIT_1ce941d.md` | AGY 10/10 PASS (termasuk 1-file mandiri `file://` `2.0M` + SHA-256 CSP) + Codex Delta Re-Audit **`APPROVE_WITH_NOTES`** (`0` S0–S2); **STOP Owner Approval** sebelum `CP06` |
| **CP06** | Algorithm and OOP Runtime (Misi 4 JS Sandbox & T01–T10) | **LOCKED** | `docs/production/CP06_SPECIFICATION.md`, `docs/production/RUNTIME_THREAT_MODEL.md` *(Spesifikasi saja)* | Menunggu Approval Owner `CP05` + `CP05-R1` |
| **CP07** | Fault and Debugging (Misi 5 Stale 6s, Timeout 10s, Fault Latch) | **LOCKED** | — | Menunggu CP06 |
| **CP08** | Vertical Slice Acceptance (Bed A End-to-End) | **LOCKED** | — | Menunggu CP07 + Approval Owner |
| **CP09** | Final Asset Production (P0/P1 dari Master Terkunci Opsi D) | **LOCKED** | — | Menunggu CP08 |
| **CP10** | Audio Integration (26 Dubbing Owner + 15 Audio + Subtitle) | **LOCKED** | — | Menunggu CP09 & Rekaman Owner |
| **CP11** | Assessment and Report (Misi 6 Rubrik 100 + Journal + Export) | **LOCKED** | — | Menunggu CP08–CP10 |
| **CP12** | Optional Bed B Expansion (`S24`) | **LOCKED** | — | Hanya setelah Bed A lulus |
| **CP13** | Final QA (`QA01`–`QA50`) | **LOCKED** | — | Nol S0/S1 terbuka |
| **CP14** | Release Candidate (Paket Offline + Panduan) | **LOCKED** | — | Menunggu CP13 |
| **CP15** | Owner Acceptance | **LOCKED** | — | Persetujuan final Owner |
