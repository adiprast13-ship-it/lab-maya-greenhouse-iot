# Scene Learning Contracts (`S00`–`S27` + Subscene Materi `S02-M1..S02-M6`)

- **Mandat Acuan:** `GHS-SUP-005` Bab IV §8 (*Kontrak pembelajaran setiap scene — 20 elemen wajib*)
- **Tanggal:** `2026-12-13` (WIB)
- **Prinsip Perlindungan Baseline:** Seluruh ID scene `S00`–`S27` dipertahankan utuh sesuai `manifests/scenes_v1.0.json` (CP01 terkunci). Materi pengantar ditambahkan sebagai subscene `S02-M1..S02-M6` tanpa menimpa ID scene yang dikunci.

---

## Bagian A — Kontrak Lengkap 20 Elemen untuk Cakupan Aktif (`S00`–`S13` + `S02-M1..S02-M6`)

### 1. `S00` — Cover (*Sampul Lab Maya*)
- **Scene ID:** `S00` | **Judul:** Cover Lab Maya Smart Greenhouse IoT
- **Tujuan Pembelajaran:** Mengenali identitas, visi *From Manual Farming to Smart Farming*, dan prinsip 100% offline Lab Maya.
- **Prasyarat:** Tidak ada. | **Jenis Aktivitas:** Orientasi awal & navigasi sesi.
- **Kondisi Awal:** `worldState = 0`, nol perangkat IoT, nol dashboard, deteksi snapshot lokal (`VALID` / `CORRUPTED` / `EMPTY`).
- **Objek & Aset:** `bg_greenhouse_exterior_v002.webp` (Master Opsi D), tombol `#open-lab-btn`, `#resume-session-btn` (bila v6 valid), `#cover-guide-btn`, panel `#corrupt-session-notice`.
- **Tindakan Siswa:** Mengamati visual greenhouse konvensional, membaca panduan (opsional), lalu klik **BUKA LAB** atau **Lanjutkan Sesi**.
- **Trigger Interaksi:** Klik `#open-lab-btn` / `#resume-session-btn` / `#cover-guide-btn` / `#clear-corrupt-btn`.
- **Perubahan World State:** Transisi `S00 → S01` (`worldState` tetap `0`).
- **Kemungkinan Kesalahan:** Snapshot lama (`v1`–`v5`) atau JSON rusak di `localStorage`.
- **Umpan Balik:** Banner `#corrupt-session-notice` dengan tombol **Bersihkan Sesi Rusak** (tombol resume disembunyikan).
- **Acceptance Criteria:** Tampil 100% tanpa vertical scroll pada desktop `1280×720`, `1366×768`, `1920×1080`; `0` request jaringan eksternal.
- **Bukti Dicatat:** Jurnal `SESSION_START` (`actor: STUDENT`).
- **Naskah VO / Audio Cue / Subtitle:** `DUB-S00` (`PENDING_OWNER_RECORDING`) — *"Selamat datang di Lab Maya Smart Greenhouse IoT..."*
- **Navigasi:** Maju ke `S01` atau pulihkan snapshot v6 valid.
- **Aturan Penilaian:** Non-skor (orientasi).
- **Test Case:** `QA01`, `CP03-E2E`, `CP05-R1-E2E`.

### 2. `S01` — Player Identity (*Identitas Praktikan Lokal*)
- **Scene ID:** `S01` | **Judul:** Identitas Sesi Lokal
- **Tujuan Pembelajaran:** Membiasakan akuntabilitas pencatatan praktikum pada Engineering Journal lokal tanpa akun/server eksternal.
- **Prasyarat:** Melewati `S00`. | **Jenis Aktivitas:** Input identitas sesi lokal.
- **Kondisi Awal:** `studentIdentity = ""`, fokus otomatis pada `#student-name-input`.
- **Objek & Aset:** Form `#identity-form`, `#student-name-input`, `#identity-error`, `#s01-back-btn`, `#s01-submit-btn`.
- **Tindakan Siswa:** Mengisi nama siswa/kelompok (≥2 karakter) lalu tekan Enter atau klik **Lanjut ke Materi & Briefing**.
- **Trigger Interaksi:** Submit `#identity-form` atau klik `#s01-back-btn`.
- **Perubahan World State:** Menyimpan identitas tersanitasi (`textContent`, bebas XSS), transisi `S01 → S02` (`materiPage = 1`).
- **Kemungkinan Kesalahan:** Nama kosong atau `< 2` karakter; input karakter HTML/script.
- **Umpan Balik:** Banner `#identity-error` mengarahkan input ≥2 karakter; karakter HTML dirender aman sebagai teks literal.
- **Acceptance Criteria:** Menolak `< 2` karakter; lolos regresi Stored DOM XSS; transisi bersih ke `S02-M1`.
- **Bukti Dicatat:** Jurnal `IDENTITY_SAVED` (`actor: STUDENT`).
- **Naskah VO / Audio Cue / Subtitle:** `DUB-S01` (`PENDING_OWNER_RECORDING`) — *"Masukkan nama siswa atau kelompokmu..."*
- **Navigasi:** Kembali ke `S00` atau lanjut ke `S02-M1`.
- **Aturan Penilaian:** Non-skor (syarat identitas LKPD/Jurnal).
- **Test Case:** `QA02`, `GHS-REV-001` (XSS).

### 3. `S02` (`S02-M1` s.d. `S02-M6`) — Visual Materi Pengantar & Project Briefing
- **Scene ID:** `S02` (Subscene `S02-M1`, `S02-M2`, `S02-M3`, `S02-M4`, `S02-M5`, `S02-M6`) | **Judul:** Materi Pengantar Smart Greenhouse IoT & Briefing Penugasan
- **Tujuan Pembelajaran:** Menguasai fondasi 16 topik inti (`GHS-SUP-005` §7): Smart Greenhouse, masalah pertanian konvensional, kelembapan tanah, IPO, sensor/aktuator, ESP32, jaringan, MQTT, dashboard, algoritma, histeresis, OOP, otomatisasi, debugging, fail-safe, dan skalabilitas **sebelum** memasuki praktik.
- **Prasyarat:** Identitas `S01` valid. | **Jenis Aktivitas:** Pembelajaran visual terpaginasi (diagram SVG + 3 poin ringkas + *Inti Konsep* + narasi subtitel).
- **Kondisi Awal:** `materiPage = 1`, `materiVisited = [1]`, `materiCompleted = false`, `#s02-accept-btn` terkunci (`disabled`).
- **Objek & Aset:** 6 diagram SVG edukatif (`materiCatalog.js`), breadcrumb alur belajar, indikator halaman `1..6` (`>= 44×44 px`), bilah subtitel `#s02-vo-strip`, tombol `#s02-materi-prev`, `#s02-materi-next`, `#s02-accept-btn`.
- **Tindakan Siswa:** Mempelajari seluruh 6 modul (`S02-M1` sampai `S02-M6`) secara berurutan atau lewat navigasi halaman, lalu klik **Terima Tugas & Menuju Greenhouse**.
- **Trigger Interaksi:** Klik `#s02-materi-next` / `#s02-materi-prev` / `[data-materi-page-btn]` → setelah 6/6 dikunjungi, klik `#s02-accept-btn`.
- **Perubahan World State:** Setiap modul baru dicatat di `learning.materiVisited`; saat 6/6 tercapai `learning.materiCompleted = true`; klik terima tugas membuka `S03` (`LOBBY_LOADING → LOBBY_READY`, `M1.status = 'IN_PROGRESS'`).
- **Kemungkinan Kesalahan:** Mencoba melompat langsung ke praktik sebelum menyelesaikan seluruh 6 modul; memanipulasi snapshot `S03` tanpa `materiCompleted = true`.
- **Umpan Balik:** `#s02-accept-btn` tetap terkunci dengan indikator progres `Progres Materi: X/6`; validator snapshot v6 menolak pemalsuan `materiCompleted`.
- **Acceptance Criteria:** Seluruh 6 modul tampil tanpa vertical scroll pada desktop (`1280×720`, `1366×768`, `1920×1080`) dan tanpa horizontal overflow pada mobile `360×800`; `acceptBriefing()` mengembalikan `false` pada halaman 1–5 dan `true` setelah 6/6; materi dapat dibuka kembali kapan saja di workspace via tombol dock **Materi**.
- **Bukti Dicatat:** Jurnal `MATERI_COMPLETED` & `BRIEFING_ACCEPTED` (`actor: STUDENT`).
- **Naskah VO / Audio Cue / Subtitle:** `DUB-S02-M1` s.d. `DUB-S02-M6` (`PENDING_OWNER_RECORDING`, tersinkron di `#s02-vo-strip`).
- **Navigasi:** Bolak-balik antar `S02-M1..S02-M6` → lanjut ke `S03` setelah `6/6`.
- **Aturan Penilaian:** Prasyarat pembuka praktik (non-skor kuis formal; memisahkan materi dari kuis sesuai §6).
- **Test Case:** Unit `cp05_r1_learning.test.js` (4 tes), E2E `cp05_r1.test.mjs` (`S02-M1..S02-M6`).

### 4. `S03` — Enter Greenhouse & Eksplorasi State 0
- **Scene ID:** `S03` (Fase `LOBBY_READY` → `ENTERING` → `EXPLORE`) | **Judul:** Lobi & Eksplorasi Greenhouse Konvensional (State 0)
- **Tujuan Pembelajaran:** Mengamati kondisi awal greenhouse konvensional tanpa sensor digital maupun dashboard, dan mengenali 3 komponen fisik utama (Bed A, Tangki Air, Pompa & Sakelar Manual).
- **Prasyarat:** `S02` Materi 6/6 tuntas. | **Jenis Aktivitas:** Interaksi panggung 3D/2D + inspeksi 3 zona konvensional.
- **Kondisi Awal:** Kamera eksterior 3/4 Opsi D, pintu kaca tertutup (`0°`), tombol merah glassy `START` di bawah panggung; `worldState = 0`, `hardware.installed = false`, `dashboard.active = false`.
- **Objek & Aset:** Greenhouse 3D Opsi D (`GreenhouseScene.js`) + fallback WebP v002, pintu kaca ganda, tombol `#greenhouse-start`, 3 hotspot pin + 3 tombol zona (`bedA`, `tank`, `pumpStation`).
- **Tindakan Siswa:** Tekan `START` (mengamati pintu terbuka `95°` dan kamera meluncur halus $C^2$ melewati pintu masuk ke lorong tengah), lalu periksa ketiga zona konvensional dan klik **Lanjut ke S04**.
- **Trigger Interaksi:** Klik `#greenhouse-start` → klik 3 `[data-zone]` → klik `#goto-s04-btn`.
- **Perubahan World State:** `s03Phase: LOBBY_READY → ENTERING → EXPLORE`; `M1.inspectedZones.{bedA,tank,pumpStation} = true`; `S03 → S04`.
- **Kemungkinan Kesalahan:** Mencoba masuk `S04` sebelum seluruh 3 zona diamati.
- **Umpan Balik:** `#goto-s04-btn` tetap `disabled`; tiap klik zona menampilkan deskripsi teknis di `#s03-zone-detail` dan centang `✓ Sudah diamati`.
- **Acceptance Criteria:** Pintu terbuka `>= 80°` (`95°`) sebelum kamera melintasi `z = 0`; `entryCameraSpanZ = 13.4m`; `reducedMotion` potong cepat `<= 350ms`; nol angka kelembapan digital.
- **Bukti Dicatat:** Jurnal `ENTER_GREENHOUSE` & 3× `INSPECT_STATE0` (`actor: STUDENT`).
- **Naskah VO / Audio Cue / Subtitle:** `DUB-S03-LOBBY` (lobi) & `DUB-S03` (eksplorasi) pada `#vo-subtitle-bar`.
- **Navigasi:** Lanjut ke `S04` setelah 3/3 zona diamati; akses Modal Peta/Materi/Jurnal/Panduan di dock.
- **Aturan Penilaian:** Prasyarat bukti eksplorasi Misi 1.
- **Test Case:** `QA03`, `QA04`, `QA47`, `CP03-E2E`.

### 5. `S04` — Manual Irrigation (*Praktik Penyiraman Manual*)
- **Scene ID:** `S04` | **Judul:** Praktik Penyiraman Manual (Bed A)
- **Tujuan Pembelajaran:** Mengoperasikan sakelar pompa manual, mengamati sebab-akibat waktu terhadap kondisi visual media & level tangki, serta membuktikan 2 kegagalan utama kontrol manual.
- **Prasyarat:** 3/3 zona `S03` diamati. | **Jenis Aktivitas:** Simulasi praktik langsung + eksperimen 2 skenario kegagalan.
- **Kondisi Awal:** Bed A visual `Kering` (tanpa angka digital), tangki `100%`, pompa `OFF`, `attemptId = 1`.
- **Objek & Aset:** Visual tanah 3D dinamis (kering/lembap/terlalu basah), partikel aliran air, tangki transparan, sakelar pompa merah, panel kontrol waktu & skenario.
- **Tindakan Siswa:** (1) Klik **Inspeksi Visual Media Bed A**; (2) Nyalakan pompa manual (`ON`), jalankan waktu (`+10 Menit`) hingga media berubah, lalu matikan pompa (`OFF`); (3) Jalankan skenario *Petugas Pergi 4 Jam* & *Pompa Lupa Dimatikan 45 Menit*.
- **Trigger Interaksi:** `#btn-inspect-media`, `#btn-toggle-pump`, `#btn-adv-10m`, `#btn-adv-1h`, `#btn-pause-clock`, `#btn-refill-tank`, `#btn-reset-sim`, `#btn-scenario-away`, `#btn-scenario-forgot`, `#goto-s05-btn`.
- **Perubahan World State:** `moistureIndex`, `tank.levelPct`, `irrigation.isFlowing` (via single `deriveWaterFlowState()`), pemisahan provenance `STUDENT` vs `SIMULATOR_SCENARIO`, skor otomatis M1 (`0..4`).
- **Kemungkinan Kesalahan:** Mencoba melewati praktik manual dengan hanya menekan 2 tombol skenario (`REG-001`/`REG-002`), atau ON/OFF cepat tanpa perubahan media (`REG-003`), atau memajukan waktu saat simulasi dijeda.
- **Umpan Balik:** `#goto-s05-btn` tetap terkunci; checklist 5 syarat menunjukkan item belum terpenuhi; `#s04-feedback` menjelaskan jika simulasi dijeda.
- **Acceptance Criteria:** `REG-001`..`REG-005` lulus; skor praktik otomatis mencapai `4/4` hanya dari tindakan siswa aktual; Bed B tetap terisolasi.
- **Bukti Dicatat:** `INSPECT_MEDIA_VISUAL`, `MANUAL_PUMP_ON`, `MANUAL_PUMP_OFF`, `SCENARIO_NO_ATTENDANT`, `SCENARIO_FORGOT_PUMP_OFF` (+ arsip `attemptId` saat reset simulasi).
- **Naskah VO / Audio Cue / Subtitle:** `DUB-S04` (`PENDING_OWNER_RECORDING`).
- **Navigasi:** Lanjut ke `S05` setelah 5/5 checklist praktik terpenuhi.
- **Aturan Penilaian:** **4 poin otomatis** (siklus manual + inspeksi `1`, perubahan media manual `1`, skenario petugas pergi `1`, skenario lupa mati `1`).
- **Test Case:** `QA05`, `QA06`, `QA07`, `REG-001`..`REG-005`, `GHS-SUP-004`.

### 6. `S05` — Problem Identification (*Laporan Identifikasi Masalah*)
- **Scene ID:** `S05` | **Judul:** Problem Identification Report (Penutup Misi 1)
- **Tujuan Pembelajaran:** Merumuskan kelemahan pengairan manual berdasarkan bukti praktik dan mengusulkan kebutuhan sistem otomatisasi.
- **Prasyarat:** `readyForS05 === true` (4/4 praktik `S04`). | **Jenis Aktivitas:** Refleksi terstruktur & pelaporan LKPD.
- **Kondisi Awal:** Form kosong (`observationNotes`, 6 opsi kelemahan, `automationProposal`), `M1.reportSubmitted = false`.
- **Objek & Aset:** `#problem-form`, `#weakness-checkboxes`, `#submit-s05-btn`, `#s05-complete-box`, `#goto-s06-btn`.
- **Tindakan Siswa:** Mengisi catatan observasi (≥10 karakter), memilih minimal 2 kelemahan sistem manual, menulis usulan otomatisasi (≥10 karakter), lalu menyimpan laporan.
- **Trigger Interaksi:** Submit `#problem-form` → klik `#goto-s06-btn`.
- **Perubahan World State:** `M1.reportSubmitted = true`, `M1.status = 'REVIEW_REQUIRED'`, `M2.status = 'AVAILABLE'`, laporan tersimpan di `journal.problemReport`.
- **Kemungkinan Kesalahan:** Mengirim catatan `< 10` karakter atau memilih `< 2` kelemahan.
- **Umpan Balik:** `#s05-error` menjelaskan syarat spesifik yang kurang.
- **Acceptance Criteria:** Skor praktik `4/4` dipisah tegas dari `6` poin esai (`REVIEW_REQUIRED`); membuka `S06`.
- **Bukti Dicatat:** `PROBLEM_REPORT_SUBMITTED` + `journal.problemReport`.
- **Naskah VO / Audio Cue / Subtitle:** `DUB-S05` (`PENDING_OWNER_RECORDING`).
- **Navigasi:** Lanjut ke Misi 2 (`S06`) atau buka Engineering Journal.
- **Aturan Penilaian:** **6 poin `REVIEW_REQUIRED`** (tidak pernah otomatis penuh; total Misi 1 = `4 + 6 = 10` poin).
- **Test Case:** `CP03-E2E`, `GHS-SUP-003`.

### 7. `S06` — Design Solution (*Arsitektur Input–Process–Output*)
- **Scene ID:** `S06` | **Judul:** Design Solution — Arsitektur IPO
- **Tujuan Pembelajaran:** Memetakan komponen sistem irigasi pintar ke peran Input, Process, dan Output secara logis dan aman.
- **Prasyarat:** Misi 1 `reportSubmitted = true`. | **Jenis Aktivitas:** Drag & drop / klik-pasangkan kartu ke 3 slot IPO.
- **Kondisi Awal:** 3 slot IPO kosong (`input`, `process`, `output`), 6 kartu komponen (3 tepat + 3 pengecoh fungsional).
- **Objek & Aset:** `#ipo-slot-{input,process,output}`, `#s06-card-bank`, `#btn-validate-s06`, `#goto-s07-btn`.
- **Tindakan Siswa:** Menempatkan Sensor Kapasitif (Input), ESP32 (Process), dan Driver MOSFET + Pompa DC (Output) lalu memeriksa arsitektur.
- **Trigger Interaksi:** Drag/drop atau klik slot + kartu → klik `#btn-validate-s06` → klik `#goto-s07-btn`.
- **Perubahan World State:** `M2.architectureValid = true`, `autoScoreM2 += 4` (`4/20`).
- **Kemungkinan Kesalahan:** Memilih *Pompa DC Langsung ke Pin GPIO*, *Sakelar Manual Saja*, atau *Tangki Air Statis*.
- **Umpan Balik:** Pesan pedagogis spesifik menjelaskan alasan teknis penolakan (mis. batas arus pin GPIO ESP32).
- **Acceptance Criteria:** Menolak seluruh kartu pengecoh; hanya meloloskan pasangan IPO sah.
- **Bukti Dicatat:** `IPO_ARCHITECTURE_VALIDATED` (`actor: STUDENT`).
- **Naskah VO / Audio Cue / Subtitle:** `DUB-S06` (`PENDING_OWNER_RECORDING`).
- **Navigasi:** Lanjut ke `S07` setelah valid.
- **Aturan Penilaian:** **4 poin otomatis** (Misi 2).
- **Test Case:** `QA08`, `cp04_hardware.test.js`, `cp04.test.mjs`.

### 8. `S07` — Engineering Workshop (*Pemilihan Komponen*)
- **Scene ID:** `S07` | **Judul:** Engineering Workshop — Pilih 6 Komponen Wajib
- **Tujuan Pembelajaran:** Menganalisis spesifikasi teknis perangkat keras untuk memilih komponen esensial irigasi IoT tanpa petunjuk jawaban bocor.
- **Prasyarat:** `M2.architectureValid = true`. | **Jenis Aktivitas:** Seleksi komponen berbasis spesifikasi & ikon skematik SVG.
- **Kondisi Awal:** 8 kartu komponen (6 wajib + 2 non-esensial berlabel kategori netral `Pencahayaan` & `Audio`, **bebas kata "distraktor"**), semua tidak terpilih.
- **Objek & Aset:** 8 ikon SVG skematik (`componentIcons.js`), `#s07-inventory-list` (grid 2 kolom), `#btn-validate-s07`, `#goto-s08-btn`.
- **Tindakan Siswa:** Membandingkan spesifikasi dan memilih tepat 6 komponen wajib (Sensor, ESP32, Driver MOSFET, PSU 12V/5V, Pompa DC, Selang Bed A).
- **Trigger Interaksi:** Toggle `[data-inv-id]` → klik `#btn-validate-s07` → klik `#goto-s08-btn`.
- **Perubahan World State:** `M2.inventoryValid = true`, `autoScoreM2 += 2` (`6/20`).
- **Kemungkinan Kesalahan:** Tidak memilih Driver MOSFET atau ikut memilih Lampu RGB / Buzzer Musik.
- **Umpan Balik:** Menjelaskan kewajiban Driver MOSFET atau meminta menghapus komponen non-esensial agar rancangan tepat guna.
- **Acceptance Criteria:** `0` kata `"distraktor"` di UI/kode produksi; 8 ikon SVG terender; grid 2 kolom + tombol CTA muat utuh di `1366×768`.
- **Bukti Dicatat:** `WORKSHOP_INVENTORY_VALIDATED` (`actor: STUDENT`).
- **Naskah VO / Audio Cue / Subtitle:** `DUB-S07` (`PENDING_OWNER_RECORDING`).
- **Navigasi:** Lanjut ke `S08` setelah valid.
- **Aturan Penilaian:** **2 poin otomatis** (bagian dari 5 poin Pemilihan & Pemasangan Misi 2).
- **Test Case:** `QA08`, `cp05_r1_learning.test.js`, `cp05_r1.test.mjs`.

### 9. `S08` — Installation (*Pemasangan Perangkat ke Zona Snap — World State 1*)
- **Scene ID:** `S08` | **Judul:** Installation — Pasang Perangkat (World State 1)
- **Tujuan Pembelajaran:** Menempatkan sensor, kontroler, driver, PSU, pompa, dan selang pada posisi fisik greenhouse yang benar serta memahami akibat salah penempatan.
- **Prasyarat:** `M2.inventoryValid = true`. | **Jenis Aktivitas:** Drag & drop / klik-pasang ke 8 zona snap (6 benar + 2 zona jebakan fungsional).
- **Kondisi Awal:** `placements` kosong, 6 komponen bertanda ikon SVG di tray.
- **Objek & Aset:** Visual 3D pemasangan perangkat pada Bed A & kotak kontrol (`HARDWARE_VIEW`), `#s08-component-tray`, `#s08-snap-zones`, `#btn-validate-s08`, `#goto-s09-btn`.
- **Tindakan Siswa:** Memasang 6 perangkat ke zona yang tepat (Sensor → Zona Akar Bed A; ESP32/MOSFET/PSU → Kotak Kontrol; Pompa → Dudukan Pompa; Selang → Bed A).
- **Trigger Interaksi:** Drag/drop atau klik `[data-hw-comp]` → `[data-snap-zone]` → `#btn-validate-s08` → `#goto-s09-btn`.
- **Perubahan World State:** Transisi ke **World State 1 (`Hardware Installed`)**, `M2.installationValid = true`, `autoScoreM2 += 3` (`9/20`).
- **Kemungkinan Kesalahan:** Menempatkan sensor di `walkway-dry-tile` atau selang ke `hose-target-bed-b`.
- **Umpan Balik:** Zona jebakan ditandai merah (`is-trap-placed`) dan memicu fault fungsional nyata (`SENSOR_OUT_OF_ROOT_ZONE` / `HOSE_WRONG_ZONE`).
- **Acceptance Criteria:** Penempatan salah benar-benar menyebabkan konsekuensi di simulasi; 6/6 tepat membuka `S09`.
- **Bukti Dicatat:** `HARDWARE_PLACED`, `HARDWARE_INSTALLATION_VALIDATED` (`actor: STUDENT`).
- **Naskah VO / Audio Cue / Subtitle:** `DUB-S08` (`PENDING_OWNER_RECORDING`).
- **Navigasi:** Lanjut ke `S09` setelah valid.
- **Aturan Penilaian:** **3 poin otomatis** (Misi 2).
- **Test Case:** `QA08`, `QA09`, `cp04.test.mjs`.

### 10. `S09` — Wiring Station (*Perakitan Kabel Virtual*)
- **Scene ID:** `S09` | **Judul:** Wiring Station — Rangkai Kabel ESP32 + Driver MOSFET
- **Tujuan Pembelajaran:** Merangkai jalur daya (5V/12V/3V3), Common GND, sinyal ADC sensor (`GPIO34`), dan kendali aktuator aman (`GPIO26 → MOSFET → Pompa`).
- **Prasyarat:** `M2.installationValid = true`. | **Jenis Aktivitas:** Perakitan terminal graf kabel SVG interaktif (klik 2 terminal, klik kabel/chip untuk lepas).
- **Kondisi Awal:** `0` kabel terpasang; 5 diagnostik rangkaian belum terpenuhi.
- **Objek & Aset:** Papan wiring SVG (`wiringBoard.js`), `#s09-diag-box`, `#s09-wire-list`, `#btn-clear-wires`, `#btn-validate-s09`, `#goto-s10-btn`.
- **Tindakan Siswa:** Menghubungkan 10 jalur kabel kanonis tanpa hubungan singkat, tanpa pompa langsung ke GPIO, dan tanpa kabel lintas rel ilegal.
- **Trigger Interaksi:** Klik pasangan `.wb-pin[data-terminal]` → `#btn-validate-s09` → `#goto-s10-btn`.
- **Perubahan World State:** `wiring.valid = true`, `wiring.esp32Powered = true`, `wiring.driverAvailable = true`, `M2.wiringValid = true`, `autoScoreM2 += 5` (`14/20`).
- **Kemungkinan Kesalahan:** Pompa langsung ke GPIO (`DIRECT_GPIO_PUMP_FAULT`), short 5V/12V/3V3 ke GND atau antar-rel (`AUD-CP04-01`), salah pin ADC (`GPIO25`), lupa Common GND.
- **Umpan Balik:** Diagnostik langsung menandai `⚠ FAULT AKTIF` dan melarang pompa bekerja sampai kabel diperbaiki.
- **Acceptance Criteria:** Seluruh fault listrik/topologi terdeteksi deterministik; disclaimer edukasi tampil utuh; topologi sah membuka `S10`.
- **Bukti Dicatat:** `WIRE_CONNECTED`, `WIRE_DISCONNECTED`, `WIRING_VALIDATED` (`actor: STUDENT`).
- **Naskah VO / Audio Cue / Subtitle:** `DUB-S09` (`PENDING_OWNER_RECORDING`).
- **Navigasi:** Lanjut ke `S10` setelah valid.
- **Aturan Penilaian:** **5 poin otomatis** (Misi 2).
- **Test Case:** `QA10`, `QA11`, `AUD-CP04-01`.

### 11. `S10` — Hardware Testing (*Kalibrasi Sensor & Uji Aktuator*)
- **Scene ID:** `S10` | **Judul:** Hardware Testing — Kalibrasi Sensor & Uji Pompa Driver
- **Tujuan Pembelajaran:** Mengkalibrasi pembacaan ADC sensor kapasitif (referensi kering vs basah) serta memverifikasi aktuator pompa melalui Driver MOSFET dengan isolasi Bed B.
- **Prasyarat:** `M2.wiringValid = true`. | **Jenis Aktivitas:** Eksperimen kalibrasi 2 titik & uji penyiraman via sinyal virtual `GPIO26`.
- **Kondisi Awal:** `calibration.valid = false`, angka kelembapan menampilkan `Belum Dikalibrasi`, ADC mentah terbaca nyata dari `GPIO34`.
- **Objek & Aset:** Tile ADC/Kalibrasi/Driver/Bed A-B, `#btn-prep-dry-s10`, `#btn-cal-dry`, `#btn-cal-wet`, `#btn-apply-cal`, `#btn-s10-driver-pump`, `#btn-s10-adv-10m`, `#btn-complete-m2`, `#goto-s11-btn`.
- **Tindakan Siswa:** Mengambil referensi ADC kering, menyiram Bed A lewat Driver MOSFET (+10/20 menit) sambil memastikan Bed B tetap terisolasi, mengambil referensi ADC basah (selisih `>= 400`), menyimpan kalibrasi, lalu menyimpan Hardware Report.
- **Trigger Interaksi:** Klik tombol kalibrasi & driver → `#btn-complete-m2` → `#goto-s11-btn`.
- **Perubahan World State:** `calibration.valid = true` (`+3`), `actuatorTestPassed = true` (`+3`), `M2.status = 'PASSED'` (`20/20`), `M3.status = 'AVAILABLE'`.
- **Kemungkinan Kesalahan:** Mengambil referensi kering dan basah pada kondisi yang sama (`span < 400`) atau lupa menguji aliran pompa.
- **Umpan Balik:** `#s10-feedback` menolak kalibrasi berjarak `< 400` ADC; checklist M2 menunjukkan syarat yang belum tuntas.
- **Acceptance Criteria:** ADC turun nyata saat media dibasahi (mis. `2785 → 1776`, span `1009`); Bed B `0` perubahan; `controller.mode` tetap `'NONE'`.
- **Bukti Dicatat:** `CALIBRATION_SAVED`, `HARDWARE_REPORT_GENERATED` + `journal.hardwareReport`.
- **Naskah VO / Audio Cue / Subtitle:** `DUB-S10` (`PENDING_OWNER_RECORDING`).
- **Navigasi:** Lanjut ke Misi 3 (`S11`) atau lihat Hardware Report di Jurnal.
- **Aturan Penilaian:** **6 poin otomatis** (`3` kalibrasi + `3` uji aktuator → total Misi 2 = `20/20`).
- **Test Case:** `QA12`, `QA13`, `QA36`, `cp04.test.mjs`.

### 12. `S11` — Network Configuration (*Konfigurasi Jaringan & Broker Virtual*)
- **Scene ID:** `S11` | **Judul:** Network Configuration — Perangkat & Broker Virtual
- **Tujuan Pembelajaran:** Mengonfigurasi identitas perangkat IoT, jaringan lokal virtual, alamat broker MQTT internal, dan interval pengiriman telemetri.
- **Prasyarat:** Misi 2 `PASSED` (`20/20`). | **Jenis Aktivitas:** Konfigurasi parameter jaringan perangkat.
- **Kondisi Awal:** `network.connected = false`, `broker.connected = false`, form kosong.
- **Objek & Aset:** `#s11-device-id`, `#s11-network-select` (`Greenhouse-Lab`, `Guest-School`, `Offline-Local`), `#s11-broker-url`, `#s11-interval-sec`, `#btn-s11-connect`, `#goto-s12-btn`.
- **Tindakan Siswa:** Mengisi `bed-a`, memilih `Greenhouse-Lab`, mengisi `mqtt://lab-broker` dan interval `2` detik, lalu menghubungkan broker.
- **Trigger Interaksi:** `#btn-s11-connect` → `#goto-s12-btn`.
- **Perubahan World State:** `network.connected = true`, `broker.connected = true`, `M3.networkConfigValid = true`, `autoScoreM3 += 4` (`4/15`).
- **Kemungkinan Kesalahan:** Memilih jaringan tamu/offline, salah Device ID, salah URL broker, atau interval `≠ 2` detik.
- **Umpan Balik:** `#s11-feedback` menolak parameter salah secara spesifik; `S12` tetap terkunci.
- **Acceptance Criteria:** Hanya konfigurasi kanonis yang terhubung ke broker virtual internal (`0` panggilan jaringan luar).
- **Bukti Dicatat:** `NETWORK_CONFIGURED_AND_CONNECTED` (`actor: STUDENT`).
- **Naskah VO / Audio Cue / Subtitle:** `DUB-S11` (`PENDING_OWNER_RECORDING`).
- **Navigasi:** Lanjut ke `S12` setelah valid.
- **Aturan Penilaian:** **4 poin otomatis** (Misi 3).
- **Test Case:** `QA14`, `cp05_iot_mqtt.test.js`, `cp05.test.mjs`.

### 13. `S12` — MQTT Communication (*Publish, Subscribe & Uji Salah Topik*)
- **Scene ID:** `S12` | **Judul:** MQTT Communication — World State 2
- **Tujuan Pembelajaran:** Memahami pola Publish/Subscribe MQTT berbasis topik, payload JSON 7 field interval 2 detik, serta mendiagnosis & memperbaiki kesalahan topik.
- **Prasyarat:** `M3.networkConfigValid = true`. | **Jenis Aktivitas:** Eksperimen komunikasi MQTT + simulasi salah topik dan pemulihan.
- **Kondisi Awal:** **World State 2 (`Connected`)**, `dashboard.active = false`, `telemetry.publishedCount = 0`.
- **Objek & Aset:** Panggung `#s12-s13-iot-stage-overlay` (diagram Publisher → Broker → Monitor + log 4 pesan JSON terbaru + disclaimer), input publish/subscribe topic, `#btn-s12-adv-4s`, `#btn-s12-wrong-topic`, `#btn-s12-toggle-broker`, `#goto-s13-btn`.
- **Tindakan Siswa:** Mengatur publish & subscribe `greenhouse/bed-a/telemetry`, memajukan waktu (`+4 Detik`) untuk mengamati ≥2 paket JSON 2s, menjalankan *Uji Salah Topik* (`bed-b`) dan mengamati `0 Penerima` meski broker terhubung, lalu memperbaiki subscribe kembali ke `greenhouse/bed-a/telemetry` hingga data masuk kembali.
- **Trigger Interaksi:** `#btn-s12-set-pub`, `#btn-s12-set-sub`, `#btn-s12-adv-4s`, `#btn-s12-wrong-topic`, `#goto-s13-btn`.
- **Perubahan World State:** `M3.publishVerified = true` (`+3`), `M3.wrongTopicObservedZeroDelivery = true` → `M3.wrongTopicRecovered = true` (`+3`), `autoScoreM3 = 10/15`.
- **Kemungkinan Kesalahan:** Tidak menjalankan uji salah topik atau tidak memajukan waktu sehingga `0 Penerima` dan pemulihan belum benar-benar diamati di broker.
- **Umpan Balik:** Log broker menampilkan status amber `0 Penerima (Topik tidak cocok) ⚠`; checklist menunjukkan langkah perbaikan yang tersisa.
- **Acceptance Criteria:** Setiap paket di `broker.messages` tepat 7 field kanonis, sequence `+1`, cadence `>= 2s`; snapshot v6 memverifikasi ulang seluruh log broker (`AUD-CP05-01`).
- **Bukti Dicatat:** `MQTT_PUBLISH_TOPIC_SET`, `MQTT_WRONG_TOPIC_SUBSCRIBED`, `MQTT_MONITOR_SUBSCRIBED` + log broker terverifikasi.
- **Naskah VO / Audio Cue / Subtitle:** `DUB-S12` (`PENDING_OWNER_RECORDING`).
- **Navigasi:** Lanjut ke `S13` setelah publish 2s & perbaikan salah topik tuntas.
- **Aturan Penilaian:** **6 poin otomatis** (`3` publish + `3` perbaikan salah topik → `10/15` Misi 3).
- **Test Case:** `QA15`, `QA17`, `QA18`, `AUD-CP05-01`.

### 14. `S13` — Dashboard Builder (*Monitoring Berbasis Broker MQTT*)
- **Scene ID:** `S13` | **Judul:** Dashboard Builder — Provenance Broker
- **Tujuan Pembelajaran:** Membangun dashboard monitoring dari nol (`0/4` widget) dan membuktikan bahwa dashboard menerima data secara eksklusif melalui subscribe broker MQTT.
- **Prasyarat:** `S12` `publishVerified` & `wrongTopicRecovered`. | **Jenis Aktivitas:** Perakitan 4 widget dashboard + konfigurasi subscribe + uji live perubahan pompa.
- **Kondisi Awal:** Dashboard **kosong mutlak (`0/4` widget, `dashboard.active = false`)**, input broker/topik kosong.
- **Objek & Aset:** Grid 4 widget dinamis (`moisture`, `pump`, `connection`, `timestamp`) bertanda provenance `VIRTUAL_MQTT_BROKER`, palet widget `#s13-widget-palette`, kontrol koneksi & pompa driver, `#btn-complete-m3`.
- **Tindakan Siswa:** Menambahkan 4 widget wajib, mengisi `mqtt://lab-broker` dan `greenhouse/bed-a/telemetry`, menghubungkan dashboard, memajukan `+4 Detik` (dan opsional mengubah status pompa driver) untuk memverifikasi ≥2 paket live, lalu menyimpan IoT Report.
- **Trigger Interaksi:** `[data-dash-widget]`, `#btn-s13-connect-dash`, `#btn-s13-toggle-pump`, `#btn-s13-adv-4s`, `#btn-complete-m3`.
- **Perubahan World State:** `M3.dashboardBuiltValid = true` (`+3`), `M3.subscribeVerified = true` (`+2`), `M3.status = 'PASSED'` (`15/15`), `M4.status = 'AVAILABLE'`, `controller.mode` tetap `'NONE'` (CP06 terkunci).
- **Kemungkinan Kesalahan:** Mengisi topik subscribe salah (semua widget menampilkan `Menunggu MQTT…` dengan `0` pesan, membuktikan `QA19`), atau widget kurang dari 4.
- **Umpan Balik:** `#s13-feedback` menampilkan pesan mismatch; tombol `#btn-complete-m3` terkunci hingga 4 widget + ≥2 paket kanonis diterima via broker.
- **Acceptance Criteria:** `QA19` lulus (widget tidak pernah membaca state simulator langsung); IoT Configuration Report tercatat di Jurnal.
- **Bukti Dicatat:** `DASHBOARD_WIDGET_ADDED`, `DASHBOARD_SUBSCRIBED`, `IOT_REPORT_GENERATED` + `journal.iotReport`.
- **Naskah VO / Audio Cue / Subtitle:** `DUB-S13` (`PENDING_OWNER_RECORDING`).
- **Navigasi:** Selesai Misi 3 (Misi 4 `CP06` tetap terkunci menunggu approval gate Owner).
- **Aturan Penilaian:** **5 poin otomatis** (`3` Dashboard Builder + `2` Subscribe → total Misi 3 = `15/15`).
- **Test Case:** `QA16`, `QA19`, `cp05.test.mjs`, `cp05_r1.test.mjs`.

---

## Bagian B — Status Kontrak Scene Lanjutan (`S14`–`S27`, Terkini `CP09` `4d148d5`)

Scene `S14`–`S17` (`CP06`), `S18`–`S22` (`CP07`), serta keseluruhan Vertical Slice Bed A `S00`–`S22` (`CP08`, `506de66`) telah **`APPROVED_CLOSED`** (`2026-12-15 16:13 WIB`). Produksi Aset Final `CP09` (`4d148d5`, `app v0.9.0`: 4 ekspresi Pembina, Plakat OLED 3D + beku FX, 4 backdrop stasiun & Meja Kerja `S07`, `27/27` WebP tertanam) telah lulus verifikasi Builder (`AGY PASS`) dan menunggu Audit Independen Codex serta Gate Owner `CP09`, sedangkan `S23`–`S27` (`CP11`–`CP12`) tetap **`LOCKED`** sesuai Scope Lock.

| Scene ID | Judul | Misi / CP | Target World State | Bobot | Cue VO | Status (`4d148d5`) |
|---|---|---|---|---:|---|---|
| `S14` | Algorithm Design (Flowchart Builder & Histeresis) | M4 / `CP06` | State 2 → 3 | 6 | `DUB-S14` | **`ACTIVE & APPROVED_CLOSED` (`CP06` & `CP08`; `CP09` Regresi PASS)** |
| `S15` | OOP Learning (`SoilSensor`, `WaterPump`, `IrrigationController`) | M4 / `CP06` | State 2 → 3 | 4 (+4 `T01`–`T04`) | `DUB-S15` | **`ACTIVE & APPROVED_CLOSED` (`CP06` & `CP08`; `CP09` Regresi PASS)** |
| `S16` | Coding Station (Sandbox Terisolasi + Test Runner `T01`–`T10`) | M4 / `CP06` | State 2 → 3 | 16 | `DUB-S16` | **`ACTIVE & APPROVED_CLOSED` (`CP06` & `CP08`; `CP09` Regresi PASS)** |
| `S17` | System Integration (Aktivasi Mode `AUTO` oleh Kode Siswa) | M4 / `CP06` | **State 3 (Automated)** | 4 | `DUB-S17` | **`ACTIVE & APPROVED_CLOSED` (`CP06` & `CP08`; `CP09` Plakat OLED 3D PASS)** |
| `S18` | Normal Operation Baseline & Perbandingan Fluktuasi Histeresis | M5 / `CP07` | State 3 | Prasyarat S19 | `DUB-S18` | **`ACTIVE & APPROVED_CLOSED` (`CP07` & `CP08`; `CP09` Regresi PASS)** |
| `S19` | Network Failure (Telemetri Stale > 6s & Kontrol Lokal AUTO) | M5 / `CP07` | State 3 | 5 | `DUB-S19` | **`ACTIVE & APPROVED_CLOSED` (`CP07` & `CP08`; `CP09` Regresi PASS)** |
| `S20` | Sensor Failure (Startup Protection & Timeout 10s Pompa OFF) | M5 / `CP07` | State 3 | 4 (+3 patch `F01`–`F04`) | `DUB-S20` | **`ACTIVE & APPROVED_CLOSED` (`CP07` & `CP08`; `CP09` Regresi PASS)** |
| `S21` | Debugging Station (`FAILED → DIAGNOSIS → REVISION → RETEST → PASSED` + `F01`–`F06` & Fault Latch) | M5 / `CP07` | State 3 → 4 | 10 (termasuk `F01`–`F06` & latch) | `DUB-S21` | **`ACTIVE & APPROVED_CLOSED` (`CP07` & `CP08`; `CP09` Regresi PASS)** |
| `S22` | Final Commissioning 12 Indikator Aktual & Sertifikat Internal | M5 / `CP07` | **State 4 (Reliable)** | 1 (total M5 = 20) | `DUB-S22` | **`ACTIVE & APPROVED_CLOSED` (`CP07` & `CP08`; `CP09` Backdrop & Pembina PASS)** |
| `S23` | Evaluation (Perbandingan Manual vs Otomatis dari Data Aktual Siswa) | M6 / `CP11` | State 4/5 | 3* | `DUB-S23` | **`LOCKED`** (`CP11`) |
| `S24` | Scalability — Bed B Expansion (Reuse Class OOP) | **Wajib** (`CP12`, `CNF-001 RESOLVED 2026-12-15`) | **State 5 (Scalable)** | —* | `DUB-S24` | **`LOCKED`** (Wajib di `CP12`) |
| `S25` | Engineering Report Export (PDF / HTML / JSON Offline) | M6 / `CP11` | State 4/5 | 2* | `DUB-S25` | **`LOCKED`** (`CP11`) |
| `S26` | Ringkasan Pembelajaran & Refleksi Siswa | M6 / `CP11` | State 4/5 | — | `DUB-S26` | **`LOCKED`** (`CP11`) |
| `S27` | Penutup, Kredit, Daftar Pustaka & Reset Sesi Aman | M6 / `CP11` | Reset → State 0 | — | `DUB-S27` | **`LOCKED`** (`CP11`) |

*\*Alokasi kuis akhir (`§52`) menunggu keputusan Owner di `CP11`; status Bed B (`S24` / `CP12`) telah ditetapkan **WAJIB** dalam Final Goal oleh Owner pada `2026-12-15 22:28 WIB`.*
