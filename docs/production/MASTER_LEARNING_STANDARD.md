# Master Learning Standard — Lab Maya Smart Greenhouse IoT (`GHS-001`)

- **Mandat Acuan:** `GHS-SUP-005` Rev 1.0 (`CP05-R1 — Learning Experience & Pedagogical Alignment`)
- **Tanggal:** `2026-12-13` (WIB)
- **Visi Produk:** *From Manual Farming to Smart Farming* — **Immersive Interactive Virtual Laboratory**
- **Sasaran:** SMA/MA Fase F (Kelas XI–XII) — Mata Pelajaran Koding dan Kecerdasan Artifisial (KKA)
- **Status Pengesahan:** `PROPOSED_FOR_OWNER_APPROVAL` (Gate CP05-R1 §80)

---

## 1. Prinsip Dasar Pedagogis

Smart Greenhouse IoT bukan sekadar simulator teknis, kumpulan kartu dashboard SaaS, atau presentasi digital pasif. Seluruh pengalaman belajar wajib menerapkan:

1. **Student Experience First:** Siswa memulai dari dunia nyata greenhouse konvensional (**State 0**) dan mengalami sendiri mengapa sistem manual gagal sebelum merakit perangkat, menghubungkan IoT, menulis program, dan memperbaiki gangguan.
2. **Materi Sebelum Praktik:** Fondasi konseptual (16 topik inti) disampaikan secara visual-interaktif dan terstruktur (`S02-M1..S02-M6`) dengan penegakan alur sebelum siswa masuk ke praktik lapangan (`S03`–`S13`), sementara briefing singkat & instruksi narasi tetap hadir pada setiap scene praktik.
3. **Praktik Sebelum Kuis Formal:** Halaman materi tidak dicampur dengan kuis formal. Penilaian keterampilan selama praktik tetap sah apabila bersumber dari tindakan aktual dan evidence deterministik.
4. **Hubungan Sebab-Akibat Nyata:** `Student Action → State Validation → Simulation Update → Visual Feedback → Evidence → Assessment`.
5. **Single Source of Truth:** Visual 3D/2D, animasi aliran air, pembacaan sensor, pesan MQTT, dashboard, jurnal, dan nilai seluruhnya berasal dari satu engine deterministik tanpa simulasi palsu.
6. **Kesalahan sebagai Sarana Belajar:** Kesalahan pemasangan sensor di lantai lorong, selang mengarah ke Bed B, pompa langsung ke GPIO, salah topik MQTT, maupun kesalahan logika program menghasilkan konsekuensi fungsional yang dapat diamati dan diperbaiki siswa.

---

## 2. Konsolidasi 4 Benchmark Produksi Wajib

| Sumber Benchmark | Aset / Bukti Terverifikasi di Workspace | Keunggulan yang Diadopsi ke `GHS-001` | Batasan / Larangan |
|---|---|---|---|
| **A. Lab Maya HACCP (`Lab_Maya_HACCP_K3`)** | `AUDIT_PEMBELAJARAN_DAN_UJI_V33.md`, `BLUEPRINT_ASESMEN_V34.md`, `V48_DUBBING_READY.md` | Pembelajaran berbasis kasus & misi berurutan; penghapusan spoiler jawaban pada label alat/pilihan (diterapkan pada S07 CP05-R1); checklist berbasis tindakan nyata; dubbing terstruktur per scene tanpa tumpang tindih + tombol ulang narasi; pemetaan TP resmi Kepka BSKAP `046/H/KR/2025`; pemisahan skor simulasi vs asesmen. | Dilarang memodifikasi proyek HACCP (`HACCP_DIRTY=0`). |
| **B. Lab Maya Coffeepreneur (`PourLatte-Replica`)** | `index.html`, `styles/main.css`, `src/ui/`, `src/overlay/` | Tata letak viewport ketat `100dvh` tanpa scroll vertikal halaman utama (scroll internal khusus panel panjang); pemisahan tegas materi, praktik, kuis, evaluasi; ikonografi alat yang jelas & konsisten; animasi perubahan proses yang langsung terhubung ke tindakan siswa; penggunaan suara asli Owner untuk dubbing final. | Dilarang memodifikasi proyek Coffeepreneur (read-only). |
| **C. Ruang Murid Kemendikdasmen** | `docs/production/RUANG_MURID_BENCHMARK.md` (*Biopori*, *Uji Kandungan Makanan*, *Vulkanisme*) | Alur eksplorasi prosedural bertahap (pilih alat → uji eksperimen → observasi → umpan balik → LKPD); panduan karakter/mentor singkat di setiap langkah; visualisasi hubungan sebab-akibat eksperimen tanpa paragraf panjang. | Tidak menyalin aset/identitas visual; keterbatasan akses sesi portal dicatat jujur tanpa karangan. |
| **D. Smart Greenhouse IoT (`GHS-001`)** | `app/src/core/*`, `evidence/checkpoints/CP00`–`CP05` | Persistent World State 0–5; deterministic simulation engine; Virtual Hardware & Wiring Graph (`CP04`); Virtual MQTT Broker offline & Empty-First Dashboard Provenance (`CP05`); Engineering Journal dengan `attemptId` & provenance `STUDENT`/`SIMULATOR_SCENARIO`; strict snapshot schema v6; automated regression & independent Codex audit. | Pertahankan seluruh baseline lulus `CP00`–`CP05`; jaga `CP06`–`CP15` tetap `LOCKED`. |

---

## 3. Arsitektur Alur Pembelajaran 9 Tahap (`GHS-SUP-005` §6)

```
COVER (S00)
  → IDENTITAS (S01)
    → PANDUAN (Modal Cover + Dock Utilitas)
      → MATERI (S02-M1..S02-M6 — 6 Modul Visual 16 Topik + Briefing, dapat ditinjau ulang via Dock "Materi")
        → PRAKTIK (M1: S03–S05 • M2: S06–S10 • M3: S11–S13 • [Terkunci: M4 S14–S17 • M5 S18–S22 • Bed B S24])
          → KUIS (Terkunci CP11 — Soal konsep, numerasi, literasi teknis, analisis kode & debugging)
            → EVALUASI (Terkunci CP11 — S23 Perbandingan Manual vs Otomatis dari data aktual siswa)
              → LAPORAN (Engineering Journal aktif S03–S13 + S25 Export PDF/HTML/JSON Offline di CP11)
                → PENUTUP (Terkunci CP11 — S26–S27 Refleksi, Kredit, Daftar Pustaka, Reset Sesi Aman)
```

---

## 4. Standar Visual, Layout & Aksesibilitas (`GHS-SUP-005` §9–§12)

- **Master Visual:** **Opsi D (*Bright School Practical Greenhouse*)** — 100% dipertahankan tanpa perubahan fundamental.
- **Stage Desktop 16:9 Tanpa Page Scroll:** Viewport target `1920×1080`, `1366×768`, dan `1280×720` wajib memiliki `scrollHeight <= innerHeight` (`0` scroll vertikal halaman utama) dan `scrollWidth <= innerWidth`. Scroll internal hanya diperbolehkan di dalam panel kontrol/log/editor kode dengan tombol aksi utama terjangkar pada `.panel-sticky-footer` solid agar tidak pernah terpotong atau tertimpa teks.
- **Keterbacaan & Kontras:** Kontras teks minimal `4.5:1`, tombol/target klik minimal `44×44 px`, navigasi keyboard penuh (`Tab`/`Enter`/`Escape` + modal focus trap), dukungan `prefers-reduced-motion`, fallback 2D WebP Opsi D, serta alternatif subtitel untuk seluruh narasi suara.
- **Pengenalan Perangkat:** Seluruh perangkat keras (Sensor Kapasitif, ESP32, Driver MOSFET, PSU 12V/5V, Pompa DC, Selang, serta item non-esensial S07) menampilkan ikon skematik SVG yang dikenali secara visual dan bebas spoiler jawaban.
- **Audio Governance:** Dubbing final wajib rekaman suara asli Owner pada CP10. Selama rekaman belum tersedia, seluruh 34 cue (`DUB-S00`, `DUB-S01`, `DUB-S02-M1..M6`, `DUB-S03-LOBBY`, `DUB-S03..S27`) disiapkan naskah & registernya dengan 20 cue aktif di katalog kode (`18` tampil di UI `S02-M1..M6` & `S03`–`S13` + `2` terdaftar untuk `S00`/`S01`) berstatus jujur `PENDING_OWNER_RECORDING` (`0/34` rekaman) tanpa TTS atau voice clone.
