import test from 'node:test';
import assert from 'node:assert/strict';
import { createVirtualClock } from '../../src/core/clock/virtualClock.js';
import {
  DEFAULT_MOISTURE_PARAMS,
  classifySoilVisual,
  stepMoisture,
} from '../../src/core/simulation/moistureModel.js';
import {
  SCENES,
  S03_PHASES,
  createGreenhouseStore,
} from '../../src/core/simulation/greenhouseStore.js';
import {
  clearLocalSession,
  loadLocalSession,
  saveLocalSession,
} from '../../src/core/storage/localSession.js';

test('State 0 starts strictly conventional: zero IoT hardware, inactive dashboard, zero digital moisture exposed (QA03, QA04)', () => {
  const store = createGreenhouseStore();
  assert.equal(store.state.worldState, 0);
  assert.equal(store.state.sceneId, SCENES.S00);
  assert.equal(store.state.hardware.installed, false);
  assert.equal(store.state.wiring.valid, false);
  assert.equal(store.state.network.connected, false);
  assert.equal(store.state.broker.connected, false);
  assert.equal(store.state.dashboard.active, false);
  assert.equal(store.state.bedA.sensor.installed, false);

  const visible = store.getStudentVisibleBedAStatus();
  assert.equal(visible.hasDigitalSensor, false);
  assert.equal(visible.moistureNumber, null, 'Digital moisture number MUST be null before sensor installation');
  assert.equal(visible.visual.band, 'DRY');
});

test('Pump ON raises Bed A moisture & drains tank while Bed B stays isolated; Pump OFF stops flow immediately (QA05, QA06)', () => {
  const store = createGreenhouseStore();
  const bedAStart = store.state.bedA.moistureIndex;
  const bedBStart = store.state.bedB.moistureIndex;
  const tankStart = store.state.tank.levelPct;

  assert.equal(store.setManualPump(true), true);
  assert.equal(store.state.bedA.irrigation.isFlowing, true);

  store.advanceVirtualSeconds(600); // +10 minutes
  assert.ok(store.state.bedA.moistureIndex > bedAStart + 15, 'Pump ON must increase Bed A moisture');
  assert.ok(store.state.tank.levelPct < tankStart, 'Pump ON must consume tank water');
  assert.equal(store.state.bedB.moistureIndex, bedBStart, 'Bed B must remain strictly isolated');

  const tankBeforeOff = store.state.tank.levelPct;
  assert.equal(store.setManualPump(false), true);
  assert.equal(store.state.bedA.irrigation.isFlowing, false, 'Pump OFF must stop flow immediately');

  const moistureAfterOff = store.state.bedA.moistureIndex;
  store.advanceVirtualSeconds(1800); // +30 minutes with pump OFF
  assert.ok(store.state.bedA.moistureIndex < moistureAfterOff, 'Soil must dry when pump is OFF');
  assert.equal(store.state.tank.levelPct, tankBeforeOff, 'Tank must not drain when pump is OFF');
});

test('Moisture index & tank level strictly stay within [0, 100] and empty tank stops watering (QA06)', () => {
  // Extreme drying
  let m = 5;
  let tank = 100;
  for (let i = 0; i < 10000; i++) {
    const r = stepMoisture({ moistureIndex: m, tankLevelPct: tank, pumpOn: false }, 1);
    m = r.moistureIndex;
    tank = r.tankLevelPct;
    assert.ok(m >= 0 && m <= 100);
    assert.ok(tank >= 0 && tank <= 100);
  }
  assert.equal(m, 0);
  assert.equal(classifySoilVisual(m).band, 'DRY');

  // Extreme watering until tank empties
  m = 80;
  tank = 5;
  let depletedSeen = false;
  for (let i = 0; i < 600; i++) {
    const r = stepMoisture({ moistureIndex: m, tankLevelPct: tank, pumpOn: true }, 1);
    m = r.moistureIndex;
    tank = r.tankLevelPct;
    assert.ok(m >= 0 && m <= 100);
    assert.ok(tank >= 0 && tank <= 100);
    if (r.waterDepleted) {
      depletedSeen = true;
      assert.equal(r.isFlowing, false, 'Flow must stop when tank reaches 0%');
    }
  }
  assert.equal(tank, 0);
  assert.equal(depletedSeen, true);
});

test('Virtual clock is monotonic, executes every 1s logical tick identically on acceleration, and freezes on pause (QA07)', () => {
  const clockA = createVirtualClock(0);
  let ticksA = 0;
  clockA.advanceHours(2, (dt) => {
    assert.equal(dt, 1);
    ticksA += 1;
  });
  assert.equal(ticksA, 7200);
  assert.equal(clockA.getNowSec(), 7200);

  // Consistency check: accelerated 1-hour advance === 3600 sequential 1-second advances
  const storeFast = createGreenhouseStore();
  const storeStep = createGreenhouseStore();
  storeFast.setManualPump(true);
  storeStep.setManualPump(true);

  storeFast.advanceVirtualSeconds(1200);
  for (let i = 0; i < 1200; i++) {
    storeStep.advanceVirtualSeconds(1);
  }
  assert.ok(Math.abs(storeFast.state.bedA.moistureIndex - storeStep.state.bedA.moistureIndex) < 1e-9);
  assert.ok(Math.abs(storeFast.state.tank.levelPct - storeStep.state.tank.levelPct) < 1e-9);
  assert.equal(storeFast.state.clock.nowSec, storeStep.state.clock.nowSec);

  // Pause freezes clock & moisture
  const snapMoisture = storeFast.state.bedA.moistureIndex;
  const snapClock = storeFast.state.clock.nowSec;
  assert.equal(storeFast.setPaused(true), true);
  assert.equal(storeFast.advanceVirtualSeconds(600), 0);
  assert.equal(storeFast.state.clock.nowSec, snapClock);
  assert.equal(storeFast.state.bedA.moistureIndex, snapMoisture);
  assert.equal(storeFast.state.bedA.irrigation.isFlowing, false);
});

test('Manual reset and full session reset deterministically restore clean initial state (QA40, QA41)', () => {
  const store = createGreenhouseStore();
  store.startFromCover();
  store.submitIdentity('Nadia Putri');
  store.acceptBriefing();
  store.markLobbyReady();
  store.startDoorEntry();
  store.finishDoorEntry();
  store.inspectZoneS03('bedA');
  store.inspectZoneS03('tank');
  store.inspectZoneS03('pumpStation');
  store.proceedToS04();

  store.setManualPump(true);
  store.advanceVirtualSeconds(900);
  assert.notEqual(store.state.bedA.moistureIndex, DEFAULT_MOISTURE_PARAMS.initialMoistureBedA);
  assert.ok(store.state.clock.nowSec > 0);

  store.resetManualSimulation();
  assert.equal(store.state.bedA.moistureIndex, DEFAULT_MOISTURE_PARAMS.initialMoistureBedA);
  assert.equal(store.state.tank.levelPct, DEFAULT_MOISTURE_PARAMS.initialTankLevelPct);
  assert.equal(store.state.clock.nowSec, 0);
  assert.equal(store.state.bedA.pump.on, false);
  assert.equal(store.state.bedA.irrigation.isFlowing, false);

  // Save/restore roundtrip using in-memory storage mock
  const mem = new Map();
  const mockStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k),
  };
  assert.equal(saveLocalSession(store.exportSnapshot(), mockStorage), true);
  const loaded = loadLocalSession(mockStorage);
  assert.equal(loaded.journal.studentIdentity, 'Nadia Putri');
  assert.equal(loaded.sceneId, SCENES.S04);

  // Full reset leaves zero residual identity or answers
  clearLocalSession(mockStorage);
  assert.equal(loadLocalSession(mockStorage), null);
  store.resetFullSession();
  assert.equal(store.state.sceneId, SCENES.S00);
  assert.equal(store.state.journal.studentIdentity, '');
  assert.equal(store.state.journal.entries.length, 0);
  assert.equal(store.state.journal.problemReport, null);
});

test('Full Mission 1 (S00-S05) validators enforce real state changes and REVIEW_REQUIRED separation (QA02, QA38)', () => {
  const store = createGreenhouseStore();
  assert.equal(store.startFromCover(), true);
  assert.equal(store.submitIdentity('A'), false, 'Identity < 2 chars must be rejected');
  assert.equal(store.submitIdentity('Raka XII-A'), true);
  assert.equal(store.acceptBriefing(), true);
  assert.equal(store.state.s03Phase, S03_PHASES.LOBBY_LOADING);
  assert.equal(store.markLobbyReady(), true);
  assert.equal(store.startDoorEntry(), true);
  assert.equal(store.finishDoorEntry(), true);

  // Cannot skip to S04 before inspecting all 3 zones
  assert.equal(store.proceedToS04(), false);
  store.inspectZoneS03('bedA');
  store.inspectZoneS03('tank');
  assert.equal(store.proceedToS04(), false);
  store.inspectZoneS03('pumpStation');
  assert.equal(store.proceedToS04(), true);

  // Cannot skip to S05 before real manual practice + both weakness scenarios
  assert.equal(store.proceedToS05(), false);
  store.setManualPump(true);
  store.advanceVirtualSeconds(600);
  store.setManualPump(false);
  assert.equal(store.getM1PracticeValidation().pumpCycleOk, true);
  assert.equal(store.getM1PracticeValidation().mediaChangedOk, true);
  assert.equal(store.proceedToS05(), false, 'Must still complete failure scenarios');

  const awayVisual = store.runScenarioNoAttendant();
  assert.equal(awayVisual.band, 'DRY');
  const forgotVisual = store.runScenarioForgotPumpOff();
  assert.equal(forgotVisual.band, 'WET');
  assert.equal(store.getM1PracticeValidation().readyForS05, true);
  assert.equal(store.proceedToS05(), true);

  // Invalid problem reports rejected
  const badRes = store.submitProblemReport({
    observationNotes: 'pendek',
    selectedWeaknesses: ['w_dependent_human'],
    automationProposal: 'sensor',
  });
  assert.equal(badRes.ok, false);

  // Valid problem report accepted with auto score separated from REVIEW_REQUIRED
  const okRes = store.submitProblemReport({
    observationNotes: 'Saat petugas pergi 4 jam media kering, saat lupa mematikan pompa 45 menit media terlalu basah.',
    selectedWeaknesses: ['w_dependent_human', 'w_forgot_turn_off'],
    automationProposal: 'Pasang sensor kelembapan media, mikrokontroler ESP32, dan driver pompa untuk penyiraman otomatis.',
  });
  assert.equal(okRes.ok, true);
  assert.equal(store.state.assessment.autoScoreM1, 4);
  assert.equal(store.state.assessment.autoMaxM1, 4);
  assert.equal(store.state.assessment.reviewRequiredMaxM1, 6);
  assert.equal(store.state.assessment.reviewStatus, 'REVIEW_REQUIRED');
  assert.equal(store.state.missions.M1.status, 'REVIEW_REQUIRED');
  assert.equal(store.state.missions.M2.status, 'AVAILABLE');
  assert.match(okRes.report.simulationBoundaryNotice, /simulasi/i);
});
