# Current Production Status — Lab Maya Smart Greenhouse IoT (`GHS-001`)

> **Dokumen ini adalah satu-satunya sumber kebenaran (*single source of truth*) status produksi terkini.** Laporan historis pada `evidence/checkpoints/CP00`–`CP09` tetap dipertahankan sebagai arsip kronologis tanpa diubah riwayatnya (`ARCHIVE_DIRTY=0`).

- **Tanggal Pembaruan:** `2026-12-15` (WIB)
- **Branch Aktif:** `pilot/ghs-001`
- **Revisi `CP09` Disetujui & Ditutup (`2026-12-15 22:28 WIB`):** Kode `4d148d5` / Evidence `b54c7a6` / Arsip `9d28ca0` (`app v0.9.0` — **`APPROVED_CLOSED`**)
- **Keputusan Ruang Lingkup Owner (`2026-12-15 22:28 WIB`):**
  1. `CP09` (Final Asset Production) **`APPROVED_CLOSED`**.
  2. Membuka **`CP10` (Audio Integration — Dubbing Suara Asli Owner)** sebagai tahap aktif.
  3. **`CNF-001` RESOLVED:** **Bed B (`S24` / `CP12`) resmi ditetapkan WAJIB** sebagai bagian Final Goal (`World State 5 — Scalable`; implementasi tetap `LOCKED` sampai gilirannya).
- **Status Gate Aktif (`CP10` — `app v0.10.0-alpha.1`):** **`CP10 — BLOCKED_PENDING_OWNER_RECORDING` (`0 / 46` rekaman suara asli Owner di `owner_voice_recordings/`)**
  - **Selesai & Teruji (Phase 1 — Infrastruktur Audio Rp0):**
    - `AudioManager` multi-kanal terpisah (Narasi VO, SFX, Ambience dengan auto-ducking 30%, anti-overlap ketat, auto-play saat pindah layar bila unmute & rekaman ada, validasi sumber ketat, modal kontrol **`⚙ Volume`** bebas klip & bebas scroll).
    - Pipeline mastering lokal FFmpeg konservatif (`npm run audio:master` / `app/scripts/process_owner_dubbing.mjs`: HPF 75 Hz, LPF 14.5 kHz, `afftdn`, trim jeda ringan, two-pass `loudnorm -16 LUFS / -1.5 dBTP`, fade lembut, Mono 44.1 kHz MP3 96 kbps, cek clipping 0, update manifest otomatis) + auto-embed MP3 ke HTML offline (`vite.config.js`, batas anggaran otomatis `<= 25 MiB` saat VO tertanam).
    - Studio rekam offline mandiri khusus Owner (`tools/Studio_Rekam_Suara_Owner.html`, `43.9 KB`, 46 kalimat tersinkron 1:1 dengan subtitel layar, rekam mikrofon WAV 48 kHz langsung atau pilih file `.m4a` Voice Memos, unduh ZIP siap ekstrak ke `owner_voice_recordings/`).
    - Privasi terlindungi: berkas audio mentah di `owner_voice_recordings/` diabaikan oleh `.gitignore`.
  - **Blocker Jujur (`GHS-SUP-005` §49):** `0 / 46` rekaman suara asli Owner tersedia. **Dilarang mengganti suara Owner dengan TTS/AI voice clone dan dilarang menyatakan `CP10` PASS sebelum dubbing asli Owner diproses dan diuji.**
- **Status `CP11`–`CP15` (`M6`: `S23`, `S25`–`S27`; `Bed B Wajib`: `S24`):** **`LOCKED`** — menunggu rekaman Owner untuk menuntaskan `CP10`, atau izin eksplisit Owner bila ingin membuka `CP11` secara paralel sambil menyiapkan rekaman.

---

## 0F. Ringkasan Verifikasi `CP10` Phase 1 — Infrastruktur Audio (`app v0.10.0-alpha.1`)

| Lapisan Verifikasi | Pelaksana | Status Aktual | Catatan & Batasan Jujur |
|---|---|---|---|
| **1. Builder Self-Test (Phase 1 Infrastruktur)** | **AGY** | **PASS untuk Infrastruktur / `CP10` Overall: `BLOCKED_PENDING_OWNER_RECORDING`** | Unit **`50/50` PASS** (`1111 ms`, termasuk `3/3` tes baru `cp10_audio_engine.test.js`: 46 cue sinkron 1:1, 3 kanal volume + auto-ducking 30% + anti-overlap, serta uji nyata FFmpeg mastering 0-clipping di `/tmp` terisolasi), Build `37` modul (`756 ms`), Offline HTML **`2.84 MB` (`2.974.151` B)** / ZIP **`1.63 MB` (`1.707.934` B)**, `npm run audio:master` jujur melaporkan `BLOCKED_PENDING_OWNER_RECORDING` (`0/46`), E2E `cp10_audio_controls.test.mjs` PASS (modal volume bebas klip, tombol ≥44 px, 0 scroll desktop, 0 overflow mobile, `tools/Studio_Rekam_Suara_Owner.html` 46 cue via `file://`, `0` error, `0` request eksternal), plus regresi `CP09` & direct `file://` `S00`–`S22` PASS. |
| **2. Dubbing Suara Asli Owner (`46` cue)** | **Owner (Adi)** | **`BLOCKED_PENDING_OWNER_RECORDING` (`0 / 46`)** | Menunggu Owner merekam/menaruh berkas suara asli ke `owner_voice_recordings/` lalu menjalankan mastering & pengujian penuh sebelum Audit Independen Codex `CP10`. |

---

## 0E. Ringkasan Verifikasi `CP09` (Disetujui Owner `2026-12-15 22:28 WIB`)

- **Revisi Kode / Evidence / Arsip:** `4d148d5` / `b54c7a6` / `9d28ca0` (`app v0.9.0`) — AGY 12/12 PASS + Independent Codex Audit **`APPROVE_WITH_NOTES`** (`0` S0–S2, `F-01` `.git/refs/.DS_Store` dibersihkan & `git fsck` exit 0, `47/47` unit PASS, `27/27` WebP tertanam, `30/30` SHA-256 cocok) + **Owner Approval Eksplisit `2026-12-15 22:28:29 WIB` (`1. approve, 2. opsi A, 3. ya` → `APPROVED_CLOSED`, membuka `CP10` & menetapkan Bed B `CP12` WAJIB)**.

## 0D. Ringkasan `CP00`–`CP08` (Disetujui & Ditutup)

- `CP00`–`CP08`: Seluruhnya **`APPROVED_CLOSED`** (lihat tabel kronologis `CHECKPOINT_REGISTRY.md`).

---

## 1. Status Checkpoint Ringkas (`CP00`–`CP15`)

- `CP00`–`CP09`: **APPROVED_CLOSED**
- **`CP10`** (Audio Integration — `46` Cue Dubbing Suara Asli Owner, `app v0.10.0-alpha.1`): **`BLOCKED_PENDING_OWNER_RECORDING`** *(Mesin audio multi-kanal, pipeline mastering FFmpeg & Studio Rekam Offline `46` kalimat sudah siap & teruji; `0 / 46` rekaman suara asli Owner terpasang — dilarang menyatakan PASS sebelum rekaman Owner diproses & diuji)*
- `CP11` (Assessment & Report Misi 6 `S23`, `S25`–`S27`): **LOCKED**
- `CP12` (Bed B Expansion `S24` — **WAJIB** dalam Final Goal `World State 5` per keputusan Owner `2026-12-15 22:28 WIB`): **LOCKED**
- `CP13`–`CP15`: **LOCKED**
