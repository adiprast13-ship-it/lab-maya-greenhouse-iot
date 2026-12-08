# Mockup Konsep Visual Environment (Prioritas Opsi B) & Perbandingan Kamera Identik A / B / C

> [!IMPORTANT]
> **STATUS: MOCKUP REVIEW GATE CP02 — BELUM PRODUKSI FINAL**
> - **Prioritas Mockup:** **Opsi B (*Daylight Agritech Conservatory*)** sesuai arahan Owner.
> - **Perbandingan Adil:** Opsi A, B, dan C dirender dari **dua sudut kamera yang sama persis**:
>   1. **Tampak Luar 3/4:** `pos [8.0, 5.0, 11.0]`, `look [0.0, 1.5, -3.9]`, `FOV 37°` + tombol `START` merah glassy teks putih di bawah diorama.
>   2. **Tampak Dalam (Interior):** `pos [0.55, 1.62, -1.55]`, `look [-0.75, 0.85, -5.2]`, `FOV 54°` — menampilkan **Bed A**, **Sensor A** (+ kabel sinyal ke Pengendali), dan **jalur selang irigasi** (Tandon → Pompa → manifold → pipa Bed A/B + 3 cabang drip ke akar melon).
> - **Batas Produksi:** Seluruh papan dirender lokal (**Rp0**). Belum ada produksi aset massal atau pembuatan dasbor final sebelum persetujuan terpisah CP01 & CP02.

---

## 1. Perbandingan Langsung A / B / C (Sudut Kamera Identik)
![Perbandingan A B C Kamera Identik](./concepts/concept_ABC_same_camera_compare.png)

| Aspek | Opsi A — Teal Glass Lab | Opsi B — Daylight Agritech Conservatory *(Prioritas Mockup)* | Opsi C — Cyber-Botanical Blueprint |
|---|---|---|---|
| **Latar & Pencahayaan** | Gelap `#091A1E`, kaca teal `#76D5CB`, cahaya dalam hangat `#FFE1A8` | Pagi terang `#CBE4E0`, kaca bening `#F2FCFA`, rangka slate `#354A50`, cahaya matahari lembut `#FFF6D8` | Biru malam `#06111F`, grid lantai `#1D4E78`, kaca cyan `#38BDF8` |
| **Tampak Luar 3/4 + Melon Samar** | Siluet 6 melon hangat terlihat samar di balik kaca teal | Siluet 6 melon & 2 bedeng terlihat samar-jernih di balik kaca pagi yang transparan | Siluet 6 melon terlihat di atas grid lantai teknis |
| **Tombol START Merah Glassy (Teks Putih)** | Kontras kuat di latar gelap | Kontras kuat & menonjol di atas alas terang-kabut pagi | Kontras tajam di latar biru malam |
| **Tampak Dalam: Bed A, Sensor A & Jalur Selang** | Selang teal `#2DD4BF`, kabel sinyal biru `#38BDF8` | Selang biru irigasi `#0284C7`, kabel sinyal amber `#D97706`, label HUD gelap-kontras (WCAG AA) | Selang cyan `#22D3EE`, kabel sinyal amber `#F59E0B` |
| **Kesiapan Kontras Proyektor & HP 360px** | Tinggi secara bawaan (`>15:1`) | Tinggi **dengan syarat** panel HUD, badge status, & hotspot memakai alas gelap semi-buram (`#0D2329` / `#091A1E`) | Tinggi untuk jalur data teknis |

---

## 2. Preview Prioritas Mockup — Opsi B (*Daylight Agritech Conservatory*)
![Mockup Prioritas Opsi B](./concepts/concept_B_daylight_conservatory.png)

### Peta Penempatan Objek & Rute Kamera Melintasi Pintu (Opsi B)
![Peta Objek dan Rute Kamera Melewati Pintu](./concepts/concept_B_map_and_camera_route.png)
- **Jaminan Lintas Pintu:** Fasad depan (`z = 0`) memiliki bukaan fisik murni `1,8 m × 2,2 m` (`x ∈ [-0.9, +0.9]`, `y ∈ [0, 2.2]`) tanpa kaca statis. Dua daun pintu berpivot keluar (`+Z`) mencapai `95°` pada `t = 480 ms` — **220 ms sebelum** kamera mencapai ambang `z = 0` (`t = 700 ms`). Lihat spesifikasi koordinat lengkap di [05_KONSEP_MASTER_GREENHOUSE_DAN_PETA_OBJEK.md](./05_KONSEP_MASTER_GREENHOUSE_DAN_PETA_OBJEK.md).

---

## 3. Pembanding Kamera Identik — Opsi A & Opsi C

### Opsi A — *Teal Glass Lab*
![Preview Opsi A](./concepts/concept_A_teal_glass_lab.png)

### Opsi C — *Cyber-Botanical Blueprint Studio*
![Preview Opsi C](./concepts/concept_C_cyber_botanical.png)

---

## Persetujuan Terpisah yang Dibutuhkan di Gate CP02
Mohon konfirmasi terpisah untuk **CP02**:
1. Apakah **Opsi B (*Daylight Agritech Conservatory*)** disetujui untuk maju dari tahap mockup menjadi Master Visual Environment (atau ada penyesuaian warna kaca, kecerahan langit, ketebalan selang, atau memilih Opsi A/C)?
2. Apakah **peta objek** (`Bed A/B`, `Sensor A`, `Pengendali`, `Pompa & Tandon`, `Jalur Selang + Drip`, `Dasbor`) dan **rute kamera melewati pintu** disetujui?
