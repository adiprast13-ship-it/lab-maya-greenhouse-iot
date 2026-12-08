# Checkpoint Registry — Smart Greenhouse IoT

## A. Status Blocker Aktif
- **`BLK-001` (`OPEN`):** Dokumen `MASTER PRODUCTION BLUEPRINT v1.0` belum tersedia di workspace. **Starter v0.1 tidak digunakan sebagai pengganti blueprint.** Daftar penyelarasan (delta) akan dilaporkan segera setelah `MASTER PRODUCTION BLUEPRINT v1.0` tersedia di workspace.

## B. Jalur Master Production (Execution Order — Persetujuan Terpisah CP01 & CP02)

| ID | Tahap | Target Utama | Status | Bukti & Artefak | Gate / Keputusan |
|---|---|---|---|---|---|
| **MP-CP00** | Audit Baseline, Registry & Audit Alat | Audit repo/kode/aset/tes, identifikasi `BLK-001`, audit alat image/audio Rp0, verifikasi baseline tanpa mengubah desain terkunci | **PASS (BLK-001 OPEN)** | `01_AUDIT_DAN_GAP_ANALYSIS.md`, `04_AUDIT_ALAT_IMAGE_DAN_AUDIO.md`, `PRODUCTION_REGISTRY.json`, `npm test` PASS | Lanjut pekerjaan non-locking sambil menunggu `MASTER PRODUCTION BLUEPRINT v1.0` |
| **MP-CP01** | Storyboard 6 Misi / 28 Scene & Asset Register P0/P1/P2 | Struktur kerja 6 misi / 28 scene (aksi nyata siswa: pasang perangkat virtual, setel koneksi IoT, ubah kode, uji & perbaiki; syarat lulus & bukti tiap scene) + Asset Register P0/P1/P2 | **WAITING_SEPARATE_CP01_APPROVAL** | `02_STORYBOARD_6_MISI_28_SCENE.md`, `03_ASSET_REGISTER_P0_P1_P2.md`, `ASSET_REGISTER.json` | **Persetujuan terpisah CP01** (masih struktur kerja; sinkronisasi final menunggu `BLK-001`) |
| **MP-CP02** | Mockup Prioritas Opsi B, Perbandingan A/B/C Kamera Sama, Peta Objek & Rute Pintu | Preview A/B/C kamera identik, mockup prioritas Opsi B (luar 3/4 kaca transparan + melon samar + START merah glassy teks putih; dalam Bed A + Sensor + Jalur Selang), peta objek & rute pintu | **WAITING_SEPARATE_CP02_APPROVAL** | `05_KONSEP_MASTER_GREENHOUSE_DAN_PETA_OBJEK.md`, `06_ALTERNATIF_KONSEP_ENVIRONMENT.md`, `concepts/*.png` (5 papan PNG) | **Persetujuan terpisah CP02** (belum produksi aset massal / belum dasbor final) |
| **MP-CP03+** | Produksi Aset Terpilih, Implementasi Misi 2–6 & Dasbor Final | Produksi aset final, modularisasi kode, dasbor final, uji penuh | **LOCKED** | Belum dimulai | Menunggu persetujuan CP01 & CP02 (serta penyelarasan `BLK-001`) |

## C. Riwayat Baseline Pilot (`CHECKPOINT_REPORTS/`)
| ID | Lingkup | Revisi | Status | Laporan |
|---|---|---|---|---|
| **CP00–CP03** | Preflight, Sampul/Lobi, Warp Pintu 1,55s, S04 Pilot | `f98f7bc` → `fc4689d` | **PASS** | `CHECKPOINT_REPORTS/CP00`–`CP03` |
| **CP04** | Review Pilot S01–S04 (`P01–P06, P08` PASS; `P07` iPhone & Codex `NOT_RUN`) | `fc4689d` | **WAITING_GATE** | `CHECKPOINT_REPORTS/CP04-2026-12-08.md` |
