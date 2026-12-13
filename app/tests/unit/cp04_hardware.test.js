import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CANONICAL_WIRING_PAIRS,
  EXPECTED_PLACEMENTS,
  REQUIRED_COMPONENT_IDS,
  SCENES,
  WIRING_TERMINALS,
  createGreenhouseStore,
  evaluateWiringGraph,
  readVirtualSoilSensor,
  validateCalibration,
  validateSnapshotSchema,
} from '../../src/core/simulation/greenhouseStore.js';

function completeM1ToS05Submitted(store) {
  store.startFromCover();
  store.submitIdentity('Siswa Uji CP04');
  while (store.nextMateriPage()) {
    // Visit all 6 visual Materi modules (S02-M1..S02-M6)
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
  assert.equal(store.proceedToS05(), true);
  const rep = store.submitProblemReport({
    observationNotes: 'Media mengering tanpa petugas dan jenuh air bila pompa lupa dimatikan.',
    selectedWeaknesses: ['w_dependent_human', 'w_forgot_turn_off'],
    automationProposal: 'Pasang sensor kelembapan kapasitif, ESP32, dan driver MOSFET untuk pompa.',
  });
  assert.equal(rep.ok, true);
}

function wireCanonical(store) {
  for (const [a, b] of CANONICAL_WIRING_PAIRS) {
    const r = store.connectWire(a, b);
    assert.equal(r.ok, true, `Failed connecting ${a} <-> ${b}: ${r.reason}`);
  }
}

test('CP04 S06-S07: IPO Architecture rejects distractors (direct GPIO pump) & Inventory enforces MOSFET driver (QA08)', () => {
  const store = createGreenhouseStore();
  // Cannot jump to S06 before M1 report submitted
  assert.equal(store.proceedToS06(), false);

  completeM1ToS05Submitted(store);
  assert.equal(store.proceedToS06(), true);
  assert.equal(store.state.sceneId, SCENES.S06);
  assert.equal(store.state.worldState, 0);

  // Trap distractor: direct GPIO pump in output slot MUST be rejected!
  store.setIpoSlot('input', 'capacitive-sensor');
  store.setIpoSlot('process', 'esp32-mcu');
  store.setIpoSlot('output', 'direct-gpio-pump');
  const badIpo = store.validateS06Architecture();
  assert.equal(badIpo.valid, false);
  assert.match(badIpo.issues[0], /MOSFET/i);
  assert.equal(store.proceedToS07().ok, false);

  // Valid IPO -> 4 pts & unlock S07
  store.setIpoSlot('output', 'mosfet-pump-actuator');
  assert.equal(store.validateS06Architecture().valid, true);
  assert.equal(store.state.assessment.autoScoreM2, 4);
  assert.equal(store.proceedToS07().ok, true);
  assert.equal(store.state.sceneId, SCENES.S07);

  // S07 Inventory: missing MOSFET driver MUST be rejected with explicit reason!
  for (const id of ['sensor', 'esp32', 'psu', 'pump', 'hose']) {
    store.toggleInventoryComponent(id);
  }
  const missingMosfet = store.validateS07Inventory();
  assert.equal(missingMosfet.valid, false);
  assert.match(missingMosfet.issues[0], /Driver MOSFET wajib dipilih/i);
  assert.equal(store.proceedToS08().ok, false);

  // Adding distractor must also be rejected
  store.toggleInventoryComponent('mosfet');
  store.toggleInventoryComponent('rgb-lamp');
  assert.equal(store.validateS07Inventory().valid, false);

  // Removing distractor -> exact 6 required -> +2 pts (total 6/20) & unlock S08
  store.toggleInventoryComponent('rgb-lamp');
  assert.equal(store.validateS07Inventory().valid, true);
  assert.equal(store.state.assessment.autoScoreM2, 6);
  assert.equal(store.proceedToS08().ok, true);
  assert.equal(store.state.sceneId, SCENES.S08);
});

test('CP04 S08 (QA08, QA09): Sensor outside root zone & hose to Bed B fail with real functional consequences', () => {
  const store = createGreenhouseStore();
  completeM1ToS05Submitted(store);
  store.proceedToS06();
  store.setIpoSlot('input', 'capacitive-sensor');
  store.setIpoSlot('process', 'esp32-mcu');
  store.setIpoSlot('output', 'mosfet-pump-actuator');
  store.proceedToS07();
  for (const id of REQUIRED_COMPONENT_IDS) store.toggleInventoryComponent(id);
  store.proceedToS08();

  // Place sensor on WRONG trap zone (walkway-dry-tile) + hose on WRONG trap zone (hose-target-bed-b)
  assert.equal(store.placeHardwareComponent('sensor', 'walkway-dry-tile').ok, true);
  assert.equal(store.placeHardwareComponent('esp32', 'control-box-mcu').ok, true);
  assert.equal(store.placeHardwareComponent('mosfet', 'control-box-driver').ok, true);
  assert.equal(store.placeHardwareComponent('psu', 'control-box-psu').ok, true);
  assert.equal(store.placeHardwareComponent('pump', 'pump-bay-bed-a').ok, true);
  assert.equal(store.placeHardwareComponent('hose', 'hose-target-bed-b').ok, true);

  const badInst = store.validateS08Installation();
  assert.equal(badInst.valid, false);
  assert.ok(badInst.faultCodes.includes('SENSOR_OUT_OF_ROOT_ZONE'));
  assert.ok(badInst.faultCodes.includes('HOSE_WRONG_ZONE'));
  assert.equal(store.proceedToS09().ok, false);

  // Functional consequence check: even with valid wiring, out-of-root sensor reads stuck dry 3380 regardless of Bed A moisture!
  const mockValidDiag = evaluateWiringGraph(
    CANONICAL_WIRING_PAIRS.map(([from, to]) => ({ from, to })),
    store.state.hardware.placements
  );
  const dryRead = readVirtualSoilSensor({ bedAMoistureIndex: 15, sensorPlacement: 'walkway-dry-tile', wiringDiag: mockValidDiag });
  const wetRead = readVirtualSoilSensor({ bedAMoistureIndex: 95, sensorPlacement: 'walkway-dry-tile', wiringDiag: mockValidDiag });
  assert.equal(dryRead.fault, 'SENSOR_OUT_OF_ROOT_ZONE');
  assert.equal(dryRead.rawAdc, 3380);
  assert.equal(wetRead.rawAdc, 3380, 'Out-of-root-zone sensor MUST NOT respond to Bed A watering');

  // Fix sensor & hose to valid Bed A zones -> World State 1, dashboard STILL inactive, +3 pts (9/20)
  store.placeHardwareComponent('sensor', 'root-zone-bed-a');
  store.placeHardwareComponent('hose', 'hose-target-bed-a');
  const goodInst = store.validateS08Installation();
  assert.equal(goodInst.valid, true);
  assert.equal(store.state.worldState, 1);
  assert.equal(store.state.dashboard.active, false);
  assert.equal(store.state.assessment.autoScoreM2, 9);
  assert.equal(store.proceedToS09().ok, true);
  assert.equal(store.state.sceneId, SCENES.S09);
});

test('CP04 S09 (QA10, QA11): Direct pump->GPIO, power short, wrong ADC pin, missing GND fail functionally; valid topology unlocks S10', () => {
  const store = createGreenhouseStore();
  completeM1ToS05Submitted(store);
  store.proceedToS06();
  store.setIpoSlot('input', 'capacitive-sensor');
  store.setIpoSlot('process', 'esp32-mcu');
  store.setIpoSlot('output', 'mosfet-pump-actuator');
  store.proceedToS07();
  for (const id of REQUIRED_COMPONENT_IDS) store.toggleInventoryComponent(id);
  store.proceedToS08();
  for (const [comp, zone] of Object.entries(EXPECTED_PLACEMENTS)) store.placeHardwareComponent(comp, zone);
  store.proceedToS09();

  // 1. Direct Pump -> GPIO26 MUST trigger DIRECT_GPIO_OVERCURRENT and block pump activation!
  store.connectWire('psu:5V', 'esp32:VIN');
  store.connectWire('psu:GND', 'esp32:GND');
  store.connectWire('esp32:GPIO26', 'pump:PUMP+');
  store.connectWire('psu:GND', 'pump:PUMP-');
  const directDiag = store.validateS09Wiring();
  assert.equal(directDiag.wiringValid, false);
  assert.equal(directDiag.directGpioPumpFault, true);
  assert.equal(directDiag.hardwareFault, 'DIRECT_GPIO_OVERCURRENT');
  assert.equal(directDiag.driverAvailable, false);
  const blockedPump = store.setVirtualDriverPump(true);
  assert.equal(blockedPump.ok, false);
  assert.equal(blockedPump.reason, 'DIRECT_GPIO_OVERCURRENT');
  assert.equal(store.state.bedA.pump.on, false);
  assert.equal(store.state.bedA.irrigation.isFlowing, false);

  // 2. Power short (12V -> GND) triggers POWER_SHORT
  store.clearAllWires();
  store.connectWire('psu:12V', 'psu:GND');
  assert.equal(store.validateS09Wiring().hardwareFault, 'POWER_SHORT');

  // 3. Sensor connected to wrong pin (GPIO25 instead of GPIO34) fails sensor reading
  store.clearAllWires();
  store.connectWire('psu:5V', 'esp32:VIN');
  store.connectWire('psu:GND', 'esp32:GND');
  store.connectWire('esp32:3V3', 'sensor:VCC');
  store.connectWire('sensor:GND', 'psu:GND');
  store.connectWire('sensor:AOUT', 'esp32:GPIO25');
  const wrongPin = store.validateS09Wiring();
  assert.equal(wrongPin.sensorWrongPinFault, true);
  assert.equal(wrongPin.sensorSignalValid, false);
  assert.equal(store.getVirtualSensorReading().fault, 'SENSOR_WRONG_PIN');

  // 4. Missing common ground (mosfet:GND missing) fails commonGroundValid & driverAvailable
  store.clearAllWires();
  for (const [a, b] of CANONICAL_WIRING_PAIRS) {
    if (a === 'mosfet:GND' || b === 'mosfet:GND') continue;
    store.connectWire(a, b);
  }
  const noGnd = store.validateS09Wiring();
  assert.equal(noGnd.commonGroundValid, false);
  assert.equal(noGnd.driverAvailable, false);
  assert.equal(noGnd.wiringValid, false);
  assert.equal(store.proceedToS10().ok, false);

  // 5. Daisy-chain common ground (mosfet:GND -> esp32:GND -> psu:GND) works via BFS graph connectivity!
  store.connectWire('mosfet:GND', 'esp32:GND');
  const validDaisy = store.validateS09Wiring();
  assert.equal(validDaisy.wiringValid, true);
  assert.equal(validDaisy.commonGroundValid, true);
  assert.equal(validDaisy.driverAvailable, true);
  assert.equal(validDaisy.hardwareFault, null);
  assert.equal(store.state.assessment.autoScoreM2, 14);
  assert.equal(store.proceedToS10().ok, true);
  assert.equal(store.state.sceneId, SCENES.S10);
});

test('CP04 S10 (QA12, QA13, QA36): Sensor calibration, virtual driver watering to Bed A only, Bed B isolation, & Hardware Report (20/20)', () => {
  const store = createGreenhouseStore();
  completeM1ToS05Submitted(store);
  store.proceedToS06();
  store.setIpoSlot('input', 'capacitive-sensor');
  store.setIpoSlot('process', 'esp32-mcu');
  store.setIpoSlot('output', 'mosfet-pump-actuator');
  store.proceedToS07();
  for (const id of REQUIRED_COMPONENT_IDS) store.toggleInventoryComponent(id);
  store.proceedToS08();
  for (const [comp, zone] of Object.entries(EXPECTED_PLACEMENTS)) store.placeHardwareComponent(comp, zone);
  store.proceedToS09();
  wireCanonical(store);
  store.proceedToS10();

  const bedBStart = store.state.bedB.moistureIndex;
  const readingDry = store.getVirtualSensorReading();
  assert.equal(readingDry.powered, true);
  assert.equal(readingDry.signalValid, true);
  assert.equal(readingDry.calibratedPct, null, 'Calibrated % must remain null until valid calibration is applied');
  assert.ok(readingDry.rawAdc > 2500);

  // Invalid calibration check: capturing both dry & wet on identical dry media MUST be rejected (span < 400)!
  assert.equal(store.captureDryCalibrationReference().ok, true);
  assert.equal(store.captureWetCalibrationReference().ok, true);
  const badCal = store.applySensorCalibration();
  assert.equal(badCal.ok, false);
  assert.equal(store.state.calibration.valid, false);
  assert.equal(validateCalibration(1500, 2800).valid, false, 'Inverted dry < wet must fail');

  // Now test virtual driver pump ON -> water flows ONLY to Bed A, sensor rawAdc drops, Bed B stays strictly isolated!
  const onRes = store.setVirtualDriverPump(true);
  assert.equal(onRes.ok, true);
  assert.equal(store.state.bedA.irrigation.isFlowing, true);
  store.advanceVirtualSeconds(720); // +12 min real driver watering
  const readingWet = store.getVirtualSensorReading();
  assert.ok(readingWet.rawAdc < readingDry.rawAdc - 400, `Sensor ADC must respond to watering (${readingDry.rawAdc} -> ${readingWet.rawAdc})`);
  assert.equal(store.state.bedB.moistureIndex, bedBStart, 'QA36: Bed B must stay 100% isolated when watering Bed A');
  assert.equal(store.state.missions.M2.actuatorTestPassed, true);

  // Turn virtual driver pump OFF & capture wet reference -> valid calibration!
  assert.equal(store.setVirtualDriverPump(false).ok, true);
  assert.equal(store.state.bedA.irrigation.isFlowing, false);
  assert.equal(store.captureWetCalibrationReference().ok, true);
  const goodCal = store.applySensorCalibration();
  assert.equal(goodCal.ok, true);
  assert.equal(store.state.calibration.valid, true);
  const calibratedRead = store.getVirtualSensorReading();
  assert.ok(Number.isInteger(calibratedRead.calibratedPct) && calibratedRead.calibratedPct >= 80);

  // Complete Mission 2 Hardware Installation Report -> 20/20, M2 PASSED, M3 AVAILABLE, dashboard still OFF!
  assert.equal(store.state.assessment.autoScoreM2, 20);
  const done = store.completeMission2HardwareReport();
  assert.equal(done.ok, true);
  assert.equal(store.state.missions.M2.status, 'PASSED');
  assert.equal(store.state.missions.M3.status, 'AVAILABLE');
  assert.equal(store.state.dashboard.active, false);
  assert.equal(store.state.network.connected, false);
  assert.equal(store.state.broker.connected, false);
  assert.equal(done.report.wiringDiagram.length, CANONICAL_WIRING_PAIRS.length);
  assert.equal(done.report.actuatorVerification.bedBIsolated, true);

  // Verify wrong hose placement functional consequence: if hose switched to Bed B, pumping waters Bed B, NOT Bed A!
  store.placeHardwareComponent('hose', 'hose-target-bed-b');
  const bedABefore = store.state.bedA.moistureIndex;
  const bedBBefore = store.state.bedB.moistureIndex;
  store.setVirtualDriverPump(true);
  store.advanceVirtualSeconds(300);
  assert.ok(store.state.bedA.moistureIndex <= bedABefore, 'Bed A must NOT get watered when hose routed to Bed B');
  assert.ok(store.state.bedB.moistureIndex > bedBBefore, 'Bed B receives water when hose misrouted to Bed B');
  assert.equal(store.completeMission2HardwareReport().ok, false);
});

test('CP04 Snapshot v4 Integrity: rejects forged M2 progression/wiring/calibration/score/dashboard & restores valid S10 PASSED snapshot', () => {
  const store = createGreenhouseStore();
  completeM1ToS05Submitted(store);
  store.proceedToS06();
  store.setIpoSlot('input', 'capacitive-sensor');
  store.setIpoSlot('process', 'esp32-mcu');
  store.setIpoSlot('output', 'mosfet-pump-actuator');
  store.proceedToS07();
  for (const id of REQUIRED_COMPONENT_IDS) store.toggleInventoryComponent(id);
  store.proceedToS08();
  for (const [comp, zone] of Object.entries(EXPECTED_PLACEMENTS)) store.placeHardwareComponent(comp, zone);
  store.proceedToS09();
  wireCanonical(store);
  store.proceedToS10();
  store.captureDryCalibrationReference();
  store.setVirtualDriverPump(true);
  store.advanceVirtualSeconds(720);
  store.setVirtualDriverPump(false);
  store.captureWetCalibrationReference();
  store.applySensorCalibration();
  store.completeMission2HardwareReport();

  const validSnap = store.exportSnapshot();
  assert.equal(validateSnapshotSchema(validSnap).ok, true);

  // 1. Forged wiringValid without wires
  const forgedWiring = structuredClone(validSnap);
  forgedWiring.wiring.connections = [];
  assert.equal(validateSnapshotSchema(forgedWiring).ok, false);

  // 2. Forged calibration valid with equal ADC
  const forgedCal = structuredClone(validSnap);
  forgedCal.calibration.wetAdc = forgedCal.calibration.dryAdc;
  assert.equal(validateSnapshotSchema(forgedCal).ok, false);

  // 3. Forged dashboard active before CP05
  const forgedDash = structuredClone(validSnap);
  forgedDash.dashboard.active = true;
  assert.equal(validateSnapshotSchema(forgedDash).ok, false);

  // 4. Forged boolean string "false" on M2 field
  const badBool = structuredClone(validSnap);
  badBool.missions.M2.wiringValid = 'false';
  assert.equal(validateSnapshotSchema(badBool).ok, false);

  // 5. Forged M2 score mismatch
  const badScore = structuredClone(validSnap);
  badScore.assessment.autoScoreM2 = 15;
  assert.equal(validateSnapshotSchema(badScore).ok, false);

  // 6. Valid S10 PASSED snapshot restores cleanly into a fresh store
  const resumed = createGreenhouseStore();
  assert.equal(resumed.restoreSnapshot(validSnap), true);
  assert.equal(resumed.state.sceneId, SCENES.S10);
  assert.equal(resumed.state.worldState, 1);
  assert.equal(resumed.state.missions.M2.status, 'PASSED');
  assert.equal(resumed.state.assessment.autoScoreM2, 20);
  assert.equal(resumed.state.wiring.valid, true);
  assert.equal(resumed.state.calibration.valid, true);
  assert.equal(resumed.state.journal.hardwareReport.autoScoreM2, '20/20');
});

test('CP04 AUD-CP04-01 Regression (QA10): Canonical wiring + ANY cross-rail/cross-net extra wire (including PSU 5V->3V3) MUST fault & fail', () => {
  const canonicalEdges = CANONICAL_WIRING_PAIRS.map(([from, to]) => ({ from, to }));
  assert.equal(evaluateWiringGraph(canonicalEdges, EXPECTED_PLACEMENTS).wiringValid, true);

  // Explicit named adversarial conflicts required by Codex AUD-CP04-01
  const namedConflicts = [
    ['psu:5V', 'esp32:3V3', 'RAIL_CONFLICT_5V_3V3'],
    ['psu:5V', 'sensor:VCC', 'RAIL_CONFLICT_5V_3V3'],
    ['psu:5V', 'esp32:GPIO34', 'RAIL_CONFLICT_5V_3V3'],
    ['psu:12V', 'psu:5V', 'ESP32_OVERVOLTAGE'],
    ['psu:12V', 'esp32:3V3', 'ESP32_OVERVOLTAGE'],
    ['psu:12V', 'esp32:GPIO26', 'ESP32_OVERVOLTAGE'],
    ['psu:5V', 'psu:GND', 'POWER_SHORT'],
    ['esp32:3V3', 'esp32:GND', 'POWER_SHORT'],
    ['esp32:GPIO26', 'pump:PUMP+', 'DIRECT_GPIO_OVERCURRENT'],
    ['esp32:3V3', 'esp32:GPIO34', 'CROSS_NET_WIRING_CONFLICT'],
    ['esp32:GPIO34', 'esp32:GPIO26', 'SENSOR_WRONG_PIN'],
    ['mosfet:OUT+', 'mosfet:OUT-', 'CROSS_NET_WIRING_CONFLICT'],
    ['mosfet:OUT+', 'psu:12V', 'CROSS_NET_WIRING_CONFLICT'],
    ['esp32:GPIO25', 'esp32:GPIO26', 'CROSS_NET_WIRING_CONFLICT'],
  ];
  for (const [a, b, expectedFault] of namedConflicts) {
    const diag = evaluateWiringGraph([...canonicalEdges, { from: a, to: b }], EXPECTED_PLACEMENTS);
    assert.equal(diag.wiringValid, false, `Expected wiringValid=false for extra wire ${a}<->${b}`);
    assert.equal(diag.driverAvailable, false, `Expected driverAvailable=false for extra wire ${a}<->${b}`);
    assert.equal(diag.hardwareFault, expectedFault, `Unexpected fault for ${a}<->${b}: ${diag.hardwareFault}`);
    assert.ok(diag.issues.length > 0);
  }

  // Exhaustive brute-force test across ALL 171 unordered terminal pairs:
  // ONLY pairs within the same valid net (like redundant GND-to-GND) may stay valid;
  // EVERY cross-net pair MUST fail with wiringValid=false & non-null fault!
  const gndSet = new Set(['psu:GND', 'esp32:GND', 'sensor:GND', 'mosfet:GND']);
  const ids = WIRING_TERMINALS.map((t) => t.id);
  let crossNetTested = 0;
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      const a = ids[i];
      const b = ids[j];
      const isCanonical = CANONICAL_WIRING_PAIRS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
      const isSameGndNet = gndSet.has(a) && gndSet.has(b);
      if (isCanonical || isSameGndNet) continue;
      crossNetTested += 1;
      const diag = evaluateWiringGraph([...canonicalEdges, { from: a, to: b }], EXPECTED_PLACEMENTS);
      assert.equal(diag.wiringValid, false, `Exhaustive QA10 failure: cross-net wire ${a}<->${b} passed!`);
      assert.ok(diag.faultCodes.length > 0 && diag.issues.length > 0, `Missing diagnostic fault for ${a}<->${b}`);
    }
  }
  assert.ok(crossNetTested >= 150, `Expected >=150 cross-net adversarial pairs tested, got ${crossNetTested}`);
});
