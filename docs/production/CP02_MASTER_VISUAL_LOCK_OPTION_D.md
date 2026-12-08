# CP02 Master Visual Lock — Opsi D (*Bright School Practical Greenhouse*)

- **Status Gate CP02:** **`APPROVED_LOCKED`** oleh Owner (**Adi**) pada `2026-12-08 14:28 WIB` (berdasarkan review revisi `2aaa568`).
- **Status Gate CP01:** **`WAITING_SEPARATE_OWNER_APPROVAL`** (belum disetujui; **CP03, produksi aset massal CP09, dasbor final, & deploy tetap DITAHAN**).
- **Biaya Aktual:** **Rp0** (100% render lokal Three.js + Chrome + Pillow WebP).

---

## 1. Token Visual Resmi Terkunci (Opsi D — *Bright School Practical Greenhouse*)

| Token | Nilai Hex / Spec | Penggunaan |
|---|---|---|
| `env.background` / `fog` | `#DDE7DC` | Latar siang cerah praktik sekolah Indonesia (natural diffused daylight, nol neon/cyberpunk) |
| `env.pedestal` | `#AAB7AA` | Alas diorama netral |
| `env.floor` / `aisle` | `#D3D9D4` / `#BEC6C0` | Lantai beton bersih & jalur pejalan kaki steril lebar `1,8 m` |
| `shell.frame` | `#506066` | Rangka baja galvanis terang (pilar sudut, ambang pintu, bubungan) |
| `shell.glass` / `edge` | `#FAFDFB` (`opacity: 0.27`) / `#64857E` | Panel kaca bening transparan + tepi halus |
| `bed.soil` / `leaf` / `melon` | `#5D4532` / `#438A42` / `#92B854` | Media tanam, daun, dan buah melon warna alami (tidak jenuh berlebihan) |
| `irrigation.hose` / `wire` | `#1D6FA5` / `#C2670A` | Jalur selang irigasi + drip & kabel sinyal (layer foreground Misi 2) |
| `hud.surface` / `border` | `#142622` (`rgba(20,38,34,0.92)`) / `#64857E` | Panel HUD, tooltip, & pin gelap-kontras (WCAG AA `>12:1` dengan teks `#F7FAFA`) |
| `ui.startButton` | `#C13C4B → #A82032 → #8A1123` (border `#FFA6AD`, teks `#FFFFFF`) | Tombol native `START` merah glassy (`>=48×152px`) |

---

## 2. Deliverables CP02 Terkunci (`docs/production/master_visual_D/`)

Seluruh aset master State 0 dirender bersih **`1920×1080` WebP** tanpa teks tertanam, tanpa UI tertanam, dan tanpa perangkat IoT terpasang permanen (patuh Bab III §3.3, Bab VIII §8.5, Bab IX §9.2, Bab X §10.1–10.4, & Bab XVII §17.2):

| ID Aset | Berkas Master Terkunci | Resolusi & Ukuran | Isi Terverifikasi |
|---|---|---|---|
| `BG-002` | `master_visual_D/bg_greenhouse_exterior_v001.webp` | `1920×1080` • `33 KB` | Tampak luar 3/4 State 0, kaca transparan, 6 melon samar, pintu dua daun di `z=0` |
| `BG-004` | `master_visual_D/bg_greenhouse_master_v001.webp` | `1920×1080` • `34 KB` | **Master Interior Kanonis State 0** (Bed A kiri, Bed B kanan, lorong steril, selang biru, tangki, pompa, sakelar manual merah — nol IoT) |
| `BG-005` | `master_visual_D/bg_bed_a_closeup_v001.webp` | `1920×1080` • `51 KB` | Close-up Bed A State 0 dengan ruang instalasi sensor & cabang selang drip |
| UI Wireframe | `master_visual_D/cp02_ui_wireframe_option_d.png` | `1280×720` • `155 KB` | Tata letak 5 zona Bab VIII §8.3 (Atas, Tengah, Kiri collapsible, Kanan on-demand, Bawah) + zona aman mobile `360px` |
| World Map & Rute Pintu | `concepts/concept_B_map_and_camera_route.png` | `1280×720` • `161 KB` | Peta 11 lokasi Blueprint v1.0, pemisahan State 0 vs Foreground, & rute kamera melintasi pintu (`95° >= 80°` di `480 ms` sebelum `z=0` di `700 ms`) |

## 3. Batas Penguncian & Aturan Langkah Selanjutnya
- **Jangan menimpa** berkas `v001` yang telah dikunci ini (Bab IX §9.6). Setiap revisi visual di masa depan wajib memakai versi baru (`v002`).
- **Belum boleh masuk CP03 (Core Simulation / Misi 1)** sampai Owner memberikan **persetujuan terpisah CP01 (`Learning Design Lock`)**.
