# Laporan Checkpoint — `CP04` (Virtual Hardware & Misi 2: `S06`–`S10`)

- **Tanggal:** 11 Desember 2026
- **Branch:** `pilot/ghs-001`
- **Revisi Kode Teruji:** **`683a190`** (`app v0.4.0`, `SNAPSHOT_SCHEMA_VERSION = 4`, menutup `AUD-CP04-01`)
- **Laporan Lengkap:** `evidence/checkpoints/CP04/REPORT.md`
- **Hasil Uji AGY:**
  1. `npm run test:unit` — **PASS** (`21/21`, termasuk 150+ pasangan kabel adversarial lintas-net `AUD-CP04-01`, exit `0`)
  2. `npm run build:qa && TEST_PORT=4174 npm run test:e2e:qa` — **PASS** (GPU disposal `478/20 -> 0/0`, exit `0`)
  3. `npm run build` — **PASS** (`dist/` `3.4M`, `0` `__GHS_CP03__`, `0` `innerHTML`, exit `0`)
  4. `TEST_PORT=4174 npm run test:e2e:cp04` — **PASS** (`S06`–`S10`, `QA08`–`QA13`, `QA36`, ADC `2785 -> 1776` span `1009`, `bedBIsolated: true`, `20/20`, mobile `360×800`, resume v4, `0` errors)
  5. `TEST_PORT=4174 npm run test:e2e` — **PASS** (regresi penuh CP03-R1 `REG-001`–`REG-005` + `harnessResilience: PASS`)
  6. `validate_fixture.py` — **PASS** (`14/14`)
- **Gate CP04:** Menunggu audit independen Codex & persetujuan Owner. **CP05 (MQTT) dan deploy belum dimulai.**
