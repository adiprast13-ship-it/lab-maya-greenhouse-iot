# Dokumentasi Produksi — Smart Greenhouse IoT Sekolah

Direktori ini berisi seluruh dokumen audit, registry produksi, registry checkpoint, storyboard 6 misi / 28 scene, asset register (P0/P1/P2), audit alat lokal (Rp0), konsep master greenhouse, serta 3 alternatif konsep visual environment untuk persetujuan Owner pada **Gate CP01** dan **Gate CP02**.

## Daftar Dokumen Produksi

| File | Isi | Status |
|---|---|---|
| [REVIEW_BUNDLE_CP01_CP02.md](./REVIEW_BUNDLE_CP01_CP02.md) | **Satu bundel review CP01 & CP02** (revisi, hasil tes baseline, storyboard 28 scene, Asset Register P0/P1/P2, 3 preview kamera identik + prioritas mockup Opsi B + peta rute pintu) | **Siap Tinjau (Gate Terpisah CP01 & CP02)** |
| [01_AUDIT_DAN_GAP_ANALYSIS.md](./01_AUDIT_DAN_GAP_ANALYSIS.md) | Audit menyeluruh repo, kode, aset, tes, gap analysis, dan klasifikasi Pertahankan/Perbaiki/Buat Ulang/Tidak Relevan | **Selesai (CP00)** — `BLK-001` OPEN |
| [PRODUCTION_REGISTRY.json](./PRODUCTION_REGISTRY.json) | Registry mesin-terbaca untuk modul, revisi, batasan Rp0, blocker, dan artefak aktif | **Aktif** |
| [CHECKPOINT_REGISTRY.md](./CHECKPOINT_REGISTRY.md) | Pemetaan & status checkpoint lintas jalur (Pilot Starter v0.1 CP00–CP04 vs Master Production v1.0 CP00–CP02) | **Aktif** |
| [CHECKPOINT_REGISTRY.json](./CHECKPOINT_REGISTRY.json) | Versi JSON terstruktur dari registry checkpoint | **Aktif** |
| [02_STORYBOARD_6_MISI_28_SCENE.md](./02_STORYBOARD_6_MISI_28_SCENE.md) | Storyboard lengkap 6 misi & 28 scene (`SC-01` s.d. `SC-28`) berbasis materi KKA XII & fixture | **Menunggu Gate CP01** |
| [03_ASSET_REGISTER_P0_P1_P2.md](./03_ASSET_REGISTER_P0_P1_P2.md) | Daftar aset eksisting & kebutuhan produksi diprioritaskan P0, P1, dan P2 | **Menunggu Gate CP01/CP02** |
| [ASSET_REGISTER.json](./ASSET_REGISTER.json) | Versi JSON terstruktur asset register lengkap dengan SHA256/lisensi | **Aktif** |
| [04_AUDIT_ALAT_IMAGE_DAN_AUDIO.md](./04_AUDIT_ALAT_IMAGE_DAN_AUDIO.md) | Verifikasi aktual alat image generation, 3D, dan audio processing di mesin lokal (Rp0) | **Terverifikasi** |
| [05_KONSEP_MASTER_GREENHOUSE_DAN_PETA_OBJEK.md](./05_KONSEP_MASTER_GREENHOUSE_DAN_PETA_OBJEK.md) | Konsep arsitektur master greenhouse, peta penempatan objek 3D/2D, dan jalur kamera | **Menunggu Gate CP02** |
| [06_ALTERNATIF_KONSEP_ENVIRONMENT.md](./06_ALTERNATIF_KONSEP_ENVIRONMENT.md) | 3 alternatif konsep visual environment (Opsi A, B, C) beserta papan render visual PNG `1280×720` | **Menunggu Gate CP02** |

## Aturan Kerja & Batas Produksi
1. **Biaya Rp0:** Seluruh produksi, rendering konsep, pengujian, dan pemrosesan audio memakai alat lokal/open-source/CC0 tanpa layanan berbayar atau API eksternal.
2. **Jangan membuat ulang proyek secara membabi-buta:** Baseline aplikasi pilot di `app/` (revisi `fc4689d`) telah lulus uji otomatis S01–S04 (`P01`–`P06`, `P08`) dan dipertahankan sebagai fondasi modular.
3. **Approval Gate Ketat:**
   - **Gate CP01:** Persetujuan Owner terhadap storyboard 6 misi / 28 scene serta penyelarasan dokumen `MASTER PRODUCTION BLUEPRINT v1.0`.
   - **Gate CP02:** Pemilihan 1 dari 3 alternatif konsep visual environment sebagai Master Environment sebelum produksi massal aset atau pembuatan dasbor final.
4. **Isolasi Repo:** Proyek `Lab_Maya_HACCP_K3` tidak boleh diubah. Tidak ada push, hosting, atau deploy tanpa persetujuan Owner.
