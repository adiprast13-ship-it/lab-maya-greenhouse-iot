# Audio & Voice-Over Cue Register (`GHS-001`)

- **Mandat Acuan:** `GHS-SUP-005` Bab XII §45–§49 (`Audio dan Voice-Over`) & `CNF-003`
- **Tanggal:** `2026-12-13` (WIB)
- **Kebijakan Ketat Suara (§47):**
  - Dubbing final **WAJIB menggunakan rekaman suara asli Owner (Nur Kodrad Adi Prastowo)** pada `CP10`.
  - **DILARANG** menggunakan TTS atau AI voice clone sebagai dubbing final.
  - Status seluruh **34 cue** narasi (`S00` + `S01` + `S02-M1..M6` [6] + `S03-LOBBY` + `S03..S27` [25]) saat ini tercatat jujur sebagai **`PENDING_OWNER_RECORDING` (`0/34` rekaman)**; **20 cue aktif** telah terdaftar di `app/src/core/audio/voiceOverCatalog.js` (`18` tampil di UI `S02-M1..M6`, `S03_LOBBY`, `S03`–`S13`, dan `2` siap untuk `S00`/`S01`).
  - Status CP10 tetap **`LOCKED`** (dan kelak `BLOCKED`/`PARTIAL` apabila rekaman Owner belum tersedia; dilarang menyatakan PASS sebelum rekaman asli Owner terintegrasi & diuji).

---

## 1. Kanal Audio & Aturan Eksekusi (`§49`)

| Kanal | Fungsi | Aturan Ducking | Aturan Transisi Scene | Kontrol Pengguna |
|---|---|---|---|---|
| **Voice-Over (`vo`)** | Narasi pengantar materi & instruksi praktik (Suara Asli Owner) | Prioritas tertinggi (`P1`) — men-duck ambience/musik `-12 dB` saat aktif | Hentikan cue sebelumnya segera saat berpindah scene/modul (nol tumpang tindih) | Ulangi Narasi, Lewati Narasi, Toggle Subtitel (`Narasi`), Mute |
| **Sound Effects (`sfx`)** | Umpan balik klik, sakelar pompa, aliran air, pasang kabel, alert fault | Prioritas `P2` (pendek, non-blocking) | Hentikan loop aliran air bila pompa OFF / simulasi dijeda / pindah scene | Mute & Volume SFX |
| **Ambience (`amb`)** | Suasana lembut greenhouse pagi/siang (opsional sangat halus) | Prioritas `P3` (otomatis ducking saat VO berbunyi) | Fade out halus saat keluar workspace atau mute aktif | Toggle Suara (`Suara: Mati/Nyala`) |

---

## 2. Register 34 Cue Voice-Over (`DUB-S00` s.d. `DUB-S27`, termasuk `S02-M1..M6` & `S03-LOBBY`)

| Cue ID | Scene / Subscene | Trigger | Nama File Target (`CP10`) | Durasi Aktual | Replay | Skip | Stop on Leave | Prioritas | Status Saat Ini |
|---|---|---|---|---|---|---|---|---|---|
| `DUB-S00` | `S00` | Masuk Cover | `vo_dub_s00_cover.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Subtitel siap) |
| `DUB-S01` | `S01` | Masuk Identitas | `vo_dub_s01_identity.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Subtitel siap) |
| `DUB-S02-M1` | `S02` / `S02-M1` | Buka Modul Materi 1 | `vo_dub_s02_m1_konvensional.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Subtitel aktif UI) |
| `DUB-S02-M2` | `S02` / `S02-M2` | Buka Modul Materi 2 | `vo_dub_s02_m2_ipo.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Subtitel aktif UI) |
| `DUB-S02-M3` | `S02` / `S02-M3` | Buka Modul Materi 3 | `vo_dub_s02_m3_hardware.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Subtitel aktif UI) |
| `DUB-S02-M4` | `S02` / `S02-M4` | Buka Modul Materi 4 | `vo_dub_s02_m4_mqtt.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Subtitel aktif UI) |
| `DUB-S02-M5` | `S02` / `S02-M5` | Buka Modul Materi 5 | `vo_dub_s02_m5_histeresis_oop.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Subtitel aktif UI) |
| `DUB-S02-M6` | `S02` / `S02-M6` | Buka Modul Materi 6 | `vo_dub_s02_m6_failsafe_brief.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Subtitel aktif UI) |
| `DUB-S03-LOBBY` | `S03` (`LOBBY_READY`) | Lobi Greenhouse siap | `vo_dub_s03_lobby.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Subtitel aktif UI) |
| `DUB-S03` | `S03` (`EXPLORE`) | Selesai masuk pintu | `vo_dub_s03_explore.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Subtitel aktif UI) |
| `DUB-S04` | `S04` | Masuk S04 Manual | `vo_dub_s04_manual.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Subtitel aktif UI) |
| `DUB-S05` | `S05` | Masuk S05 Laporan M1 | `vo_dub_s05_problem.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Subtitel aktif UI) |
| `DUB-S06` | `S06` | Masuk S06 IPO | `vo_dub_s06_ipo.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Subtitel aktif UI) |
| `DUB-S07` | `S07` | Masuk S07 Workshop | `vo_dub_s07_workshop.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Subtitel aktif UI) |
| `DUB-S08` | `S08` | Masuk S08 Instalasi | `vo_dub_s08_install.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Subtitel aktif UI) |
| `DUB-S09` | `S09` | Masuk S09 Wiring | `vo_dub_s09_wiring.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Subtitel aktif UI) |
| `DUB-S10` | `S10` | Masuk S10 Testing | `vo_dub_s10_testing.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Subtitel aktif UI) |
| `DUB-S11` | `S11` | Masuk S11 Network | `vo_dub_s11_network.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Subtitel aktif UI) |
| `DUB-S12` | `S12` | Masuk S12 MQTT | `vo_dub_s12_mqtt.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Subtitel aktif UI) |
| `DUB-S13` | `S13` | Masuk S13 Dashboard | `vo_dub_s13_dashboard.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Subtitel aktif UI) |
| `DUB-S14` | `S14` *(CP06 LOCKED)* | Masuk S14 Flowchart | `vo_dub_s14_algorithm.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Naskah siap) |
| `DUB-S15` | `S15` *(CP06 LOCKED)* | Masuk S15 OOP | `vo_dub_s15_oop.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Naskah siap) |
| `DUB-S16` | `S16` *(CP06 LOCKED)* | Masuk S16 Coding | `vo_dub_s16_coding.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Naskah siap) |
| `DUB-S17` | `S17` *(CP06 LOCKED)* | Masuk S17 AUTO | `vo_dub_s17_integration.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Naskah siap) |
| `DUB-S18` | `S18` *(CP07 LOCKED)* | Masuk S18 Normal Ops | `vo_dub_s18_normal.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Naskah siap) |
| `DUB-S19` | `S19` *(CP07 LOCKED)* | Masuk S19 Net Fault | `vo_dub_s19_net_fault.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Naskah siap) |
| `DUB-S20` | `S20` *(CP07 LOCKED)* | Masuk S20 Sensor Fault | `vo_dub_s20_sensor_fault.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Naskah siap) |
| `DUB-S21` | `S21` *(CP07 LOCKED)* | Masuk S21 Debug | `vo_dub_s21_debugging.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Naskah siap) |
| `DUB-S22` | `S22` *(CP07 LOCKED)* | Masuk S22 Commissioning | `vo_dub_s22_commissioning.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Naskah siap) |
| `DUB-S23` | `S23` *(CP11 LOCKED)* | Masuk S23 Evaluation | `vo_dub_s23_evaluation.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Naskah siap) |
| `DUB-S24` | `S24` *(CP12 LOCKED)* | Masuk S24 Bed B | `vo_dub_s24_bed_b.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Naskah siap) |
| `DUB-S25` | `S25` *(CP11 LOCKED)* | Masuk S25 Report | `vo_dub_s25_report.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Naskah siap) |
| `DUB-S26` | `S26` *(CP11 LOCKED)* | Masuk S26 Refleksi | `vo_dub_s26_reflection.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Naskah siap) |
| `DUB-S27` | `S27` *(CP11 LOCKED)* | Masuk S27 Penutup | `vo_dub_s27_closing.ogg` | `PENDING` | Ya | Ya | Ya | P1 | `PENDING_OWNER_RECORDING` (Naskah siap) |

---

## 3. Register 15 Audio Cue SFX & Ambience (Baseline Blueprint v1.0)

| SFX ID | Nama Cue | Kanal | Trigger | Status Saat Ini |
|---|---|---|---|---|
| `SFX-01` | UI Click Soft | `sfx` | Klik tombol navigasi & panel | Web Audio synth lokal aktif (`audioManager.js`) |
| `SFX-02` | Door Slide & Entry Accent | `sfx` | Transisi `START` masuk pintu `S03` | Web Audio accent aktif (`playWarpAccent()`) |
| `SFX-03` | Mechanical Pump Switch | `sfx` | Toggle sakelar manual `S04` | Direncanakan finalisasi di `CP10` |
| `SFX-04` | Water Drip / Flow Loop | `sfx` | Saat `bedA.irrigation.isFlowing === true` | Direncanakan finalisasi di `CP10` |
| `SFX-05` | Tank Refill Splash | `sfx` | Klik `Isi Tangki 100%` | Direncanakan finalisasi di `CP10` |
| `SFX-06` | Component Snap Click | `sfx` | Pemasangan perangkat sah di `S08` | Direncanakan finalisasi di `CP10` |
| `SFX-07` | Wire Plug Connect | `sfx` | Menyambung kabel terminal di `S09` | Direncanakan finalisasi di `CP10` |
| `SFX-08` | Hardware Fault Alert | `sfx` | Short circuit / pompa langsung GPIO (`S09`) | Direncanakan finalisasi di `CP10` |
| `SFX-09` | Calibration Beep OK | `sfx` | Kalibrasi ADC berhasil (`S10`) | Direncanakan finalisasi di `CP10` |
| `SFX-10` | MQTT Packet Ping | `sfx` | Paket telemetri masuk di `S12`/`S13` | Direncanakan finalisasi di `CP10` |
| `SFX-11` | Mission Complete Fanfare | `sfx` | Penyelesaian Misi 1–6 | Direncanakan finalisasi di `CP10` |
| `SFX-12` | Code Test Pass | `sfx` | Lulus Test Runner `T01`–`T10` (`CP06`) | `LOCKED` (`CP06`/`CP10`) |
| `SFX-13` | Fault Warning Alarm | `sfx` | Network/Sensor Fault (`CP07`) | `LOCKED` (`CP07`/`CP10`) |
| `SFX-14` | Fault Recovery Chime | `sfx` | Sistem pulih aman (`CP07`) | `LOCKED` (`CP07`/`CP10`) |
| `AMB-01` | Greenhouse Daylight Soft | `amb` | BGM/ambience halus workspace | Web Audio ambient lokal aktif (default muted) |
