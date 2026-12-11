# Daftar Perubahan File — CP05 (`34dc5ed` → `f6354c4` → `c0b2600`)

## 1. Kode Aplikasi & Pengujian (`app/` — Commits `34dc5ed`, `f6354c4`, `9069837`, & `c0b2600`)

| File | Jenis | Ringkasan Perubahan |
|---|---|---|
| `app/src/core/iot/virtualMqttBroker.js` | Baru | Engine Virtual MQTT Broker offline internal (§6.6): `connect`, `disconnect`, `reconnect`, `publish`, `subscribe`, `unsubscribe`, topic matching (`exact`, `+`, `#`), deep-clone payload, log terbatas 80 entri, & validasi konfigurasi S11 (`Greenhouse-Lab`, `mqtt://lab-broker`, `bed-a`, `2s`). |
| `app/src/core/iot/dashboardModel.js` | Baru | Model Dashboard Builder kosong-awal (`0/4` widget), 4 widget wajib (`moisture`, `pump`, `connection`, `timestamp`), `applyBrokerEnvelopeToDashboard()` (provenance `VIRTUAL_MQTT_BROKER`), & `validateDashboardCompleteness()`. |
| `app/src/ui/iotMonitorStage.js` | Baru | Renderer aman DOM-only (`0` `innerHTML`) untuk diagram alur Publisher → Broker → Subscriber, log paket JSON 7 field, & kanvas Dashboard S13 yang membaca eksklusif dari `state.dashboard.lastMessage`. |
| `app/src/core/storage/localSession.js` | Ubah | Kenaikan `SNAPSHOT_SCHEMA_VERSION = 5` (penolakan deterministik v1–v4). |
| `app/src/core/simulation/greenhouseStore.js` | Ubah | Penambahan `SCENES.S11`–`S13`, integrasi `publishTelemetryIfDue(nowSec)` tepat 2 detik di `stepLogicalTick()`, callback `onMonitorBrokerMessage` / `onDashboardBrokerMessage`, rubrik Misi 3 (`15` poin), seluruh aksi S11–S13, IoT Configuration Report di Engineering Journal, serta validasi & re-hidrasi broker snapshot v5. |
| `app/index.html` | Ubah | Penambahan `#goto-s11-btn`, `#s12-s13-iot-stage-overlay`, `#panel-s11-network`, `#panel-s12-mqtt`, dan `#panel-s13-dashboard` (aksesibilitas label, `aria-label`, `role="alert"`, `aria-live`). |
| `app/src/styles.css` | Ubah | Gaya UI stage MQTT, flow bar, 4-widget dashboard, MQTT JSON log, `.topic-input-row`, `select:focus-visible`, dan responsif mobile `360px` (`0` horizontal overflow). |
| `app/src/main.js` | Ubah | Wiring UI S11–S13, tampilan `iotReport` pada modal Jurnal, atribut `data-*` read-only (`autoScoreM3`, `m3Status`, `m4Status`, `brokerConnected`, `publishedCount`, `dashReceivedCount`, `dashWidgetsCount`), serta pemulihan penuh input & renderer saat resume snapshot. |
| `app/package.json` & `app/package-lock.json` | Ubah | Bump versi ke `0.5.0` dan penambahan script `test:e2e:cp05`. |
| `app/tests/unit/cp05_iot_mqtt.test.js` | Baru | 5 suite unit test CP05 (`§6.6`, `QA14`–`QA19`, exact 2s cadence, wrong-topic 0-delivery & recovery, zero direct simulation read, wrong-broker disconnect cleanup, v5 snapshot provenance & resume). |
| `app/tests/e2e/cp05.test.mjs` | Baru | Uji browser Playwright lengkap M1–M3 (`S11`–`S13`, desktop `1366×768` + mobile `360×800`, `QA14`–`QA19`, Journal IoT Report, v5 save/resume live delivery, `0` errors, `0` external requests). |
| `app/src/scene/GreenhouseScene.js`, `app/src/config/denah3d.json`, `app/src/main.js`, `app/tests/e2e/cp03.test.mjs` | Ubah (`9069837` / `c0b2600`) | Perbaikan masukan Owner: `stageMode = 'ENTERING'` menghentikan idle orbit lobi saat `START`, interpolasi halus FOV (`36° → 53°`), penjangkaran timer pada RAF pertama (`13,4 m` mulus melewati pintu terbuka `95°` ke `z = -2,4 m`), serta asersi E2E gerak kamera Three.js aktual. |

## 2. Dokumentasi & Bukti Produksi

- `evidence/checkpoints/CP05/{REPORT.md,TEST_RESULTS.json,CHANGED_FILES.md,KNOWN_ISSUES.md,CODEX_CP05_AUDIT_34dc5ed.md,environment.txt,logs/*,screenshots/*}`
- `CHECKPOINT_REPORTS/CP05-IOT-MQTT-2026-12-11.md`
- `docs/production/{CURRENT_STATUS.md,SNAPSHOT_POLICY.md,CHECKPOINT_REGISTRY.md,CHECKPOINT_REGISTRY.json}`
