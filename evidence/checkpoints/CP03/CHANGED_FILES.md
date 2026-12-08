# Changed Files — CP03 (Core Simulation & Misi 1)

## Ditambahkan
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
