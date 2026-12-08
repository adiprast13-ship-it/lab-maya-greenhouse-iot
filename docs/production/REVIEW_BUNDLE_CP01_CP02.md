# Bundel Review CP01 & CP02 — Smart Greenhouse IoT Sekolah

- **Tanggal/WIB:** 2026-12-08 12:53 WIB
- **Cabang & Revisi:** `pilot/ghs-001` (kode aplikasi baseline tetap di `fc4689d`; bundel dokumentasi & mockup pada revisi terbaru git)
- **Biaya:** **Rp0** (seluruh render, audit, dan tes berjalan lokal tanpa API berbayar, tanpa instalasi global, tanpa deploy/push)
- **Status Blocker `BLK-001`:** **`OPEN`** — `MASTER PRODUCTION BLUEPRINT v1.0` belum tersedia di workspace. **Starter v0.1 tidak digunakan sebagai pengganti blueprint.** Begitu dokumen tersedia di workspace, akan langsung dilakukan audit delta dan dilaporkan poin penyelarasan yang dibutuhkan.

---

## 1. Status Audit Baseline & Pekerjaan Non-Locking

| Pemeriksaan | Hasil Aktual | Catatan |
|---|---|---|
| **Kode Aplikasi Baseline (`app/src/`)** | **Utuh (tidak diubah sejak `fc4689d`)** | Tidak membuat ulang proyek, tidak membuat dasbor final, tidak memproduksi aset massal. |
| **Unit Test (`npm run test:unit`)** | **4/4 PASS** (`node --test`) | Termasuk invariant `doorAngleDeg >= 80°` sebelum `z <= 0`, idempotensi `START`, & logika S04. |
| **Production Build (`npm run build`)** | **PASS** (`dist/assets/index-*.js`: `619,35 KB` / `162,01 KB` gzip) | Temuan non-locking: perlu code-split Three.js (`manualChunks`/dynamic import) pada fase implementasi agar muat sampul awal <50 KB. |
| **Playwright E2E (`npm run test:e2e`, port `4174`)** | **`PILOT E2E PASS (P01-P06, P08)`** | Teruji desktop `1280×720`, mobile touch `360×800`, keyboard `Enter`/Tab, `prefers-reduced-motion: reduce`, WebGL-off 2D, 0 request eksternal, 0 load BGM saat mute. |
| **Fixture Validator (`python3 qa/validate_fixture.py`)** | **`PASS`** | 14 kasus independen + komparasi 1 vs 2 ambang + isolasi bedeng + silence/recovery + telemetri. |
| **Checksum Addendum (`shasum -a 256 -c SHA256SUMS.txt`)** | **`7/7 OK`** | Seluruh aset CC0 terverifikasi utuh. |
| **Isolasi Repo `Lab_Maya_HACCP_K3`** | **Bersih (`0` perubahan)** | Tidak tersentuh. |
| **Uji Belum Berjalan (`NOT_RUN`)** | **`P07` (iPhone/Safari nyata) & Review Independen Codex** | Emulasi Chrome tidak diklaim sebagai bukti iPhone fisik. |

---

## 2. Paket Review Terpisah — GATE CP01 (Struktur Kerja, Belum Persetujuan Final)

- **Storyboard Lengkap 6 Misi & 28 Scene (`SC-01` s.d. `SC-28`):** [02_STORYBOARD_6_MISI_28_SCENE.md](./02_STORYBOARD_6_MISI_28_SCENE.md)
  - Setiap scene kini memuat tegas: **Apa yang Siswa Lakukan (Aksi Nyata)**, **Syarat Lulus Scene**, dan **Bukti Hasil Siswa**.
  - Misi bukan sekadar klik hotspot — mencakup praktik nyata:
    1. **Memasang perangkat virtual:** `SC-04`, `SC-05`, `SC-16` (pasang Sensor A/B, Pengendali, Pompa/Tandon, kabel sinyal/aktuator, & jalur selang irigasi ke slot yang benar + uji kontinuitas).
    2. **Menyetel koneksi IoT:** `SC-06`, `SC-07`, `SC-09` (atur ID perangkat, topik telemetri, interval kirim, pairing subscribe Dasbor, & smoke test putus-sambung jaringan).
    3. **Mengubah kode:** `SC-13` (aturan dua ambang/histeresis), `SC-16`, `SC-17` (kelas `PengendaliIrigasi` & 2 instans `bedeng_a`/`bedeng_b`), `SC-22` (sisipkan guard validasi `no_data`, `invalid`, `stale >= 10 s` sebelum cabang ambang).
    4. **Menguji dan memperbaiki:** `SC-11..15`, `SC-18..25` (prediksi, uji batas `34/35/44/45`, kontras angka `40`, loncat waktu `9s/10s`, sensor putus vs dasbor offline, komparasi Before/After input identik, batch 14 kasus deterministik, & laporan).
- **Asset Register Prioritas P0, P1, P2:** [03_ASSET_REGISTER_P0_P1_P2.md](./03_ASSET_REGISTER_P0_P1_P2.md) & [ASSET_REGISTER.json](./ASSET_REGISTER.json)
  - Memasukkan kebutuhan P0 kit instalasi perangkat virtual (`AST-P0-05`), jalur selang 3D/2D (`AST-P0-06`), ikon non-warna (`AST-P0-08`), dan panel konfigurasi IoT/editor kode (`AST-P0-09`) dengan status terkunci sampai persetujuan gerbang.

---

## 3. Paket Review Terpisah — GATE CP02 (Mockup Prioritas Opsi B, Belum Produksi Final)

- **Perbandingan A / B / C Sudut Kamera Identik:** [concept_ABC_same_camera_compare.png](./concepts/concept_ABC_same_camera_compare.png)
- **Preview Individual Kamera Identik (`pos luar [8,5,11]`; `pos dalam [0.55,1.62,-1.55]`):**
  1. **Opsi B — *Daylight Agritech Conservatory* (PRIORITAS MOCKUP CP02):** [concept_B_daylight_conservatory.png](./concepts/concept_B_daylight_conservatory.png)
     - Memperlihatkan tampak luar 3/4 greenhouse kaca pagi transparan + 6 rambatan melon samar + tombol **`START` merah glassy teks putih** di bawah diorama, serta tampak dalam **Bed A**, **Sensor A** (dekat akar + kabel sinyal ke Pengendali), dan **jalur selang irigasi** (Tandon → Pompa → manifold → pipa Bed A/B + 3 cabang drip).
  2. **Opsi A — *Teal Glass Lab* (Pembanding):** [concept_A_teal_glass_lab.png](./concepts/concept_A_teal_glass_lab.png)
  3. **Opsi C — *Cyber-Botanical Blueprint Studio* (Pembanding):** [concept_C_cyber_botanical.png](./concepts/concept_C_cyber_botanical.png)
- **Peta Penempatan Objek & Rute Kamera Melintasi Pintu:**
  - Diagram visual 2D top-down + jadwal sudut pintu (`95° >= 80°` pada `t = 480 ms` sebelum `crossing z = 0` pada `t = 700 ms`): [concept_B_map_and_camera_route.png](./concepts/concept_B_map_and_camera_route.png)
  - Spesifikasi koordinat lengkap & 7 preset kamera: [05_KONSEP_MASTER_GREENHOUSE_DAN_PETA_OBJEK.md](./05_KONSEP_MASTER_GREENHOUSE_DAN_PETA_OBJEK.md)
  - Analisis perbandingan & catatan kontras WCAG Opsi B: [06_ALTERNATIF_KONSEP_ENVIRONMENT.md](./06_ALTERNATIF_KONSEP_ENVIRONMENT.md)

---

## 4. Keputusan Terpisah yang Diminta dari Owner

1. **Persetujuan CP01 (Terpisah):**
   - Apakah struktur kerja **6 Misi & 28 Scene** (`02_STORYBOARD_6_MISI_28_SCENE.md`) dan **Asset Register P0/P1/P2** (`03_ASSET_REGISTER_P0_P1_P2.md`) disetujui untuk lanjut ke tahap perincian/sinkronisasi (dengan catatan `BLK-001` tetap `OPEN` sampai `MASTER PRODUCTION BLUEPRINT v1.0` tersedia)?
2. **Persetujuan CP02 (Terpisah):**
   - Apakah mockup **Opsi B (*Daylight Agritech Conservatory*)**, **peta penempatan objek**, dan **rute kamera melewati pintu** disetujui (atau perlu revisi visual pada mockup B sebelum masuk ke tahap produksi)?
3. **Tindak Lanjut `BLK-001`:**
   - Saat `MASTER PRODUCTION BLUEPRINT v1.0` sudah tersedia di workspace, beri tahu lokasi berkasnya agar daftar penyelarasan (delta) segera disusun.
