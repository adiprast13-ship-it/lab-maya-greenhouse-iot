# Checkpoint Registry Kanonis (`CP00`–`CP15`) — Selaras Blueprint v1.0

- **Acuan:** `docs/MASTER_PRODUCTION_BLUEPRINT_v1.0.md` (Bab XIV & XIX)
- **Blocker `BLK-001`:** **`CLOSED_VERIFIED`** (SHA256 `c14ea434…4a7bef`, terbaca & tersimpan di `docs/MASTER_PRODUCTION_BLUEPRINT_v1.0.md`).

| ID | Nama Checkpoint (Blueprint v1.0) | Status | Bukti / Artefak | Gate / Persetujuan |
|---|---|---|---|---|
| **CP00** | Project Audit | **PASS** | `01_AUDIT_DAN_GAP_ANALYSIS.md`, `07_ALIGNMENT_DELTA_BLUEPRINT_v1.0.md`, `RISK_REGISTER.md`, `04_AUDIT_ALAT_IMAGE_DAN_AUDIO.md`, `evidence/checkpoints/CP00/REPORT.md` | Selesai (`BLK-001` ditutup) |
| **CP01** | Learning Design Lock | **WAITING_SEPARATE_APPROVAL** | `LEARNING_OBJECTIVES.md`, `02_STORYBOARD_6_MISI_28_SCENE.md` (`S00–S27`), `manifests/scenes_v1.0.json`, `MISSION_MATRIX.md`, `ASSESSMENT_RUBRIC.md`, `03_ASSET_REGISTER_P0_P1_P2.md`, `ASSET_REGISTER.json`, `evidence/checkpoints/CP01/REPORT.md` | **STOP GATE CP01 (Persetujuan Terpisah Owner)** |
| **CP02** | Master World Design Lock | **WAITING_SEPARATE_APPROVAL** | `05_KONSEP_MASTER_GREENHOUSE_DAN_PETA_OBJEK.md`, `06_ALTERNATIF_KONSEP_ENVIRONMENT.md`, 3 preview kamera identik (B★/A/D) + papan komparasi + peta 11 lokasi & rute pintu, `evidence/checkpoints/CP02/REPORT.md` | **STOP GATE CP02 (Persetujuan Terpisah Owner)** |
| **CP03** | Core Simulation (Misi 1 Manual Irrigation) | **LOCKED** | — | Menunggu approval CP01 & CP02 |
| **CP04** | Virtual Hardware (Misi 2 ESP32/MOSFET/Wiring/Kalibrasi) | **LOCKED** | — | Menunggu CP03 |
| **CP05** | IoT and MQTT (Misi 3 Virtual Broker 2s & Dashboard Builder) | **LOCKED** | — | Menunggu CP04 |
| **CP06** | Algorithm and OOP Runtime (Misi 4 JS Sandbox & T01–T10) | **LOCKED** | — | Menunggu CP05 + Approval Owner |
| **CP07** | Fault and Debugging (Misi 5 Stale 6s, Timeout 10s, Fault Latch) | **LOCKED** | — | Menunggu CP06 |
| **CP08** | Vertical Slice Acceptance (Bed A End-to-End) | **LOCKED** | — | Menunggu CP07 + Approval Owner |
| **CP09** | Final Asset Production (P0/P1 dari Master Terkunci) | **LOCKED** | — | Menunggu CP08 |
| **CP10** | Audio Integration (26 Dubbing Owner + 15 Audio + Subtitle) | **LOCKED** | — | Menunggu CP09 & Rekaman Owner |
| **CP11** | Assessment and Report (Misi 6 Rubrik 100 + Journal + Export) | **LOCKED** | — | Menunggu CP08–CP10 |
| **CP12** | Optional Bed B Expansion (`S24`) | **LOCKED** | — | Hanya setelah Bed A lulus |
| **CP13** | Final QA (`QA01`–`QA50`) | **LOCKED** | — | Nol S0/S1 terbuka |
| **CP14** | Release Candidate (Paket Offline + Panduan) | **LOCKED** | — | Menunggu CP13 |
| **CP15** | Owner Acceptance | **LOCKED** | — | Persetujuan final Owner |
