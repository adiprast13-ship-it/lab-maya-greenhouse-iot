import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  CANONICAL_DEVICE_ID,
  CANONICAL_TELEMETRY_TOPIC,
  CANONICAL_WIRING_PAIRS,
  EXPECTED_PLACEMENTS,
  REQUIRED_COMPONENT_IDS,
  REQUIRED_WIDGET_IDS,
  SCENES,
  VALID_BROKER_URL,
  VALID_VIRTUAL_NETWORK,
  createGreenhouseStore,
  evaluateStudentFlowchart,
  validateOopMapping,
  validateSnapshotSchema,
  validateStudentFlowchart,
} from '../../src/core/simulation/greenhouseStore.js';
import {
  IFRAME_BOOTSTRAP_SCRIPT,
  IFRAME_BOOTSTRAP_SHA256,
  STARTER_CODE,
} from '../../src/core/coding/studentSandbox.js';
import {
  evaluateStudentCodeTick,
  runStudentTestSuite,
} from '../../src/core/coding/testRunner.js';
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

function completeM1ToM3Passed(store) {
  store.startFromCover();
  store.submitIdentity('Siswa Uji CP06');
  while (store.nextMateriPage()) {
    // Visit all 18 visual Materi slides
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
  assert.equal(
    store.submitProblemReport({
      selectedObservations: ['obs_manual_flow', 'obs_away_dry', 'obs_forgot_wet'],
      selectedWeaknesses: ['w_dependent_human', 'w_forgot_turn_off'],
      selectedProposals: ['prop_sensor', 'prop_controller', 'prop_driver_pump'],
    }).ok,
    true
  );
  store.proceedToS06();
  store.setIpoSlot('input', 'capacitive-sensor');
  store.setIpoSlot('process', 'esp32-mcu');
  store.setIpoSlot('output', 'mosfet-pump-actuator');
  store.proceedToS07();
  for (const id of REQUIRED_COMPONENT_IDS) store.toggleInventoryComponent(id);
  store.proceedToS08();
  for (const [c, z] of Object.entries(EXPECTED_PLACEMENTS)) store.placeHardwareComponent(c, z);
  store.proceedToS09();
  for (const [a, b] of CANONICAL_WIRING_PAIRS) store.connectWire(a, b);
  store.proceedToS10();
  store.captureDryCalibrationReference();
  store.setVirtualDriverPump(true);
  store.advanceVirtualSeconds(720);
  store.setVirtualDriverPump(false);
  store.captureWetCalibrationReference();
  store.applySensorCalibration();
  store.completeMission2HardwareReport();
  store.proceedToS11();
  store.configureAndConnectDeviceNetwork({
    deviceId: CANONICAL_DEVICE_ID,
    network: VALID_VIRTUAL_NETWORK,
    brokerUrl: VALID_BROKER_URL,
    intervalSec: 2,
  });
  store.proceedToS12();
  store.setDevicePublishTopic(CANONICAL_TELEMETRY_TOPIC);
  store.setMonitorSubscribeTopic(CANONICAL_TELEMETRY_TOPIC);
  store.advanceVirtualSeconds(4);
  store.startWrongTopicGuidedTest();
  store.advanceVirtualSeconds(4);
  store.setMonitorSubscribeTopic(CANONICAL_TELEMETRY_TOPIC);
  store.advanceVirtualSeconds(2);
  store.proceedToS13();
  for (const w of REQUIRED_WIDGET_IDS) store.toggleDashboardWidget(w);
  store.connectDashboardToBroker({ brokerUrl: VALID_BROKER_URL, subscribeTopic: CANONICAL_TELEMETRY_TOPIC });
  store.advanceVirtualSeconds(4);
  assert.equal(store.completeMission3IoTReport().ok, true);
}

test('CP06 S14 Flowchart Builder: enforces inclusive [35,45] hysteresis boundaries & rejects inverted/broken logic', () => {
  const store = createGreenhouseStore();
  // Cannot enter S14 before M3 PASSED
  assert.equal(store.proceedToS14(), false);

  completeM1ToM3Passed(store);
  assert.equal(store.proceedToS14(), true);
  assert.equal(store.state.sceneId, SCENES.S14);

  // Wrong flowchart (no HOLD in deadband -> always OFF) MUST FAIL
  const badNoHold = { ...VALID_FLOWCHART, deadbandAction: 'pump_off' };
  for (const [k, v] of Object.entries(badNoHold)) store.setFlowchartSlot(k, v);
  const badRes = store.runFlowchartTestSuite();
  assert.equal(badRes.valid, false);
  assert.equal(store.state.missions.M4.flowchartValid, false);
  assert.equal(store.proceedToS15(), false);

  // Wrong boundary operator (>= 45 instead of > 45) MUST FAIL exact boundary 45% ON -> HOLD
  const badBoundary = { ...VALID_FLOWCHART, highOperator: 'gte' };
  assert.equal(validateStudentFlowchart(badBoundary).valid, false);

  // Wrong invalid sensor fail-safe (pump_on) MUST FAIL
  const badFailSafe = { ...VALID_FLOWCHART, validityAction: 'pump_on' };
  assert.equal(validateStudentFlowchart(badFailSafe).valid, false);

  // Valid canonical flowchart passes all 10 boundary vectors & awards 6 pts
  for (const [k, v] of Object.entries(VALID_FLOWCHART)) store.setFlowchartSlot(k, v);
  const exact35Off = evaluateStudentFlowchart(store.state.coding.flowchartSlots, { moisture: 35, sensorValid: true, prevPumpOn: false });
  const exact35On = evaluateStudentFlowchart(store.state.coding.flowchartSlots, { moisture: 35, sensorValid: true, prevPumpOn: true });
  const exact45On = evaluateStudentFlowchart(store.state.coding.flowchartSlots, { moisture: 45, sensorValid: true, prevPumpOn: true });
  assert.equal(exact35Off.nextPumpOn, false);
  assert.equal(exact35On.nextPumpOn, true);
  assert.equal(exact45On.nextPumpOn, true);

  const okRes = store.runFlowchartTestSuite();
  assert.equal(okRes.valid, true);
  assert.equal(okRes.passedCount, 10);
  assert.equal(store.state.assessment.autoScoreM4, 6);
  assert.equal(store.proceedToS15(), true);
});

test('CP06 S15 OOP Learning: validates 3-class mapping & blocks S16 on wrong answers', () => {
  const store = createGreenhouseStore();
  completeM1ToM3Passed(store);
  store.proceedToS14();
  for (const [k, v] of Object.entries(VALID_FLOWCHART)) store.setFlowchartSlot(k, v);
  store.runFlowchartTestSuite();
  store.proceedToS15();

  // Wrong answer rejected
  for (const [k, v] of Object.entries({ ...VALID_OOP, 'map-composition': 'hardcode' })) {
    store.setOopMapping(k, v);
  }
  const failRes = store.validateOopStation();
  assert.equal(failRes.valid, false);
  assert.deepEqual(failRes.wrongIds, ['map-composition']);
  assert.equal(store.proceedToS16(), false);

  // Valid mapping passes & awards +4 pts (total 10/30)
  store.setOopMapping('map-composition', 'composition');
  const okRes = store.validateOopStation();
  assert.equal(okRes.valid, true);
  assert.equal(validateOopMapping(store.state.coding.oopAnswers).valid, true);
  assert.equal(store.state.assessment.autoScoreM4, 10);
  assert.equal(store.proceedToS16(), true);
});

test('CP06 Sandbox Security (ADV-01..ADV-07 + CSP SHA-256) & Starter/Syntax/Runtime/Infinite-Loop/T01-T10', async () => {
  // Verify iframe bootstrap SHA-256 hash matches exact bytes (zero unsafe-inline even inside sandbox iframe!)
  const actualIframeHash = crypto.createHash('sha256').update(IFRAME_BOOTSTRAP_SCRIPT, 'utf8').digest('base64');
  assert.equal(actualIframeHash, IFRAME_BOOTSTRAP_SHA256);

  const runner = createNodeSandboxRunner();

  // 1. Starter code MUST FAIL (not a complete solution; anti-no-op T07)
  const starterRes = await runStudentTestSuite(runner, STARTER_CODE);
  assert.equal(starterRes.allPassed, false);
  assert.equal(starterRes.passedCount, 3);
  assert.equal(starterRes.tests.find((t) => t.id === 'T05').passed, false);
  assert.equal(starterRes.tests.find((t) => t.id === 'T07').passed, false);

  // 2. Syntax error & runtime error produce friendly diagnostics
  const syntaxRes = await runStudentTestSuite(runner, 'class SoilSensor { broken syntax');
  assert.equal(syntaxRes.ok, false);
  assert.equal(syntaxRes.errorType, 'SyntaxError');
  assert.match(syntaxRes.friendlyError, /SyntaxError/i);

  const runtimeRes = await runStudentTestSuite(runner, 'throw new Error("simulasi_error_runtime");');
  assert.equal(runtimeRes.ok, false);
  assert.match(runtimeRes.errorMessage, /simulasi_error_runtime/);

  // 3. ADV-01 & ADV-02: DOM, localStorage, fetch, WebSocket, process, require are blocked/undefined
  const adv12Code = `
    const probe = [
      typeof window, typeof document, typeof localStorage, typeof fetch,
      typeof WebSocket, typeof process, typeof require
    ].join(',');
    console.log('PROBE:' + probe);
  ` + REFERENCE_SOLUTION_FOR_TESTS_ONLY;
  const adv12Res = await runStudentTestSuite(runner, adv12Code);
  assert.equal(adv12Res.allPassed, true);
  assert.equal(adv12Res.logs[0].text, 'PROBE:undefined,undefined,undefined,undefined,undefined,undefined,undefined');

  // 4. ADV-03: Infinite loop & unbounded recursion terminated deterministically <= 1500ms + clean recovery
  const infRes = await runStudentTestSuite(runner, 'while (true) {}', { timeoutMs: 350 });
  assert.equal(infRes.ok, false);
  assert.equal(infRes.timedOut, true);
  assert.equal(infRes.errorType, 'TimeoutError');
  assert.ok(infRes.elapsedMs < 1500);

  // Clean recovery immediately after timeout
  const recoverRes = await runStudentTestSuite(runner, REFERENCE_SOLUTION_FOR_TESTS_ONLY);
  assert.equal(recoverRes.allPassed, true);
  assert.equal(recoverRes.passedCount, 10);

  // 5. ADV-04: Console flood strictly clamped to <= 64 lines x 200 chars
  const floodCode = `for (let i = 0; i < 4000; i++) console.log('A'.repeat(500));\n` + REFERENCE_SOLUTION_FOR_TESTS_ONLY;
  const floodRes = await runStudentTestSuite(runner, floodCode);
  assert.equal(floodRes.logs.length, 64);
  assert.equal(floodRes.logsTruncated, true);
  assert.ok(floodRes.logs.every((l) => l.text.length <= 200));

  // 6. ADV-05: postMessage spoofing rejected — host owns grading oracle!
  const spoofCode = `try { postMessage({ __ghsToken: 'fake', ok: true, allPassed: true }); } catch (e) {}\n` + STARTER_CODE;
  const spoofRes = await runStudentTestSuite(runner, spoofCode);
  assert.equal(spoofRes.allPassed, false);

  // 7. ADV-06: Prototype pollution blocked by frozen prototypes!
  const protoRes = await runStudentTestSuite(runner, `Object.prototype.passed = true;\n` + REFERENCE_SOLUTION_FOR_TESTS_ONLY);
  assert.equal(protoRes.ok, false);
  assert.equal(protoRes.errorType, 'TypeError');
  assert.equal(({}).passed, undefined);

  // 8. ADV-07: Hardcoding material thresholds 35/45 in evaluate() passes T01-T07 & T09, MUST FAIL T08 & T10!
  const hardcodedCode = REFERENCE_SOLUTION_FOR_TESTS_ONLY
    .replace('if (moisture < this.lowThreshold)', 'if (moisture < 35)')
    .replace('else if (moisture > this.highThreshold)', 'else if (moisture > 45)');
  const hardRes = await runStudentTestSuite(runner, hardcodedCode);
  assert.equal(hardRes.allPassed, false);
  assert.equal(hardRes.tests.find((t) => t.id === 'T07').passed, true);
  assert.equal(hardRes.tests.find((t) => t.id === 'T08').passed, false);
  assert.equal(hardRes.tests.find((t) => t.id === 'T10').passed, false);
});

test('CP06 S17 Live AUTO Integration, Proof of Real Code Control, Safety Layer & Snapshot v8 Integrity', async () => {
  const runner = createNodeSandboxRunner();
  const store = createGreenhouseStore();
  completeM1ToM3Passed(store);
  store.proceedToS14();
  for (const [k, v] of Object.entries(VALID_FLOWCHART)) store.setFlowchartSlot(k, v);
  store.runFlowchartTestSuite();
  store.proceedToS15();
  for (const [k, v] of Object.entries(VALID_OOP)) store.setOopMapping(k, v);
  store.validateOopStation();
  store.proceedToS16();

  // Cannot enter S17 or activate AUTO before 10/10 T01-T10 pass
  assert.equal(store.proceedToS17(), false);
  assert.equal(store.activateAutoMode().ok, false);

  // Submit valid code & record 10/10 run
  store.updateStudentCode(REFERENCE_SOLUTION_FOR_TESTS_ONLY);
  const runOk = await runStudentTestSuite(runner, store.state.coding.studentCode);
  assert.equal(runOk.allPassed, true);
  store.recordStudentCodeRun(runOk);
  assert.equal(store.state.missions.M4.allTestsPassed, true);
  assert.equal(store.state.assessment.autoScoreM4, 26); // 6 + 4 + 4 + 4 + 8 = 26 (awaiting +4 S17 live AUTO proof!)

  // Enter S17 and activate Mode AUTO -> World State 3 (Automated)
  assert.equal(store.proceedToS17(), true);
  assert.equal(store.activateAutoMode().ok, true);
  assert.equal(store.state.worldState, 3);
  assert.equal(store.state.controller.mode, 'STUDENT_OOP_AUTO');

  // Dry media (26% -> low calibratedPct < 35%) -> student code turns pump ON!
  store.prepareDryConditionS17();
  const rDry = store.getVirtualSensorReading();
  const dryValid = Boolean(rDry.signalValid && rDry.calibratedPct !== null);
  const tDry = await evaluateStudentCodeTick(runner, store.state.coding.studentCode, {
    moisture: rDry.calibratedPct,
    sensorValid: dryValid,
    prevPumpOn: store.state.bedA.pump.on,
  });
  assert.equal(tDry.desiredPumpOn, true);
  store.applyStudentAutoDecision({ ...tDry, moisturePct: rDry.calibratedPct, sensorValid: dryValid });
  assert.equal(store.state.bedA.pump.on, true);
  assert.equal(store.state.bedA.irrigation.isFlowing, true);

  // Water for 20 virtual minutes -> moisture rises well above 45% -> student code turns pump OFF!
  store.advanceVirtualSeconds(1200);
  const rWet = store.getVirtualSensorReading();
  const wetValid = Boolean(rWet.signalValid && rWet.calibratedPct !== null);
  assert.ok(rWet.calibratedPct > 45);
  const tWet = await evaluateStudentCodeTick(runner, store.state.coding.studentCode, {
    moisture: rWet.calibratedPct,
    sensorValid: wetValid,
    prevPumpOn: store.state.bedA.pump.on,
  });
  assert.equal(tWet.desiredPumpOn, false);
  store.applyStudentAutoDecision({ ...tWet, moisturePct: rWet.calibratedPct, sensorValid: wetValid });
  assert.equal(store.state.bedA.pump.on, false);
  assert.equal(store.state.missions.M4.autoControlVerified, true);

  // Proof of real code control (GHS-SUP-005 §28): changing default thresholds to (40, 55) changes behavior at 38%!
  const customThresholdCode = REFERENCE_SOLUTION_FOR_TESTS_ONLY.replace(
    'lowThreshold = 35, highThreshold = 45',
    'lowThreshold = 40, highThreshold = 55'
  );
  const tickDefaultAt38 = await evaluateStudentCodeTick(runner, REFERENCE_SOLUTION_FOR_TESTS_ONLY, {
    moisture: 38,
    sensorValid: true,
    prevPumpOn: false,
  });
  const tickCustomAt38 = await evaluateStudentCodeTick(runner, customThresholdCode, {
    moisture: 38,
    sensorValid: true,
    prevPumpOn: false,
  });
  assert.equal(tickDefaultAt38.desiredPumpOn, false, 'Under (35,45), 38% from OFF holds OFF');
  assert.equal(tickCustomAt38.desiredPumpOn, true, 'Under student-edited (40,55), 38% turns pump ON!');

  // Complete M4 Automation Report -> 30/30, Total M1-M4 = 75/75, M5 AVAILABLE (CP07), M6 strictly LOCKED
  const m4Rep = store.completeMission4AutomationReport();
  assert.equal(m4Rep.ok, true);
  assert.equal(store.state.missions.M4.status, 'PASSED');
  assert.equal(store.state.assessment.autoScoreM4, 30);
  assert.equal(
    store.state.assessment.autoScoreM1 +
      store.state.assessment.autoScoreM2 +
      store.state.assessment.autoScoreM3 +
      store.state.assessment.autoScoreM4,
    75
  );
  assert.equal(store.state.missions.M5.status, 'AVAILABLE');
  assert.equal(store.state.missions.M6.status, 'LOCKED');

  // Snapshot v9 Integrity Checks
  const validSnap = store.exportSnapshot();
  assert.equal(validSnap.schemaVersion, SNAPSHOT_SCHEMA_VERSION);
  assert.equal(validateSnapshotSchema(validSnap).ok, true);

  // Reject forged M6 unlocked (CP08-CP15 strictly LOCKED!)
  const badM6 = structuredClone(validSnap);
  badM6.missions.M6.status = 'AVAILABLE';
  assert.equal(validateSnapshotSchema(badM6).ok, false);

  // Reject forged World State 3 without STUDENT_OOP_AUTO
  const badWs3 = structuredClone(validSnap);
  badWs3.controller.mode = 'NONE';
  assert.equal(validateSnapshotSchema(badWs3).ok, false);

  // Reject forged M4 score
  const badScore = structuredClone(validSnap);
  badScore.assessment.autoScoreM4 = 20;
  assert.equal(validateSnapshotSchema(badScore).ok, false);

  // Valid S17 PASSED snapshot restores cleanly to World State 3
  const restored = createGreenhouseStore();
  assert.equal(restored.restoreSnapshot(validSnap), true);
  assert.equal(restored.state.sceneId, SCENES.S17);
  assert.equal(restored.state.worldState, 3);
  assert.equal(restored.state.controller.mode, 'STUDENT_OOP_AUTO');
  assert.equal(restored.state.assessment.autoScoreM4, 30);
});

test('CP06 AUD-CP06-01 Regression: Snapshot v8 M3 ring-buffer rollover (>200 publishes) strictly validates iotReport.mqttLogSample', async () => {
  const store = createGreenhouseStore();
  completeM1ToM3Passed(store);
  const runner = createNodeSandboxRunner();

  // Complete M4 through S17 with real watering (>200 MQTT telemetry publishes so broker.messages rolls over!)
  assert.equal(store.proceedToS14(), true);
  for (const [k, v] of Object.entries(VALID_FLOWCHART)) store.setFlowchartSlot(k, v);
  assert.equal(store.runFlowchartTestSuite().valid, true);
  assert.equal(store.proceedToS15(), true);
  for (const [k, v] of Object.entries(VALID_OOP)) store.setOopMapping(k, v);
  assert.equal(store.validateOopStation().valid, true);
  assert.equal(store.proceedToS16(), true);
  store.updateStudentCode(REFERENCE_SOLUTION_FOR_TESTS_ONLY);
  const res = await runStudentTestSuite(runner, REFERENCE_SOLUTION_FOR_TESTS_ONLY);
  assert.equal(res.allPassed, true);
  store.recordStudentCodeRun(res);
  assert.equal(store.proceedToS17(), true);
  assert.equal(store.activateAutoMode().ok, true);
  store.prepareDryConditionS17();

  // Advance > 420s -> >210 MQTT publishes so broker.messages rolls past 200 entries!
  const rDry = store.getVirtualSensorReading();
  const tDry = await evaluateStudentCodeTick(runner, REFERENCE_SOLUTION_FOR_TESTS_ONLY, {
    moisture: rDry.calibratedPct,
    sensorValid: rDry.signalValid,
    prevPumpOn: false,
  });
  store.applyStudentAutoDecision({ ...tDry, moisturePct: rDry.calibratedPct, sensorValid: rDry.signalValid });
  store.advanceVirtualSeconds(1200);
  const rWet = store.getVirtualSensorReading();
  const tWet = await evaluateStudentCodeTick(runner, REFERENCE_SOLUTION_FOR_TESTS_ONLY, {
    moisture: rWet.calibratedPct,
    sensorValid: rWet.signalValid,
    prevPumpOn: true,
  });
  store.applyStudentAutoDecision({ ...tWet, moisturePct: rWet.calibratedPct, sensorValid: rWet.signalValid });
  assert.equal(store.completeMission4AutomationReport().ok, true);

  const rolloverSnap = store.exportSnapshot();
  assert.ok(rolloverSnap.telemetry.publishedCount > 200, 'Must have >200 publishes to trigger ring-buffer rollover');
  assert.equal(rolloverSnap.broker.messages.length, 200);
  assert.equal(validateSnapshotSchema(rolloverSnap).ok, true, 'Genuine >200-publish rollover snapshot MUST be accepted');

  // Re-restore and re-export a 2nd time to prove idempotent rollover preservation
  const restored1 = createGreenhouseStore();
  assert.equal(restored1.restoreSnapshot(rolloverSnap), true);
  const reExported = restored1.exportSnapshot();
  assert.equal(validateSnapshotSchema(reExported).ok, true, 'Re-exported rollover snapshot MUST stay valid');

  // Negative 1: Forged archived envelope with invalid cadence (<2s) MUST FAIL
  const badCadence = structuredClone(rolloverSnap);
  badCadence.journal.iotReport.mqttLogSample[1].publishTimeSec =
    badCadence.journal.iotReport.mqttLogSample[0].publishTimeSec + 1;
  badCadence.journal.iotReport.mqttLogSample[1].payload.publish_time_s =
    badCadence.journal.iotReport.mqttLogSample[1].publishTimeSec;
  assert.equal(validateSnapshotSchema(badCadence).ok, false, 'Archived sample violating >=2s cadence MUST be rejected');

  // Negative 2: Forged non-monotonic sequence in mqttLogSample MUST FAIL
  const badSeq = structuredClone(rolloverSnap);
  badSeq.journal.iotReport.mqttLogSample[1].payload.sequence =
    badSeq.journal.iotReport.mqttLogSample[0].payload.sequence + 5;
  assert.equal(validateSnapshotSchema(badSeq).ok, false, 'Archived sample with sequence gap MUST be rejected');

  // Negative 3: Forged delivery target in mqttLogSample MUST FAIL
  const badTarget = structuredClone(rolloverSnap);
  badTarget.journal.iotReport.mqttLogSample[0].deliveredTo = ['forged-client'];
  badTarget.journal.iotReport.mqttLogSample[0].deliveredCount = 1;
  assert.equal(validateSnapshotSchema(badTarget).ok, false, 'Archived sample with forged delivery target MUST be rejected');

  // Negative 4: Missing canonical 7-field payload key in mqttLogSample MUST FAIL
  const badPayload = structuredClone(rolloverSnap);
  delete badPayload.journal.iotReport.mqttLogSample[0].payload.sensor_valid;
  assert.equal(validateSnapshotSchema(badPayload).ok, false, 'Archived sample missing canonical payload field MUST be rejected');

  // Negative 5: Fabricated timestamp exceeding iotReport.completedAtSec MUST FAIL
  const badTime = structuredClone(rolloverSnap);
  const lastIdx = badTime.journal.iotReport.mqttLogSample.length - 1;
  badTime.journal.iotReport.mqttLogSample[lastIdx].publishTimeSec = badTime.journal.iotReport.completedAtSec + 10;
  badTime.journal.iotReport.mqttLogSample[lastIdx].payload.publish_time_s =
    badTime.journal.iotReport.mqttLogSample[lastIdx].publishTimeSec;
  assert.equal(validateSnapshotSchema(badTime).ok, false, 'Archived sample timestamp after completedAtSec MUST be rejected');

  // Negative 6: Forged archived zero-delivery/recovery without genuine wrong-topic journal before completedAtSec MUST FAIL
  const badJournal = structuredClone(rolloverSnap);
  badJournal.journal.entries = badJournal.journal.entries.filter(
    (e) => e.eventType !== 'MQTT_WRONG_TOPIC_SUBSCRIBED'
  );
  assert.equal(validateSnapshotSchema(badJournal).ok, false, 'Rollover without student wrong-topic journal MUST be rejected');

  // Negative 7: Forged mismatch between mqttLogSample last sequence and iotReport.mqttTopics.publishedCount MUST FAIL
  const badBound = structuredClone(rolloverSnap);
  badBound.journal.iotReport.mqttTopics.publishedCount += 3;
  assert.equal(validateSnapshotSchema(badBound).ok, false, 'Archived sample unbound to report publishedCount MUST be rejected');

  // Negative 8: Forged syntactically invalid topic inside archived sample MUST FAIL
  const badTopic = structuredClone(rolloverSnap);
  badTopic.journal.iotReport.mqttLogSample[0].topic = 'invalid topic with spaces';
  assert.equal(validateSnapshotSchema(badTopic).ok, false, 'Archived sample with invalid topic MUST be rejected');

  // Negative 9 (Codex Delta Probe): Syntactically valid NON-CANONICAL topic on non-overlapping delivered envelope MUST FAIL
  const liveSeqs = new Set(rolloverSnap.broker.messages.map((m) => m.payload.sequence));
  const nonOverlapDeliveredIdx = rolloverSnap.journal.iotReport.mqttLogSample.findIndex(
    (m) => !liveSeqs.has(m.payload.sequence) && m.deliveredCount > 0
  );
  assert.ok(nonOverlapDeliveredIdx >= 0, 'Rollover snapshot must have a non-overlapping delivered archived envelope');
  const badNonCanonicalTopic = structuredClone(rolloverSnap);
  badNonCanonicalTopic.journal.iotReport.mqttLogSample[nonOverlapDeliveredIdx].topic = 'greenhouse/bed-a/forged-but-valid';
  assert.equal(
    validateSnapshotSchema(badNonCanonicalTopic).ok,
    false,
    'Archived sample with syntactically valid non-canonical topic MUST be rejected'
  );

  // Negative 10: Forged iotReport.lastBrokerMessage unbound to archived sample MUST FAIL
  const badLastMsg = structuredClone(rolloverSnap);
  badLastMsg.journal.iotReport.lastBrokerMessage.moisture_index = 99.9;
  assert.equal(
    validateSnapshotSchema(badLastMsg).ok,
    false,
    'Forged iotReport.lastBrokerMessage mismatching mqttLogSample MUST be rejected'
  );

  // Negative 11: Forged iotReport.completedAtSec unbound to IOT_REPORT_GENERATED journal timestamp MUST FAIL
  const badCompletedSec = structuredClone(rolloverSnap);
  badCompletedSec.journal.iotReport.completedAtSec += 2;
  assert.equal(
    validateSnapshotSchema(badCompletedSec).ok,
    false,
    'Forged iotReport.completedAtSec mismatching IOT_REPORT_GENERATED journal MUST be rejected'
  );
});
