## Ringkasan Eksekutif & Putusan Gate CP04

**Putusan independen: REJECT**

Revisi dan mayoritas implementasi CP04 terverifikasi baik:

- Branch `pilot/ghs-001`, HEAD `4df7010`.
- Tidak ada perubahan kode `app/` setelah revisi teruji `2454257`.
- Unit test **20/20 PASS**.
- Production build dan pemeriksaan statis PASS.
- Fixture validator **14 kasus PASS**.
- E2E independen **NOT_RUN / BLOCKED_SANDBOX_EPERM**, bukan PASS.
- Tidak ada file terlacak yang saya ubah.

Namun ditemukan defect fungsional pada validator wiring: penambahan kabel salah `PSU 5V → ESP32 3V3` ke rangkaian canonical tetap menghasilkan:

```json
{
  "wiringValid": true,
  "hardwareFault": null,
  "faultCodes": [],
  "issues": []
}
```

Validator hanya mendeteksi rail daya yang terhubung ke GND dan overvoltage 12 V; konflik 5 V terhadap net 3,3 V belum dideteksi di [wiringGraph.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/hardware/wiringGraph.js:131). Karena QA10 berstatus critical dan mandat CP04 mensyaratkan kabel salah menghasilkan kesalahan, exit gate “perangkat virtual yang berfungsi” belum terpenuhi sepenuhnya.

## Perintah Independen Codex

| Perintah | Exit Code | Status | Output Kunci |
|---|---:|---|---|
| `git log -4 --oneline` | 0 | PASS | HEAD `4df7010`; kode CP04 `2454257`; dua revisi terdahulu `d22783b`, `4483f05` |
| `git diff 2454257..HEAD -- app/` | 0 | PASS | Kosong; 0 perubahan kode setelah `2454257` |
| `cd app && npm run test:unit` | 0 | PASS | `tests 20`, `pass 20`, `fail 0`: 15 CP03-R1 + 5 CP04 |
| `cd app && npm run build` | 0 | PASS | Vite build berhasil, 21 modul; warning non-blocking chunk Three.js 508,26 kB |
| `grep -rn '__GHS_CP03__' app/dist/` | 1 | PASS | 0 match; QA hook tidak masuk production bundle |
| `grep -rn 'innerHTML' app/src/` | 1 | PASS | 0 match |
| `TEST_PORT=4174 … npm run test:e2e:cp04` | 1 | **NOT_RUN** | `listen EPERM: operation not permitted 127.0.0.1:4174`; `BLOCKED_SANDBOX_EPERM` |
| `python3 Greenhouse_IoT_Starter_v0.1/qa/validate_fixture.py` | 0 | PASS | `14 independent cases` PASS; application/browser/physical acceptance NOT_RUN |
| Uji adversarial canonical wiring + `PSU 5V → ESP32 3V3` | 0 | **FAIL** | Rangkaian salah tetap `wiringValid=true`, tanpa fault/issue |
| `git status --short -- app/ evidence/checkpoints/CP04 docs/production` | 0 | PASS | Tidak ada perubahan file terlacak akibat audit |

## Evaluasi Kepatuhan Blueprint CP04

| Area | Status | Evaluasi dan bukti |
|---|---|---|
| S06 IPO Architecture — 4 poin | PASS | Mapping Input–Process–Output dan distraktor direct GPIO tersedia; validator memberi alasan penolakan. [hardwareCatalog.js:6](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/hardware/hardwareCatalog.js:6), [hardwareCatalog.js:222](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/hardware/hardwareCatalog.js:222) |
| S07 Workshop Inventory — 2 poin | PASS | Enam komponen wajib termasuk MOSFET; distraktor ditolak. [hardwareCatalog.js:57](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/hardware/hardwareCatalog.js:57), [hardwareCatalog.js:245](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/hardware/hardwareCatalog.js:245) |
| S08 Installation — 3 poin; QA08–QA09 | PASS | Drag/drop dan fallback native button keyboard tersedia. Trap sensor dan hose menghasilkan konsekuensi model nyata. [main.js:1125](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/main.js:1125), [hardwareCatalog.js:131](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/hardware/hardwareCatalog.js:131), [sensorModel.js:117](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/hardware/sensorModel.js:117), [greenhouseStore.js:703](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:703) |
| World State 0 → 1 | PASS | Hardware State 1 muncul setelah penempatan; dashboard tetap tidak aktif. [greenhouseStore.js:749](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:749), [assetFactory.js:1444](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/scene/assetFactory.js:1444), [GreenhouseScene.js:238](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/scene/GreenhouseScene.js:238) |
| S09 BFS/Common Ground | PASS | Connected-component BFS mendukung star/daisy-chain common ground. [wiringGraph.js:86](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/hardware/wiringGraph.js:86), [wiringGraph.js:188](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/hardware/wiringGraph.js:188) |
| S09 Proteksi wajib | PASS | `DIRECT_GPIO_OVERCURRENT`, `POWER_SHORT`, `ESP32_OVERVOLTAGE` 12 V, dan `SENSOR_WRONG_PIN` tersedia. [wiringGraph.js:146](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/hardware/wiringGraph.js:146), [wiringGraph.js:172](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/hardware/wiringGraph.js:172), [wiringGraph.js:214](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/hardware/wiringGraph.js:214) |
| S09 QA10 — kabel salah ditolak | **FAIL** | Konflik 5 V–3,3 V tidak dianggap fault dan masih dapat memperoleh `wiringValid=true`. Tidak sesuai mandat umum “kabel salah menghasilkan kesalahan”. |
| Papan SVG, keyboard, 0 `innerHTML`, disclaimer | PASS | SVG dibuat melalui safe DOM, pin/wire keyboard-accessible; disclaimer tersedia. [wiringBoard.js:3](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/ui/wiringBoard.js:3), [wiringBoard.js:97](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/ui/wiringBoard.js:97), [wiringBoard.js:145](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/ui/wiringBoard.js:145), [index.html:176](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/index.html:176) |
| S10 Kalibrasi — QA12 | PASS | ADC responsif, rentang 12-bit, polaritas dry/wet dan minimum span 400 divalidasi. [sensorModel.js:8](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/hardware/sensorModel.js:8), [sensorModel.js:19](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/hardware/sensorModel.js:19) |
| S10 Uji Aktuator — QA11/QA13 | PASS | Pompa driver memerlukan wiring valid dan menggunakan satu `deriveWaterFlowState()`. [greenhouseStore.js:1547](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:1547), [flowModel.js:6](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/flowModel.js:6) |
| QA36 Bed B isolation | PASS | Bed A dan Bed B diturunkan dari flow derivation yang sama tetapi jalurnya terisolasi; laporan memeriksa baseline Bed B. [greenhouseStore.js:723](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:723), [greenhouseStore.js:1585](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:1585) |
| Rubrik 20 poin dan laporan | PASS | Distribusi 4+2+3+5+3+3 dan Hardware Installation Report/Wiring Diagram terimplementasi. [greenhouseStore.js:159](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:159), [greenhouseStore.js:1632](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:1632) |
| Pompa manual virtual; MQTT/dashboard nonaktif | PASS | Akhir M2 mematikan pompa; mode dilaporkan `MANUAL_VIA_VIRTUAL_DRIVER`. Network, broker, dan dashboard tetap false. [greenhouseStore.js:1623](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:1623), [greenhouseStore.js:1645](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:1645), [greenhouseStore.js:625](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:625) |
| Snapshot schema v4 | PASS | Versi 4 dan validator strict typing/progression/wiring/calibration/score tersedia. [localSession.js:5](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/storage/localSession.js:5), [greenhouseStore.js:184](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:184) |
| CP03-R1 regression | PASS untuk unit/static; E2E independen NOT_RUN | REG-001..005 dan GHS-SUP-001..004/GHS-DELTA-001 lulus dalam 20 unit test; production QA hook 0 match. Browser regression didukung log AGY, tetapi tidak dieksekusi ulang secara independen karena EPERM. |
| Bundle bukti dan registry | PASS | REPORT, JSON, changed files, known issues, environment, seluruh log dan delapan screenshot tersedia. Registry/status masih benar menandai CP04 pending dan CP05 locked. [REPORT.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/evidence/checkpoints/CP04/REPORT.md), [TEST_RESULTS.json](/Volumes/ADI/Lab%20Maya%20Greenhouse/evidence/checkpoints/CP04/TEST_RESULTS.json), [CHECKPOINT_REGISTRY.md:18](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/CHECKPOINT_REGISTRY.md:18) |

## Temuan dan Catatan Residual

| ID | Severity | Temuan | Dampak |
|---|---|---|---|
| AUD-CP04-01 | **S2 – Major** | Validator tidak mendeteksi short/conflict antar-rail 5 V dan 3,3 V. Canonical wiring ditambah `psu:5V ↔ esp32:3V3` tetap lulus. | QA10 critical dan mandat “kabel salah menghasilkan kesalahan” tidak sepenuhnya terpenuhi; dapat memberi skor wiring 5 poin pada topologi yang salah. |
| AUD-CP04-02 | S3 – Test environment | E2E independen gagal bind karena sandbox `EPERM`. | Tidak ada konfirmasi browser runtime independen pada sesi audit ini. Bukti E2E AGY tetap tersedia dan provenance-nya konsisten, tetapi bukan pengganti rerun independen. |
| AUD-CP04-03 | S3 – Performance | Build memberi warning chunk Three.js 508,26 kB. | Non-blocking untuk correctness; pantau pada gate optimasi/perangkat target. |
| AUD-CP04-04 | S3 – Coverage | Unit S09 menguji direct GPIO, 12 V short, wrong ADC pin, missing GND, dan topology valid, tetapi tidak menguji konflik antar-rail 5 V/3,3 V. [cp04_hardware.test.js:144](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/tests/unit/cp04_hardware.test.js:144) | Menjelaskan mengapa 20/20 PASS tidak menangkap AUD-CP04-01. |

Tidak ditemukan S0 atau S1. Bundle bukti saat ini masih menyatakan Codex `PENDING_HANDOFF`, sehingga tidak ada klaim audit independen palsu sebelum laporan ini.

## Rekomendasi untuk Owner

Sebelum CP05:

1. Pertahankan CP04 dalam status pending/rejected dan CP05 tetap locked.
2. Perbaiki validator agar mendeteksi konflik antar-rail, setidaknya:

   - 12 V terhadap 5 V/3,3 V/GPIO/sensor;
   - 5 V terhadap 3,3 V/GPIO ADC;
   - rail positif berbeda yang berada pada connected component yang sama.

3. Tambahkan unit regression untuk canonical wiring + setiap kabel ekstra berbahaya, termasuk kasus `PSU 5V → ESP32 3V3`; semua harus menghasilkan fault dan `wiringValid=false`.
4. Jalankan kembali 20 unit test, build/grep, dan E2E CP04 di lingkungan non-sandbox.
5. Setelah bukti revisi diperbarui dan audit ulang PASS, Owner dapat mempertimbangkan approval CP04. Jangan memulai CP05 sebelum itu.