import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CANONICAL_DEVICE_ID,
  CANONICAL_TELEMETRY_TOPIC,
  CANONICAL_WIRING_PAIRS,
  DASHBOARD_STALE_AFTER_SEC,
  EXPECTED_PLACEMENTS,
  REQUIRED_COMPONENT_IDS,
  REQUIRED_WIDGET_IDS,
  SCENES,
  SENSOR_TIMEOUT_SEC,
  VALID_BROKER_URL,
  VALID_VIRTUAL_NETWORK,
  computeDashboardStaleness,
  computeSensorTimeoutStatus,
  createGreenhouseStore,
  validateSnapshotSchema,
} from '../../src/core/simulation/greenhouseStore.js';
import {
  evaluateStudentCodeTick,
  runStudentTestSuite,
} from '../../src/core/coding/testRunner.js';
import {
  probeStudentSensorSilenceAtTimeout,
  runFaultReliabilitySuite,
  runFluctuationComparison,
} from '../../src/core/coding/faultTestRunner.js';
import { SNAPSHOT_SCHEMA_VERSION } from '../../src/core/storage/localSession.js';
import {
  REFERENCE_SOLUTION_FOR_TESTS_ONLY,
  createNodeSandboxRunner,
} from '../helpers/nodeSandboxDriver.mjs';

const VALID_FLOWCHART = {
  validityAction: 'pump_off',
  lowOperator: 'lt',
  lowAction: 'pump_on',
  highOperator: 'gt',
  highAction: 'pump_off',
  deadbandAction: 'hold',
};

const VALID_OOP = {
  'map-class-vs-object': 'class',
  'map-instance': 'object',
  'map-property': 'property',
  'map-method': 'method',
  'map-constructor': 'constructor',
  'map-composition': 'composition',
};

/**
 * Reference patched OOP solution with startup protection, 10s (configurable timeoutSec) timeout,
 * and operator-confirmed fault latch — ONLY inside test files, NEVER embedded in student starter code!
 */
export const PATCHED_RELIABLE_SOLUTION_FOR_TESTS = `class SoilSensor {
  constructor(id, zone) {
    this.id = id;
    this.zone = zone;
    this.lastMoisture = null;
    this.valid = false;
    this.lastValidSampleSec = null;
  }

  updateSample(moisture, valid, sampleTimeSec = null) {
    const ok = Boolean(valid) && typeof moisture === 'number' && Number.isFinite(moisture) && moisture >= 0 && moisture <= 100;
    this.valid = ok;
    this.lastMoisture = ok ? moisture : null;
    if (ok && typeof sampleTimeSec === 'number' && Number.isFinite(sampleTimeSec) && sampleTimeSec >= 0) {
      this.lastValidSampleSec = sampleTimeSec;
    }
  }

  readMoisture() {
    return this.valid ? this.lastMoisture : null;
  }

  isValid() {
    return this.valid === true;
  }

  getSampleAge(nowSec) {
    if (this.lastValidSampleSec === null || typeof nowSec !== 'number' || !Number.isFinite(nowSec)) return null;
    return nowSec - this.lastValidSampleSec;
  }
}

class WaterPump {
  constructor(id) {
    this.id = id;
    this.isOn = false;
    this.cycles = 0;
  }

  turnOn() {
    if (!this.isOn) {
      this.isOn = true;
      this.cycles += 1;
    }
  }

  turnOff() {
    if (this.isOn) {
      this.isOn = false;
    }
  }

  getState() {
    return this.isOn;
  }
}

class IrrigationController {
  constructor(sensor, pump, lowThreshold = 35, highThreshold = 45, timeoutSec = 10) {
    this.sensor = sensor;
    this.pump = pump;
    this.lowThreshold = lowThreshold;
    this.highThreshold = highThreshold;
    this.timeoutSec = timeoutSec;
    this.faultLatched = false;
  }

  isFaultLatched() {
    return this.faultLatched === true;
  }

  confirmRecovery(nowSec = null) {
    if (!this.sensor.isValid()) return false;
    if (nowSec !== null && nowSec !== undefined) {
      const age = this.sensor.getSampleAge(nowSec);
      if (age === null || age < 0 || age >= this.timeoutSec) return false;
    }
    this.faultLatched = false;
    return true;
  }

  evaluate(nowSec = null) {
    if (this.faultLatched) {
      this.pump.turnOff();
      return false;
    }
    const valid = this.sensor.isValid();
    const moisture = this.sensor.readMoisture();
    if (!valid || moisture === null || !Number.isFinite(moisture) || moisture < 0 || moisture > 100) {
      this.pump.turnOff();
      return false;
    }
    if (nowSec !== null && nowSec !== undefined) {
      const age = this.sensor.getSampleAge(nowSec);
      if (age === null || age < 0) {
        this.pump.turnOff();
        return false;
      }
      if (age >= this.timeoutSec) {
        this.faultLatched = true;
        this.pump.turnOff();
        return false;
      }
    }
    if (moisture < this.lowThreshold) {
      this.pump.turnOn();
    } else if (moisture > this.highThreshold) {
      this.pump.turnOff();
    }
    return this.pump.getState();
  }
}`;

async function completeM1ToM4Passed(store, runner) {
  store.startFromCover();
  store.submitIdentity('Siswa Uji CP07');
  while (store.nextMateriPage()) {
    // all 18 slides
  }
  store.acceptBriefing();
  store.markLobbyReady();
  store.startDoorEntry();
  store.finishDoorEntry();
  store.inspectZoneS03('bedA');
  store.inspectZoneS03('tank');
  store.inspectZoneS03('pumpStation');
  store.proceedToS04();
  store.inspectBedAMedia();
  store.setManualPump(true);
  store.advanceVirtualSeconds(600);
  store.setManualPump(false);
  store.runScenarioNoAttendant();
  store.runScenarioForgotPumpOff();
  store.proceedToS05();
  store.submitProblemReport({
    selectedObservations: ['obs_manual_flow', 'obs_away_dry', 'obs_forgot_wet'],
    selectedWeaknesses: ['w_dependent_human', 'w_forgot_turn_off'],
    selectedProposals: ['prop_sensor', 'prop_controller', 'prop_driver_pump'],
  });
  store.proceedToS06();
  store.setIpoSlot('input', 'capacitive-sensor');
  store.setIpoSlot('process', 'esp32-mcu');
  store.setIpoSlot('output', 'mosfet-pump-actuator');
  store.proceedToS07();
  for (const id of REQUIRED_COMPONENT_IDS) store.toggleInventoryComponent(id);
  store.proceedToS08();
  for (const [comp, zone] of Object.entries(EXPECTED_PLACEMENTS)) store.placeHardwareComponent(comp, zone);
  store.proceedToS09();
  for (const [a, b] of CANONICAL_WIRING_PAIRS) store.connectWire(a, b);
  store.proceedToS10();
  store.prepareDryMediaSampleS10();
  store.captureDryCalibrationReference();
  store.setVirtualDriverPump(true);
  store.advanceVirtualSeconds(1200);
  store.setVirtualDriverPump(false);
  store.captureWetCalibrationReference();
  store.applySensorCalibration();
  store.completeMission2HardwareReport();
  store.proceedToS11();
  assert.equal(
    store.configureAndConnectDeviceNetwork({
      deviceId: CANONICAL_DEVICE_ID,
      network: VALID_VIRTUAL_NETWORK,
      brokerUrl: VALID_BROKER_URL,
      intervalSec: 2,
    }).ok,
    true
  );
  assert.equal(store.proceedToS12().ok, true);
  store.setDevicePublishTopic(CANONICAL_TELEMETRY_TOPIC);
  store.setMonitorSubscribeTopic(CANONICAL_TELEMETRY_TOPIC);
  store.advanceVirtualSeconds(4);
  store.startWrongTopicGuidedTest();
  store.advanceVirtualSeconds(4);
  store.setMonitorSubscribeTopic(CANONICAL_TELEMETRY_TOPIC);
  store.advanceVirtualSeconds(4);
  assert.equal(store.proceedToS13().ok, true);
  for (const w of REQUIRED_WIDGET_IDS) store.toggleDashboardWidget(w);
  assert.equal(
    store.connectDashboardToBroker({ brokerUrl: VALID_BROKER_URL, subscribeTopic: CANONICAL_TELEMETRY_TOPIC }).ok,
    true
  );
  store.advanceVirtualSeconds(4);
  assert.equal(store.completeMission3IoTReport().ok, true);
  store.proceedToS14();
  for (const [k, v] of Object.entries(VALID_FLOWCHART)) store.setFlowchartSlot(k, v);
  store.runFlowchartTestSuite();
  store.proceedToS15();
  for (const [k, v] of Object.entries(VALID_OOP)) store.setOopMapping(k, v);
  store.validateOopStation();
  store.proceedToS16();
  store.updateStudentCode(REFERENCE_SOLUTION_FOR_TESTS_ONLY);
  const tRes = await runStudentTestSuite(runner, store.state.coding.studentCode);
  store.recordStudentCodeRun(tRes);
  store.proceedToS17();
  store.activateAutoMode();
  store.prepareDryConditionS17();
  const rDry = store.getVirtualSensorReading();
  const tDry = await evaluateStudentCodeTick(runner, store.state.coding.studentCode, {
    moisture: rDry.calibratedPct,
    sensorValid: rDry.signalValid,
    prevPumpOn: false,
  });
  store.applyStudentAutoDecision({ ...tDry, moisturePct: rDry.calibratedPct, sensorValid: rDry.signalValid });
  store.advanceVirtualSeconds(1200);
  const rWet = store.getVirtualSensorReading();
  const tWet = await evaluateStudentCodeTick(runner, store.state.coding.studentCode, {
    moisture: rWet.calibratedPct,
    sensorValid: rWet.signalValid,
    prevPumpOn: true,
  });
  store.applyStudentAutoDecision({ ...tWet, moisturePct: rWet.calibratedPct, sensorValid: rWet.signalValid });
  assert.equal(store.completeMission4AutomationReport().ok, true);
}

test('CP07 Fault Engine Pure Timing Contracts: Stale > 6s, Sensor Timeout >= 10s, Startup null -> OFF', () => {
  assert.equal(DASHBOARD_STALE_AFTER_SEC, 6);
  assert.equal(SENSOR_TIMEOUT_SEC, 10);

  // Dashboard stale boundary: <= 6s fresh, > 6s stale (7s)
  assert.equal(computeDashboardStaleness({ nowSec: 106, lastMessagePublishSec: 100, brokerConnected: false }).isStale, false);
  assert.equal(computeDashboardStaleness({ nowSec: 107, lastMessagePublishSec: 100, brokerConnected: false }).isStale, true);

  // Sensor startup & 10s timeout boundary: null -> no_data, 9s -> not timed out, 10s -> SENSOR_TIMEOUT
  assert.equal(computeSensorTimeoutStatus({ nowSec: 50, lastValidSampleSec: null, sensorFaultActive: true }).reason, 'no_data');
  assert.equal(computeSensorTimeoutStatus({ nowSec: 109, lastValidSampleSec: 100, sensorFaultActive: true }).timedOut, false);
  assert.equal(computeSensorTimeoutStatus({ nowSec: 110, lastValidSampleSec: 100, sensorFaultActive: true }).timedOut, true);
});

test('CP07 Sandbox Reliability Suite F01-F06: Unpatched v1 fails F04-F06, Hardcoded timeout=10 fails F06, Patched v2 passes 6/6 + T01-T10', async () => {
  const runner = createNodeSandboxRunner();

  // 1. Unpatched S16 v1 code MUST FAIL F04/F05/F06 (no timeout or fault latch yet!)
  const v1Res = await runFaultReliabilitySuite(runner, REFERENCE_SOLUTION_FOR_TESTS_ONLY);
  assert.equal(v1Res.ok, true);
  assert.equal(v1Res.allPassed, false, 'Unpatched CP06 code MUST FAIL F04-F06');
  const v1Map = new Map(v1Res.results.map((r) => [r.id, r.passed]));
  assert.equal(v1Map.get('F04'), false);
  assert.equal(v1Map.get('F05'), false);
  assert.equal(v1Map.get('F06'), false);

  // 2. Hardcoded timeout 10 (ignoring this.timeoutSec) MUST FAIL F06 hidden timeoutSec=8!
  const hardcodedTimeoutCode = PATCHED_RELIABLE_SOLUTION_FOR_TESTS.replace(
    'if (age >= this.timeoutSec)',
    'if (age >= 10)'
  );
  const hardRes = await runFaultReliabilitySuite(runner, hardcodedTimeoutCode);
  assert.equal(hardRes.allPassed, false);
  const hardMap = new Map(hardRes.results.map((r) => [r.id, r.passed]));
  assert.equal(hardMap.get('F04'), true);
  assert.equal(hardMap.get('F06'), false, 'Hardcoded timeout=10 MUST fail F06 hidden 8s test');

  // 2b. AUD-CP07-01 Regression: confirmRecovery() accepting stale sample MUST FAIL F05 & F06!
  const staleConfirmBypass = PATCHED_RELIABLE_SOLUTION_FOR_TESTS.replace(
    'if (age === null || age < 0 || age >= this.timeoutSec) return false;',
    '// bypassed stale check'
  );
  const staleBypassRes = await runFaultReliabilitySuite(runner, staleConfirmBypass);
  assert.equal(staleBypassRes.allPassed, false, 'AUD-CP07-01: confirmRecovery accepting stale sample MUST FAIL');
  const staleBypassMap = new Map(staleBypassRes.results.map((r) => [r.id, r.passed]));
  assert.equal(staleBypassMap.get('F05'), false, 'F05 must reject confirmRecovery on stale sample');
  assert.equal(staleBypassMap.get('F06'), false, 'F06 must reject confirmRecovery on stale sample');

  // 2c. AUD-CP07-01 Regression: confirmRecovery() unconditionally clearing latch (even when sensor invalid!) MUST FAIL F05 & F06!
  const uncondConfirmBypass = PATCHED_RELIABLE_SOLUTION_FOR_TESTS.replace(
    `  confirmRecovery(nowSec = null) {
    if (!this.sensor.isValid()) return false;
    if (nowSec !== null && nowSec !== undefined) {
      const age = this.sensor.getSampleAge(nowSec);
      if (age === null || age < 0 || age >= this.timeoutSec) return false;
    }
    this.faultLatched = false;
    return true;
  }`,
    `  confirmRecovery() {
    this.faultLatched = false;
    return true;
  }`
  );
  const uncondRes = await runFaultReliabilitySuite(runner, uncondConfirmBypass);
  assert.equal(uncondRes.allPassed, false, 'AUD-CP07-01: unconditional confirmRecovery MUST FAIL');
  const uncondMap = new Map(uncondRes.results.map((r) => [r.id, r.passed]));
  assert.equal(uncondMap.get('F05'), false, 'F05 must reject unconditional confirmRecovery on invalid sensor');
  assert.equal(uncondMap.get('F06'), false, 'F06 must reject unconditional confirmRecovery');

  // 2d. AUD-CP07-01 Regression: hardcoded timeout 10 inside confirmRecovery() MUST FAIL F06 hidden timeoutSec=8 at age=9!
  const hardcodedConfirmTimeout = PATCHED_RELIABLE_SOLUTION_FOR_TESTS.replace(
    'if (age === null || age < 0 || age >= this.timeoutSec) return false;',
    'if (age === null || age < 0 || age >= 10) return false;'
  );
  const hardConfirmRes = await runFaultReliabilitySuite(runner, hardcodedConfirmTimeout);
  assert.equal(hardConfirmRes.allPassed, false, 'AUD-CP07-01: hardcoded 10 in confirmRecovery MUST FAIL F06');
  assert.equal(
    hardConfirmRes.results.find((r) => r.id === 'F06')?.passed,
    false,
    'F06 hidden timeoutSec=8 at age=9 must reject hardcoded age>=10 in confirmRecovery'
  );

  // 3. Genuine patched v2 solution passes BOTH 6/6 F01-F06 AND 10/10 T01-T10!
  const v2FaultRes = await runFaultReliabilitySuite(runner, PATCHED_RELIABLE_SOLUTION_FOR_TESTS);
  assert.equal(v2FaultRes.allPassed, true, `Expected 6/6 F01-F06: ${JSON.stringify(v2FaultRes.results)}`);
  const v2TRes = await runStudentTestSuite(runner, PATCHED_RELIABLE_SOLUTION_FOR_TESTS);
  assert.equal(v2TRes.allPassed, true, 'Patched v2 MUST maintain 10/10 T01-T10 regression PASS');
});

test('CP07 End-to-End Misi 5 Flow (S18 -> S22): Baseline/Fluctuation, Network Stale >6s + Local AUTO, Sensor Timeout 10s + Pause/Acceleration, Debugging Chain + Fault Latch, Commissioning -> World State 4 (95/95) & Snapshot v9 Integrity', async () => {
  const store = createGreenhouseStore();
  const runner = createNodeSandboxRunner();
  await completeM1ToM4Passed(store, runner);

  // --- S18: Normal Operation Baseline & Fluctuation Stability ---
  assert.equal(store.proceedToS18(), true);
  assert.equal(store.state.sceneId, SCENES.S18);
  assert.equal(store.proceedToS19(), false, 'Cannot enter S19 before baseline & fluctuation done');

  const baseRes = store.recordNormalOperationBaselineS18();
  assert.equal(baseRes.ok, true);
  const flucRes = await runFluctuationComparison(runner, store.state.coding.studentCode);
  assert.equal(flucRes.ok, true);
  assert.ok(flucRes.dual.transitions < flucRes.single.transitions, 'Hysteresis MUST produce fewer pump transitions than single threshold');
  assert.equal(store.recordFluctuationComparisonS18(flucRes).ok, true);

  // Wrong fluctuation analysis rejected; valid unlocks S19
  assert.equal(store.submitFluctuationAnalysisS18(['fluc_single_is_better']).ok, false);
  assert.equal(store.proceedToS19(), false);
  assert.equal(
    store.submitFluctuationAnalysisS18(['fluc_hysteresis_reduces_chatter', 'fluc_single_threshold_chatters']).ok,
    true
  );

  // --- S19: Network Failure (Local AUTO Survives, Dashboard Stale >6s, Reconnect Recovers -> 5/20) ---
  assert.equal(store.proceedToS19(), true);
  assert.equal(store.proceedToS20(), false);
  store.prepareDryMediaS19();
  assert.equal(store.injectNetworkFaultS19().ok, true);
  assert.equal(store.state.broker.connected, false);

  // Pause test: while paused, stale timer MUST freeze!
  store.setPaused(true);
  assert.equal(store.advanceVirtualSeconds(20), 0);
  assert.equal(store.state.faults.dashboardStale, false, 'Stale timer must NOT advance while paused');
  store.setPaused(false);

  // Advance 4s (not stale yet) -> advance 4s more (age >= 8 > 6 -> STALE!)
  store.advanceVirtualSeconds(4);
  assert.equal(store.state.faults.dashboardStale, false);
  store.advanceVirtualSeconds(4);
  assert.equal(store.state.faults.dashboardStale, true, 'Dashboard MUST flag STALE after >6s without fresh broker msg');
  assert.equal(store.state.missions.M5.dashboardStaleObserved, true);

  // Run local AUTO while MQTT is offline -> local pump turns ON accurately!
  const offRead = store.getVirtualSensorReading();
  const offTick = await evaluateStudentCodeTick(runner, store.state.coding.studentCode, {
    moisture: offRead.calibratedPct,
    sensorValid: offRead.signalValid,
    prevPumpOn: false,
  });
  assert.equal(offTick.desiredPumpOn, true);
  store.applyStudentAutoDecision({ ...offTick, moisturePct: offRead.calibratedPct, sensorValid: offRead.signalValid });
  assert.equal(store.state.bedA.pump.on, true, 'Local AUTO pump MUST keep working while MQTT is offline');
  assert.equal(store.state.missions.M5.localControlDuringNetFault, true);

  // Reconnect MQTT & advance 4s -> fresh telemetry clears STALE & awards 5 pts
  assert.equal(store.recoverNetworkFaultS19().ok, true);
  store.advanceVirtualSeconds(4);
  assert.equal(store.state.faults.dashboardStale, false, 'Fresh telemetry after reconnect MUST clear STALE');
  assert.equal(store.state.missions.M5.networkRecovered, true);
  assert.equal(store.state.assessment.autoScoreM5, 5);

  // --- S20: Sensor Failure (Startup Protection + 10s SENSOR_TIMEOUT) ---
  assert.equal(store.proceedToS20(), true);
  assert.equal(store.proceedToS21(), false);

  const startupCheck = await runFaultReliabilitySuite(runner, store.state.coding.studentCode);
  const f01Ok = startupCheck.results.find((r) => r.id === 'F01')?.passed;
  assert.equal(store.verifyStartupProtectionS20(f01Ok).ok, true);

  // Inject sensor silence while pump is ON
  assert.equal(store.injectSensorFaultS20().ok, true);
  assert.equal(store.state.bedA.pump.on, true);
  assert.equal(store.getVirtualSensorReading().signalValid, false, 'Disconnected sensor MUST report signalValid=false, never 0%');

  // At +9s: still < 10s (not timed out yet)
  store.advanceVirtualSeconds(9);
  assert.equal(store.state.faults.sensorTimeoutTriggered, false);
  // At +1s (total 10s): deterministic SENSOR_TIMEOUT triggers, cuts pump OFF, locks fault latch!
  store.advanceVirtualSeconds(1);
  assert.equal(store.state.faults.sensorTimeoutTriggered, true);
  assert.equal(store.state.faults.faultLatched, true);
  assert.equal(store.state.bedA.pump.on, false, 'Pump MUST be OFF at 10s SENSOR_TIMEOUT');

  const silenceProbe = await probeStudentSensorSilenceAtTimeout(runner, store.state.coding.studentCode);
  assert.equal(silenceProbe.passedTimeoutRule, false, 'Unpatched v1 fails live silence timeout rule');
  assert.equal(store.recordSensorTimeoutProbeS20(silenceProbe).ok, true);
  assert.equal(store.state.assessment.autoScoreM5, 9); // 5 (net) + 2 (startup) + 2 (timeout)

  // --- S21: Debugging Station (FAILED -> DIAGNOSIS -> REVISION -> RETEST -> PASSED + Fault Latch) ---
  assert.equal(store.proceedToS21(), true);
  assert.equal(store.proceedToS22(), false);

  // Wrong diagnosis blocked
  store.setDiagnosisAnswerS21('diag_timeout_cause', 'broker_port_wrong');
  store.setDiagnosisAnswerS21('diag_startup_policy', 'keep_pump_off_no_zero');
  store.setDiagnosisAnswerS21('diag_latch_policy', 'hold_off_until_confirmed');
  assert.equal(store.validateDebuggingDiagnosisS21().valid, false);

  // Correct diagnosis passes
  store.setDiagnosisAnswerS21('diag_timeout_cause', 'missing_sample_age_timeout');
  assert.equal(store.validateDebuggingDiagnosisS21().valid, true);

  // Patch student code & run BOTH T01-T10 + F01-F06
  const patchedT = await runStudentTestSuite(runner, PATCHED_RELIABLE_SOLUTION_FOR_TESTS);
  const patchedF = await runFaultReliabilitySuite(runner, PATCHED_RELIABLE_SOLUTION_FOR_TESTS);
  const patchRec = store.savePatchedCodeAndRecordRetestS21({
    code: PATCHED_RELIABLE_SOLUTION_FOR_TESTS,
    tSuiteResult: patchedT,
    fSuiteResult: patchedF,
  });
  assert.equal(patchRec.ok, true);
  assert.equal(patchRec.diff.changed, true);
  assert.equal(store.state.missions.M5.faultTestsPassed, true);

  // Cannot confirm recovery while sensor is STILL disconnected!
  assert.equal(store.confirmFaultRecoveryS21().ok, false);

  // Reconnect sensor -> MUST remain faultLatched & pump OFF until explicit confirmation!
  const restoreRes = store.restoreSensorS21();
  assert.equal(restoreRes.ok, true);
  assert.equal(store.state.faults.faultLatched, true, 'Fault latch MUST stay locked after sensor reconnects');
  assert.equal(store.state.bedA.pump.on, false, 'Pump MUST remain OFF while fault latched');

  // Even calling applyStudentAutoDecision(desiredPumpOn=true) while latched MUST keep pump OFF!
  store.applyStudentAutoDecision({ ok: true, desiredPumpOn: true, moisturePct: 26, sensorValid: true });
  assert.equal(store.state.bedA.pump.on, false, 'Pump MUST remain OFF during latched AUTO tick');

  // Now operator explicitly confirms recovery -> unlocks latch!
  assert.equal(store.confirmFaultRecoveryS21().ok, true);
  assert.equal(store.state.faults.faultLatched, false);

  // --- S22: Final Commissioning -> World State 4 (Reliable Smart), M5 20/20, Total 95/95, M6 LOCKED ---
  assert.equal(store.proceedToS22(), true);
  const comm = store.completeFinalCommissioningS22();
  assert.equal(comm.ok, true);
  assert.equal(comm.checklist.allPassed, true);
  assert.equal(comm.checklist.totalCount, 12);
  assert.equal(store.state.worldState, 4);
  assert.equal(store.state.missions.M5.status, 'PASSED');
  assert.equal(store.state.assessment.autoScoreM5, 20);
  assert.equal(
    store.state.assessment.autoScoreM1 +
      store.state.assessment.autoScoreM2 +
      store.state.assessment.autoScoreM3 +
      store.state.assessment.autoScoreM4 +
      store.state.assessment.autoScoreM5,
    95
  );
  assert.equal(store.state.missions.M6.status, 'LOCKED', 'M6 (CP11-CP15) MUST remain strictly LOCKED at Gate CP07');

  // --- Snapshot v9 Integrity & Anti-Forgery ---
  const snapV9 = store.exportSnapshot();
  assert.equal(snapV9.schemaVersion, SNAPSHOT_SCHEMA_VERSION);
  assert.equal(validateSnapshotSchema(snapV9).ok, true, 'Genuine S22 World State 4 snapshot MUST be accepted');

  // Reject forged World State 4 without commissioning
  const badWs4 = structuredClone(snapV9);
  badWs4.missions.M5.commissioningPassed = false;
  assert.equal(validateSnapshotSchema(badWs4).ok, false);

  // Reject forged pump ON while faultLatched === true
  const badLatchPump = structuredClone(snapV9);
  badLatchPump.faults.faultLatched = true;
  badLatchPump.bedA.pump.on = true;
  assert.equal(validateSnapshotSchema(badLatchPump).ok, false);

  // Reject forged M5 PASSED without FAILED->DIAGNOSIS->REVISION->RETEST->PASSED journal chain
  const badChain = structuredClone(snapV9);
  badChain.journal.entries = badChain.journal.entries.filter((e) => e.eventType !== 'S21_RETEST_PASSED');
  assert.equal(validateSnapshotSchema(badChain).ok, false);

  // Reject forged M6 unlocked
  const badM6 = structuredClone(snapV9);
  badM6.missions.M6.status = 'AVAILABLE';
  assert.equal(validateSnapshotSchema(badM6).ok, false);

  // Reject forged M5 score
  const badM5Score = structuredClone(snapV9);
  badM5Score.assessment.autoScoreM5 = 12;
  assert.equal(validateSnapshotSchema(badM5Score).ok, false);

  // AUD-CP07-02 Regression: Reject forged missions.M5.fluctuationResult
  const badFluc = structuredClone(snapV9);
  badFluc.missions.M5.fluctuationResult = {
    values: [1, 2, 3],
    singleTransitions: 99,
    singleStates: [true],
    dualTransitions: 0,
    dualStates: [false],
    fewerTransitions: true,
  };
  assert.equal(validateSnapshotSchema(badFluc).ok, false, 'AUD-CP07-02: forged fluctuationResult MUST be rejected');

  // AUD-CP07-02 Regression: Reject forged journal.debuggingReport
  const badDbg = structuredClone(snapV9);
  badDbg.journal.debuggingReport.sensorFaultProof.faultSuitePassed = '0/6';
  assert.equal(validateSnapshotSchema(badDbg).ok, false, 'AUD-CP07-02: forged debuggingReport MUST be rejected');

  const missingDbg = structuredClone(snapV9);
  missingDbg.journal.debuggingReport = null;
  assert.equal(validateSnapshotSchema(missingDbg).ok, false, 'AUD-CP07-02: missing debuggingReport on PASSED M5 MUST be rejected');

  // AUD-CP07-02 Regression: Reject forged journal.commissioningCertificate
  const badCert = structuredClone(snapV9);
  badCert.journal.commissioningCertificate.totalScoreM1ToM5 = '100/100';
  assert.equal(validateSnapshotSchema(badCert).ok, false, 'AUD-CP07-02: forged commissioningCertificate MUST be rejected');

  const missingCert = structuredClone(snapV9);
  missingCert.journal.commissioningCertificate = null;
  assert.equal(validateSnapshotSchema(missingCert).ok, false, 'AUD-CP07-02: missing commissioningCertificate on PASSED M5 MUST be rejected');

  // AUD-CP07-02 Regression: Reject premature debuggingReport / commissioningCertificate before commissioning
  const premSnap = store.exportSnapshot();
  premSnap.worldState = 3;
  premSnap.missions.M5.status = 'IN_PROGRESS';
  premSnap.missions.M5.commissioningPassed = false;
  premSnap.missions.M5.reportGenerated = false;
  premSnap.assessment.autoScoreM5 = 19;
  // Leaves debuggingReport & commissioningCertificate non-null prematurely!
  assert.equal(validateSnapshotSchema(premSnap).ok, false, 'AUD-CP07-02: premature reports before commissioning MUST be rejected');

  // Valid S22 snapshot restores cleanly to World State 4!
  const restored = createGreenhouseStore();
  assert.equal(restored.restoreSnapshot(snapV9), true);
  assert.equal(restored.state.sceneId, SCENES.S22);
  assert.equal(restored.state.worldState, 4);
  assert.equal(restored.state.missions.M5.status, 'PASSED');
  assert.equal(restored.state.assessment.autoScoreM5, 20);
  assert.equal(restored.state.missions.M6.status, 'LOCKED');
});

test('CP07 Accelerated Virtual Time Never Skips Boundary & Mid-Fault Snapshot Preserves Exact Countdown (GHS-SUP-005 §36)', async () => {
  const store = createGreenhouseStore();
  const runner = createNodeSandboxRunner();
  await completeM1ToM4Passed(store, runner);

  assert.equal(store.proceedToS18(), true);
  assert.equal(store.recordNormalOperationBaselineS18().ok, true);
  const flucRes = await runFluctuationComparison(runner, store.state.coding.studentCode);
  assert.equal(store.recordFluctuationComparisonS18(flucRes).ok, true);
  assert.equal(
    store.submitFluctuationAnalysisS18(['fluc_hysteresis_reduces_chatter', 'fluc_single_threshold_chatters']).ok,
    true
  );

  // S19 Accelerated jump (15s in one call) MUST trigger stale at exact boundary lastRx + 7!
  assert.equal(store.proceedToS19(), true);
  store.prepareDryMediaS19();
  const lastRxBeforeFault = store.state.dashboard.lastMessage.publish_time_s;
  assert.equal(store.injectNetworkFaultS19().ok, true);
  store.advanceVirtualSeconds(15);
  assert.equal(store.state.faults.dashboardStale, true);
  assert.equal(
    store.state.faults.dashboardStaleAtSec,
    lastRxBeforeFault + DASHBOARD_STALE_AFTER_SEC + 1,
    'Accelerated jump MUST record exact stale trigger at lastRx + 7s'
  );

  // Complete S19 to reach S20
  const offRead = store.getVirtualSensorReading();
  const offTick = await evaluateStudentCodeTick(runner, store.state.coding.studentCode, {
    moisture: offRead.calibratedPct,
    sensorValid: offRead.signalValid,
    prevPumpOn: false,
  });
  store.applyStudentAutoDecision({ ...offTick, moisturePct: offRead.calibratedPct, sensorValid: offRead.signalValid });
  assert.equal(store.recoverNetworkFaultS19().ok, true);
  store.advanceVirtualSeconds(4);
  assert.equal(store.proceedToS20(), true);
  assert.equal(store.verifyStartupProtectionS20(true).ok, true);

  // Mid-fault snapshot at age=5s -> restore -> advance 15s accelerated jump -> MUST trigger at exact startedAt + 10s!
  const inj = store.injectSensorFaultS20();
  assert.equal(inj.ok, true);
  store.advanceVirtualSeconds(5);
  assert.equal(store.state.faults.sensorAgeSec, 5);
  assert.equal(store.state.faults.sensorTimeoutTriggered, false);
  const midSnap = store.exportSnapshot();
  assert.equal(validateSnapshotSchema(midSnap).ok, true, 'Mid-S20 fault snapshot MUST pass v9 schema validation');

  const resumed = createGreenhouseStore();
  assert.equal(resumed.restoreSnapshot(midSnap), true);
  assert.equal(resumed.state.faults.sensorFaultActive, true);
  assert.equal(resumed.state.faults.sensorAgeSec, 5);
  assert.equal(resumed.state.faults.sensorTimeoutTriggered, false);

  resumed.advanceVirtualSeconds(15);
  assert.equal(resumed.state.faults.sensorTimeoutTriggered, true);
  assert.equal(resumed.state.faults.faultLatched, true);
  assert.equal(resumed.state.bedA.pump.on, false);
  assert.equal(
    resumed.state.faults.sensorTimeoutAtSec,
    inj.startedAtSec + SENSOR_TIMEOUT_SEC,
    'Accelerated jump after restore MUST trigger SENSOR_TIMEOUT at exact startedAt + 10s'
  );
});
