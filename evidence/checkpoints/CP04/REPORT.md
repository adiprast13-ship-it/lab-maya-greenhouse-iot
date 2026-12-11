# Laporan Checkpoint `CP04` — Virtual Hardware & Misi 2 (`S06`–`S10`)

- **Proyek:** Lab Maya Smart Greenhouse IoT (`GHS-001`)
- **Acuan:** `docs/MASTER_PRODUCTION_BLUEPRINT_v1.0.md` (Bab IV Misi 2, Bab VII Rubrik 20 poin, Bab XIV CP04, `QA08`–`QA13` & `QA36`)
- **Branch:** `pilot/ghs-001`
- **Baseline Pra-CP04:** `d22783b` (`CP03-R1 APPROVED_CLOSED` oleh Owner `2026-12-11 09:58 WIB`)
- **Revisi Kode Teruji (Immutable Code Commit):** **`683a190`** (`683a1905188d2f5b8ca8db2197bd1f9ec1736f15`) — `app v0.4.0` *(pasca perbaikan temuan Codex `AUD-CP04-01` pada `2454257`)*
- **Status Gate Saat Ini:** **AGY Builder Self-Test PASS (`683a190`)** + **Codex Delta Re-Audit `APPROVE_WITH_NOTES`** (`0` S0/S1/S2 terbuka; `AUD-CP04-01` & `AUD-CP04-04` `CLOSED`; E2E independen Codex `NOT_RUN / BLOCKED_SANDBOX_EPERM`) → **STOP di gate CP04 menunggu persetujuan Owner sebelum CP05 (MQTT) dibuka**
- **Biaya Tambahan:** **Rp0**

---

## 1. Ringkasan Implementasi Mandat CP04 (`S06`–`S10`, 20 Poin Otomatis)

| Scene | Cakupan Blueprint CP04 | Poin | Implementasi & Konsekuensi Fungsional Nyata |
|---|---|---:|---|
| **S06 — Design Solution** | Arsitektur Input–Process–Output (IPO) | **4** | Drag & drop + klik/keyboard untuk slot `Input` (`Sensor Kelembapan Kapasitif`), `Process` (`ESP32`), dan `Output` (`Driver MOSFET + Pompa Air DC`). Distraktor `Pompa DC Langsung ke Pin GPIO` ditolak dengan penjelasan risiko overcurrent GPIO. |
| **S07 — Engineering Workshop** | Inventory Komponen (`QA08`) | **2** *(bagian dari 5)* | 6 komponen wajib (`sensor`, `esp32`, `mosfet`, `psu`, `pump`, `hose`) + 2 distraktor (`rgb-lamp`, `decor-buzzer`). Menolak keras jika Driver MOSFET tidak dipilih atau distraktor ikut terpilih. |
| **S08 — Installation** | Drag/Drop + Snap Zones → World State 1 (`QA08`, `QA09`) | **3** *(bagian dari 5)* | 6 zona snap sah + 2 zona perangkap nyata: `walkway-dry-tile` (sensor di luar zona akar → ADC mentok kering `3380`, tidak merespons air!) dan `hose-target-bed-b` (selang salah zona → pompa mengairi Bed B, bukan Bed A!). Model 3D State 1 (probe sensor kapasitif, kotak IP65 berisi ESP32+MOSFET+PSU, dan indikator selang salah) muncul dinamis di `GreenhouseScene.js`, sementara `dashboard.active` tetap `false`. |
| **S09 — Wiring Station** | Graf Wiring BFS + Validator Topologi (`QA10`, `QA11`) | **5** | Papan SVG interaktif 0 `innerHTML` (`UI-005`) dengan ESP32 klasik konsisten (`GPIO34` ADC, `GPIO26` OUT, `3V3`, `VIN`, `GND`), Sensor, Driver MOSFET (proteksi flyback), PSU 12V/5V, dan Pompa DC + disclaimer edukasi wajib. Pompa langsung ke GPIO memicu `DIRECT_GPIO_OVERCURRENT`; hubung singkat `POWER_SHORT`, konflik rel 12V (`ESP32_OVERVOLTAGE`), konflik rel 5V↔3.3V (`RAIL_CONFLICT_5V_3V3`), pin sensor salah (`SENSOR_WRONG_PIN`), kehilangan common ground (`MISSING_COMMON_GROUND`), dan konflik lintas-net apa pun (`CROSS_NET_WIRING_CONFLICT`) terdeteksi tuntas (diverifikasi 150+ pasangan kabel adversarial, menutup `AUD-CP04-01`). |
| **S10 — Hardware Testing** | Sensor Virtual, Kalibrasi (`QA12`), Uji Driver (`QA13`, `QA36`) | **6** *(3 + 3)* | Sensor kapasitif membaca ADC 12-bit (`0–4095`). Kalibrasi menolak bila `dryAdc <= wetAdc` atau rentang `< 400`. Pompa virtual dikendalikan lewat `GPIO26 → Driver MOSFET` menggunakan fungsi tunggal `deriveWaterFlowState()` (`controlMode: 'VIRTUAL_DRIVER'`). Air masuk **hanya ke Bed A** (ADC turun nyata `2785 → 1776`, rentang `1009`), **Bed B tetap 100% terisolasi (`48`)**, menghasilkan **Hardware Installation Report & Wiring Diagram (`20/20`)** di Engineering Journal, membuka status `M3 = AVAILABLE` tanpa mengaktifkan MQTT/dashboard. |

---

## 2. Hasil Eksekusi Verifikasi Aktual AGY (`683a190`)

| # | Perintah | Exit Code | Status | Hasil Aktual & Log |
|---|---|---:|---|---|
| 1 | `cd app && npm run test:unit` | `0` | **PASS** | `21/21` unit tests PASS (`15` CP03-R1 + `6` CP04 termasuk uji adversarial 150+ kabel lintas-net `AUD-CP04-01`) (`logs/01_unit_test.stdout.log`) |
| 2 | `cd app && npm run build:qa` | `0` | **PASS** | QA build (`VITE_ENABLE_QA_HOOK=true`) berhasil (`logs/02_build_qa.stdout.log`) |
| 3 | `cd app && TEST_PORT=4174 npm run test:e2e:qa` | `0` | **PASS** | GPU disposal dengan aset 3D baru CP04: `478 geometries / 20 textures -> 0 / 0`, `rebuiltOk: true` (`logs/03_e2e_qa_hooks.stdout.log`) |
| 4 | `cd app && npm run build` | `0` | **PASS** | Clean student production build (`dist/` `3.4M`, `21` modules, `0` `__GHS_CP03__`) (`logs/04_build_prod.stdout.log`) |
| 5 | `cd app && TEST_PORT=4174 EVIDENCE_DIR="../evidence/checkpoints/CP04" npm run test:e2e:cp04` | `0` | **PASS** | Full Misi 2 browser E2E (`S06`–`S10`, kesalahan posisi/wiring/kalibrasi ditolak, ADC `2785 → 1776` span `1009`, `bedBIsolated: true`, `20/20`, resume v4, mobile `360×800`, `0` errors, `0` external reqs) (`logs/05_e2e_cp04.stdout.log`) |
| 6 | `cd app && TEST_PORT=4174 npm run test:e2e` | `0` | **PASS** | Regresi penuh CP03-R1 (`REG-001`–`REG-005`, `productionMutableHookExposed: false`, XSS, modal focus, WebGL-off 2D, `harnessResilience: PASS`) (`logs/06_e2e_cp03_regression.stdout.log`) |
| 7 | `validate_fixture.py` + audit statis & isolasi | `0` | **PASS** | `14/14` fixture PASS; `DIST_QA_HOOK_MATCHES=0`; `SRC_INNERHTML_MATCHES=0`; `DIST_SIZE=3.4M`; `HACCP_DIRTY=0`; `CP03_ARCHIVE_DIRTY=0` (`logs/07_fixture_and_static.stdout.log`) |

---

## 3. Bukti Visual (`screenshots/`)

- `s06_ipo_design.png` — S06 Arsitektur IPO valid (`4/20`)
- `s07_workshop_inventory.png` — S07 Inventory 6 komponen wajib (`6/20`)
- `s08_wrong_placement_rejected.png` — S08 penolakan fungsional sensor di lorong + selang kuning menyimpang ke Bed B (`QA09`)
- `s08_installation_state1.png` — S08 World State 1 3D: probe sensor kapasitif di tanah Bed A + kotak panel IP65 (ESP32/MOSFET/PSU) (`9/20`)
- `s09_wiring_fault_direct_gpio.png` — S09 proteksi overcurrent saat pompa dihubungkan langsung ke GPIO26 (`QA11`)
- `s09_wiring_valid.png` — S09 papan wiring SVG 10 jalur kabel valid + checklist diagnostik hijau (`14/20`)
- `s10_hardware_testing_passed.png` — S10 kalibrasi valid (`2785`/`1776`, rentang `1009`), uji pompa via Driver MOSFET, Bed B terisolasi, & Misi 2 selesai `20/20` (`QA12`, `QA13`, `QA36`)
- `s09_mobile_360.png` — Tampilan mobile `360×800` S09 utuh tanpa clipping & tanpa overflow horizontal

---

## 4. Pemisahan Verifikasi & Stop Gate CP04

- **Builder Self-Test (AGY):** `PASS (macOS arm64)` pada `683a190`. Linux runner & perangkat fisik Core i3 / Firefox / iPhone = `NOT_RUN`.
- **Independent Codex Audit:** Audit awal `2454257` (`CODEX_CP04_AUDIT_2454257.md`) menemukan `AUD-CP04-01` (S2) → ditutup di `683a190`. **Delta Re-Audit Codex pada `683a190` (`CODEX_CP04_REAUDIT_683a190.md`):** **`APPROVE_WITH_NOTES`** (`21/21` unit PASS, 8/8 uji adversarial wiring mandiri PASS, build PASS `0` `__GHS_CP03__` / `0` `innerHTML`, fixture `14/14` PASS, `0` S0–S2 terbuka; E2E independen Codex **`NOT_RUN / BLOCKED_SANDBOX_EPERM`**).
- **Owner Gate CP04 → CP05:** `PENDING_APPROVAL`. **STOP di gate CP04** — tidak memulai CP05 (MQTT/Network/Dashboard) atau deploy sebelum tinjauan Codex dan persetujuan Owner.
