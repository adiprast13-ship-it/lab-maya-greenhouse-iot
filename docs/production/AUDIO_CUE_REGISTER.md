# AUDIO CUE REGISTER — GHS-001 (CP05-R1 / GHS-SUP-006 §12)

**Project:** Lab Maya Smart Greenhouse IoT (`GHS-001`)  
**Code Revision:** `a3323de` (`app v0.10.0` — `CP10` Audio Integration, `46/46` Cue Narasi Suara Berbasis Sampel Suara Owner, Bed A `S00`–`S22`)  
**Audio Governance:** Otorisasi eksplisit Owner (`2026-12-16 00:37 WIB`): seluruh 46 cue suara dihasilkan secara lokal offline (Rp0) dari sampel suara asli Owner (`ref_9s.wav`, `k2-fsa/OmniVoice` via skill `realistic-voice-dubbing`), dimaster FFmpeg (`-16 LUFS`, `0` clipping, total `3.83 MB`), dan dijaga lokal (`GIT_TRACKED_OWNER_AUDIO_FILES=0`) menunggu persetujuan publikasi Owner.  
**Status Audio Narasi:** **`46 / 46` termaster & tertanam (`OWNER_DUBBING_COMPLETE`, `voiceSource: OWNER_AUTHORIZED_LOCAL_OMNIVOICE_CLONE`)** — 41 cue aktif di runtime `S00`–`S22` (+ 5 cue `S23`–`S27` siap pakai untuk `CP11`/`CP12`), lengkap dengan kontrol **`⚙ Volume`**, **`↻ Ulangi`**, **`⏭ Lewati`**, auto-ducking ambience 30%, dan anti-overlap antar-scene.

---

## 1. Ringkasan Hitungan Kanonis (Sinkron 100% dengan Kode & Naskah)

| Metrik | Jumlah | Rincian |
|---|---:|---|
| **Total Cue Register (S00–S27 + MAT-01..18)** | **46** | `S00` (1) + `S01` (1) + `MAT-01..MAT-18` (18) + `S03-LOBBY` (1) + `S03..S27` (25) |
| **Cue Runtime Aktif (`voiceOverCatalog.js`)** | **41** | `S00`, `S01`, `MAT-01..MAT-18` (18), `S03_LOBBY`, `S03_EXPLORE`, `S04..S22` (19) |
| **Cue Terkunci (`S23..S27`, `CP11`–`CP12`)** | **5** | Terdokumentasi penuh untuk rekaman Owner di CP10; runtime tetap `LOCKED` |
| **WebAudio Feedback Cues (`FEEDBACK_AUDIO_CUES`)** | **3** | `FB-SUCCESS`, `FB-ERROR`, `FB-MISSION-COMPLETE` (sintesis nada pendek WebAudio, bukan VO/TTS) |
| **Cue Narasi Suara Selesai & Termaster** | **46 / 46** | Status CP10: `READY_FOR_INDEPENDENT_CODEX_AUDIT` (`a3323de`, `voiceSource: OWNER_AUTHORIZED_LOCAL_OMNIVOICE_CLONE`, `0` clipping, `3.83 MB`, tertanam di HTML `7.96 MB`, `GIT_TRACKED_OWNER_AUDIO_FILES=0`) |

---

## 2. Daftar Cue Berdasarkan Kategori (`MATERI | INSTRUKSI_PRAKTIK | FEEDBACK | EVALUASI`)

### A. Kategori `MATERI` (19 Cue — Sampul & 18 Slide Visual `MAT-01..MAT-18`)

| Cue ID | Scene / Subscene | Nama File CP10 | Trigger | Replay / Skip / Stop | Status |
|---|---|---|---|---|---|
| `DUB-S00` | `S00` | `DUB-S00.mp3` | Masuk sampul / Ulangi | Ya / Ya / Stop saat pindah | `PENDING_OWNER_RECORDING` |
| `DUB-MAT-01` | `S02` / `S02-M1` (`MAT-01`) | `DUB-MAT-01.mp3` | Buka MAT-01 | Ya / Ya / Stop saat pindah | `PENDING_OWNER_RECORDING` |
| `DUB-MAT-02` | `S02` / `S02-M2` (`MAT-02`) | `DUB-MAT-02.mp3` | Buka MAT-02 | Ya / Ya / Stop saat pindah | `PENDING_OWNER_RECORDING` |
| `DUB-MAT-03` | `S02` / `S02-M3` (`MAT-03`) | `DUB-MAT-03.mp3` | Buka MAT-03 | Ya / Ya / Stop saat pindah | `PENDING_OWNER_RECORDING` |
| `DUB-MAT-04` | `S02` / `S02-M4` (`MAT-04`) | `DUB-MAT-04.mp3` | Buka MAT-04 | Ya / Ya / Stop saat pindah | `PENDING_OWNER_RECORDING` |
| `DUB-MAT-05` | `S02` / `S02-M5` (`MAT-05`) | `DUB-MAT-05.mp3` | Buka MAT-05 | Ya / Ya / Stop saat pindah | `PENDING_OWNER_RECORDING` |
| `DUB-MAT-06` | `S02` / `S02-M6` (`MAT-06`) | `DUB-MAT-06.mp3` | Buka MAT-06 | Ya / Ya / Stop saat pindah | `PENDING_OWNER_RECORDING` |
| `DUB-MAT-07` | `S02` / `S02-M7` (`MAT-07`) | `DUB-MAT-07.mp3` | Buka MAT-07 | Ya / Ya / Stop saat pindah | `PENDING_OWNER_RECORDING` |
| `DUB-MAT-08` | `S02` / `S02-M8` (`MAT-08`) | `DUB-MAT-08.mp3` | Buka MAT-08 | Ya / Ya / Stop saat pindah | `PENDING_OWNER_RECORDING` |
| `DUB-MAT-09` | `S02` / `S02-M9` (`MAT-09`) | `DUB-MAT-09.mp3` | Buka MAT-09 | Ya / Ya / Stop saat pindah | `PENDING_OWNER_RECORDING` |
| `DUB-MAT-10` | `S02` / `S02-M10` (`MAT-10`) | `DUB-MAT-10.mp3` | Buka MAT-10 | Ya / Ya / Stop saat pindah | `PENDING_OWNER_RECORDING` |
| `DUB-MAT-11` | `S02` / `S02-M11` (`MAT-11`) | `DUB-MAT-11.mp3` | Buka MAT-11 | Ya / Ya / Stop saat pindah | `PENDING_OWNER_RECORDING` |
| `DUB-MAT-12` | `S02` / `S02-M12` (`MAT-12`) | `DUB-MAT-12.mp3` | Buka MAT-12 | Ya / Ya / Stop saat pindah | `PENDING_OWNER_RECORDING` |
| `DUB-MAT-13` | `S02` / `S02-M13` (`MAT-13`) | `DUB-MAT-13.mp3` | Buka MAT-13 | Ya / Ya / Stop saat pindah | `PENDING_OWNER_RECORDING` |
| `DUB-MAT-14` | `S02` / `S02-M14` (`MAT-14`) | `DUB-MAT-14.mp3` | Buka MAT-14 | Ya / Ya / Stop saat pindah | `PENDING_OWNER_RECORDING` |
| `DUB-MAT-15` | `S02` / `S02-M15` (`MAT-15`) | `DUB-MAT-15.mp3` | Buka MAT-15 | Ya / Ya / Stop saat pindah | `PENDING_OWNER_RECORDING` |
| `DUB-MAT-16` | `S02` / `S02-M16` (`MAT-16`) | `DUB-MAT-16.mp3` | Buka MAT-16 | Ya / Ya / Stop saat pindah | `PENDING_OWNER_RECORDING` |
| `DUB-MAT-17` | `S02` / `S02-M17` (`MAT-17`) | `DUB-MAT-17.mp3` | Buka MAT-17 | Ya / Ya / Stop saat pindah | `PENDING_OWNER_RECORDING` |
| `DUB-MAT-18` | `S02` / `S02-M18` (`MAT-18`) | `DUB-MAT-18.mp3` | Buka MAT-18 | Ya / Ya / Stop saat pindah | `PENDING_OWNER_RECORDING` |

### B. Kategori `INSTRUKSI_PRAKTIK` (21 Cue — 20 Aktif `S01, S03–S12, S14–S22` + 1 Terkunci `S24`)

| Cue ID | Scene | Runtime Scope | Nama File CP10 | Pemetaan Naskah Lama (`01_NASKAH_DUBBING_ADI.md`) | Status |
|---|---|---|---|---|---|
| `DUB-S01` | `S01` | Aktif (`CP05-R1`) | `DUB-S01.mp3` | Baru (Identitas lokal) | `PENDING_OWNER_RECORDING` |
| `DUB-S03-LOBBY` | `S03` (Lobi) | Aktif (`CP05-R1`) | `DUB-S03-LOBBY.mp3` | `VO_02_lobi.wav` | `PENDING_OWNER_RECORDING` |
| `DUB-S03` | `S03` (Explore) | Aktif (`CP05-R1`) | `DUB-S03.mp3` | Adaptasi `VO_04A_masuk.wav` (State 0) | `PENDING_OWNER_RECORDING` |
| `DUB-S04` | `S04` | Aktif (`CP05-R1`) | `DUB-S04.mp3` | Baru (Praktik manual M1) | `PENDING_OWNER_RECORDING` |
| `DUB-S06` | `S06` | Aktif (`CP05-R1`) | `DUB-S06.mp3` | Adaptasi `VO_04B_alur.wav` | `PENDING_OWNER_RECORDING` |
| `DUB-S07` | `S07` | Aktif (`CP05-R1`) | `DUB-S07.mp3` | Baru (Workshop inventaris) | `PENDING_OWNER_RECORDING` |
| `DUB-S08` | `S08` | Aktif (`CP05-R1`) | `DUB-S08.mp3` | Baru (Instalasi perangkat) | `PENDING_OWNER_RECORDING` |
| `DUB-S09` | `S09` | Aktif (`CP05-R1`) | `DUB-S09.mp3` | Baru (Wiring station 10 kabel) | `PENDING_OWNER_RECORDING` |
| `DUB-S10` | `S10` | Aktif (`CP05-R1`) | `DUB-S10.mp3` | Baru (Kalibrasi & uji pompa) | `PENDING_OWNER_RECORDING` |
| `DUB-S11` | `S11` | Aktif (`CP05-R1`) | `DUB-S11.mp3` | Baru (Konfigurasi LAN & broker) | `PENDING_OWNER_RECORDING` |
| `DUB-S12` | `S12` | Aktif (`CP05-R1`) | `DUB-S12.mp3` | Baru (Publish/Subscribe & salah topik) | `PENDING_OWNER_RECORDING` |
| `DUB-S14` | `S14` | Aktif (`CP06`) | `DUB-S14.mp3` | `VO_05_aturan.wav` (Histeresis) | `PENDING_OWNER_RECORDING` |
| `DUB-S15` | `S15` | Aktif (`CP06`) | `DUB-S15.mp3` | Baru (OOP Learning) | `PENDING_OWNER_RECORDING` |
| `DUB-S16` | `S16` | Aktif (`CP06`) | `DUB-S16.mp3` | Baru (Coding Station) | `PENDING_OWNER_RECORDING` |
| `DUB-S17` | `S17` | Aktif (`CP06`) | `DUB-S17.mp3` | Baru (System Integration AUTO) | `PENDING_OWNER_RECORDING` |
| `DUB-S18` | `S18` | Aktif (`CP07`) | `DUB-S18.mp3` | Baru (Normal Operation baseline) | `PENDING_OWNER_RECORDING` |
| `DUB-S19` | `S19` | Aktif (`CP07`) | `DUB-S19.mp3` | `VO_07B_dasbor.wav` (Gangguan jaringan) | `PENDING_OWNER_RECORDING` |
| `DUB-S20` | `S20` | Aktif (`CP07`) | `DUB-S20.mp3` | `VO_07A_sensor.wav` (Gagal sensor) | `PENDING_OWNER_RECORDING` |
| `DUB-S21` | `S21` | Aktif (`CP07`) | `DUB-S21.mp3` | `VO_08_patch.wav` (Debugging & patch) | `PENDING_OWNER_RECORDING` |
| `DUB-S22` | `S22` | Aktif (`CP07`) | `DUB-S22.mp3` | Baru (Final Commissioning) | `PENDING_OWNER_RECORDING` |
| `DUB-S24` | `S24` | Terkunci (`CP12`) | `DUB-S24.mp3` | `VO_06_dua_bedeng.wav` (Bed B expansion) | `PENDING_OWNER_RECORDING` |

### C. Kategori `EVALUASI` (6 Cue — 2 Aktif `S05, S13` + 4 Terkunci `S23, S25–S27`)

| Cue ID | Scene | Runtime Scope | Nama File CP10 | Pemetaan Naskah Lama | Status |
|---|---|---|---|---|---|
| `DUB-S05` | `S05` | Aktif (`CP05-R1`) | `DUB-S05.mp3` | Baru (Problem Identification Report) | `PENDING_OWNER_RECORDING` |
| `DUB-S13` | `S13` | Aktif (`CP05-R1`) | `DUB-S13.mp3` | Baru (Dashboard Builder & IoT Report) | `PENDING_OWNER_RECORDING` |
| `DUB-S23` | `S23` | Terkunci (`CP11`) | `DUB-S23.mp3` | Baru (Evaluasi Manual vs Otomatis) | `PENDING_OWNER_RECORDING` |
| `DUB-S25` | `S25` | Terkunci (`CP11`) | `DUB-S25.mp3` | `VO_09_laporan.wav` (Engineering Report) | `PENDING_OWNER_RECORDING` |
| `DUB-S26` | `S26` | Terkunci (`CP11`) | `DUB-S26.mp3` | Baru (Ringkasan & Refleksi) | `PENDING_OWNER_RECORDING` |
| `DUB-S27` | `S27` | Terkunci (`CP11`) | `DUB-S27.mp3` | Baru (Penutup & Reset Sesi) | `PENDING_OWNER_RECORDING` |

### D. Kategori `FEEDBACK` & Kanal Audio Lain (`audioManager.js`)

- **Feedback Chimes (WebAudio, aktif hanya bila `Suara: Nyala`):** `FB-SUCCESS` (triad C5–E5–G5), `FB-ERROR` (dual-tone rendah), `FB-MISSION-COMPLETE` (fanfare C5–E5–G5–C6).
- **SFX CC0 tertanam di standalone HTML:** `click_kenney_cc0.wav` (`16 KB`), `warp_accent_artisticdude_cc0.wav` (`52 KB`).
- **Ambience:** `bgm_exploration_kauffman_cc0.m4a` lazy-load saat unmute via HTTP dengan auto-ducking (`0.16 → 0.05`) saat VO berbunyi; pada protokol `file://` mandiri dinonaktifkan agar 0 galat 404 ketika berkas HTML disalin sendirian.
