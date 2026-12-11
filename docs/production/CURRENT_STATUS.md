# Current Production Status — Lab Maya Smart Greenhouse IoT (`GHS-001`)

> **Dokumen ini adalah satu-satunya sumber kebenaran (*single source of truth*) status produksi terkini.** Laporan historis pada `evidence/checkpoints/CP00`–`CP03` tetap dipertahankan sebagai arsip kronologis tanpa diubah riwayatnya.

- **Tanggal Pembaruan:** `2026-12-11` (WIB)
- **Branch Aktif:** `pilot/ghs-001`
- **Revisi Kode Terkini (CP03-R1 Hardening):** `155177b` (`155177bdb28751a33e23fa836948ca477649ad0c`) — `app v0.3.0`
- **Master Blueprint Acuan:** `docs/MASTER_PRODUCTION_BLUEPRINT_v1.0.md` (SHA256 `c14ea4341e662d21c19db0d9cf129b5d329440e0fcb9335f18c425ee054a7bef`)
- **Status Gate Aktif:** **`CP03-R1 CODEX APPROVE_WITH_NOTES (E2E INDEPENDEN BLOCKED_SANDBOX_EPERM) — MENUNGGU TINJAUAN SUPERVISOR & PERSETUJUAN OWNER`**
- **Status CP04 (Virtual Hardware):** **`HOLD`** — Dilarang memulai implementasi CP04, MQTT, OOP runtime, Bed B, atau dashboard aktif sebelum Supervisor meninjau bukti CP03-R1 dan Owner menyetujui pembukaan gate.

---

## 1. Ringkasan Pemisahan Peran Verifikasi (Revisi Kode `155177b`)

| Lapisan Verifikasi | Pelaksana | Revisi Diuji | Status Aktual | Catatan & Batasan Jujur |
|---|---|---|---|---|
| **1. Builder Self-Test** | **AGY** | `155177b` (`app v0.3.0`) | **PASS (macOS arm64)** | Unit `15/15`, Build QA + E2E GPU Disposal (`478/20 -> 0/0`), Build Produksi (`3.3M`, `0` `__GHS_CP03__`, `0` `innerHTML`), E2E Produksi default + `CHROME_EXECUTABLE` override (`0` error, `0` external req), Harness Resilience (`strictPort` + cleanup on browser fail), Demo Walkthrough MP4 (`1.8 MB`), Fixture Validator (`14/14`). Linux runner: `NOT_RUN` (tidak ada Docker/Linux runner lokal tanpa biaya). Perangkat fisik Intel Core i3 / Firefox / iPhone Safari: `NOT_RUN`. |
| **2. Independent Codex Test** | **Codex** (`codex-cli 0.162.1`, `gpt-5.6-sol`, `-s workspace-write`) | `155177b` | **APPROVE_WITH_NOTES** *(Unit/Build/Fixture PASS; E2E `NOT_RUN / BLOCKED_SANDBOX_EPERM`)* | Unit `15/15` PASS, Build produksi `520ms` PASS (`0` `__GHS_CP03__`, `0` `innerHTML`), Fixture `14/14` PASS, JSON & `ffprobe` MP4 (`38,84s`) PASS, `git diff 155177b..HEAD -- app/` = `0`. E2E independen **`NOT_RUN`** (`listen EPERM: operation not permitted 127.0.0.1:4174` dari sandbox macOS Seatbelt). Laporan penuh: `evidence/checkpoints/CP03-R1/CODEX_CP03_R1_AUDIT.md`. |
| **3. Supervisor Static Review** | **Supervisor** | `155177b` | **PENDING_REVIEW** | Menunggu tinjauan bundel bukti `evidence/checkpoints/CP03-R1/` dan hasil handoff Codex. |
| **4. Owner Acceptance** | **Owner (Adi)** | `155177b` | **PENDING_APPROVAL** | Menunggu keputusan buka gate CP03-R1 sebelum CP04 boleh dimulai. |

---

## 2. Status Penutupan Temuan Audit (`CP03` + `CP03-R1`)

| ID Temuan | Severity | Sumber | Status Terkini (`155177b`) | Bukti Utama |
|---|---|---|---|---|
| **GHS-SUP-001** | S1 | Supervisor Mandate | **CLOSED (AGY & Codex verified)** | Provenance `ACTORS` (`STUDENT` / `SIMULATOR_SCENARIO` / `SYSTEM`); `REG-001`..`REG-005` PASS di unit store (AGY & Codex `15/15`) & browser E2E AGY; video `cp03_r1_walkthrough.mp4`. |
| **GHS-SUP-002** | S2 | Supervisor Mandate | **CLOSED (AGY) / PARTIAL (Codex runtime `BLOCKED_SANDBOX_EPERM`)** | Desain & kode `harness.mjs` diverifikasi lengkap oleh Codex (Playwright Chromium default, `CHROME_EXECUTABLE`, strict port, cleanup, `EVIDENCE_DIR`, metadata) & PASS 100% di AGY; namun runtime E2E di sandbox Codex terblokir `listen EPERM` (`AUD-CP03R1-01`). Memerlukan rerun E2E di lingkungan yang mengizinkan bind localhost sebelum CP04 dibuka. |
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
- `CP03-R1` (Learning Integrity & Reproducibility Hardening — `155177b`): **AGY SELF-TEST PASS + CODEX INDEPENDENT AUDIT `APPROVE_WITH_NOTES` (Unit/Build/Fixture PASS; E2E `NOT_RUN / BLOCKED_SANDBOX_EPERM`) — PENDING SUPERVISOR REVIEW & OWNER APPROVAL**
- `CP04`–`CP15`: **HOLD / LOCKED** (tidak dimulai sebelum persetujuan CP03-R1)
