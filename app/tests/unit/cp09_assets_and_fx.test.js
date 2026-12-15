import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  STATION_BACKDROP_MAP,
  SUPERVISOR_AVATAR_MAP,
  derive3DFxState,
  deriveControlPanel3DStatus,
  resolveSupervisorExpression,
} from '../../src/core/assets/finalAssetCatalog.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const assetsRoot = path.resolve(__dirname, '../../public/assets');

function assertValidWebP(filePath, maxBytes) {
  assert.equal(fs.existsSync(filePath), true, `Missing asset: ${filePath}`);
  const buf = fs.readFileSync(filePath);
  assert.ok(buf.length > 500, `Asset too small/corrupt: ${filePath}`);
  assert.ok(buf.length <= maxBytes, `Asset exceeds budget (${buf.length} > ${maxBytes}): ${filePath}`);
  assert.equal(buf.subarray(0, 4).toString('ascii'), 'RIFF', `Invalid RIFF header: ${filePath}`);
  assert.equal(buf.subarray(8, 12).toString('ascii'), 'WEBP', `Invalid WEBP signature: ${filePath}`);
}

test('CP09 Paket A/C/D: All 27 active WebP assets (3 master + 16 studio items + 4 supervisor + 4 backdrops) exist, have valid RIFF/WEBP headers, and meet Core i3 size budgets', () => {
  const masterFiles = fs.readdirSync(assetsRoot).filter((f) => f.endsWith('.webp'));
  const itemFiles = fs.readdirSync(path.join(assetsRoot, 'items')).filter((f) => f.endsWith('.webp'));
  const charFiles = fs.readdirSync(path.join(assetsRoot, 'characters')).filter((f) => f.endsWith('.webp'));
  const bgFiles = fs.readdirSync(path.join(assetsRoot, 'backdrops')).filter((f) => f.endsWith('.webp'));

  assert.equal(masterFiles.length, 3, 'Expected exactly 3 Master Option D WebPs');
  assert.equal(itemFiles.length, 16, 'Expected exactly 16 Studio 3D PBR item WebPs');
  assert.equal(charFiles.length, 4, 'Expected exactly 4 Supervisor expression WebPs');
  assert.equal(bgFiles.length, 4, 'Expected exactly 4 Station backdrop WebPs');
  assert.equal(masterFiles.length + itemFiles.length + charFiles.length + bgFiles.length, 27);

  masterFiles.forEach((f) => assertValidWebP(path.join(assetsRoot, f), 250 * 1024));
  itemFiles.forEach((f) => assertValidWebP(path.join(assetsRoot, 'items', f), 80 * 1024));
  Object.values(SUPERVISOR_AVATAR_MAP).forEach((rel) => {
    assertValidWebP(path.resolve(assetsRoot, '..', rel.replace(/^\.\//, '')), 40 * 1024);
  });
  Object.values(STATION_BACKDROP_MAP).forEach((rel) => {
    assertValidWebP(path.resolve(assetsRoot, '..', rel.replace(/^\.\//, '')), 80 * 1024);
  });
});

test('CP09 Paket A: resolveSupervisorExpression maps every scene, error, fault, and pass state deterministically', () => {
  assert.equal(resolveSupervisorExpression({ sceneId: 'S00' }), 'neutral');
  assert.equal(resolveSupervisorExpression({ sceneId: 'S02' }), 'explaining');
  assert.equal(resolveSupervisorExpression({ sceneId: 'S07' }), 'explaining');
  assert.equal(resolveSupervisorExpression({ sceneId: 'S09' }), 'explaining');
  assert.equal(resolveSupervisorExpression({ sceneId: 'S16' }), 'explaining');
  assert.equal(resolveSupervisorExpression({ sceneId: 'S04', bedA: { visual: { band: 'WET' } } }), 'concerned');
  assert.equal(resolveSupervisorExpression({ sceneId: 'S09', wiring: { hardwareFault: 'OVERCURRENT' } }), 'concerned');
  assert.equal(resolveSupervisorExpression({ sceneId: 'S19', faults: { dashboardStale: true } }), 'concerned');
  assert.equal(resolveSupervisorExpression({ sceneId: 'S20', faults: { sensorFaultActive: true, faultLatched: true } }), 'concerned');
  assert.equal(resolveSupervisorExpression({ sceneId: 'S14' }, { hasActiveError: true }), 'concerned');
  assert.equal(resolveSupervisorExpression({ sceneId: 'S05', missions: { M1: { status: 'PASSED' } } }), 'approving');
  assert.equal(resolveSupervisorExpression({ sceneId: 'S10', missions: { M2: { status: 'PASSED' } } }), 'approving');
  // Historical sensorTimeoutTriggered=true after recovery + M5 PASSED must show approving, NOT concerned!
  assert.equal(
    resolveSupervisorExpression({
      sceneId: 'S22',
      faults: { sensorTimeoutTriggered: true, sensorFaultActive: false, faultLatched: false, dashboardStale: false },
      missions: { M5: { status: 'PASSED' } },
    }),
    'approving'
  );
});

test('CP09 Paket B: deriveControlPanel3DStatus provides non-color text & icon badges for all 7 hardware/world/fault states', () => {
  const cases = [
    [{ worldState: 0 }, 'STANDBY'],
    [{ worldState: 1, wiring: { valid: true } }, 'STATE1_HW'],
    [{ worldState: 2, broker: { connected: true } }, 'STATE2_MQTT'],
    [{ worldState: 3, controller: { mode: 'STUDENT_OOP_AUTO' } }, 'STATE3_AUTO'],
    [{ worldState: 4, controller: { mode: 'STUDENT_OOP_AUTO' } }, 'STATE4_RELIABLE'],
    [{ worldState: 3, faults: { dashboardStale: true } }, 'STALE'],
    [{ worldState: 3, faults: { faultLatched: true, dashboardStale: true } }, 'FAULT_LATCH'],
  ];
  for (const [st, expectedCode] of cases) {
    const out = deriveControlPanel3DStatus(st);
    assert.equal(out.code, expectedCode);
    assert.ok(typeof out.text === 'string' && out.text.length >= 6, `Non-color badge text required for ${expectedCode}`);
    assert.ok(typeof out.colorHex === 'number');
  }
});

test('CP09 Paket B: derive3DFxState strictly honors simulation pause and reducedMotion (GHS-SUP-005 §12)', () => {
  assert.deepEqual(derive3DFxState({ isFlowing: true, pumpOn: true, paused: false, reducedMotion: false }), {
    dropletsVisible: true,
    dropletsAnimated: true,
    pumpVibrating: true,
    ledBlinking: true,
  });
  // Paused freezes all animations & pump vibration immediately
  assert.deepEqual(derive3DFxState({ isFlowing: true, pumpOn: true, paused: true, reducedMotion: false }), {
    dropletsVisible: true,
    dropletsAnimated: false,
    pumpVibrating: false,
    ledBlinking: false,
  });
  // Reduced motion disables continuous movement & vibration
  assert.deepEqual(derive3DFxState({ isFlowing: true, pumpOn: true, paused: false, reducedMotion: true }), {
    dropletsVisible: true,
    dropletsAnimated: false,
    pumpVibrating: false,
    ledBlinking: false,
  });
  // Stopped flow hides droplets & stops pump vibration
  assert.deepEqual(derive3DFxState({ isFlowing: false, pumpOn: false, paused: false, reducedMotion: false }), {
    dropletsVisible: false,
    dropletsAnimated: false,
    pumpVibrating: false,
    ledBlinking: true,
  });
});
