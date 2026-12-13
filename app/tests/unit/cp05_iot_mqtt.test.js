import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CANONICAL_DEVICE_ID,
  CANONICAL_TELEMETRY_TOPIC,
  CANONICAL_WIRING_PAIRS,
  EXPECTED_PLACEMENTS,
  REQUIRED_COMPONENT_IDS,
  REQUIRED_TELEMETRY_INTERVAL_SEC,
  REQUIRED_WIDGET_IDS,
  SCENES,
  VALID_BROKER_URL,
  VALID_VIRTUAL_NETWORK,
  WRONG_TOPIC_EXAMPLE,
  createGreenhouseStore,
  createVirtualMqttBroker,
  mqttTopicMatches,
  validateSnapshotSchema,
} from '../../src/core/simulation/greenhouseStore.js';

function completeM1AndM2ToPassed(store) {
  store.startFromCover();
  store.submitIdentity('Siswa Uji CP05');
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
  store.proceedToS05();
  store.submitProblemReport({
    observationNotes: 'Media kering tanpa petugas dan jenuh bila pompa lupa dimatikan.',
    selectedWeaknesses: ['w_dependent_human', 'w_forgot_turn_off'],
    automationProposal: 'Pasang sensor kapasitif, ESP32, driver MOSFET, dan MQTT monitoring.',
  });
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
  assert.equal(store.completeMission2HardwareReport().ok, true);
  assert.equal(store.state.missions.M2.status, 'PASSED');
  assert.equal(store.state.missions.M3.status, 'AVAILABLE');
}

test('CP05 Virtual MQTT Broker Engine (§6.6): connect, wrong broker/network, publish/subscribe/unsubscribe, disconnect/reconnect, & topic matching', () => {
  const b = createVirtualMqttBroker();

  // Wrong network & wrong broker MUST fail
  assert.equal(b.connect('dev', { network: 'Guest-School', brokerUrl: VALID_BROKER_URL }).ok, false);
  assert.equal(b.connect('dev', { network: VALID_VIRTUAL_NETWORK, brokerUrl: 'mqtt://wrong-broker' }).ok, false);

  // Valid connect succeeds
  assert.equal(b.connect('dev', { network: VALID_VIRTUAL_NETWORK, brokerUrl: VALID_BROKER_URL }).ok, true);
  assert.equal(b.connect('dash', { network: VALID_VIRTUAL_NETWORK, brokerUrl: VALID_BROKER_URL }).ok, true);

  const received = [];
  assert.equal(b.subscribe('dash', CANONICAL_TELEMETRY_TOPIC, (env) => received.push(env)).ok, true);

  // Mismatched publish topic delivers 0 messages to subscriber
  const pubWrong = b.publish('dev', WRONG_TOPIC_EXAMPLE, { sequence: 1 }, 2);
  assert.equal(pubWrong.ok, true);
  assert.equal(pubWrong.deliveredCount, 0);
  assert.equal(received.length, 0);

  // Matching publish topic delivers deep-cloned envelope
  const payload = { sequence: 2, moisture_index: 42 };
  const pubOk = b.publish('dev', CANONICAL_TELEMETRY_TOPIC, payload, 4);
  assert.equal(pubOk.ok, true);
  assert.equal(pubOk.deliveredCount, 1);
  assert.equal(received.length, 1);
  assert.equal(received[0].payload.moisture_index, 42);
  // Mutating original object MUST NOT mutate broker-delivered copy!
  payload.moisture_index = 99;
  assert.equal(received[0].payload.moisture_index, 42);

  // Disconnect stops delivery; reconnect restores it
  b.disconnect('dash');
  assert.equal(b.publish('dev', CANONICAL_TELEMETRY_TOPIC, { sequence: 3 }, 6).deliveredCount, 0);
  assert.equal(b.reconnect('dash').ok, true);
  assert.equal(b.publish('dev', CANONICAL_TELEMETRY_TOPIC, { sequence: 4 }, 8).deliveredCount, 1);

  // Unsubscribe stops delivery
  assert.equal(b.unsubscribe('dash', CANONICAL_TELEMETRY_TOPIC), true);
  assert.equal(b.publish('dev', CANONICAL_TELEMETRY_TOPIC, { sequence: 5 }, 10).deliveredCount, 0);

  // MQTT wildcard topic matching checks
  assert.equal(mqttTopicMatches('greenhouse/bed-a/telemetry', 'greenhouse/bed-a/telemetry'), true);
  assert.equal(mqttTopicMatches('greenhouse/bed-a/telemetry', 'greenhouse/+/telemetry'), true);
  assert.equal(mqttTopicMatches('greenhouse/bed-a/telemetry', 'greenhouse/#'), true);
  assert.equal(mqttTopicMatches('greenhouse/bed-a/telemetry', 'greenhouse/bed-b/telemetry'), false);
});

test('CP05 S11 (QA14): Device configuration rejects wrong device_id, network, broker, interval; valid config unlocks S12 (4/15)', () => {
  const store = createGreenhouseStore();
  assert.equal(store.proceedToS11(), false, 'Cannot enter S11 before M2 PASSED');

  completeM1AndM2ToPassed(store);
  assert.equal(store.proceedToS11(), true);
  assert.equal(store.state.sceneId, SCENES.S11);
  assert.equal(store.state.dashboard.active, false);

  // Wrong broker fails
  const badBroker = store.configureAndConnectDeviceNetwork({
    deviceId: CANONICAL_DEVICE_ID,
    network: VALID_VIRTUAL_NETWORK,
    brokerUrl: 'mqtt://wrong-server',
    intervalSec: 2,
  });
  assert.equal(badBroker.ok, false);
  assert.ok(badBroker.faultCodes.includes('WRONG_BROKER'));
  assert.equal(store.state.network.connected, false);
  assert.equal(store.proceedToS12().ok, false);

  // Wrong network fails
  const badNet = store.configureAndConnectDeviceNetwork({
    deviceId: CANONICAL_DEVICE_ID,
    network: 'Guest-School',
    brokerUrl: VALID_BROKER_URL,
    intervalSec: 2,
  });
  assert.equal(badNet.ok, false);
  assert.ok(badNet.faultCodes.includes('WRONG_NETWORK'));

  // Wrong device ID & interval fail
  const badDevInt = store.configureAndConnectDeviceNetwork({
    deviceId: 'bed-z',
    network: VALID_VIRTUAL_NETWORK,
    brokerUrl: VALID_BROKER_URL,
    intervalSec: 10,
  });
  assert.equal(badDevInt.ok, false);
  assert.ok(badDevInt.faultCodes.includes('INVALID_DEVICE_ID'));
  assert.ok(badDevInt.faultCodes.includes('INVALID_INTERVAL'));

  // Valid config connects -> 4/15 & unlocks S12 (World State 2)
  const okConn = store.configureAndConnectDeviceNetwork({
    deviceId: CANONICAL_DEVICE_ID,
    network: VALID_VIRTUAL_NETWORK,
    brokerUrl: VALID_BROKER_URL,
    intervalSec: REQUIRED_TELEMETRY_INTERVAL_SEC,
  });
  assert.equal(okConn.ok, true);
  assert.equal(store.state.network.connected, true);
  assert.equal(store.state.broker.connected, true);
  assert.equal(store.state.assessment.autoScoreM3, 4);
  assert.equal(store.proceedToS12().ok, true);
  assert.equal(store.state.sceneId, SCENES.S12);
  assert.equal(store.state.worldState, 2);
  assert.equal(store.state.dashboard.active, false);
});

test('CP05 S12 (QA15, QA17, QA18): 2s telemetry cadence with 7-field payload + guided wrong-topic zero-delivery & recovery (10/15)', () => {
  const store = createGreenhouseStore();
  completeM1AndM2ToPassed(store);
  store.proceedToS11();
  store.configureAndConnectDeviceNetwork({
    deviceId: CANONICAL_DEVICE_ID,
    network: VALID_VIRTUAL_NETWORK,
    brokerUrl: VALID_BROKER_URL,
    intervalSec: 2,
  });
  store.proceedToS12();

  // Set canonical publish topic & monitor subscribe topic
  assert.equal(store.setDevicePublishTopic(CANONICAL_TELEMETRY_TOPIC).ok, true);
  assert.equal(store.setMonitorSubscribeTopic(CANONICAL_TELEMETRY_TOPIC).ok, true);

  // QA18: Exact 2-second cadence! 1s -> 0 published, +5s (total 6s) -> exactly 3 published at 2s intervals!
  store.advanceVirtualSeconds(1);
  assert.equal(store.state.telemetry.publishedCount, 0);
  store.advanceVirtualSeconds(5);
  assert.equal(store.state.telemetry.publishedCount, 3);
  assert.equal(store.state.telemetry.monitorReceivedCount, 3);

  // Verify 7 canonical payload fields & exact 2-second spacing & monotonic sequence!
  const log = store.state.broker.messages;
  assert.equal(log.length, 3);
  assert.equal(log[1].payload.publish_time_s - log[0].payload.publish_time_s, 2);
  assert.equal(log[2].payload.publish_time_s - log[1].payload.publish_time_s, 2);
  assert.equal(log[0].payload.sequence, 1);
  assert.equal(log[1].payload.sequence, 2);
  assert.equal(log[2].payload.sequence, 3);
  for (const field of ['device_id', 'moisture_index', 'pump', 'sensor_valid', 'sample_time_s', 'publish_time_s', 'sequence']) {
    assert.ok(Object.prototype.hasOwnProperty.call(log[2].payload, field), `Missing field ${field}`);
  }
  assert.equal(log[2].payload.device_id, 'bed-a');
  assert.equal(log[2].payload.sensor_valid, true);
  assert.ok(log[2].payload.sample_time_s <= log[2].payload.publish_time_s);

  // Cannot jump to S13 before wrong-topic recovery!
  assert.equal(store.state.missions.M3.publishVerified, true);
  assert.equal(store.state.missions.M3.wrongTopicRecovered, false);
  assert.equal(store.proceedToS13().ok, false);

  // QA17: Guided wrong-topic test -> broker connected, messages published, 0 delivered to mismatched subscriber!
  const startRecv = store.state.telemetry.monitorReceivedCount;
  assert.equal(store.startWrongTopicGuidedTest().ok, true);
  assert.equal(store.state.broker.connected, true);
  store.advanceVirtualSeconds(4); // publishes 2 more messages to bed-a while monitor listens on bed-b
  assert.equal(store.state.telemetry.publishedCount, 5);
  assert.equal(store.state.telemetry.monitorReceivedCount, startRecv, 'Wrong topic MUST receive 0 new messages');
  assert.equal(store.state.missions.M3.wrongTopicObservedZeroDelivery, true);
  assert.equal(store.state.missions.M3.wrongTopicRecovered, false);

  // Student fixes topic back to greenhouse/bed-a/telemetry -> delivery resumes -> wrongTopicRecovered = true!
  assert.equal(store.setMonitorSubscribeTopic(CANONICAL_TELEMETRY_TOPIC).ok, true);
  store.advanceVirtualSeconds(2);
  assert.equal(store.state.telemetry.monitorReceivedCount, startRecv + 1);
  assert.equal(store.state.missions.M3.wrongTopicRecovered, true);
  assert.equal(store.state.assessment.autoScoreM3, 10); // 4 net + 3 pub + 3 recovery
  assert.equal(store.proceedToS13().ok, true);
  assert.equal(store.state.sceneId, SCENES.S13);
});

test('CP05 S13 (QA16, QA19): Dashboard starts empty, NEVER reads simulation directly, updates ONLY via broker subscribe, completes M3 (15/15)', () => {
  const store = createGreenhouseStore();
  completeM1AndM2ToPassed(store);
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

  // Exit Gate check: Dashboard starts STRICTLY EMPTY (0 widgets, inactive)!
  assert.equal(store.state.dashboard.active, false);
  assert.deepEqual(store.state.dashboard.widgets, []);
  assert.equal(store.state.dashboard.lastMessage, null);

  // Add all 4 required widgets
  for (const w of REQUIRED_WIDGET_IDS) {
    assert.equal(store.toggleDashboardWidget(w).ok, true);
  }
  assert.equal(store.state.dashboard.widgets.length, 4);

  // QA16 / QA19: Subscribe dashboard to WRONG topic -> broker connected, pump changes in simulation, dashboard MUST NOT receive data!
  assert.equal(store.connectDashboardToBroker({ brokerUrl: VALID_BROKER_URL, subscribeTopic: 'greenhouse/wrong/topic' }).ok, true);
  assert.equal(store.state.dashboard.connected, true);
  store.setVirtualDriverPump(true);
  store.advanceVirtualSeconds(6);
  assert.equal(store.state.dashboard.receivedCount, 0, 'Wrong-topic dashboard MUST NOT receive messages');
  assert.equal(store.state.dashboard.lastMessage, null, 'QA19: Dashboard MUST NEVER read simulation engine directly');
  assert.equal(store.completeMission3IoTReport().ok, false);

  // Fix dashboard subscribe topic to greenhouse/bed-a/telemetry -> receives live broker envelopes!
  assert.equal(store.connectDashboardToBroker({ brokerUrl: VALID_BROKER_URL, subscribeTopic: CANONICAL_TELEMETRY_TOPIC }).ok, true);
  store.advanceVirtualSeconds(2);
  assert.equal(store.state.dashboard.receivedCount, 1);
  assert.equal(store.state.dashboard.lastMessage.provenance, 'VIRTUAL_MQTT_BROKER');
  assert.equal(store.state.dashboard.lastMessage.pump, 'ON');

  // Turn pump OFF and advance 2s -> dashboard reflects OFF strictly via next broker envelope!
  const seqBefore = store.state.dashboard.lastMessage.sequence;
  store.setVirtualDriverPump(false);
  // Before next publish tick, dashboard STILL displays prior broker message (proves ZERO direct engine read!)
  assert.equal(store.state.dashboard.lastMessage.pump, 'ON', 'QA19: Dashboard must NOT change before broker delivers new packet');
  store.advanceVirtualSeconds(2);
  assert.equal(store.state.dashboard.lastMessage.pump, 'OFF');
  assert.equal(store.state.dashboard.lastMessage.sequence, seqBefore + 1);
  assert.equal(store.state.dashboard.receivedCount, 2);

  // Reconnecting dashboard to a WRONG broker URL after valid connection MUST disconnect old subscription and receive 0 packets!
  assert.equal(store.connectDashboardToBroker({ brokerUrl: 'mqtt://wrong-broker', subscribeTopic: CANONICAL_TELEMETRY_TOPIC }).ok, false);
  assert.equal(store.state.dashboard.connected, false);
  assert.equal(store.state.dashboard.receivedCount, 0);
  store.advanceVirtualSeconds(4);
  assert.equal(store.state.dashboard.receivedCount, 0, 'Disconnected dashboard after wrong broker MUST receive 0 packets');

  // Reconnect dashboard to canonical broker & topic -> receives 2 packets -> completes M3!
  assert.equal(store.connectDashboardToBroker({ brokerUrl: VALID_BROKER_URL, subscribeTopic: CANONICAL_TELEMETRY_TOPIC }).ok, true);
  store.advanceVirtualSeconds(4);
  assert.equal(store.state.dashboard.receivedCount, 2);

  // Complete Mission 3 IoT Report -> 15/15, M3 PASSED, M4 AVAILABLE, controller still NONE (no CP06 OOP yet!)
  assert.equal(store.state.assessment.autoScoreM3, 15);
  const done = store.completeMission3IoTReport();
  assert.equal(done.ok, true);
  assert.equal(store.state.missions.M3.status, 'PASSED');
  assert.equal(store.state.missions.M4.status, 'AVAILABLE');
  assert.equal(store.state.controller.mode, 'NONE');
  assert.equal(done.report.autoScoreM3, '15/15');
  assert.match(done.report.simulationBoundaryNotice, /simulasi pola komunikasi MQTT offline internal/i);
});

test('CP05 Snapshot v5 Integrity: rejects forged M3 progression/dashboard/score/OOP controller & restores valid S13 PASSED snapshot with live broker', () => {
  const store = createGreenhouseStore();
  completeM1AndM2ToPassed(store);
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
  store.completeMission3IoTReport();

  const validSnap = store.exportSnapshot();
  assert.equal(validateSnapshotSchema(validSnap).ok, true);

  // 1. Reject forged M3 score mismatch
  const badScore = structuredClone(validSnap);
  badScore.assessment.autoScoreM3 = 12;
  assert.equal(validateSnapshotSchema(badScore).ok, false);

  // 2. Reject forged wrongTopicRecovered without wrongTopicObservedZeroDelivery
  const forgedRecovery = structuredClone(validSnap);
  forgedRecovery.missions.M3.wrongTopicObservedZeroDelivery = false;
  assert.equal(validateSnapshotSchema(forgedRecovery).ok, false);

  // 3. Reject forged dashboard active in S12
  const earlyDash = structuredClone(validSnap);
  earlyDash.sceneId = SCENES.S12;
  assert.equal(validateSnapshotSchema(earlyDash).ok, false);

  // 4. Reject forged boolean string "false" on M3 field
  const badBool = structuredClone(validSnap);
  badBool.missions.M3.publishVerified = 'false';
  assert.equal(validateSnapshotSchema(badBool).ok, false);

  // 5. Reject premature CP06 OOP controller activation
  const earlyOop = structuredClone(validSnap);
  earlyOop.controller.mode = 'AUTO';
  assert.equal(validateSnapshotSchema(earlyOop).ok, false);

  // 5b. Reject forged dashboard.lastMessage provenance (direct engine bypass attempt!)
  const forgedProv = structuredClone(validSnap);
  forgedProv.dashboard.lastMessage.provenance = 'DIRECT_SIMULATION_ENGINE';
  assert.equal(validateSnapshotSchema(forgedProv).ok, false);

  // 5c. AUD-CP05-01 Regression: Coherent forgery of publishVerified (flag + topic + count + seq + score) on fresh snapshot without broker.messages MUST FAIL!
  const freshStore = createGreenhouseStore();
  const freshSnap = freshStore.exportSnapshot();
  const forgedFreshPub = structuredClone(freshSnap);
  forgedFreshPub.missions.M3.publishVerified = true;
  forgedFreshPub.telemetry.publishTopic = CANONICAL_TELEMETRY_TOPIC;
  forgedFreshPub.telemetry.publishedCount = 2;
  forgedFreshPub.telemetry.sequence = 2;
  forgedFreshPub.assessment.autoScoreM3 = 3;
  assert.equal(validateSnapshotSchema(forgedFreshPub).ok, false, 'AUD-CP05-01: Coherent forged publishVerified on fresh snapshot MUST be rejected');

  // 5d. AUD-CP05-01 Regression: Coherent forgery of wrongTopicRecovered (both booleans + score) on fresh snapshot without broker/journal evidence MUST FAIL!
  const forgedFreshRec = structuredClone(freshSnap);
  forgedFreshRec.missions.M3.wrongTopicObservedZeroDelivery = true;
  forgedFreshRec.missions.M3.wrongTopicRecovered = true;
  forgedFreshRec.assessment.autoScoreM3 = 3;
  assert.equal(validateSnapshotSchema(forgedFreshRec).ok, false, 'AUD-CP05-01: Coherent forged wrongTopicRecovered on fresh snapshot MUST be rejected');

  // 5e. AUD-CP05-01 Regression: Coherent forgery of publishVerified & wrongTopicRecovered on a legitimate S12 (network-valid) snapshot with empty broker.messages MUST FAIL!
  const s12Base = createGreenhouseStore();
  completeM1AndM2ToPassed(s12Base);
  s12Base.proceedToS11();
  s12Base.configureAndConnectDeviceNetwork({
    deviceId: CANONICAL_DEVICE_ID,
    network: VALID_VIRTUAL_NETWORK,
    brokerUrl: VALID_BROKER_URL,
    intervalSec: 2,
  });
  s12Base.proceedToS12();
  const s12Snap = s12Base.exportSnapshot();

  const forgedS12Pub = structuredClone(s12Snap);
  forgedS12Pub.missions.M3.publishVerified = true;
  forgedS12Pub.telemetry.publishTopic = CANONICAL_TELEMETRY_TOPIC;
  forgedS12Pub.telemetry.publishedCount = 2;
  forgedS12Pub.telemetry.sequence = 2;
  forgedS12Pub.assessment.autoScoreM3 = 7; // 4 net + 3 pub
  assert.equal(validateSnapshotSchema(forgedS12Pub).ok, false, 'AUD-CP05-01: Forged publishVerified on valid S12 snapshot with empty broker.messages MUST be rejected');

  const forgedS12Rec = structuredClone(s12Snap);
  forgedS12Rec.missions.M3.wrongTopicObservedZeroDelivery = true;
  forgedS12Rec.missions.M3.wrongTopicRecovered = true;
  forgedS12Rec.assessment.autoScoreM3 = 7; // 4 net + 3 recovery
  assert.equal(validateSnapshotSchema(forgedS12Rec).ok, false, 'AUD-CP05-01: Forged wrongTopicRecovered on valid S12 snapshot without broker zero->recovered delivery MUST be rejected');

  // 5f. AUD-CP05-01 Regression: Coherent forgery of dashboard subscribeVerified/dashboardBuiltValid without dashboard-monitor envelopes in broker.messages MUST FAIL!
  const forgedDashDelivery = structuredClone(validSnap);
  forgedDashDelivery.broker.messages = forgedDashDelivery.broker.messages.map((m) => ({
    ...m,
    deliveredTo: m.deliveredTo.filter((id) => id !== 'dashboard-monitor'),
    deliveredCount: m.deliveredTo.filter((id) => id !== 'dashboard-monitor').length,
  }));
  assert.equal(validateSnapshotSchema(forgedDashDelivery).ok, false, 'AUD-CP05-01: Dashboard claims without matching dashboard-monitor broker envelopes MUST be rejected');

  // 5g. AUD-CP05-01 Regression: Forged broker.messages with violated 2s cadence (same publish_time_s) MUST FAIL!
  const forgedBadCadence = structuredClone(validSnap);
  forgedBadCadence.broker.messages[1].publishTimeSec = forgedBadCadence.broker.messages[0].publishTimeSec;
  forgedBadCadence.broker.messages[1].payload.publish_time_s = forgedBadCadence.broker.messages[0].publishTimeSec;
  assert.equal(validateSnapshotSchema(forgedBadCadence).ok, false, 'AUD-CP05-01: Broker messages violating 2s cadence MUST be rejected');

  // 6. Valid S13 PASSED snapshot restores cleanly & resumes live MQTT delivery on next 2s tick!
  const resumed = createGreenhouseStore();
  assert.equal(resumed.restoreSnapshot(validSnap), true);
  assert.equal(resumed.state.sceneId, SCENES.S13);
  assert.equal(resumed.state.worldState, 2);
  assert.equal(resumed.state.missions.M3.status, 'PASSED');
  assert.equal(resumed.state.assessment.autoScoreM3, 15);
  assert.equal(resumed.state.dashboard.active, true);
  const recvBefore = resumed.state.dashboard.receivedCount;
  resumed.advanceVirtualSeconds(2);
  assert.equal(resumed.state.dashboard.receivedCount, recvBefore + 1, 'Restored broker subscription must continue live delivery');
});
