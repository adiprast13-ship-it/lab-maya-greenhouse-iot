# Changed Files — CP04 (`2454257`)

- **Immutable Code Commit SHA:** `2454257` (`24542570b8aa482284a2ebd74a76c5c2b68b99c8`)
- **Diff terhadap baseline `d22783b` (`app/`):** 15 file (`+3882 / -60` baris)

| File | Perubahan | Keterkaitan Blueprint / QA |
|---|---|---|
| `app/src/core/hardware/hardwareCatalog.js` *(baru)* | Katalog & validator IPO (`S06`), Inventory 6 wajib + 2 distraktor (`S07`), dan 8 zona snap termasuk perangkap sensor/selang salah (`S08`) | `QA08`, `QA09` |
| `app/src/core/hardware/wiringGraph.js` *(baru)* | Pinout ESP32 klasik konsisten (`GPIO34`/`GPIO26`), graf kabel BFS (common ground star/daisy-chain), & detector fault fungsional (`DIRECT_GPIO_OVERCURRENT`, `POWER_SHORT`, `ESP32_OVERVOLTAGE`, `SENSOR_WRONG_PIN`, `MISSING_COMMON_GROUND`) | `QA10`, `QA11` |
| `app/src/core/hardware/sensorModel.js` *(baru)* | Model sensor kelembapan kapasitif 12-bit ADC (`0–4095`), efek posisi di luar zona akar (mentok `3380`), & validator kalibrasi kering/basah (`span >= 400`) | `QA09`, `QA12` |
| `app/src/core/storage/localSession.js` | Naikkan `SNAPSHOT_SCHEMA_VERSION = 4` (penolakan ketat v1–v3 tanpa migrasi lossy) | `GHS-SUP-003` |
| `app/src/core/simulation/greenhouseStore.js` | Integrasi penuh `S06`–`S10`, rubrik Misi 2 (`20` poin otomatis terpisah dari 6 poin `REVIEW_REQUIRED` M1), mode pompa `VIRTUAL_DRIVER` melalui `deriveWaterFlowState()`, isolasi Bed B (`QA36`), Hardware Installation Report & Wiring Diagram, & validator snapshot v4 | `QA08`–`QA13`, `QA36`, `GHS-SUP-003`, `GHS-SUP-004` |
| `app/src/scene/assetFactory.js` & `GreenhouseScene.js` | Perakitan 3D World State 1 (probe sensor kapasitif dinamis, panel kontrol IP65 dengan ESP32 berkedip + MOSFET + PSU, selang kuning bila salah ke Bed B); tersembunyi penuh di State 0; GPU disposal `0/0` | World State 0 → 1, `AN-011`, `GHS-REV-003` |
| `app/src/ui/wiringBoard.js` *(baru)* | Papan Wiring SVG interaktif (`UI-005`, aman DOM-only tanpa `innerHTML`, akses keyboard + klik) | `UI-005`, `QA10`, `QA11`, `GHS-REV-001` |
| `app/index.html`, `app/src/styles.css`, `app/src/main.js` | Panel kontekstual `S06`–`S10`, drag & drop + fallback keyboard/klik, overlay SVG S09 responsif mobile `360px`, tampilan Hardware Report di Engineering Journal | `S06`–`S10`, A11y |
| `app/package.json` & `app/package-lock.json` | Versi `0.4.0`, tambah skrip `test:e2e:cp04` | Build & QA |
| `app/tests/unit/cp04_hardware.test.js` *(baru)* | 5 suite uji unit & integritas snapshot v4 CP04 (total 20 unit tests) | `QA08`–`QA13`, `QA36` |
| `app/tests/e2e/cp04.test.mjs` *(baru)* | E2E browser penuh `S06`–`S10` + mobile `360×800` + resume v4 | `QA08`–`QA13`, `QA36` |
