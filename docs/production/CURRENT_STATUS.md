# Current Production Status — Lab Maya Smart Greenhouse IoT (`GHS-001`)

> **Dokumen ini adalah satu-satunya sumber kebenaran (*single source of truth*) status produksi terkini.** Laporan historis pada `evidence/checkpoints/CP00`–`CP03` tetap dipertahankan sebagai arsip kronologis tanpa diubah riwayatnya.

- **Tanggal Pembaruan:** `2026-12-13` (WIB)
- **Branch Aktif:** `pilot/ghs-001`
- **Revisi Kode Terkini (`CP05-R1 / GHS-SUP-006` — Product Transformation + 16 Studio 3D Item Assets + Standalone Offline HTML & ZIP):** `fb08c40` (`fb08c4014dd90ff187c2577f2ea34edfdba2ccf6`) — `app v0.5.2` *(test-helper commit `b19a157`, `0` perubahan pada `app/src/`; memperluas `1ce941d` → `43ea93f` → `fb08c40`)*
- **Master Blueprint Acuan:** `docs/MASTER_PRODUCTION_BLUEPRINT_v1.0.md` (SHA256 `c14ea4341e662d21c19db0d9cf129b5d329440e0fcb9335f18c425ee054a7bef`) + Mandat `GHS-SUP-005` Rev 1.0 + Mandat `GHS-SUP-006`
- **Status Gate Aktif:** **`CP05-R1 / GHS-SUP-006 READY FOR OWNER APPROVAL (fb08c40 / 56c52a9 — AGY 12/12 PASS + CODEX DELTA RE-AUDIT APPROVE_WITH_NOTES, 0 S0–S2, 19/19 Aset WebP & Reproducible ZIP Terverifikasi; STOP GATE OWNER SEBELUM CP06)`**
- **Status CP06–CP15:** **`LOCKED`** — Dilarang memulai CP06 (Algorithm & OOP Runtime), CP07 (Faults), atau deploy sebelum audit independen Codex selesai dan Owner memberikan persetujuan eksplisit Gate `CP05` + `CP05-R1`.

---

## 0A. Ringkasan Verifikasi `CP05-R1 / GHS-SUP-006` (Revisi Kode `fb08c40`, `app v0.5.2`)

| Lapisan Verifikasi | Pelaksana | Revisi Diuji | Status Aktual | Catatan & Batasan Jujur |
|---|---|---|---|---|
| **1. Builder Self-Test** | **AGY** | `fb08c40` (`app v0.5.2`; test/packaging helpers `b19a157` + reproducible ZIP fix) | **PASS (macOS arm64, 12/12 `exit=0`)** | Unit `31/31` PASS (`106.20 ms`), Build QA + GPU Disposal (`478/20 → 0/0`), Build Produksi (`26` modul, `642 ms`, CSS `36.21 kB`, JS IIFE `774.74 kB` / `210.88 kB` gzip, `0` warning), Offline Packaging Reproducible (`Smart_Greenhouse_IoT_Premium_Offline.html = 2.39 MB` SHA-256 `0125ff93...` + `Smart_Greenhouse_IoT_Premium_Offline.zip = 1.40 MB` [`1.472.559` B] SHA-256 deterministik `ed88e836...` terverifikasi byte-identik 2× run beruntun; `0` `__GHS_CP03__`, `0` `.innerHTML` eksekusi, `0` `distraktor`, `0` `type="module"`, `0` `crossorigin`, `0` `'unsafe-inline'` skrip, `1` `'sha256-xAT9rHtiqrLfCN5E3KvHkcxOvv5ixKr4AaYN3PzJrBk='` CSP, `19` hash WebP unik / `22` referensi tertanam: 16 aset studio 3D item + 3 master Opsi D dengan SHA-256 terdaftar di `ASSET_REGISTER.json`), `CP05-R1` Multi-Viewport E2E (`32` langkah × 3 viewport `1366×768`/`1280×720`/`1920×1080` nol scroll + zero clipping S04 + 16 aset 3D termuat + mobile `360×800`), regresi penuh `CP05`/`CP04`/`CP03-R1` (`reducedMotionEntryMs: 162`, `warpFrames: 17`, `minDoorDegAtCrossing: 95°`, `harnessResilience: PASS`), **Direct `file://` E2E PASS** (`loneStandaloneHtmlVerified: true`, WebGL2 + `localStorage` v7 + unmuted audio `0` error), Video Walkthrough MP4 (`3.27 MB`, `70,96 s`, H.264 `1280×720` `25 fps` dari `file://`), Fixture `14/14` PASS, `ARCHIVE_DIRTY=0`, `HACCP_DIRTY=0`. Perangkat fisik Core i3 / Linux / Firefox / Safari otomatis / Android / iPhone & uji siswa nyata: `NOT_RUN`. |
| **2. Independent Codex Audit** | **Codex** (`codex-cli 0.162.1`, `gpt-5.6-sol`, `-s workspace-write`) | `5da85d9` → `56c52a9` | **APPROVE_WITH_NOTES** *(Unit `31/31` / Build `645 ms` / Reproducible ZIP byte-identik 2× run `ed88e836...` / HTML `0125ff93...` + CSP SHA-256 exact / `19/19` aset WebP [3 Master Opsi D + 16 Studio 3D Item] PASS `0` mismatch / Adversarial `v7` & Scope Lock PASS / `ffprobe` MP4 `70,96 s`; **`0` S0, `0` S1, `0` S2**; E2E `NOT_RUN / BLOCKED_SANDBOX_EPERM`)* | Audit awal `5da85d9` (`CODEX_CP05_R1_GHS_SUP_006_AUDIT_5da85d9.md`) mengidentifikasi S2-1/S2-2 distribusi/register; keduanya + S3-1/S3-2 diverifikasi **CLOSED** penuh pada delta re-audit `56c52a9` (`CODEX_CP05_R1_GHS_SUP_006_AUDIT.md`, `git diff fb08c40..56c52a9 -- app/src/` kosong, `ARCHIVE_DIRTY=0`, `HACCP_DIRTY=0`). |
| **3. Owner Acceptance** | **Owner (Adi)** | `fb08c40` | **PENDING (GATE `CP05-R1` STOP)** | STOP di Gate `CP05-R1` menunggu pengujian langsung Owner pada `Smart_Greenhouse_IoT_Premium_Offline.html` & keputusan Gate `CP05` + `CP05-R1`. |

### Arsip Iterasi Sebelumnya `CP05-R1` (`1ce941d`, `app v0.5.1`)
- AGY 10/10 PASS + Codex Delta Re-Audit **`APPROVE_WITH_NOTES`** (`0` S0–S2, SHA-256 CSP byte-for-byte verified; `evidence/checkpoints/CP05-R1/CODEX_CP05_R1_REAUDIT_1ce941d.md`, `CODEX_CP05_R1_REAUDIT_85a2559.md`, `CODEX_CP05_R1_AUDIT_4080e0b.md`). Diperluas oleh transformasi produk `GHS-SUP-006` (`fb08c40`).

---

## 0. Ringkasan Verifikasi CP05 (Revisi Kode `23836f5`, `app v0.5.0` — Dipertahankan)

| Lapisan Verifikasi | Pelaksana | Revisi Diuji | Status Aktual | Catatan & Batasan Jujur |
|---|---|---|---|---|
| **1. Builder Self-Test** | **AGY** | `23836f5` (`app v0.5.0`) | **PASS (macOS arm64)** | Unit `26/26` PASS (termasuk 6 regresi `AUD-CP05-01` & uji kontinuitas $C^2$ lintasan kamera), Build QA + E2E GPU Disposal (`478/20 -> 0/0`), Build Produksi (`24` modul, `3.4M`, `0` `__GHS_CP03__`, `0` `innerHTML`), CP05 E2E (`S11`–`S13`, `QA14`–`QA19`, desktop `1366×768` + mobile `360×800`, `0` error, `0` external req), CP04 E2E regression PASS, CP03-R1 E2E regression PASS (`totalFrames: 21`, `entryCameraSpanZ: 13.4m`, `entryMinRenderedZ: -2.4m`, `minDoorDegAtCrossing: 95°`, `entryStageModeOk: true`), Fixture `14/14` PASS, `HACCP_DIRTY=0`, `ARCHIVE_DIRTY=0`. Linux runner / Intel Core i3 / Firefox / iPhone Safari: `NOT_RUN`. |
| **2. Independent Codex Test** | **Codex** (`codex-cli 0.162.1`, `gpt-5.6-sol`, `-s workspace-write`) | `23836f5` | **APPROVE_WITH_NOTES** *(Unit/Build/Adversarial C2 + AUD-CP05-01/Fixture PASS; E2E `NOT_RUN / BLOCKED_SANDBOX_EPERM`)* | `git diff 23836f5..HEAD -- app/` = `0`, `26/26` unit PASS, build + `0` `__GHS_CP03__` / `0` `innerHTML`, `14/14` fixture PASS, uji 10ms lintasan kamera $C^2$ + lifecycle single-RAF/`ResizeObserver` PASS, `AUD-CP05-01` tetap `CLOSED`, scope lock CP06 (`controller.mode==='NONE'`) PASS (`0` S0–S3). E2E independen tercatat jujur sebagai `BLOCKED_SANDBOX_EPERM`. Laporan: `evidence/checkpoints/CP05/CODEX_CP05_REAUDIT_23836f5.md` *(arsip `f6354c4`: `CODEX_CP05_REAUDIT_f6354c4.md`; arsip `34dc5ed`: `CODEX_CP05_AUDIT_34dc5ed.md`)*. |
| **3. Owner Acceptance** | **Owner (Adi)** | `23836f5` | **PENDING (GATE CP05 STOP)** | STOP pada Gate CP05 menunggu keputusan eksplisit Owner sebelum CP06 (Algorithm & OOP Runtime). |

---

## 1. Ringkasan Pemisahan Peran Verifikasi (Revisi Kode `155177b`)

| Lapisan Verifikasi | Pelaksana | Revisi Diuji | Status Aktual | Catatan & Batasan Jujur |
|---|---|---|---|---|
| **1. Builder Self-Test** | **AGY** | `155177b` (`app v0.3.0`) | **PASS (macOS arm64)** | Unit `15/15`, Build QA + E2E GPU Disposal (`478/20 -> 0/0`), Build Produksi (`3.3M`, `0` `__GHS_CP03__`, `0` `innerHTML`), E2E Produksi default + `CHROME_EXECUTABLE` override (`0` error, `0` external req), Harness Resilience (`strictPort` + cleanup on browser fail), Demo Walkthrough MP4 (`1.8 MB`), Fixture Validator (`14/14`). Linux runner: `NOT_RUN` (tidak ada Docker/Linux runner lokal tanpa biaya). Perangkat fisik Intel Core i3 / Firefox / iPhone Safari: `NOT_RUN`. |
| **2. Independent Codex Test** | **Codex** (`codex-cli 0.162.1`, `gpt-5.6-sol`, `-s workspace-write`) | `155177b` | **APPROVE_WITH_NOTES** *(Unit/Build/Fixture PASS; E2E `NOT_RUN / BLOCKED_SANDBOX_EPERM`)* | Unit `15/15` PASS, Build produksi `520ms` PASS (`0` `__GHS_CP03__`, `0` `innerHTML`), Fixture `14/14` PASS, JSON & `ffprobe` MP4 (`38,84s`) PASS, `git diff 155177b..HEAD -- app/` = `0`. E2E independen **`NOT_RUN`** (`listen EPERM: operation not permitted 127.0.0.1:4174` dari sandbox macOS Seatbelt). Laporan penuh: `evidence/checkpoints/CP03-R1/CODEX_CP03_R1_AUDIT.md`. |
| **3. Supervisor Static Review** | **Supervisor** | `155177b` | **PENDING_REVIEW** | Menunggu tinjauan bundel bukti `evidence/checkpoints/CP03-R1/` dan hasil handoff Codex. |
| **4. Owner Acceptance** | **Owner (Adi)** | `4483f05` (kode `155177b`) | **APPROVED + NON-SANDBOX E2E PASS (`2026-12-11 09:58 WIB`)** | Owner menjalankan independen `TEST_PORT=4174 npm run test:e2e` pada terminal macOS di luar sandbox (`PASS`, `productionMutableHookExposed: false`, `0` error, `0` external req, `harnessResilience: PASS`; log `09_owner_independent_e2e.log`) dan memberikan persetujuan eksplisit (`Owner Approve`) untuk membuka **CP04 Virtual Hardware (Misi 2)**. |

---

## 2. Status Penutupan Temuan Audit (`CP03` + `CP03-R1`)

| ID Temuan | Severity | Sumber | Status Terkini (`155177b`) | Bukti Utama |
|---|---|---|---|---|
| **GHS-SUP-001** | S1 | Supervisor Mandate | **CLOSED (AGY & Codex verified)** | Provenance `ACTORS` (`STUDENT` / `SIMULATOR_SCENARIO` / `SYSTEM`); `REG-001`..`REG-005` PASS di unit store (AGY & Codex `15/15`) & browser E2E AGY; video `cp03_r1_walkthrough.mp4`. |
| **GHS-SUP-002** | S2 | Supervisor Mandate | **CLOSED (AGY + Codex design + Owner Non-Sandbox E2E PASS)** | Desain & kode `harness.mjs` diverifikasi Codex; runtime E2E lulus 100% pada AGY (default + `CHROME_EXECUTABLE` + resilience) dan pada rerun independen non-sandbox Owner (`4483f05`, menutup `AUD-CP03R1-01`). |
| **GHS-SUP-003** | S2 | Supervisor Mandate | **CLOSED (AGY & Codex verified — within offline client boundary)** | `schemaVersion = 3`, strict boolean/type/range/evidence/progression/report/score validator, `SNAPSHOT_POLICY.md`, produksi `0` `__GHS_CP03__` hook diverifikasi independen oleh Codex (`npm run build` + `grep`). |
| **GHS-SUP-004** | S2 | Supervisor Mandate | **CLOSED (AGY & Codex verified)** | Single `deriveWaterFlowState()` di `app/src/core/simulation/flowModel.js` + interface ekstensi CP04; seluruh 7 skenario pause/refill/resume/tank-empty/hose/paused-scenario PASS independen di unit test Codex (`15/15`). |
| **GHS-DELTA-001** | S3 | Codex Delta Audit | **CLOSED (AGY & Codex verified)** | `attemptId` + `archived: true` pada entri S04/S05 lama saat `Reset Simulasi` (tidak dihitung ulang); `Reset Sesi` menghapus 100% identitas & journal. |
| **GHS-REV-004** | S3 | Codex Audit `26392a9` | **CLOSED (AGY & Codex verified)** *(sebelumnya `PARTIAL`)* | Dinaikkan resmi dari `PARTIAL` ke `CLOSED` oleh audit independen Codex pada `155177b`. |
| **GHS-REV-001** | S1 | Codex Audit `26392a9` | **CLOSED** | `0` `innerHTML` di `app/src/`, CSP meta aktif, regresi Stored DOM XSS PASS di `155177b`. |
| **GHS-REV-002** | S2 | Codex Audit `26392a9` | **CLOSED** | Modal focus trap (`Tab`/`Shift+Tab`) & focus restoration (`Escape`/backdrop) PASS di `155177b`. |
| **GHS-REV-003** | S3 | Codex Audit `26392a9` | **CLOSED** | GPU disposal `478 geometries / 20 textures -> 0 / 0` + clean recreate PASS di `cp03_qa_hooks` (`155177b`). |
| **GHS-REV-005** | S3 | Codex Audit `26392a9` | **CLOSED** | Diperkeras oleh `GHS-SUP-003` (`schemaVersion = 3` strict typing & invariant checks). |
| **GHS-REV-006** | S3 | Codex Audit `26392a9` | **CLOSED** | Aset legacy diarsipkan; `app/dist/` tetap `3.3M`. |
| **GHS-REV-007** | S3 | Codex Audit `26392a9` | **OPEN (Hardware/OS Scope `NOT_RUN`)** | Pengujian perangkat fisik Intel Core i3 8 GB, Firefox, iPhone/Safari, dan Linux runner belum dijalankan (dijadwalkan sebelum CP08/CP13 atau saat runner gratis tersedia). |

---

## 3. Status Checkpoint Ringkas

- `CP00` (Project Audit): **PASS** (`BLK-001 CLOSED_VERIFIED`)
- `CP01` (Learning Design Lock): **APPROVED_LOCKED** (`2026-12-08 15:17 WIB`)
- `CP02` (Master World Design Lock — Opsi D): **APPROVED_LOCKED** (`2026-12-08 14:28 WIB`)
- `CP03` (Core Simulation Misi 1 — baseline `1cc8703`): **HISTORICAL — SUPERSEDED BY CP03-R1 GATE**
- `CP03-R1` (Learning Integrity & Reproducibility Hardening — `155177b` / `4483f05` / `d22783b`): **APPROVED_CLOSED (`2026-12-11 09:58 WIB`; AGY PASS + Codex `APPROVE_WITH_NOTES` + Owner Non-Sandbox E2E PASS)**
- `CP04` (Virtual Hardware — Misi 2 `S06`–`S10`, kode `683a190` / `61ca87e`, `app v0.4.0`): **APPROVED_CLOSED (`2026-12-11 11:06 WIB`; AGY PASS + Codex Delta Re-Audit `APPROVE_WITH_NOTES`, 0 S0–S2 + Owner Approve)**
- `CP05` (IoT & MQTT — Misi 3 `S11`–`S13` + transisi $C^2$ kamera pintu `START`, kode `23836f5`, `app v0.5.0`): **READY_FOR_OWNER_APPROVAL** *(AGY 8/8 logs PASS + Codex Final Delta Audit **`APPROVE_WITH_NOTES`** pada `23836f5`, `0` S0–S3; dipertahankan utuh)*
- `CP05-R1` (Product Transformation & Learning Experience Alignment — `GHS-SUP-005` + `GHS-SUP-006`, kode `fb08c40` / delta `56c52a9`, `app v0.5.2`): **READY_FOR_OWNER_APPROVAL** *(AGY 12/12 logs PASS + Codex Independent Delta Re-Audit **`APPROVE_WITH_NOTES`**, `0` S0–S2, `19/19` aset WebP & reproducible ZIP terverifikasi; **STOP di Gate Owner** sebelum `CP06`)*
- `CP06`–`CP15`: **LOCKED**
