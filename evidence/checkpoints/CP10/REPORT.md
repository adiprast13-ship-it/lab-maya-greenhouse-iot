# Checkpoint Report — CP10: Audio Integration (`GHS-001`)

- **Checkpoint ID:** `CP10` — Audio Integration (46 Cue Narasi Suara Berbasis Sampel Suara Asli Owner + Mesin Audio Multi-Kanal + Pipeline Mastering FFmpeg + Studio Rekam Offline)
- **Mandat Acuan:** `GHS-SUP-005` Bab XII §45–§49, §78, §80 & Persetujuan Eksplisit Owner (`2026-12-15 22:28 WIB` membuka `CP10`; `2026-12-16 00:37 WIB`: *"gunakan skill untuk generate suara tetapi menggunakan sample suara saya"*)
- **Tanggal Laporan:** `2026-12-16` (WIB)
- **Branch:** `pilot/ghs-001`
- **Immutable Code & Manifest Metadata SHA (`app/`):** `21fed6c` (`21fed6c8ba0e06742b1c4bb50a91c258e89a740b`) — `app v0.10.0`
- **Prior Approved Baseline (`CP09`):** `4d148d5` / `9d28ca0` (`APPROVED_CLOSED 2026-12-15 22:28 WIB`)
- **Status Checkpoint Saat Ini:** **`READY_FOR_OWNER_APPROVAL`** *(Builder AGY 12/12 log PASS + Independent Codex Final Delta Re-Audit **`APPROVE_WITH_NOTES`** [`0` S0, `0` S1, `0` S2, `0` S3, `F-01`–`F-05` CLOSED, Codex E2E `NOT_RUN / BLOCKED_SANDBOX_EPERM`]; **STOP Gate Owner** sebelum membuka `CP11`–`CP15`)*
- **Biaya Produksi:** **Rp0** (100% lokal offline Apple Silicon MPS `k2-fsa/OmniVoice` melalui skill `realistic-voice-dubbing` + FFmpeg 9.0.2 lokal)

---

## 1. Sumber Suara & Tata Kelola Privasi (`GHS-SUP-005` §47, §78, §80)

- **Otorisasi Owner:** Atas instruksi eksplisit Owner Nur Kodrad Adi Prastowo (`2026-12-16 00:37 WIB`), seluruh 46 cue suara dihasilkan secara lokal offline menggunakan **sampel suara asli Owner sendiri** (`/Volumes/ADI/GEMINI/vo_aquaponics/ref_voice/ref_9s.wav`, durasi `9.70 dtk` dari rekaman studio HACCP Owner) melalui model lokal `k2-fsa/OmniVoice` (`realistic-voice-dubbing`, Rp0).
- **Transparansi Provenance:** Seluruh metadata pada `ownerDubbingManifest.js`, `MASTERING_REPORT.json`, dan dialog Pengaturan Audio aplikasi secara jujur mencatat `voiceSource: "OWNER_AUTHORIZED_LOCAL_OMNIVOICE_CLONE"` (tidak diklaim sebagai rekaman mikrofon mentah satu-per-satu, dan bukan TTS sintetis generik tanpa izin).
- **Perlindungan Privasi Repositori Publik (`GHS-SUP-005` §78):** Berkas audio mentah di `owner_voice_recordings/*.wav` maupun berkas hasil kloning suara di `app/public/assets/audio/dubbing/*.mp3` **tetap diabaikan Git (`.gitignore`, `GIT_TRACKED_OWNER_AUDIO_FILES=0`)** agar tidak terunggah ke repositori GitHub publik sebelum Owner memberi persetujuan publikasi secara eksplisit pada Gate `CP10`. Seluruh 46 MP3 tersedia penuh secara lokal pada `/Volumes/ADI/Lab Maya Greenhouse/` dan tertanam di paket offline `Smart_Greenhouse_IoT_Premium_Offline.{html,zip}`.

---

## 2. Pekerjaan yang Benar-Benar Selesai

1. **Generasi 46 Cue Berbasis Sampel Suara Owner (`app/scripts/generate_cp10_owner_cloned_vo.mjs`):**
   - Mengondisikan naskah lisan Bahasa Indonesia (ekspansi `%`, satuan volt/detik/jam, pin `GPIO34`/`GPIO26`, `ESP32`, `MOSFET`, `MQTT`, `OOP`, `JSON`, `ADC`) agar pelafalan teknis natural tanpa mengubah subtitel tertulis di layar.
   - Menghasilkan seluruh `46 / 46` WAV mentah (`01_DUB-S00.wav` s.d. `46_DUB-S27.wav`) secara lokal di Apple Silicon MPS (termasuk pengulangan khusus `DUB-S22` pada `--numStep=24` untuk membersihkan satu gagap kecil yang ditemukan saat audit dengar manual).
2. **Mastering Konservatif FFmpeg (`app/scripts/process_owner_dubbing.mjs` — `evidence/checkpoints/CP10/MASTERING_REPORT.json`):**
   - Rantai filter konservatif: `highpass=75 Hz`, `lowpass=14.5 kHz`, `afftdn=nf=-25:nt=w`, `silenceremove` ringan, normalisasi dua-tahap `-16 LUFS` (`TP=-1.5 dBTP`), fade-in `0.06 s` & fade-out `0.12 s`, konversi Mono `44.1 kHz` MP3 `64 kbps`.
   - Hasil terukur pada seluruh `46 / 46` berkas MP3: **`0` clipping (`clippingFailures: 0`, puncak `-1.9` s.d. `-1.3 dB`)**, durasi tiap cue **`8.18`–`15.83 dtk`** (`0` outlier, total `8.39 menit`), total ukuran biner MP3 **`3.83 MB` (`4.020.680` B)**.
3. **Mesin Audio Multi-Kanal & UI Kontrol Volume (`app/src/audio/audioManager.js`, `app/src/main.js`, `app/index.html`, `app/src/styles.css`):**
   - 3 kanal independen (**Narasi VO**, **SFX & Chimes**, **Ambience dengan auto-ducking otomatis 30% saat VO aktif**), tombol **`↻ Ulangi`**, **`⏭ Lewati`**, **`⚙ Volume`** (`>= 44 px`), toggle auto-play saat pindah layar, auto-stop ketat antar-scene tanpa tumpang tindih (`voToken` monotonik), dan whitelist sumber ketat (`./assets/audio/dubbing/*.mp3` & `data:audio/mpeg;base64,...`).
   - Tersedia pula alat bantu rekam offline mandiri (`tools/Studio_Rekam_Suara_Owner.html`, `43.9 KB`, tidak masuk bundel siswa) bila kelak Owner ingin mengganti cue tertentu dengan rekaman mikrofon langsung.
4. **Embedding Offline Penuh (`app/vite.config.js` & `app/scripts/package_offline.mjs`):**
   - Menanamkan seluruh **`27 / 27` WebP unik** + **`2` SFX WAV CC0** + **`46 / 46` MP3 narasi suara unik** ke dalam satu berkas mandiri `Smart_Greenhouse_IoT_Premium_Offline.html` (**`7.96 MB`**, kurang dari sepertiga anggaran `25.0 MB` laptop sekolah Core i3 8 GB!) dan paket ZIP bersih `Smart_Greenhouse_IoT_Premium_Offline.zip` (**`5.45 MB`**), keduanya terverifikasi **`EXACT_BYTE_IDENTICAL`** pada 2× build beruntun.

---

## 3. Ringkasan Verifikasi Builder AGY (12/12 Log `exit=0` pada Kode `21fed6c`)

| # | Log Bukti (`evidence/checkpoints/CP10/logs/`) | Perintah / Cakupan | Status | Bukti Kunci Aktual |
|---:|---|---|---|---|
| 00 | `00_environment.log` | Lingkungan & Revisi | **RECORDED** | `Darwin 25.6.0 arm64`, Node `v26.13.0`, FFmpeg `9.0.2`, `CODE_SHA=21fed6c`, `app v0.10.0` |
| 01 | `01_unit_test.log` | `npm run test:unit` | **PASS (`exit=0`)** | **`50 / 50` PASS** (`0` fail, `1720.82 ms`), mencakup `3/3` tes CP10 (integritas 46 cue + 3 kanal/auto-ducking/anti-overlap + real FFmpeg `/tmp` 0-clipping) |
| 02 | `02_build_qa.log` | `npm run build:qa` | **PASS (`exit=0`)** | Build QA terisolasi |
| 03 | `03_e2e_qa_hooks.log` | `TEST_PORT=4180 npm run test:e2e:qa` | **PASS (`exit=0`)** | GPU disposal **`478/20 → 0/0`**, `rebuiltOk: true`, digital moisture State 0 `null` |
| 04 | `04_build_prod.log` | `npm run build` | **PASS (`exit=0`)** | `37` modul, `1180 ms`; HTML `69.96 kB` (`14.85 kB` gzip), CSS `54.36 kB` (`11.01 kB` gzip), JS IIFE `973.61 kB` (`269.59 kB` gzip) |
| 05 | `05_package_offline.log` | 2× `npm run package:offline` | **PASS (`exit=0`)** | HTML **`7.96 MB` (`8.345.718` B)** SHA-256 `fcd529699ff3b68d1fad1b95610415c87ff80859dee8174c10ec8f8c8d662091` (`HTML_UNDER_25MB=true`), ZIP **`5.45 MB` (`5.719.616` B)** SHA-256 `44c85eb14de10e169f5be825f625f580d6e2fa9be0168d008e63b6af9f8b7dc6`, **`REPRODUCIBLE_HTML_MATCH=EXACT_BYTE_IDENTICAL`**, **`REPRODUCIBLE_ZIP_MATCH=EXACT_BYTE_IDENTICAL`** |
| 06 | `06_e2e_cp10_audio_controls.log` | `TEST_PORT=4197 npm run test:e2e:cp10` | **PASS (`exit=0`)** | Live HTTP playback & skip (`PLAYING_OWNER_VO`), zero overlap saat pindah slide, **live `file://` embedded base64 MP3 playback**, modal 46/46 & 3 slider, WCAG ≥44 px, 0 scroll desktop, 0 overflow mobile, studio 46 kartu via `file://`, `3` screenshot, `0` error, `0` external request |
| 07 | `07_e2e_cp09_regression.log` | `TEST_PORT=4196 npm run test:e2e:cp09` | **PASS (`exit=0`)** | Regresi penuh aset visual CP09 PASS (`0` error) |
| 08 | `08_e2e_cp08_regression.log` | `TEST_PORT=4195 npm run test:e2e:cp08` | **PASS (`exit=0`)** | Regresi penuh Vertical Slice `VS-01`–`VS-09` (`S00`–`S22`, `95/95`, `M6=LOCKED`, `0` error) |
| 09 | `09_e2e_offline_file.log` | `npm run test:e2e:offline-file` | **PASS (`exit=0`)** | Direct `file://` `S00`–`S22` dengan 46 MP3 tertanam PASS (`World State 4`, `95/95`, `M6=LOCKED`, `0` error) |
| 10 | `10_e2e_cp03_regression.log` | `TEST_PORT=4190 npm run test:e2e` | **PASS (`exit=0`)** | Regresi Misi 1 + C2 door-crossing (`badCount=0`, `minDoorDegAtCrossing=95`), `reducedMotionEntryMs=162`, `productionMutableHookExposed=false`, `harnessResilience=PASS` |
| 11 | `11_static_and_integrity.log` | Static, Audio, Privacy & Integrity | **PASS (`exit=0`)** | `PRODUCTION_HTML_QA_HOOK_COUNT=0`, `INNERHTML_EXEC=0`, `DISTRAKTOR_COUNT=0`, `UNSAFE_INLINE_SCRIPT=0`, Dual exact SHA-256 CSP (`'sha256-+WHZKqHVse8MXsdQLlF2DJCkRAChu7TQ0CeT3Pc04S0='` & `'sha256-uJyBcrso2nZD1mgnMMVMF8WnzUXjOwMMMdkLjXPZgv4='`), **`GIT_TRACKED_OWNER_AUDIO_FILES=0`**, `WEBP_UNIQUE_EMBEDDED_COUNT=27`, `WAV_SFX_UNIQUE_EMBEDDED_COUNT=2`, **`MP3_VO_UNIQUE_EMBEDDED_COUNT=46`**, `MASTERED_CLIPPING_FAILURES=0`, `ARCHIVE_DIRTY=0`, `HACCP_DIRTY=0`, Fixture `14/14` PASS |

---

## 4. Batasan Jujur & Pengujian Belum Dijalankan

- **Audit Independen Codex (`CP10`, `evidence/checkpoints/CP10/CODEX_CP10_AUDIT.md`):** **`APPROVE_WITH_NOTES`** (`0` S0, `0` S1, `0` S2, `0` S3; seluruh temuan Audit #1 `F-01`–`F-05` CLOSED; `50/50` unit PASS, `37` modul build, 2× reproducible HTML `8.345.718` B / ZIP `5.719.616` B `EXACT_BYTE_IDENTICAL`, dual SHA-256 CSP exact, `46/46` MP3 unik + `27/27` WebP unik + `2` WAV SFX tertanam, `0` clipping, `GIT_TRACKED_OWNER_AUDIO_FILES=0`, `14/14` fixture PASS, `ARCHIVE_DIRTY=0`, `HACCP_DIRTY=0`, `git fsck` bersih; Browser E2E independen berstatus jujur **`NOT_RUN / BLOCKED_SANDBOX_EPERM`**).
- **Perangkat Fisik Sekolah & Lintas Browser (`NOT_RUN`):** Uji audio & performa pada Windows Intel Core i3 RAM 8 GB, Linux, Firefox, Safari fisik macOS/iOS, Android/iPhone fisik, dan uji kelas nyata berstatus **`NOT_RUN`** (target `CP13`).
- **Tahap Terkunci (`CP11`–`CP15`):** Evaluasi & Ekspor Laporan Misi 6 (`CP11`), Perluasan Bed B Wajib (`CP12`), Final QA (`CP13`), Release Candidate (`CP14`), dan Owner Acceptance (`CP15`) tetap **`LOCKED`**.
