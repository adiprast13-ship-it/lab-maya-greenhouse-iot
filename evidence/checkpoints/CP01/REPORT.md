CHECKPOINT REPORT

Project: Lab Maya Smart Greenhouse IoT
Checkpoint: CP01 — Learning Design Lock
Version: pilot/ghs-001 (aligned to MASTER_PRODUCTION_BLUEPRINT_v1.0.md)
Status: APPROVED_LOCKED (Owner approved 2026-12-08 15:17 WIB)

OBJECTIVE
Menyelaraskan capaian pembelajaran, storyboard 6 misi / 28 scene (S00-S27), mission matrix, rubrik penilaian 100 poin, dan Master Asset Register (45 visual/UI/FX + 15 audio + 26 dubbing) ke MASTER_PRODUCTION_BLUEPRINT_v1.0.md sebelum dikunci Owner.

COMPLETED
- docs/production/LEARNING_OBJECTIVES.md (CP Fase F + 11 tujuan pembelajaran + matriks kompetensi).
- docs/production/02_STORYBOARD_6_MISI_28_SCENE.md (S00-S27 selaras Bab IV & V: State 0 manual farming -> Misi 2 ESP32/MOSFET/Wiring/Kalibrasi -> Misi 3 MQTT 2s & Dashboard Builder kosong -> Misi 4 Flowchart, OOP 3 kelas & JS sandbox T01-T10 -> Misi 5 Fault 6s/10s & fault latch -> Misi 6 Evaluasi manual vs auto & Bed B opsional).
- docs/production/manifests/scenes_v1.0.json (28 scene dengan 17 field wajib Bab IV).
- docs/production/MISSION_MATRIX.md & docs/production/ASSESSMENT_RUBRIC.md (bobot 10/20/15/30/20/5 = 100, KKM 75, pisah nilai otomatis vs review guru).
- docs/production/03_ASSET_REGISTER_P0_P1_P2.md & docs/production/ASSET_REGISTER.json (14 field metadata wajib Bab IX §9.5, prioritas P0/P1/P2).

TEST RESULTS
PASS: Validasi struktur JSON scenes_v1.0.json (28 scene) & ASSET_REGISTER.json (60 entri + 26 cue dubbing); baseline app suite 100% PASS.
FAIL: 0
BLOCKED: 0
NOT RUN: Implementasi fitur Misi 1-6 baru (sengaja ditahan menunggu approval CP01).

EVIDENCE
- docs/production/02_STORYBOARD_6_MISI_28_SCENE.md
- docs/production/manifests/scenes_v1.0.json
- docs/production/LEARNING_OBJECTIVES.md
- docs/production/MISSION_MATRIX.md
- docs/production/ASSESSMENT_RUBRIC.md
- docs/production/03_ASSET_REGISTER_P0_P1_P2.md
- docs/production/ASSET_REGISTER.json

CHANGED FILES
Lihat daftar bukti di atas. Kode baseline app/src/ tidak diubah.

DECISIONS
- Bahasa pemrograman pembelajaran diselaraskan ke JavaScript sandbox interpreter (bukan Python) sesuai Bab V Misi 4 & §6.7.
- Bed B diselaraskan menjadi Optional Challenge (S24 / CP12) yang tidak menghalangi kelulusan Bed A.

KNOWN ISSUES
- Rumusan CP resmi sekolah perlu dicocokkan ulang oleh Owner sebelum finalisasi identitas pembelajaran (Bab II §2.1).

COST
Rp0

APPROVAL REQUIRED
CLOSED — Disetujui oleh Owner (Adi) pada 2026-12-08 15:17 WIB ("ok approve"). CP01 (Storyboard S00-S27, Learning Objectives, Mission Matrix, Rubrik 100 poin, & Master Asset Register P0/P1/P2) resmi dikunci.

NEXT ACTION
Lanjut ke CP03 — Core Simulation (Misi 1 Manual Irrigation S00-S05) berbasis Master Visual Opsi D yang telah dikunci pada CP02.
