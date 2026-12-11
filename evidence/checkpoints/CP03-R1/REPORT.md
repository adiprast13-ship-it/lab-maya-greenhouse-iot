# Laporan Checkpoint `CP03-R1` — Learning Integrity & Reproducibility Hardening

- **Proyek:** Lab Maya Smart Greenhouse IoT (`GHS-001`)
- **Mandat:** `GHS-001 — SUPERVISOR EXECUTION MANDATE: CP03-R1` (11 Desember 2026)
- **Branch:** `pilot/ghs-001`
- **Baseline Kode Pra-Hardening:** `1cc8703` (dokumentasi sebelumnya `b1d8b25` / `3e83212`; `git diff 1cc8703..3e83212 -- app/` = `0` perubahan)
- **Revisi Kode Teruji (Immutable Code Commit):** **`155177b`** (`155177bdb28751a33e23fa836948ca477649ad0c`) — `app v0.3.0`
- **Executor:** AGY | **Independent Reviewer:** Codex | **Final Approval:** Owner
- **Status Gate Saat Ini:** **AGY Builder Self-Test PASS (`155177b`)** + **Codex Independent Audit `APPROVE_WITH_NOTES`** (Unit `15/15` PASS, Build `520ms` PASS, Fixture `14/14` PASS, `0` S0/S1; E2E independen **`NOT_RUN / BLOCKED_SANDBOX_EPERM`**) → **STOP sebelum CP04 menunggu tinjauan Supervisor & persetujuan Owner**
- **Biaya Tambahan:** **Rp0**

---

## 1. Ringkasan Penutupan Temuan Mandat

| ID Temuan | Severity | Status (AGY `155177b`) | Ringkasan Implementasi & Bukti |
|---|---|---|---|
| **GHS-SUP-001** | S1 | **CLOSED** *(menunggu Codex/Supervisor)* | Provenance `ACTORS` (`STUDENT`, `SIMULATOR_SCENARIO`, `SYSTEM`) pada operasi pompa & Engineering Journal; pemisahan penuh evidence praktik manual (`studentMediaInspectedS04`, `studentManualPumpOnDone`, `studentManualPumpOffAfterOnDone`, `studentManualWateringChangedMedia`) dari 2 skenario otomatis (`noAttendantScenarioDone`, `forgotPumpOffScenarioDone`). Mematikan pompa yang dinyalakan skenario **tidak** memberi kredit OFF manual; skenario **tidak** memberi kredit ON/OFF/perubahan media manual. Rubrik tetap **4 poin otomatis + 6 poin `REVIEW_REQUIRED`**. `REG-001`–`REG-005` PASS di unit store & browser E2E + video walkthrough. |
| **GHS-SUP-002** | S2 | **CLOSED** *(menunggu Codex/Supervisor)* | `app/tests/e2e/harness.mjs`: hapus path Chrome hardcoded; prioritas `CHROME_EXECUTABLE` → Playwright Chromium default → Playwright `channel: 'chrome'` → fallback OS portabel; strict pre-bind port check (`net.createServer` + `--strictPort`); deteksi exit prematur `vite preview`; cleanup server terjamin dalam `finally` saat browser gagal diluncurkan; `EVIDENCE_DIR` dapat dikonfigurasi (arsip `evidence/checkpoints/CP03/` tidak tersentuh); pencatatan OS, Node, browser version, `browserSource`, dan commit SHA `155177b`. |
| **GHS-SUP-003** | S2 | **CLOSED** *(sesuai batas aplikasi offline)* | `schemaVersion = 3` dengan validasi tipe ketat di `validateSnapshotSchema()` (`typeof v === 'boolean'`, string `"false"` ditolak keras), validasi rentang `[0, 100]`, invarian State 0, urutan evidence, gate scene, konsistensi skor & status laporan. Kebijakan penolakan tanpa migrasi lossy & disclaimer jujur batas offline terdokumentasi di `docs/production/SNAPSHOT_POLICY.md`. Global mutable hook `window.__GHS_CP03__` dibatasi ketat hanya untuk build QA (`npm run build:qa`, `VITE_ENABLE_QA_HOOK=true`); build produksi siswa (`npm run build`) menghasilkan **`0` kecocokan `__GHS_CP03__`** di `app/dist/` dan `typeof window.__GHS_CP03__ === 'undefined'` di browser. |
| **GHS-SUP-004** | S2 | **CLOSED** *(menunggu Codex/Supervisor)* | Fungsi derivasi tunggal `deriveWaterFlowState()` di `app/src/core/simulation/flowModel.js` mempertimbangkan `paused`, `pumpOn`, `hoseConnected`, `tankLevelPct`, serta antarmuka ekstensi CP04 (`controlMode`, `wiringValid`, `driverAvailable`, `hardwareFault`) tanpa duplikasi logika. `moistureModel.js` dan `greenhouseStore.js` seluruhnya mendelegasikan derivasi aliran ke fungsi ini; skenario menolak mutasi saat `paused` (`CLOCK_PAUSED`). Seluruh 7 uji wajib (Pause→Pump ON, Pause→Refill, Pause→Pump OFF, Resume+Pump ON, Tank empty, Hose disconnected, Scenario while paused) PASS. |
| **GHS-DELTA-001** & **GHS-REV-004** | S3 | **CLOSED** *(memperbaiki status `PARTIAL` sebelumnya)* | Engineering Journal menyimpan `attemptId` dan flag `archived`. `Reset Simulasi` mereset kondisi fisik, evidence aktif, dan skor ke `0/4`, menaikkan `attemptId`, menandai entri S04/S05 lama sebagai `archived: true` (ditampilkan `[Arsip Percobaan #N]`, tidak pernah dihitung ulang), serta mencatat pesan bahwa riwayat audit tetap disimpan. `Reset Sesi` menghapus 100% identitas, journal, dan `localStorage`. |

---

## 2. Pemisahan Status Verifikasi (Evidence Normalization)

| Peran / Lapisan | Revisi Kode | Status | Keterangan |
|---|---|---|---|
| **Builder Self-Test (AGY)** | `155177b` | **PASS (macOS arm64)** | 8/8 perintah verifikasi lulus (`exit_code=0`, log tersimpan di `logs/`). Linux runner & perangkat fisik Core i3/Firefox/iPhone berstatus `NOT_RUN`. |
| **Independent Codex Test** | `155177b` | **APPROVE_WITH_NOTES** *(Unit/Build/Fixture PASS; E2E `NOT_RUN / BLOCKED_SANDBOX_EPERM`)* | Codex (`-s workspace-write`) memverifikasi independen `npm run test:unit` (`15/15` PASS), `npm run build` (`520ms` PASS, `0` `__GHS_CP03__`, `0` `innerHTML`), `validate_fixture.py` (`14/14` PASS), dan kode `GHS-SUP-001/003/004`, `GHS-DELTA-001`, `GHS-REV-004` (`CLOSED`). E2E independen terblokir sandbox (`listen EPERM`) → dicatat jujur `NOT_RUN` (`AUD-CP03R1-01`). Laporan penuh: `evidence/checkpoints/CP03-R1/CODEX_CP03_R1_AUDIT.md`. |
| **Supervisor Static Review** | `155177b` | **PENDING_REVIEW** | Menunggu tinjauan bundel `evidence/checkpoints/CP03-R1/`. |
| **Owner Acceptance** | `155177b` | **PENDING_APPROVAL** | Menunggu persetujuan sebelum CP04 boleh dibuka. |

---

## 3. Hasil Eksekusi Perintah Verifikasi Aktual (AGY — SHA `155177b`)

Seluruh stdout, stderr, exit code, dan timestamp tersimpan di `evidence/checkpoints/CP03-R1/logs/`:

| # | Perintah | Exit Code | Hasil Aktual | Log Bukti |
|---|---|---|---|---|
| 1 | `cd app && npm run test:unit` | `0` | **PASS** — `15/15` unit & regression tests (`REG-001`..`005`, `GHS-SUP-001/003/004`, `GHS-DELTA-001`, `pilotState`, `preflight`) | `logs/01_unit_test.stdout.log` |
| 2 | `cd app && npm run build:qa` | `0` | **PASS** — QA build (`VITE_ENABLE_QA_HOOK=true`) untuk uji white-box GPU disposal | `logs/02_build_qa.stdout.log` |
| 3 | `cd app && TEST_PORT=4174 npm run test:e2e:qa` | `0` | **PASS** — QA hook aktif, `moistureNumber === null`, GPU disposal `478 geometries / 20 textures -> 0 / 0`, `rebuiltOk: true` | `logs/03_e2e_qa_hooks.stdout.log` |
| 4 | `cd app && npm run build` | `0` | **PASS** — Clean student production build (`dist/` = `3.3M`, `17` modules, `0` `__GHS_CP03__`) | `logs/04_build_prod.stdout.log` |
| 5 | `cd app && TEST_PORT=4174 EVIDENCE_DIR="../evidence/checkpoints/CP03-R1" npm run test:e2e` | `0` | **PASS** — Browser `playwright-channel:chrome` v159.0.8154.58; `productionMutableHookExposed: false`; `REG-001`..`005`, `GHS-SUP-004` pause/flow, `GHS-DELTA-001` archived journal, `GHS-REV-001` Stored XSS, `GHS-REV-002` modal focus trap/restoration, `GHS-SUP-003` `"false"` boolean rejection, `1920×1080`, reduced motion (`163 ms`), WebGL-off 2D `v002`, mobile `360×800`, `0` errors, `0` external requests, `harnessResilience: PASS` | `logs/05_e2e_prod.stdout.log` |
| 6 | `cd app && TEST_PORT=4174 CHROME_EXECUTABLE="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" EVIDENCE_DIR="../evidence/checkpoints/CP03-R1" npm run test:e2e` | `0` | **PASS** — Memverifikasi env override `CHROME_EXECUTABLE` + harness resilience (`0` errors, `0` external requests) | `logs/06_e2e_chrome_env.stdout.log` |
| 7 | `cd app && TEST_PORT=4175 EVIDENCE_DIR="../evidence/checkpoints/CP03-R1" npm run record:demo` | `0` | **PASS** — Rekaman walkthrough H.264 MP4 `1280×720` (`1,804 KB`, `~39s`) memperlihatkan seluruh 6 langkah Mandat §10 | `logs/07_demo_recording.stdout.log` |
| 8 | `validate_fixture.py` + audit statis & isolasi | `0` | **PASS** — `14/14` fixture cases PASS; `DIST_QA_HOOK_MATCHES=0`; `SRC_INNERHTML_MATCHES=0`; `DIST_SIZE=3.3M`; `HACCP_DIRTY=0`; `CP03_ARCHIVE_DIRTY=0` | `logs/08_fixture_and_static.stdout.log` |

---

## 4. Bukti Visual & Screen Recording (`screenshots/`)

- **Walkthrough Video (Mandat §10):** `evidence/checkpoints/CP03-R1/screenshots/cp03_r1_walkthrough.mp4` (`1.8 MB`, H.264 `yuv420p`, `1280×720`) memperlihatkan berurutan:
  1. Siswa mencoba melewati praktik manual dengan 2 tombol skenario (`Forgot` + `Away`).
  2. Tombol `Lanjut ke Identifikasi Masalah (S05)` tetap terkunci (`disabled`, `2/4`).
  3. Siswa melakukan praktik manual nyata (Inspeksi Visual Media → Pompa ON → `+10 Menit` media berubah `Kering` → `Lembap Cukup` → Pompa OFF).
  4. Seluruh 5 item checklist menyala dari evidence aktual (`4/4`).
  5. S05 terbuka (`#goto-s05-btn` aktif, dan di akhir video S05 juga dibuka penuh).
  6. `Reset Simulasi` mengosongkan evidence aktif & skor ke `0/4`, mengunci S05 kembali, dan Engineering Journal menampilkan entri lama berlabel `[Arsip Percobaan #1]` beserta pesan pelestarian arsip audit.
- **Screenshot Kunci (SHA `155177b`):**
  - `s00_cover.png`
  - `s03_lobby_option_d.png`
  - `reg001_scenarios_only_locked.png` (2/4, 3 item praktik manual `☐`, tombol S05 terkunci)
  - `reg004_manual_watering_active.png` (pompa ON manual, aliran aktif, media berubah `Lembap Cukup`)
  - `reg004_s05_unlocked.png` (4/4, 5/5 checklist `✓`, tombol S05 terbuka)
  - `s05_problem_report.png` (skor `4/4` + `6 poin REVIEW_REQUIRED`)
  - `s04_webgl_off_2d.png` (fallback 2D Opsi D `bg_bed_a_closeup_v002.webp`)
  - `s04_mobile_360.png` (layout responsif `360×800`, 0 horizontal overflow)

---

## 5. Kepatuhan Stop Rule

- Tidak ada fitur CP04 penuh (wiring/ESP32 runtime), MQTT, OOP runtime, Bed B aktif, atau dashboard aktif yang dimulai.
- Preview Owner pada port `4173` tidak diganggu (seluruh uji menggunakan `TEST_PORT=4174` dan `4175`).
- Folder arsip `evidence/checkpoints/CP03/` dan proyek `/Volumes/ADI/Lab_Maya_HACCP_K3` tidak dimodifikasi (`0` diff).
- Laporan audit independen Codex diarsipkan di `evidence/checkpoints/CP03-R1/CODEX_CP03_R1_AUDIT.md` dan `CHECKPOINT_REPORTS/CODEX-CP03-R1-AUDIT-2026-12-11.md`.
- Langkah berikutnya: **STOP** menunggu tinjauan Supervisor, rerun E2E independen pada lingkungan yang mengizinkan bind localhost bila disyaratkan Owner/Supervisor, dan persetujuan formal Owner sebelum membuka CP04.
