import test from 'node:test';
import assert from 'node:assert/strict';
import { createVirtualClock } from '../../src/core/clock/virtualClock.js';
import { deriveWaterFlowState } from '../../src/core/simulation/flowModel.js';
import {
  DEFAULT_MOISTURE_PARAMS,
  classifySoilVisual,
  stepMoisture,
} from '../../src/core/simulation/moistureModel.js';
import {
  ACTORS,
  SCENES,
  S03_PHASES,
  createGreenhouseStore,
  validateSnapshotSchema,
} from '../../src/core/simulation/greenhouseStore.js';
import {
  SNAPSHOT_SCHEMA_VERSION,
  STORAGE_KEY,
  clearLocalSession,
  inspectLocalSession,
  loadLocalSession,
  saveLocalSession,
} from '../../src/core/storage/localSession.js';

function createStoreAtFreshS04(studentName = 'Raka Pratama (XII-A)') {
  const store = createGreenhouseStore();
  assert.equal(store.startFromCover(), true);
  assert.equal(store.submitIdentity(studentName), true);
  while (store.nextMateriPage()) {
    // Visit all 6 visual Materi modules (S02-M1..S02-M6) legitimately
  }
  assert.equal(store.acceptBriefing(), true);
  assert.equal(store.markLobbyReady(), true);
  assert.equal(store.startDoorEntry(), true);
  assert.equal(store.finishDoorEntry(), true);
  assert.equal(store.inspectZoneS03('bedA'), true);
  assert.equal(store.inspectZoneS03('tank'), true);
  assert.equal(store.inspectZoneS03('pumpStation'), true);
  assert.equal(store.proceedToS04(), true);
  return store;
}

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

test('Pump ON raises Bed A moisture & drains tank while Bed B stays isolated; Pump OFF stops flow immediately (QA05, QA06, QA36)', () => {
  const store = createStoreAtFreshS04();
  const bedAStart = store.state.bedA.moistureIndex;
  const bedBStart = store.state.bedB.moistureIndex;
  const tankStart = store.state.tank.levelPct;

  assert.equal(store.setManualPump(true), true);
  assert.equal(store.state.bedA.irrigation.isFlowing, true);
  assert.equal(store.state.bedA.irrigation.flowReason, 'FLOWING');

  store.advanceVirtualSeconds(600, ACTORS.STUDENT); // +10 minutes
  assert.ok(store.state.bedA.moistureIndex > bedAStart + 15, 'Pump ON must increase Bed A moisture');
  assert.ok(store.state.tank.levelPct < tankStart, 'Pump ON must consume tank water');
  assert.equal(store.state.bedB.moistureIndex, bedBStart, 'Bed B must remain strictly isolated');

  const tankBeforeOff = store.state.tank.levelPct;
  assert.equal(store.setManualPump(false), true);
  assert.equal(store.state.bedA.irrigation.isFlowing, false, 'Pump OFF must stop flow immediately');
  assert.equal(store.state.bedA.irrigation.flowReason, 'PUMP_OFF');

  const moistureAfterOff = store.state.bedA.moistureIndex;
  store.advanceVirtualSeconds(1800, ACTORS.STUDENT); // +30 minutes with pump OFF
  assert.ok(store.state.bedA.moistureIndex < moistureAfterOff, 'Soil must dry when pump is OFF');
  assert.equal(store.state.tank.levelPct, tankBeforeOff, 'Tank must not drain when pump is OFF');
});

test('Moisture index & tank level strictly stay within [0, 100] and empty tank stops watering (QA06)', () => {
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
      assert.equal(r.flowReason, 'TANK_EMPTY');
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

  const storeFast = createStoreAtFreshS04();
  const storeStep = createStoreAtFreshS04();
  storeFast.setManualPump(true);
  storeStep.setManualPump(true);

  storeFast.advanceVirtualSeconds(1200, ACTORS.STUDENT);
  for (let i = 0; i < 1200; i++) {
    storeStep.advanceVirtualSeconds(1, ACTORS.STUDENT);
  }
  assert.ok(Math.abs(storeFast.state.bedA.moistureIndex - storeStep.state.bedA.moistureIndex) < 1e-9);
  assert.ok(Math.abs(storeFast.state.tank.levelPct - storeStep.state.tank.levelPct) < 1e-9);
  assert.equal(storeFast.state.clock.nowSec, storeStep.state.clock.nowSec);
});

// =============================================================================
// GHS-SUP-001 MANDATORY LEARNING INTEGRITY REGRESSION TESTS (REG-001 .. REG-005)
// =============================================================================
test('REG-001 (GHS-SUP-001): Fresh S04 -> Away Scenario -> Forgot Scenario keeps S05 strictly LOCKED', () => {
  const store = createStoreAtFreshS04();
  const awayRes = store.runScenarioNoAttendant();
  assert.equal(awayRes.ok, true);
  assert.equal(awayRes.visual.band, 'DRY');

  const forgotRes = store.runScenarioForgotPumpOff();
  assert.equal(forgotRes.ok, true);
  assert.equal(forgotRes.visual.band, 'WET');

  const v = store.getM1PracticeValidation();
  assert.equal(v.mediaInspectedOk, false);
  assert.equal(v.pumpCycleOk, false);
  assert.equal(v.manualControlOk, false);
  assert.equal(v.mediaChangedOk, false);
  assert.equal(v.noAttendantOk, true);
  assert.equal(v.forgotPumpOffOk, true);
  assert.equal(v.readyForS05, false, 'S05 MUST stay locked when only scenarios ran');
  assert.equal(store.state.assessment.autoScoreM1, 2);
  assert.equal(store.proceedToS05(), false);

  // Turning off the scenario-started pump must NOT grant manual ON->OFF credit!
  store.setManualPump(false);
  assert.equal(store.state.missions.M1.studentManualPumpOnDone, false);
  assert.equal(store.state.missions.M1.studentManualPumpOffAfterOnDone, false);
  assert.equal(store.proceedToS05(), false);
});

test('REG-002 (GHS-SUP-001): Fresh S04 -> Forgot Scenario -> Away Scenario keeps S05 strictly LOCKED', () => {
  const store = createStoreAtFreshS04();
  const forgotRes = store.runScenarioForgotPumpOff();
  assert.equal(forgotRes.ok, true);
  assert.equal(forgotRes.visual.band, 'WET');

  const awayRes = store.runScenarioNoAttendant();
  assert.equal(awayRes.ok, true);
  assert.equal(awayRes.visual.band, 'DRY');

  const v = store.getM1PracticeValidation();
  assert.equal(v.manualControlOk, false);
  assert.equal(v.mediaChangedOk, false);
  assert.equal(v.readyForS05, false);
  assert.equal(store.state.assessment.autoScoreM1, 2);
  assert.equal(store.proceedToS05(), false);
});

test('REG-003 (GHS-SUP-001): Clicking ON and OFF immediately without media change does NOT complete practice', () => {
  const store = createStoreAtFreshS04();
  store.inspectBedAMedia();
  store.setManualPump(true);
  store.setManualPump(false);
  store.runScenarioNoAttendant();
  store.runScenarioForgotPumpOff();

  const v = store.getM1PracticeValidation();
  assert.equal(v.mediaInspectedOk, true);
  assert.equal(v.pumpCycleOk, true);
  assert.equal(v.manualControlOk, true);
  assert.equal(v.mediaChangedOk, false, 'No watering happened so manual media change must stay false');
  assert.equal(v.readyForS05, false);
  assert.equal(store.state.assessment.autoScoreM1, 3);
  assert.equal(store.proceedToS05(), false);
});

test('REG-004 (GHS-SUP-001): Media inspection + student ON watering media change + OFF + both scenarios unlocks S05 (4/4 + 6 REVIEW_REQUIRED)', () => {
  const store = createStoreAtFreshS04();

  // Without media inspection in S04, practice must still remain incomplete
  store.setManualPump(true);
  store.advanceVirtualSeconds(600, ACTORS.STUDENT);
  store.setManualPump(false);
  store.runScenarioNoAttendant();
  store.runScenarioForgotPumpOff();
  assert.equal(store.getM1PracticeValidation().mediaInspectedOk, false);
  assert.equal(store.getM1PracticeValidation().readyForS05, false);
  assert.equal(store.proceedToS05(), false);

  // Now student inspects media in S04 -> all 4 criteria complete!
  store.inspectBedAMedia();
  const v = store.getM1PracticeValidation();
  assert.equal(v.mediaInspectedOk, true);
  assert.equal(v.pumpCycleOk, true);
  assert.equal(v.manualControlOk, true);
  assert.equal(v.mediaChangedOk, true);
  assert.equal(v.noAttendantOk, true);
  assert.equal(v.forgotPumpOffOk, true);
  assert.equal(v.readyForS05, true);
  assert.equal(store.state.assessment.autoScoreM1, 4);
  assert.equal(store.proceedToS05(), true);

  // Provenance check in journal
  const studentPumpEntries = store.state.journal.entries.filter((e) => e.eventType === 'MANUAL_PUMP_ON');
  const scenarioEntries = store.state.journal.entries.filter((e) => e.eventType.startsWith('SCENARIO_'));
  assert.ok(studentPumpEntries.every((e) => e.actor === ACTORS.STUDENT));
  assert.ok(scenarioEntries.every((e) => e.actor === ACTORS.SIMULATOR_SCENARIO));

  // Invalid S05 selections rejected; valid zero-essay structured selections (Owner Approved) yield 10/10 auto score
  assert.equal(
    store.submitProblemReport({
      selectedObservations: ['obs_manual_flow', 'obs_auto_stop'],
      selectedWeaknesses: ['w_dependent_human'],
      selectedProposals: ['prop_sensor'],
    }).ok,
    false
  );
  const okRes = store.submitProblemReport({
    selectedObservations: ['obs_manual_flow', 'obs_away_dry', 'obs_forgot_wet'],
    selectedWeaknesses: ['w_dependent_human', 'w_forgot_turn_off'],
    selectedProposals: ['prop_sensor', 'prop_controller', 'prop_driver_pump'],
  });
  assert.equal(okRes.ok, true);
  assert.equal(store.state.assessment.autoScoreM1, 10);
  assert.equal(store.state.assessment.autoMaxM1, 10);
  assert.equal(store.state.assessment.reviewRequiredMaxM1, 0);
  assert.equal(store.state.missions.M1.status, 'PASSED');
  assert.equal(store.state.missions.M2.status, 'AVAILABLE');
});

test('REG-005 (GHS-SUP-001 + GHS-DELTA-001): Reset Simulasi clears active evidence/score, increments attemptId, archives prior journal; Reset Sesi wipes all', () => {
  const store = createStoreAtFreshS04('Nadia Putri');
  store.inspectBedAMedia();
  store.setManualPump(true);
  store.advanceVirtualSeconds(600, ACTORS.STUDENT);
  store.setManualPump(false);
  store.runScenarioNoAttendant();
  store.runScenarioForgotPumpOff();
  assert.equal(store.state.assessment.autoScoreM1, 4);
  assert.equal(store.getM1PracticeValidation().readyForS05, true);
  assert.equal(store.state.missions.M1.attemptId, 1);

  const freshS04Ref = createStoreAtFreshS04('Nadia Putri');
  freshS04Ref.state.bedA.soilInspected = false;

  store.resetManualSimulation();

  // Active physical + M1 practice + score state matches fresh S04 cleanly (except attemptId incremented to 2)
  assert.deepEqual(store.state.bedA, freshS04Ref.state.bedA);
  assert.deepEqual(store.state.bedB, freshS04Ref.state.bedB);
  assert.deepEqual(store.state.tank, freshS04Ref.state.tank);
  assert.deepEqual(store.state.clock, freshS04Ref.state.clock);
  assert.deepEqual(store.state.assessment, freshS04Ref.state.assessment);
  assert.equal(store.state.missions.M1.attemptId, 2);
  assert.equal(store.getM1PracticeValidation().readyForS05, false);
  assert.equal(store.state.missions.M2.status, 'LOCKED');
  assert.equal(store.state.journal.problemReport, null);

  // Journal audit trail contract (GHS-DELTA-001):
  // Prior S04 entries are preserved AND archived (not re-counted); new SIM_RESET entry belongs to attempt #2
  const archivedS04 = store.state.journal.entries.filter((e) => e.attemptId === 1 && e.sceneId === SCENES.S04);
  assert.ok(archivedS04.length >= 4);
  assert.ok(archivedS04.every((e) => e.archived === true), 'All previous S04 attempt entries must be marked archived');

  const resetEntry = store.state.journal.entries.at(-1);
  assert.equal(resetEntry.eventType, 'SIM_RESET');
  assert.equal(resetEntry.attemptId, 2);
  assert.equal(resetEntry.archived, false);
  assert.match(resetEntry.detail, /arsip audit/i);

  // Reset Sesi wipes 100% of identity, journal, and localStorage
  const mem = new Map();
  const mockStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k),
  };
  assert.equal(saveLocalSession(store.exportSnapshot(), mockStorage), true);
  clearLocalSession(mockStorage);
  assert.equal(inspectLocalSession(mockStorage).status, 'EMPTY');
  store.resetFullSession();
  assert.equal(store.state.sceneId, SCENES.S00);
  assert.equal(store.state.journal.studentIdentity, '');
  assert.equal(store.state.journal.entries.length, 0);
  assert.equal(store.state.missions.M1.attemptId, 1);
});

// =============================================================================
// GHS-SUP-004 MANDATORY FLOW STATE CONSISTENCY TESTS
// =============================================================================
test('GHS-SUP-004: Single flow derivation handles pause, pump ON/OFF, refill, resume, empty tank, hose disconnect, paused scenarios, & CP04 extension', () => {
  // 1. Pause -> Pump ON -> Refill -> Pump OFF -> Resume ON
  const store = createStoreAtFreshS04();
  assert.equal(store.setPaused(true), true);
  assert.equal(store.state.bedA.irrigation.isFlowing, false);
  assert.equal(store.state.bedA.irrigation.flowReason, 'PAUSED');

  // Pause -> Pump ON: flow MUST remain false & advancing returns 0
  store.setManualPump(true);
  assert.equal(store.state.bedA.pump.on, true);
  assert.equal(store.state.bedA.irrigation.isFlowing, false);
  assert.equal(store.state.bedA.irrigation.flowReason, 'PAUSED');
  const mBeforePausedAdv = store.state.bedA.moistureIndex;
  assert.equal(store.advanceVirtualSeconds(600), 0);
  assert.equal(store.state.bedA.moistureIndex, mBeforePausedAdv);

  // Pause -> Refill Tank: flow MUST STILL remain false while paused
  store.state.tank.levelPct = 20;
  store.refillTank();
  assert.equal(store.state.tank.levelPct, 100);
  assert.equal(store.state.bedA.irrigation.isFlowing, false);
  assert.equal(store.state.bedA.irrigation.flowReason, 'PAUSED');

  // Pause -> Scenario execution while paused: refused cleanly without mutating state
  const pausedAway = store.runScenarioNoAttendant();
  const pausedForgot = store.runScenarioForgotPumpOff();
  assert.equal(pausedAway.ok, false);
  assert.equal(pausedAway.reason, 'CLOCK_PAUSED');
  assert.equal(pausedForgot.ok, false);
  assert.equal(pausedForgot.reason, 'CLOCK_PAUSED');
  assert.equal(store.state.missions.M1.noAttendantScenarioDone, false);
  assert.equal(store.state.missions.M1.forgotPumpOffScenarioDone, false);
  assert.equal(store.state.clock.nowSec, 0);

  // Pause -> Pump OFF -> Resume: flow stays false (PUMP_OFF)
  store.setManualPump(false);
  assert.equal(store.state.bedA.irrigation.isFlowing, false);
  store.setPaused(false);
  assert.equal(store.state.bedA.irrigation.isFlowing, false);
  assert.equal(store.state.bedA.irrigation.flowReason, 'PUMP_OFF');

  // Pause -> Pump ON -> Resume with Pump ON: flow flips cleanly to FLOWING
  store.setPaused(true);
  store.setManualPump(true);
  assert.equal(store.state.bedA.irrigation.isFlowing, false);
  store.setPaused(false);
  assert.equal(store.state.bedA.irrigation.isFlowing, true);
  assert.equal(store.state.bedA.irrigation.flowReason, 'FLOWING');

  // Hose disconnected: pump ON does NOT flow, raise moisture, or drain tank
  store.setBedAHoseConnected(false);
  assert.equal(store.state.bedA.irrigation.isFlowing, false);
  assert.equal(store.state.bedA.irrigation.flowReason, 'HOSE_DISCONNECTED');
  const mDisc = store.state.bedA.moistureIndex;
  const tDisc = store.state.tank.levelPct;
  store.advanceVirtualSeconds(600);
  assert.ok(store.state.bedA.moistureIndex <= mDisc, 'Disconnected hose must not irrigate');
  assert.equal(store.state.tank.levelPct, tDisc, 'Disconnected hose must not drain tank');

  // Reconnect hose & drain tank to empty -> TANK_EMPTY stops flow
  store.setBedAHoseConnected(true);
  assert.equal(store.state.bedA.irrigation.isFlowing, true);
  store.state.tank.levelPct = 0.5;
  store.advanceVirtualSeconds(120);
  assert.equal(store.state.tank.levelPct, 0);
  assert.equal(store.state.bedA.irrigation.isFlowing, false);
  assert.equal(store.state.bedA.irrigation.flowReason, 'TANK_EMPTY');

  // CP04 hardware extensibility contract on deriveWaterFlowState
  assert.deepEqual(
    deriveWaterFlowState({ controlMode: 'AUTOMATED', pumpOn: true, tankLevelPct: 80, wiringValid: false, driverAvailable: true }),
    { isFlowing: false, canPumpWater: false, waterDepleted: false, reason: 'ELECTRICAL_BLOCKED' }
  );
  assert.deepEqual(
    deriveWaterFlowState({ controlMode: 'AUTOMATED', pumpOn: true, tankLevelPct: 80, wiringValid: true, driverAvailable: false }),
    { isFlowing: false, canPumpWater: false, waterDepleted: false, reason: 'ELECTRICAL_BLOCKED' }
  );
  assert.deepEqual(
    deriveWaterFlowState({ controlMode: 'AUTOMATED', pumpOn: true, tankLevelPct: 80, wiringValid: true, driverAvailable: true }),
    { isFlowing: true, canPumpWater: true, waterDepleted: false, reason: 'FLOWING' }
  );
});

// =============================================================================
// GHS-SUP-003 MANDATORY SNAPSHOT INTEGRITY REGRESSION TESTS
// =============================================================================
test('GHS-SUP-003: Strict snapshot validation rejects invalid booleans, inconsistent evidence, forged progression/report/score, & accepts valid resume', () => {
  // Build a genuine valid snapshot at S04 after completing practice
  const goodStore = createStoreAtFreshS04('Siti Rahma');
  goodStore.inspectBedAMedia();
  goodStore.setManualPump(true);
  goodStore.advanceVirtualSeconds(600, ACTORS.STUDENT);
  goodStore.setManualPump(false);
  goodStore.runScenarioNoAttendant();
  goodStore.runScenarioForgotPumpOff();
  const validSnap = goodStore.exportSnapshot();
  assert.equal(validSnap.schemaVersion, SNAPSHOT_SCHEMA_VERSION);
  assert.equal(validateSnapshotSchema(validSnap).ok, true);

  // 1. Valid snapshot resume succeeds cleanly
  const resumedStore = createGreenhouseStore();
  assert.equal(resumedStore.restoreSnapshot(validSnap), true);
  assert.equal(resumedStore.state.sceneId, SCENES.S04);
  assert.equal(resumedStore.state.journal.studentIdentity, 'Siti Rahma');
  assert.equal(resumedStore.state.assessment.autoScoreM1, 4);

  // 2. Invalid boolean type: string "false" MUST NEVER coerce to boolean true!
  const badBoolSnap = structuredClone(validSnap);
  badBoolSnap.clock.paused = 'false';
  assert.equal(validateSnapshotSchema(badBoolSnap).ok, false);
  assert.equal(createGreenhouseStore().restoreSnapshot(badBoolSnap), false);

  const badEvidenceBool = structuredClone(validSnap);
  badEvidenceBool.missions.M1.studentManualPumpOnDone = 'true';
  assert.equal(validateSnapshotSchema(badEvidenceBool).ok, false);

  // 3. Inconsistent practice evidence (OFF without ON, media change without ON)
  const badOrderSnap = structuredClone(validSnap);
  badOrderSnap.missions.M1.studentManualPumpOnDone = false;
  badOrderSnap.missions.M1.studentManualPumpOffAfterOnDone = true;
  assert.equal(validateSnapshotSchema(badOrderSnap).ok, false);

  // 4. Forged progression (S05 without practice complete, S04 without S03 zones)
  const forgedS05 = structuredClone(validSnap);
  forgedS05.sceneId = SCENES.S05;
  forgedS05.missions.M1.studentMediaInspectedS04 = false;
  assert.equal(validateSnapshotSchema(forgedS05).ok, false);

  const forgedS04 = structuredClone(validSnap);
  forgedS04.missions.M1.inspectedZones.tank = false;
  assert.equal(validateSnapshotSchema(forgedS04).ok, false);

  // 5. Forged report status / forged score / forged State 0 hardware
  const forgedReport = structuredClone(validSnap);
  forgedReport.missions.M1.reportSubmitted = true;
  forgedReport.missions.M1.selectedObservations = ['obs_auto_stop'];
  assert.equal(validateSnapshotSchema(forgedReport).ok, false);

  const forgedScore = structuredClone(validSnap);
  forgedScore.missions.M1.noAttendantScenarioDone = false;
  forgedScore.assessment.autoScoreM1 = 4; // does not match recomputed 3!
  assert.equal(validateSnapshotSchema(forgedScore).ok, false);

  const forgedDashboard = structuredClone(validSnap);
  forgedDashboard.dashboard.active = true;
  assert.equal(validateSnapshotSchema(forgedDashboard).ok, false);

  // 6. Corrupted / legacy schemaVersion (v1/v2) rejected cleanly
  const mem = new Map();
  const mockStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k),
  };
  mockStorage.setItem(STORAGE_KEY, '{corrupt-json');
  assert.equal(inspectLocalSession(mockStorage).status, 'CORRUPTED');
  assert.equal(loadLocalSession(mockStorage), null);

  const legacyV2 = structuredClone(validSnap);
  legacyV2.schemaVersion = 2;
  mockStorage.setItem(STORAGE_KEY, JSON.stringify(legacyV2));
  assert.equal(inspectLocalSession(mockStorage).status, 'CORRUPTED');
  assert.equal(createGreenhouseStore().restoreSnapshot(legacyV2), false);
});
