# Changed Files — CP03 (Core Simulation & Misi 1)

## Perbaikan Audit Codex (`app v0.2.2` — `GHS-REV-001` s.d. `GHS-REV-006`)
- `app/index.html` (penambahan CSP ketat `<meta http-equiv="Content-Security-Policy">` & banner `#corrupt-session-notice` di S00)
- `app/package.json` (versi `0.2.2`)
- `app/src/main.js` (penghapusan 100% `innerHTML`, DOM builder aman `createElement` + `textContent`, modal focus trap `Tab`/`Shift+Tab`, background `inert`, focus restoration pada `Escape`/backdrop, `pagehide` teardown, pemulihan snapshot rusak)
- `app/src/core/storage/localSession.js` (`SNAPSHOT_SCHEMA_VERSION = 2`, `inspectLocalSession()`)
- `app/src/core/simulation/greenhouseStore.js` (reset penuh deterministik `resetManualSimulation()`, allowlist & clamping ketat + recompute skor dari evidence di `restoreSnapshot()`)
- `app/src/scene/GreenhouseScene.js` (disposal penuh GPU geometry/material/texture/`shadow.map`/`envRT`)
- `app/tests/unit/cp03_simulation.test.js` (tes deep-equal reset & validasi/anti-tamper snapshot)
- `app/tests/e2e/cp03.test.mjs` (tes regresi Stored XSS sebelum/sesudah reload, focus trap & restoration modal, GPU dispose `482/23 -> 0/0`, dan pemulihan snapshot rusak)
- `docs/archive/legacy_pilot_public_assets/*` (pengarsipan 6 aset legacy dari `app/public/assets/` agar `dist/` ramping `3.3 MB`)

## Ditambahkan (CP03 Awal & v002)
- `app/public/assets/bg_greenhouse_exterior_v002.webp` (master realistis v002 Opsi D — v001 tetap utuh)
- `app/public/assets/bg_greenhouse_master_v002.webp` (master realistis v002 Opsi D — v001 tetap utuh)
- `app/public/assets/bg_bed_a_closeup_v002.webp` (master realistis v002 Opsi D — v001 tetap utuh)
- `docs/production/master_visual_D/bg_*_v002.{png,webp}`
- `app/src/scene/pbrTextures.js` (generator tekstur PBR lokal Rp0: daun melon 5-lobus bergerigi, kulit melon jaring, tanah 3 kondisi, lantai beton, dinding bedeng galvanis, rumput halaman, langit pagi)
- `app/src/scene/assetFactory.js` (geometri & rakitan 3D realistis: tanaman melon rambat + buah + tali penyangga, bedeng galvanis berbingkai kayu + tanah 3D, tangki HDPE berusuk + sight-glass, pompa DC bersirip, sakelar IP65, pipa PE + fitting PVC + drip emitter + tetesan air, arsitektur greenhouse + pintu berbingkai aluminium)
- `app/scripts/render_realistic_assets_v002.mjs`
- `evidence/checkpoints/CP03/screenshots/asset_showcase_realistic.png`
- `app/public/assets/bg_greenhouse_exterior_v001.webp` (salinan master terkunci CP02 Opsi D)
- `app/public/assets/bg_greenhouse_master_v001.webp` (salinan master terkunci CP02 Opsi D)
- `app/public/assets/bg_bed_a_closeup_v001.webp` (salinan master terkunci CP02 Opsi D)
- `app/src/core/clock/virtualClock.js`
- `app/src/core/simulation/moistureModel.js`
- `app/src/core/simulation/greenhouseStore.js`
- `app/src/core/storage/localSession.js`
- `app/tests/unit/cp03_simulation.test.js`
- `app/tests/e2e/cp03.test.mjs`
- `evidence/checkpoints/CP03/REPORT.md`
- `evidence/checkpoints/CP03/TEST_RESULTS.json`
- `evidence/checkpoints/CP03/CHANGED_FILES.md`
- `evidence/checkpoints/CP03/KNOWN_ISSUES.md`
- `evidence/checkpoints/CP03/screenshots/*.png` (10 screenshot bukti verifikasi visual)
- `CHECKPOINT_REPORTS/CP03-CORE-SIM-2026-12-08.md`

## Dimodifikasi
- `app/package.json` (versi `0.2.0`, `test:e2e` -> `tests/e2e/cp03.test.mjs`)
- `app/vite.config.js` (penambahan `manualChunks: { three: ['three'] }`)
- `app/index.html` (alur S00–S05, tata letak 5 zona Opsi D, inline SVG favicon)
- `app/src/styles.css` (tema terkunci Opsi D, kunci desktop 100dvh, tap target >=44px, responsif 360px)
- `app/src/scene/GreenhouseScene.js` (palet Opsi D State 0 murni, dinamika tanah/tangki/sakelar/pulsa air/cahaya, pemisahan pin hotspot)
- `app/src/main.js` (orkestrasi S00–S05 dari Single Source of Truth, live simulation ticker, modal aksesibel, resume & reset bersih)
- `evidence/checkpoints/CP01/REPORT.md` (pencatatan penguncian CP01 oleh Owner)
- `docs/production/ASSET_REGISTER.json` (pembaruan `approvalStatus` CP01+CP02 terkunci)
- `docs/production/manifests/scenes_v1.0.json` (pembaruan `approvalStatus` CP01 terkunci)
- `docs/production/PRODUCTION_REGISTRY.json` (status CP01 terkunci, CP03 PASS)
- `docs/production/CHECKPOINT_REGISTRY.json` & `CHECKPOINT_REGISTRY.md` (status CP01 terkunci, CP03 PASS)
