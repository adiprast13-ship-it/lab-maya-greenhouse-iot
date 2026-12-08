# 3 Preview Visual Environment Selaras Blueprint v1.0 (Prioritas Mockup: Opsi B)

- **Acuan Kanonis:** `docs/MASTER_PRODUCTION_BLUEPRINT_v1.0.md` (Bab III §3.3, Bab VIII §8.1, Bab IX §9.2, Bab X §10.1) — `BLK-001` **CLOSED_VERIFIED**.
- **Status:** **`ALIGNED_MOCKUP — MENUNGGU PERSETUJUAN TERPISAH OWNER PADA GATE CP02`** (**belum produksi final**, **Rp0**).
- **Catatan Penyelarasan Art Direction (Delta D9):**
  - *Opsi C lama (`concept_C_cyber_botanical.png`)* yang memakai grid biru-neon **melanggar larangan Bab VIII §8.1 & Bab X §10.1** (*"Hindari efek neon, cyberpunk, tampilan dashboard futuristik berlebihan"*).
  - Oleh karena itu, 3 preview visual yang diajukan di Gate CP02 sekarang seluruhnya mematuhi gaya *natural Indonesian tropical greenhouse* tanpa efek neon/cyberpunk: **Opsi B (Prioritas Mockup ★)**, **Opsi A (Pembanding Teduh Sore)**, dan **Opsi D (Pembanding Siang Praktik Sekolah — Pengganti Opsi C)**.
  - Tampak luar 3/4 menampilkan **State 0 Konvensional** (tanpa perangkat IoT menempel); tampak dalam memperlihatkan **Bed A, Jalur Selang + Drip, Sakelar Manual & Pompa (State 0)** serta **pratinjau slot foreground terpisah (garis putus-putus)** untuk Sensor A & Kotak ESP32 (Bab IX §9.2).

---

## 1. Perbandingan 3 Preview Visual — Sudut Kamera Identik (Opsi B vs Opsi A vs Opsi D)
- **Kamera Luar 3/4:** `pos [8.0, 5.0, 11.0]`, `look [0.0, 1.5, -3.9]`, `FOV 37°` + tombol `START` merah glassy teks putih
- **Kamera Dalam:** `pos [0.55, 1.62, -1.55]`, `look [-0.75, 0.85, -5.2]`, `FOV 54°`

![Perbandingan 3 Preview Kamera Identik](./concepts/concept_ABC_same_camera_compare.png)

| Kriteria | **Opsi B: Daylight Agritech Conservatory ★ *(Prioritas Mockup)*** | **Opsi A: Warm Tropical Shadehouse (Teal)** | **Opsi D: Bright School Practical Lab *(Pengganti C)*** |
|---|---|---|---|
| **Kepatuhan Bab VIII & X Blueprint v1.0** | **100% Patuh** (natural diffused morning daylight, tanpa neon) | Patuh (tanpa neon, suasana teduh sore lebih gelap dari acuan pagi) | **100% Patuh** (siang cerah netral, beton bersih, rangka galvanis terang) |
| **Latar & Kaca** | `#CBE4E0` pagi lembut, kaca bening `#F2FCFA`, rangka `#354A50` | `#0D2227` teduh sore, kaca teal `#76D5CB`, cahaya dalam `#FFE1A8` | `#DDE7DC` siang netral, kaca bening `#FAFDFB`, rangka galvanis `#506066` |
| **Keterbacaan Tombol START Merah Glassy** | Sangat menonjol di alas terang | Sangat kontras di alas gelap | Sangat menonjol di alas terang |
| **Pemisahan Layer State 0 vs Foreground** | State 0 bersih di luar; slot foreground Sensor A/ESP32 terpisah di dalam | Identik (kamera & layer sama) | Identik (kamera & layer sama) |
| **Keterbacaan HUD di Kelas & 360px** | Tinggi dengan panel HUD gelap-kontras (`#0D2329`, WCAG AA) | Sangat tinggi (`>15:1`) | Tinggi dengan panel HUD gelap-kontras (`#142622`, WCAG AA) |

---

## 2. Preview Individual & Peta 11 Lokasi + Rute Kamera Melewati Pintu

### Preview 1 — Opsi B: *Daylight Agritech Conservatory* *(Prioritas Mockup CP02)*
![Preview Opsi B](./concepts/concept_B_daylight_conservatory.png)

### Peta Dunia 11 Lokasi Blueprint v1.0 & Rute Kamera Melewati Pintu
![Peta 11 Lokasi dan Rute Kamera](./concepts/concept_B_map_and_camera_route.png)

### Preview 2 — Opsi A: *Warm Tropical Shadehouse (Teal)*
![Preview Opsi A](./concepts/concept_A_teal_glass_lab.png)

### Preview 3 — Opsi D: *Bright School Practical Greenhouse* *(Pengganti Opsi C non-neon)*
![Preview Opsi D](./concepts/concept_D_bright_school_lab.png)

---

## Persetujuan Terpisah Gate CP02
Mohon keputusan Owner khusus untuk **CP02**:
1. Pilih satu master visual environment dari 3 preview di atas (**Opsi B [Prioritas Mockup]**, **Opsi A**, atau **Opsi D**).
2. Konfirmasi persetujuan terhadap **peta 11 lokasi**, **pemisahan layer State 0 vs Foreground**, dan **rute kamera melewati pintu** (`95° >= 80°` sebelum crossing `z = 0`).
