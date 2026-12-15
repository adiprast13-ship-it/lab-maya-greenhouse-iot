# Contoh Engineering Journal Lengkap — Vertical Slice Bed A (`S00`–`S22`)

> **Diekstrak langsung dari sesi browser produksi (`Smart_Greenhouse_IoT_Premium_Offline`) tanpa shortcut developer atau manipulasi data.**

- **Identitas Peserta:** Raka Pratama (Siswa Uji Bed A)
- **Schema Snapshot:** `v9`
- **World State Akhir:** State 4 (State 4 — Reliable Smart Greenhouse)
- **Skor Otomatis Aktif (M1–M5):** M1 `10/10`, M2 `20/20`, M3 `15/15`, M4 `30/30`, M5 `20/20` → **Total `95/95`** (M6: `LOCKED`)
- **Total Entri Audit Trail Jurnal:** 116 peristiwa kronologis

## Ringkasan 5 Laporan Misi Tercatat

1. **Misi 1 — Problem Identification Report (S05):** Skor `10/10`, Observasi: 3, Kelemahan: 2, Usulan Otomatisasi: 3.
2. **Misi 2 — Hardware Installation Report (S10):** Skor `20/20`, Kalibrasi ADC Kering `2864` / Basah `1855` (rentang `1009`), Wiring `10` jalur valid.
3. **Misi 3 — IoT & MQTT Configuration Report (S13):** Skor `15/15`, Device `bed-a`, Broker `mqtt://lab-broker` (`2s`), Topik `greenhouse/bed-a/telemetry`, Wrong-Topic Recovery: `true`.
4. **Misi 4 — Automation & OOP Report (S17):** Skor `30/30`, Uji `T01–T10`: `10/10`, Mode `STUDENT_OOP_AUTO`, Evaluasi Kode Nyata: `6` siklus.
5. **Misi 5 — Debugging Report & Internal Commissioning Certificate (S22):** Skor `20/20`, Fluktuasi `4` vs `2` transisi, Network Stale & Local AUTO: `true`, Timeout `10s` + Patch `6/6` + Fault Latch Confirmed: `true`, Checklist `12/12 Lulus`.

## Jejak Audit Peristiwa Kronologis (Seluruh Perjalanan S00–S22)

| # | Jam Virtual | Scene | Aktor | Attempt | Event | Ringkasan |
|---:|---:|---|---|---:|---|---|
| 1 | t=0s | `S01` | STUDENT | #1 | `SESSION_START` | Siswa membuka Lab Maya dari halaman sampul. |
| 2 | t=0s | `S02` | STUDENT | #1 | `IDENTITY_SAVED` | Identitas sesi lokal dicatat: Raka Pratama (Siswa Uji Bed A) |
| 3 | t=0s | `S02` | STUDENT | #1 | `MATERI_COMPLETED` | Siswa menyelesaikan seluruh 18 modul Materi Pengantar Smart Greenhouse IoT (MAT-01..MAT-18). |
| 4 | t=0s | `S03` | STUDENT | #1 | `BRIEFING_ACCEPTED` | Siswa menuntaskan Materi Pengantar dan menerima peran Junior IoT Engineer untuk Misi 1. |
| 5 | t=0s | `S03` | STUDENT | #1 | `ENTER_GREENHOUSE` | Pintu greenhouse dibuka; siswa masuk ke State 0 Konvensional. |
| 6 | t=0s | `S03` | STUDENT | #1 | `INSPECT_STATE0` | Siswa mengamati zona konvensional: bedA |
| 7 | t=0s | `S03` | STUDENT | #1 | `INSPECT_STATE0` | Siswa mengamati zona konvensional: tank |
| 8 | t=0s | `S03` | STUDENT | #1 | `INSPECT_STATE0` | Siswa mengamati zona konvensional: pumpStation |
| 9 | t=0s | `S04` | STUDENT | #1 (arsip) | `START_MANUAL_IRRIGATION` | Masuk S04: Praktik penyiraman manual. |
| 10 | t=0s | `S04` | STUDENT | #1 (arsip) | `INSPECT_MEDIA_VISUAL` | Inspeksi visual Bed A oleh siswa: Kering |
| 11 | t=15s | `S04` | STUDENT | #1 (arsip) | `MANUAL_PUMP_ON` | Siswa menyalakan sakelar pompa manual (ON). |
| 12 | t=615s | `S04` | STUDENT | #1 (arsip) | `MANUAL_PUMP_OFF` | Siswa mematikan sakelar pompa manual (OFF). |
| 13 | t=0s | `S04` | SYSTEM | #2 | `SIM_RESET` | Simulasi & progres praktik S04 direset ke Percobaan #2 (evidence aktif & skor dibersihkan; riwayat Percobaan #1 tetap disimpan sebagai arsip audit dan tidak dihitung ulang). |
| 14 | t=0s | `S04` | STUDENT | #2 | `INSPECT_MEDIA_VISUAL` | Inspeksi visual Bed A oleh siswa: Kering |
| 15 | t=15s | `S04` | STUDENT | #2 | `MANUAL_PUMP_ON` | Siswa menyalakan sakelar pompa manual (ON). |
| 16 | t=615s | `S04` | STUDENT | #2 | `MANUAL_PUMP_OFF` | Siswa mematikan sakelar pompa manual (OFF). |
| 17 | t=15015s | `S04` | SIMULATOR_SCENARIO | #2 | `SCENARIO_NO_ATTENDANT` | [Skenario Simulator] Petugas meninggalkan greenhouse 4 jam (pompa OFF) → kondisi media menjadi: Kering. |
| 18 | t=17730s | `S04` | SIMULATOR_SCENARIO | #2 | `SCENARIO_FORGOT_PUMP_OFF` | [Skenario Simulator] Pompa lupa dimatikan 45 menit (pompa ON otomatis) → kondisi media menjadi: Terlalu Basah. |
| 19 | t=17745s | `S05` | STUDENT | #2 | `ENTER_S05_PROBLEM_ID` | Seluruh praktik manual & skenario S04 tuntas; masuk S05 Identifikasi Masalah. |
| 20 | t=17745s | `S05` | STUDENT | #2 | `PROBLEM_REPORT_SUBMITTED` | Problem Identification Report Misi 1 lulus verifikasi otomatis (10/10). |
| 21 | t=17745s | `S06` | STUDENT | #2 | `ENTER_S06_DESIGN` | Masuk Misi 2 (S06): Merancang arsitektur Input-Process-Output. |
| 22 | t=17745s | `S06` | STUDENT | #2 | `IPO_SLOT_ASSIGNED` | Slot INPUT diisi: Sensor Kelembapan Kapasitif. |
| 23 | t=17745s | `S06` | STUDENT | #2 | `IPO_SLOT_ASSIGNED` | Slot PROCESS diisi: Mikrokontroler ESP32. |
| 24 | t=17745s | `S06` | STUDENT | #2 | `IPO_SLOT_ASSIGNED` | Slot OUTPUT diisi: Driver MOSFET + Pompa Air DC. |
| 25 | t=17745s | `S07` | STUDENT | #2 | `ENTER_S07_WORKSHOP` | Masuk S07 Engineering Workshop: Memilih komponen perangkat virtual. |
| 26 | t=17745s | `S08` | STUDENT | #2 | `ENTER_S08_INSTALLATION` | Masuk S08 Installation: Memasang komponen ke zona snap greenhouse. |
| 27 | t=17745s | `S08` | STUDENT | #2 | `HARDWARE_MISPLACED` | Siswa memasang sensor pada zona Lantai Lorong Kering (Luar Zona Akar) (posisi salah — menimbulkan konsekuensi fungsional). |
| 28 | t=17745s | `S08` | STUDENT | #2 | `HARDWARE_MISPLACED` | Siswa memasang hose pada zona Jalur Selang → Bed B (Zona Salah) (posisi salah — menimbulkan konsekuensi fungsional). |
| 29 | t=17745s | `S08` | STUDENT | #2 | `INSTALLATION_VALIDATION_FAILED` | Instalasi gagal: Konsekuensi Fungsional: Sensor dipasang di luar zona akar Bed A! Pembacaan sensor akan mentok kering dan tidak merespons penyiraman Bed A. |
| 30 | t=17745s | `S08` | STUDENT | #2 | `HARDWARE_PLACED` | Siswa memasang sensor pada zona Zona Akar Bed A (Tanah Melon). |
| 31 | t=17745s | `S08` | STUDENT | #2 | `HARDWARE_PLACED` | Siswa memasang esp32 pada zona Kotak Kontrol — Slot Mikrokontroler. |
| 32 | t=17745s | `S08` | STUDENT | #2 | `HARDWARE_PLACED` | Siswa memasang mosfet pada zona Kotak Kontrol — Slot Driver Daya. |
| 33 | t=17745s | `S08` | STUDENT | #2 | `HARDWARE_PLACED` | Siswa memasang psu pada zona Kotak Kontrol — Slot Power Supply. |
| 34 | t=17745s | `S08` | STUDENT | #2 | `HARDWARE_PLACED` | Siswa memasang pump pada zona Dudukan Pompa Stasiun Air. |
| 35 | t=17745s | `S08` | STUDENT | #2 | `HARDWARE_PLACED` | Siswa memasang hose pada zona Jalur Selang → Bed A (Target Utama). |
| 36 | t=17745s | `S08` | STUDENT | #2 | `INSTALLATION_VALIDATED` | Seluruh 6 perangkat virtual terpasang pada posisi valid (World State 1). |
| 37 | t=17745s | `S08` | STUDENT | #2 | `INSTALLATION_VALIDATED` | Seluruh 6 perangkat virtual terpasang pada posisi valid (World State 1). |
| 38 | t=17745s | `S09` | STUDENT | #2 | `ENTER_S09_WIRING` | Masuk S09 Wiring Station: Merangkai kabel terminal ESP32, Sensor, MOSFET, PSU, & Pompa. |
| 39 | t=17745s | `S09` | STUDENT | #2 | `WIRING_FAULT_DETECTED` | Kabel tersambung: esp32:GPIO26 ↔ pump:PUMP+ [FAULT: DIRECT_GPIO_OVERCURRENT]. |
| 40 | t=17745s | `S09` | STUDENT | #2 | `WIRING_VALIDATION_FAILED` | Validasi wiring gagal: PROTEKSI OVERCURRENT: Pompa air DC dicoba dihubungkan langsung ke pin GPIO ESP32! Pompa diblokir — wajib lewat Driver MOSFET. |
| 41 | t=17745s | `S09` | STUDENT | #2 | `WIRES_CLEARED` | Seluruh kabel wiring dibersihkan oleh siswa. |
| 42 | t=17745s | `S09` | STUDENT | #2 | `WIRE_CONNECTED` | Kabel tersambung: esp32:VIN ↔ psu:5V. |
| 43 | t=17745s | `S09` | STUDENT | #2 | `WIRE_CONNECTED` | Kabel tersambung: esp32:GND ↔ psu:GND. |
| 44 | t=17745s | `S09` | STUDENT | #2 | `WIRE_CONNECTED` | Kabel tersambung: esp32:3V3 ↔ sensor:VCC. |
| 45 | t=17745s | `S09` | STUDENT | #2 | `WIRE_CONNECTED` | Kabel tersambung: esp32:GND ↔ sensor:GND. |
| 46 | t=17745s | `S09` | STUDENT | #2 | `WIRE_CONNECTED` | Kabel tersambung: esp32:GPIO34 ↔ sensor:AOUT. |
| 47 | t=17745s | `S09` | STUDENT | #2 | `WIRE_CONNECTED` | Kabel tersambung: esp32:GPIO26 ↔ mosfet:IN. |
| 48 | t=17745s | `S09` | STUDENT | #2 | `WIRE_CONNECTED` | Kabel tersambung: mosfet:GND ↔ psu:GND. |
| 49 | t=17745s | `S09` | STUDENT | #2 | `WIRE_CONNECTED` | Kabel tersambung: mosfet:V+ ↔ psu:12V. |
| 50 | t=17745s | `S09` | STUDENT | #2 | `WIRE_CONNECTED` | Kabel tersambung: mosfet:OUT+ ↔ pump:PUMP+. |
| 51 | t=17745s | `S09` | STUDENT | #2 | `WIRE_CONNECTED` | Kabel tersambung: mosfet:OUT- ↔ pump:PUMP-. |
| 52 | t=17745s | `S09` | STUDENT | #2 | `WIRING_VALIDATED` | Topologi rangkaian valid (10 kabel; GPIO34 ADC, GPIO26→MOSFET, Common GND). |
| 53 | t=17745s | `S09` | STUDENT | #2 | `WIRING_VALIDATED` | Topologi rangkaian valid (10 kabel; GPIO34 ADC, GPIO26→MOSFET, Common GND). |
| 54 | t=17745s | `S10` | STUDENT | #2 | `ENTER_S10_HARDWARE_TEST` | Masuk S10 Hardware Testing: Kalibrasi sensor kapasitif & uji pompa via Driver MOSFET. |
| 55 | t=17745s | `S10` | STUDENT | #2 | `PREPARE_DRY_SAMPLE` | Siswa menyiapkan kondisi media kering Bed A untuk referensi kalibrasi kering. |
| 56 | t=17745s | `S10` | STUDENT | #2 | `CALIBRATION_DRY_CAPTURED` | Referensi ADC Kering diambil: 2864. |
| 57 | t=17745s | `S10` | STUDENT | #2 | `VIRTUAL_DRIVER_PUMP_ON` | Siswa mengirim sinyal HIGH ke GPIO26 → Driver MOSFET aktif (aliran: FLOWING). |
| 58 | t=18945s | `S10` | STUDENT | #2 | `VIRTUAL_DRIVER_PUMP_OFF` | Siswa mengirim sinyal LOW ke GPIO26 → Driver MOSFET memutus pompa. |
| 59 | t=18945s | `S10` | STUDENT | #2 | `CALIBRATION_WET_CAPTURED` | Referensi ADC Basah diambil: 1855. |
| 60 | t=18945s | `S10` | STUDENT | #2 | `CALIBRATION_APPLIED` | Kalibrasi valid (ADC Kering=2864, ADC Basah=1855, rentang=1009). |
| 61 | t=18945s | `S10` | STUDENT | #2 | `HARDWARE_REPORT_GENERATED` | Hardware Installation Report & Wiring Diagram Misi 2 selesai (20/20). Misi 3 (CP05) siap dibuka pada tahap berikutnya. |
| 62 | t=18945s | `S11` | STUDENT | #2 | `ENTER_S11_NETWORK` | Masuk Misi 3 (S11): Konfigurasi perangkat ESP32, jaringan virtual, dan broker MQTT. |
| 63 | t=18945s | `S11` | STUDENT | #2 | `NETWORK_CONFIG_FAILED` | Koneksi gagal: Jaringan "Guest-School" tidak dapat menjangkau broker lokal. Pilih "Greenhouse-Lab". |
| 64 | t=18945s | `S11` | STUDENT | #2 | `DEVICE_BROKER_CONNECTED` | Perangkat "bed-a" terhubung ke jaringan Greenhouse-Lab dan broker virtual mqtt://lab-broker (interval 2s). |
| 65 | t=18945s | `S12` | STUDENT | #2 | `ENTER_S12_MQTT` | Masuk S12 MQTT Communication (World State 2): Atur publish/subscribe topic & uji skenario salah topik. |
| 66 | t=18945s | `S12` | STUDENT | #2 | `MQTT_PUBLISH_TOPIC_SET` | Siswa mengatur publish topic perangkat: greenhouse/bed-a/telemetry |
| 67 | t=18945s | `S12` | STUDENT | #2 | `MQTT_MONITOR_SUBSCRIBED` | Subscriber monitor berlangganan topik: greenhouse/bed-a/telemetry |
| 68 | t=18949s | `S12` | STUDENT | #2 | `MQTT_WRONG_TOPIC_SUBSCRIBED` | Subscriber monitor berlangganan topik salah (greenhouse/bed-b/telemetry ≠ greenhouse/bed-a/telemetry) — broker terhubung namun pesan tidak akan diterima. |
| 69 | t=18953s | `S12` | STUDENT | #2 | `MQTT_MONITOR_SUBSCRIBED` | Subscriber monitor berlangganan topik: greenhouse/bed-a/telemetry |
| 70 | t=18957s | `S13` | STUDENT | #2 | `ENTER_S13_DASHBOARD` | Masuk S13 Dashboard Builder: Susun 4 widget pada dashboard kosong & hubungkan melalui subscribe MQTT. |
| 71 | t=18957s | `S13` | STUDENT | #2 | `DASHBOARD_WIDGET_ADDED` | Widget dashboard moisture ditambahkan (total 1/4). |
| 72 | t=18957s | `S13` | STUDENT | #2 | `DASHBOARD_WIDGET_ADDED` | Widget dashboard pump ditambahkan (total 2/4). |
| 73 | t=18957s | `S13` | STUDENT | #2 | `DASHBOARD_WIDGET_ADDED` | Widget dashboard connection ditambahkan (total 3/4). |
| 74 | t=18957s | `S13` | STUDENT | #2 | `DASHBOARD_WIDGET_ADDED` | Widget dashboard timestamp ditambahkan (total 4/4). |
| 75 | t=18957s | `S13` | STUDENT | #2 | `DASHBOARD_SUBSCRIBED` | Dashboard terhubung ke mqtt://lab-broker dan subscribe ke topik: greenhouse/bed-b/telemetry (topik tidak cocok dengan publish topic!). |
| 76 | t=18961s | `S13` | STUDENT | #2 | `DASHBOARD_SUBSCRIBED` | Dashboard terhubung ke mqtt://lab-broker dan subscribe ke topik: greenhouse/bed-a/telemetry. |
| 77 | t=18965s | `S13` | STUDENT | #2 | `IOT_REPORT_GENERATED` | IoT Configuration Report & MQTT Communication Log Misi 3 selesai (15/15). Misi 4 (CP06 — Algorithm & OOP Runtime) kini terbuka. |
| 78 | t=18965s | `S14` | STUDENT | #2 | `ENTER_S14_ALGORITHM` | Masuk Misi 4 (S14): Menyusun Flowchart Algoritma Histeresis. |
| 79 | t=18965s | `S14` | STUDENT | #2 | `FLOWCHART_VALIDATED` | Flowchart terverifikasi penuh (10/10 uji batas & histeresis lulus). Siap lanjut ke S15 OOP Learning! |
| 80 | t=18965s | `S15` | STUDENT | #2 | `ENTER_S15_OOP` | Flowchart S14 lulus; masuk S15 OOP Learning (3 Class Perangkat). |
| 81 | t=18965s | `S15` | STUDENT | #2 | `OOP_MAPPING_VALIDATED` | Pemetaan OOP terverifikasi (6/6). Kamu siap menulis 3 class nyata di Coding Station (S16)! |
| 82 | t=18965s | `S16` | STUDENT | #2 | `ENTER_S16_CODING` | Pemetaan OOP S15 lulus; masuk S16 Coding Station (Sandbox Terisolasi). |
| 83 | t=18965s | `S16` | STUDENT | #2 | `CODE_TESTS_FAILED` | Revisi #1: 3/10 uji lulus. |
| 84 | t=18965s | `S16` | STUDENT | #2 | `CODE_TESTS_FAILED` | Revisi #2: 0/10 uji lulus (SyntaxError). |
| 85 | t=18965s | `S16` | STUDENT | #2 | `CODE_RUN_TIMEOUT` | Revisi #3: 0/10 uji lulus (TimeoutError). |
| 86 | t=18965s | `S16` | STUDENT | #2 | `CODE_TESTS_PASSED` | Revisi #4: Seluruh 10/10 uji T01–T10 LULUS (154 ms). Mode AUTO S17 kini terbuka! |
| 87 | t=18965s | `S17` | STUDENT | #2 | `ENTER_S17_INTEGRATION` | 10/10 uji T01–T10 lulus; masuk S17 System Integration (Mode AUTO). |
| 88 | t=18965s | `S17` | STUDENT | #2 | `S17_PREPARE_DRY_MEDIA` | Kondisi Bed A disiapkan kering (26%) untuk menguji respons otomatis program siswa. |
| 89 | t=18965s | `S17` | STUDENT | #2 | `AUTO_MODE_ACTIVATED` | Mode AUTO (Program OOP Siswa) aktif pada ESP32 virtual Bed A — World State meningkat ke State 3 (Automated). |
| 90 | t=18965s | `S17` | STUDENT | #2 | `AUTO_PUMP_ON` | [Program Siswa AUTO] Kelembapan 12% (batas 35–45%) → Pompa ON (flow: FLOWING). |
| 91 | t=19565s | `S17` | STUDENT | #2 | `AUTO_PUMP_OFF` | [Program Siswa AUTO] Kelembapan 62% (batas 35–45%) → Pompa OFF (flow: PUMP_OFF). |
| 92 | t=20165s | `S17` | STUDENT | #2 | `AUTOMATION_REPORT_GENERATED` | Automation & OOP Report Misi 4 selesai (30/30) — World State 3 (Automated). Misi 5 (Fault & Debugging) kini terbuka. |
| 93 | t=20165s | `S18` | STUDENT | #2 | `ENTER_S18_NORMAL_OP` | Masuk S18 Normal Operation: Rekam baseline operasi otomatis & uji kestabilan fluktuasi. |
| 94 | t=20165s | `S18` | STUDENT | #2 | `S18_BASELINE_RECORDED` | Baseline operasi normal dicatat: kelembapan 59%, pompa OFF, tangki 80.2%, MQTT seq #610. |
| 95 | t=20165s | `S18` | STUDENT | #2 | `S18_FLUCTUATION_COMPARED` | Uji fluktuasi [34, 36, 34, 36, 46]: 1 ambang = 4 transisi pompa vs Histeresis program siswa = 2 transisi. |
| 96 | t=20165s | `S18` | STUDENT | #2 | `S18_FLUCTUATION_ANALYSIS_PASSED` | Analisis perbandingan kendali 1 ambang vs histeresis terverifikasi. |
| 97 | t=20165s | `S19` | STUDENT | #2 | `ENTER_S19_NETWORK_FAULT` | Masuk S19 Network Failure: Uji ketahanan kontrol lokal & deteksi dashboard stale > 6 detik. |
| 98 | t=20165s | `S19` | STUDENT | #2 | `FAULT_NETWORK_INJECTED` | Gangguan jaringan diinjeksi: koneksi MQTT terputus. Kontrol lokal Bed A tetap aktif; amati dashboard menjadi STALE (> 6 detik). |
| 99 | t=20172s | `S19` | SYSTEM | #2 | `DASHBOARD_STALE_DETECTED` | Dashboard menandai DATA LAMA (STALE 7 dtk > 6 dtk) karena jaringan MQTT terputus. |
| 100 | t=20173s | `S19` | STUDENT | #2 | `LOCAL_AUTO_DURING_NET_FAULT` | Kontrol lokal tetap berjalan saat MQTT offline: kelembapan 10% → Pompa ON. |
| 101 | t=20173s | `S19` | STUDENT | #2 | `AUTO_PUMP_ON` | [Program Siswa AUTO] Kelembapan 10% (batas 35–45%) → Pompa ON (flow: FLOWING). |
| 102 | t=20173s | `S19` | STUDENT | #2 | `FAULT_NETWORK_RECONNECT_TRIGGERED` | Koneksi MQTT dipulihkan — majukan waktu simulasi (>= 2–4 detik) untuk memverifikasi telemetri segar kembali diterima dashboard. |
| 103 | t=20174s | `S19` | STUDENT | #2 | `NETWORK_FAULT_RECOVERED` | Koneksi MQTT pulih & dashboard menerima telemetri segar (seq #611) — status STALE dibersihkan. |
| 104 | t=20177s | `S20` | STUDENT | #2 | `ENTER_S20_SENSOR_FAULT` | Masuk S20 Sensor Failure: Uji startup protection & hentikan sampel sensor saat pompa ON. |
| 105 | t=20177s | `S20` | STUDENT | #2 | `S20_STARTUP_PROTECTION_VERIFIED` | Uji startup protection lulus: sebelum sampel valid pertama (sampledAt === null), pompa tetap OFF. |
| 106 | t=20177s | `S20` | STUDENT | #2 | `FAULT_SENSOR_INJECTED` | Gangguan sensor diinjeksi saat pompa ON (sampel valid terakhir t=20177s). Majukan waktu hingga >= 10 detik untuk mengamati SENSOR_TIMEOUT. |
| 107 | t=20187s | `S20` | SYSTEM | #2 | `SENSOR_TIMEOUT` | SENSOR_TIMEOUT terpicu tepat pada umur sampel 10 detik (>= 10 detik): pompa diputus aman (OFF) & fault latch terkunci sampai perbaikan & konfirmasi siswa. |
| 108 | t=20187s | `S20` | STUDENT | #2 | `S20_TIMEOUT_FAILED` | FAILED: Program v1 belum menangani timeout sensor 10 detik & fault latch (pada t=10s pompa versi v1 masih ingin ON). Lanjut ke S21 Debugging Station. |
| 109 | t=20187s | `S21` | STUDENT | #2 | `ENTER_S21_DEBUGGING` | Masuk S21 Debugging Station: Lakukan DIAGNOSIS -> REVISION -> RETEST -> PASSED & uji fault latch. |
| 110 | t=20187s | `S21` | STUDENT | #2 | `S21_DIAGNOSIS_VERIFIED` | DIAGNOSIS: Seluruh 3/3 akar masalah (timeout 10 detik, startup protection, & fault latch) teridentifikasi tepat. |
| 111 | t=20187s | `S21` | STUDENT | #2 | `S21_CODE_REVISION_SAVED` | REVISION v5: +29/-6 baris perubahan kode disimpan untuk retest. |
| 112 | t=20187s | `S21` | STUDENT | #2 | `S21_RETEST_PASSED` | RETEST → PASSED: Kode revisi v5 lulus 6/6 uji keandalan F01–F06 & 10/10 regresi T01–T10! |
| 113 | t=20187s | `S21` | STUDENT | #2 | `S21_SENSOR_RESTORED_STILL_LATCHED` | Sensor tersambung kembali (sampel valid 12%), namun pompa tetap TERKUNCI OFF (Fault Latch aktif) hingga dikonfirmasi siswa. |
| 114 | t=20187s | `S21` | STUDENT | #2 | `S21_FAULT_LATCH_CONFIRMED_RECOVERED` | Operator mengonfirmasi pemulihan setelah sensor kembali valid: Fault Latch dibuka dan pengendali otomatis siap beroperasi normal. |
| 115 | t=20187s | `S22` | STUDENT | #2 | `ENTER_S22_COMMISSIONING` | Masuk S22 Final Commissioning: Verifikasi 12 indikator keandalan sistem aktual. |
| 116 | t=20187s | `S22` | STUDENT | #2 | `FINAL_COMMISSIONING_PASSED` | Final Commissioning S22 LULUS (12/12, Skor Misi 5: 20/20) — World State 4 (Reliable Smart Greenhouse). Misi 6 tetap terkunci menunggu persetujuan tahap evaluasi akhir. |
