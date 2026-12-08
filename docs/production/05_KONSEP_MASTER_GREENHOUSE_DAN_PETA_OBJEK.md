# Konsep Master Greenhouse & Peta Penempatan Objek (Persiapan CP02)

- **Acuan Geometri:** `app/src/config/denah3d.json` (turunan kanonis `Greenhouse_IoT_Starter_v0.1/assets/DENAH_3D.json`).
- **Sistem Koordinat:** Right-handed, `+Y` ke atas, pintu depan berpusat di `z = 0`, area interior membentang ke `-Z` (`0` s.d. `-8,4 m`), kiri `-X` (`-2,9 m`), kanan `+X` (`+2,9 m`).
- **Prinsip Diorama Tunggal:** Satu model greenhouse orisinal dipakai ulang dari Misi 1 (`SC-01`) sampai Misi 6 (`SC-28`) tanpa memindahkan posisi objek antaradegan agar peta mental siswa konsisten.

---

## 1. Spesifikasi Struktur Master Greenhouse

| Elemen | Dimensi (m) | Detail Konstruksi & Aturan Teknis |
|---|---|---|
| **Shell Utama** | `5,8 (L) × 8,4 (P) × 2,5 (eave) / 3,6 (ridge)` | Atap pelana, rangka grafit/aluminium sesuai tema terpilih CP02, panel kaca transparan ringan (`depthWrite: false`) + garis tepi tegas (tanpa shader refraksi berat di ponsel). |
| **Alas / Pedestal** | `6,9 × 0,16 × 9,5` pada `[0, -0,14, -4,2]` | Melayang tipis di atas latar gelap/terang agar terasa seperti diorama laboratorium. |
| **Lantai & Lorong Tengah** | Lantai `5,8 × 0,10 × 8,4`; Lorong lebar `1,8 m` (`x: -0,9..+0,9`) | `keep_clear: true` — lorong wajib steril dari objek agar kamera melaju mulus dari `z = 0` hingga `z = -2,4`. |
| **Pintu Dua Daun Berpivot** | Bukaan `1,8 × 2,2 m`; Daun `0,9 × 2,2 × 0,04 m` | Poros kiri `[-0,9, 0, 0]` (`rotY = -θ`) dan kanan `[+0,9, 0, 0]` (`rotY = +θ`). Membuka ke arah luar (`+Z`) minimal **`80°`** (target `95°` pada `t = 480 ms`) sebelum kamera menyentuh `z = 0` (`t = 700 ms`). Tidak ada panel kaca statis menutupi bukaan. |

---

## 2. Peta Penempatan Objek (Tampak Atas / Top-Down)

```text
                       Belakang (z = -8.4 m)
  +---------------------------------------------------------------+
  |                                              [P]    [T]       |  z = -7.8
  |        +-------------+                 +-------------+        |
  |        |  (M3) A     |                 |  (M6) B     |        |  z = -6.0
  |        |             |                 |             | [DASH] |  z = -5.2
  | [CTRL] |             |    LORONG       |             |        |  z = -5.0
  |        |  (M2) A*    |    TENGAH       |  (M5) B     |        |  z = -4.0
  |        |    [SA]     |   (lebar 1.8m)  |             |        |  z = -4.2
  |        |   BEDENG A  |   [CAM STOP]    |   BEDENG B  |        |  z = -2.4
  |        |  (M1) A     |                 |  (M4) B     |        |  z = -2.0
  |        |  [SA-ref]   |                 |  [SB-ref]   |        |  z = -1.8
  |        +-------------+                 +-------------+        |
  +==================|   PINTU KIRI  |  PINTU KANAN   |===========+  z =  0.0
                  [-0.9]                           [+0.9]
                           ^  ^  ^
                      [CAM ALIGN z=+3.2]
                                           [CAM LOBBY x=+8, y=+5, z=+11]

Legenda:
  (M1..M6) = 6 Rambatan Melon (M2 A* = kandidat 1 buah hero GLB, 5 lainnya prosedural)
  [SA]     = Hotspot Sensor A (terlihat jelas dari interior_stop)  | [SA-ref]/[SB-ref] = probe akar depan
  [CTRL]   = Unit Pengendali Lokal (dinding kiri)                  | [DASH] = Panel Pemantau Dasbor (dinding kanan)
  [P]      = Pompa Irigasi (belakang kanan)                        | [T]    = Tandon Air (belakang kanan)
```

### Relasi Alur Data & Fisik antar Objek

```mermaid
flowchart LR
  SA["Sensor A / B (Bedeng A & B)"] -->|"Data Indeks + Waktu Ukur"| CTRL["Pengendali Lokal (Dinding Kiri)"]
  CTRL -->|"Perintah ON / OFF"| PUMP["Pompa & Pipa Irigasi (Belakang Kanan)"]
  TANK["Tandon Air"] -->|"Suplai Air"| PUMP
  PUMP -.->|"Air mengalir hanya saat ON"| SA
  CTRL -->|"Telemetri via Jaringan"| DASH["Dasbor Jarak Jauh (Dinding Kanan)"]
```

---

## 3. Tabel Koordinat Master Objek 3D & Proyeksi 2D

| ID Objek | Peran | Koordinat 3D `(x, y, z)` m | Posisi Fallback 2D (`left, top`) | Interaktif / Misi Terkait |
|---|---|---|---|---|
| `bed_a` | Bedeng Tanam A (3 rambatan) | `[-1.85, 0.22, -4.1]` (ukuran `1.2×0.44×6.2`) | Sisi kiri poster | Misi 1–6 (Objek `bedeng_a`) |
| `bed_b` | Bedeng Tanam B (3 rambatan) | `[+1.85, 0.22, -4.1]` (ukuran `1.2×0.44×6.2`) | Sisi kanan poster | Misi 3–6 (Objek `bedeng_b`) |
| `trellis_a1..a3` | 3 Rambatan Melon Bedeng A | `[-1.85, 0.4, -2 / -4 / -6]` | Kiri poster | Visual melon samar di lobi; `a2` hero fruit |
| `trellis_b1..b3` | 3 Rambatan Melon Bedeng B | `[+1.85, 0.4, -2 / -4 / -6]` | Kanan poster | Visual melon samar di lobi |
| `sensor_a` | Sensor Kelembapan Media A | Probe depan `[-1.4, 0.47, -1.8]`; hotspot lorong `[-1.25, 0.56, -4.2]` | `37%, 62%` | Hotspot P0 (Misi 1, 2, 4, 5) |
| `sensor_b` | Sensor Kelembapan Media B | `[+1.4, 0.47, -1.8]` | Sisi kanan depan | Misi 3 (isolasi 2 bedeng) |
| `controller` | Unit Pengendali Lokal | Dinding kiri `[-2.05, 1.35, -5.0]` (denah awal `-2.62, 1.4, -2.2`) | `31%, 44%` | Hotspot P0 (Misi 1–5; LED lokal) |
| `pump` | Pompa Irigasi (Aktuator) | `[+1.8, 0.15, -7.8]` (anchor pin `[+1.25, 0.50, -7.8]`) | `66%, 57%` | Hotspot P0 (Misi 1–5; status ON/OFF) |
| `tank` | Tandon Air | `[+2.4, 0.70, -7.8]` | Belakang kanan | Konteks sumber air fisik simulasi |
| `pipes_ab` | Pipa Irigasi Sepanjang Bedeng | `x = ±1.25, y = 0.46, z = -4.4` (panjang `5.8 m`) | Sepanjang bedeng | Indikator aliran aktif saat Pompa ON |
| `dashboard` | Panel Pemantau Dasbor Jarak Jauh | Dinding kanan `[+2.25, 1.38, -5.2]` (anchor `[+2.05, 1.75, -5.2]`) | `62%, 39%` | Hotspot P0 (Misi 1, 4, 5; `OFFLINE · DATA TERAKHIR`) |

---

## 4. Peta Titik Kamera (Camera Rig) untuk 6 Misi

| Preset Kamera | Posisi `(x, y, z)` | Target LookAt `(x, y, z)` | FOV (Desktop / 360px) | Dipakai pada Scene |
|---|---|---|---|---|
| `lobby` | `[8.0, 5.0, 11.0]` | `[0.0, 1.50, -3.9]` | `36° / 52°` | `SC-02` (Lobi transparan) |
| `align` (`t=250ms`) | `[0.0, 1.54, 3.2]` | `[0.0, 1.54, -4.0]` | `42° / 56°` | `SC-03` (Kunci poros pintu) |
| `crossing` (`t=700ms`) | `[0.0, 1.54, 0.0]` | `[0.0, 1.54, -4.0]` | `48° / 60°` | `SC-03` (Lintas ambang; pintu `>=80°`) |
| `through` (`t=850ms`) | `[0.0, 1.54, -1.05]` | `[0.0, 1.54, -5.0]` | `50° / 62°` | `SC-03` (Masuk lorong) |
| `interior_stop` (`t=1250ms+`) | `[0.0, 1.54, -2.4]` | `[0.0, 1.35, -5.6]` | `52° / 64°` | `SC-04`, `SC-05`, `SC-12..19` (Eksplorasi & Uji) |
| `focus_bed_a` (Misi 2/5) | `[0.4, 1.45, -2.2]` | `[-1.5, 0.90, -4.4]` | `50° / 62°` | `SC-06..10`, `SC-20..24` (Rakit aturan & Patch) |
| `overview_report` (Misi 6) | `[-0.8, 1.85, -1.6]` | `[0.5, 1.05, -6.2]` | `52° / 64°` | `SC-25..28` (Latar tenang untuk Laporan Uji) |

## 5. Anggaran Performa Ponsel 360px
- Target maksimum segitiga aktif di lobi/lorong: **< 25.000 segitiga** (shell prosedural + 6 tanaman ~2.500 tris + maksimal 1 `melon_cantaloupe_cc0.glb` 19.012 tris asinkron).
- Draw calls target: **< 90** (material sederhana `MeshStandardMaterial` tanpa refleksi lingkungan/refraksi berat).
- Pixel ratio dibatasi `Math.min(devicePixelRatio, 2)` untuk mencegah panas/drop FPS di iPhone/Android kelas menengah.
