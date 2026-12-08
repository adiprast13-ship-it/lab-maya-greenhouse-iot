# Checkpoint Registry — Smart Greenhouse IoT

Dokumen ini menyatukan riwayat checkpoint **Pilot Starter v0.1 (`GHS-001`)** yang telah lulus dengan jalur **Master Production v1.0 (Execution Order: CP00, CP01, persiapan CP02)**.

## A. Jalur Master Production (Execution Order — Aktif)

| ID | Tahap | Target Utama | Status | Revisi / Bukti | Gate / Aksi |
|---|---|---|---|---|---|
| **MP-CP00** | Audit Baseline, Gap Analysis & Registry | Audit menyeluruh repo/kode/aset/dokumen, identifikasi blocker, klasifikasi komponen, production & checkpoint registry, audit alat image/audio, verifikasi baseline | **PASS (dengan Blocker `BLK-001` terdokumentasi)** | Baseline `fc4689d`; `01_AUDIT_DAN_GAP_ANALYSIS.md`, `04_AUDIT_ALAT_IMAGE_DAN_AUDIO.md`, `PRODUCTION_REGISTRY.json`, `npm test` PASS | Lanjut ke CP01/persiapan CP02 tanpa membuat ulang proyek |
| **MP-CP01** | Storyboard 6 Misi / 28 Scene & Asset Register P0/P1/P2 | Storyboard lengkap 6 misi & 28 scene + asset register terprioritas P0/P1/P2 siap tinjau | **READY_FOR_GATE (DRAFT)** | `02_STORYBOARD_6_MISI_28_SCENE.md`, `03_ASSET_REGISTER_P0_P1_P2.md`, `ASSET_REGISTER.json` | **STOP GATE CP01:** Menunggu dokumen `MASTER PRODUCTION BLUEPRINT v1.0` & persetujuan Owner atas storyboard |
| **MP-CP02** | Persiapan Master Greenhouse & 3 Alternatif Konsep Visual | Konsep master greenhouse + peta penempatan objek 3D/2D + minimal 3 papan visual environment (`1280×720` PNG) untuk dipilih Owner | **READY_FOR_GATE (PREP COMPLETE)** | `05_KONSEP_MASTER_GREENHOUSE_DAN_PETA_OBJEK.md`, `06_ALTERNATIF_KONSEP_ENVIRONMENT.md`, `concepts/concept_{A,B,C}_*.png` | **STOP GATE CP02:** Menunggu Owner memilih 1 konsep visual environment sebelum produksi aset final atau dasbor |
| **MP-CP03+** | Produksi Aset Terpilih, Implementasi Misi 2–6 & Dasbor Final | Produksi aset P0/P1, engine simulasi JS (`PengendaliIrigasi`), 28 scene penuh, dasbor final | **LOCKED** | Belum dimulai (dilarang oleh Execution Order sebelum Gate CP01 & CP02 disetujui) | Tunggu keputusan Owner |

## B. Riwayat Baseline Pilot Starter v0.1 (`CHECKPOINT_REPORTS/`)

| ID | Lingkup | Revisi | Status | Bukti Laporan |
|---|---|---|---|---|
| **CP00** | Paket Persiapan Starter v0.1 (Uki) | Paket ZIP v0.1 | **PASS** | `CHECKPOINT_REPORTS/CP00-2026-12-07.md` |
| **CP01** | Preflight Workspace, Toolchain & Fallback | `f98f7bc` | **PASS** | `CHECKPOINT_REPORTS/CP01-2026-12-08.md` |
| **CP02** | Sampul S01 (`BUKA LAB`) & Lobi S02 (`START` Merah Glassy) | `2447248` | **PASS** | `CHECKPOINT_REPORTS/CP02-2026-12-08.md` |
| **CP03** | Warp Pintu Terbuka 1,55 s (S03) & Hotspot/Kuis S04 | `fc4689d` | **PASS** | `CHECKPOINT_REPORTS/CP03-2026-12-08.md` |
| **CP04** | Review Pilot S01–S04 (`P01–P06, P08` PASS; `P07` & Codex `NOT_RUN`) | `fc4689d` | **WAITING_GATE** | `CHECKPOINT_REPORTS/CP04-2026-12-08.md` |
