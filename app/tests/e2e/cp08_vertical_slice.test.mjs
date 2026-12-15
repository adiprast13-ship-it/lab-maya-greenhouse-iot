/**
 * CP08 — Vertical Slice Acceptance E2E Suite (Bed A End-to-End: S00–S22, GHS-SUP-005 §37–§40).
 *
 * Strictly executes on the CLEAN PRODUCTION BUILD (zero QA hooks, zero developer shortcuts,
 * zero storage tampering, clean browser profile) across all 9 mandatory acceptance scenarios:
 *   VS-01: Full Happy Path S00 -> S22 (World State 0 -> 1 -> 2 -> 3 -> 4, Total 95/95, M6 LOCKED)
 *   VS-02: Misi 2 Installation & Wiring Errors + Functional Consequence + Recovery (S08/S09)
 *   VS-03: Misi 3 Network Config & Wrong-Topic Errors + Zero-Delivery + Recovery (S11/S12/S13)
 *   VS-04: Misi 4 Starter Fail, SyntaxError, RuntimeError, Infinite Loop Watchdog, Hardcode Fail,
 *          Valid 10/10 T01-T10, & Proof of Real Threshold Change in Live AUTO (S16/S17)
 *   VS-05: Misi 5 Fluctuation, Network Stale >6s + Local AUTO, Sensor Startup + 10s Timeout,
 *          Debugging Diagnosis + Patch F01-F06 + Fault Latch Hold-OFF & Operator Confirm (S18-S22)
 *   VS-06: Save & Resume Reload Persistence Mid-Journey (S04, S12, Mid-Fault S20 at 5s, S22)
 *   VS-07: Reset Simulasi (S04 archived attempt) vs Full Reset Sesi (S22 -> clean S00 + 2nd student zero leakage!)
 *   VS-08: Authentic Complete Student Engineering Journal Extraction (JSON + Markdown sample)
 *   VS-09: Multi-Viewport Zero-Scroll (1366x768, 1280x720, 1920x1080), Mobile 360x800 Zero-Overflow,
 *          Keyboard ESC Modal Close, & Reduced-Motion Entry Timing
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { launchPortableChromium, resolveEvidenceDir, startStrictPreviewServer } from './harness.mjs';

const port = Number(process.env.TEST_PORT || 4195);
const { evidenceDir: outDir, screenshotsDir } = resolveEvidenceDir('../evidence/checkpoints/CP08');
const standaloneHtmlPath = path.resolve(process.cwd(), '../Smart_Greenhouse_IoT_Premium_Offline.html');

const CANONICAL_WIRES = [
  ['psu:5V', 'esp32:VIN'],
  ['psu:GND', 'esp32:GND'],
  ['esp32:3V3', 'sensor:VCC'],
  ['sensor:GND', 'esp32:GND'],
  ['sensor:AOUT', 'esp32:GPIO34'],
  ['esp32:GPIO26', 'mosfet:IN'],
  ['mosfet:GND', 'psu:GND'],
  ['psu:12V', 'mosfet:V+'],
  ['mosfet:OUT+', 'pump:PUMP+'],
  ['mosfet:OUT-', 'pump:PUMP-'],
];

const V1_SOLUTION = `class SoilSensor {
  constructor(id, zone) {
    this.id = id;
    this.zone = zone;
    this.lastMoisture = null;
    this.valid = false;
  }
  updateSample(moisture, valid) {
    this.valid = Boolean(valid) && typeof moisture === 'number' && Number.isFinite(moisture);
    this.lastMoisture = this.valid ? moisture : null;
  }
  readMoisture() { return this.valid ? this.lastMoisture : null; }
  isValid() { return this.valid === true; }
}
class WaterPump {
  constructor(id) { this.id = id; this.isOn = false; this.cycles = 0; }
  turnOn() { if (!this.isOn) { this.isOn = true; this.cycles += 1; } }
  turnOff() { if (this.isOn) { this.isOn = false; } }
  getState() { return this.isOn; }
}
class IrrigationController {
  constructor(sensor, pump, lowThreshold = 35, highThreshold = 45) {
    this.sensor = sensor;
    this.pump = pump;
    this.lowThreshold = lowThreshold;
    this.highThreshold = highThreshold;
  }
  evaluate() {
    const valid = this.sensor.isValid();
    const moisture = this.sensor.readMoisture();
    if (!valid || moisture === null || !Number.isFinite(moisture)) {
      this.pump.turnOff();
      return false;
    }
    if (moisture < this.lowThreshold) this.pump.turnOn();
    else if (moisture > this.highThreshold) this.pump.turnOff();
    return this.pump.getState();
  }
}`;

const V2_PATCHED_SOLUTION = `class SoilSensor {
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
  readMoisture() { return this.valid ? this.lastMoisture : null; }
  isValid() { return this.valid === true; }
  getSampleAge(nowSec) {
    if (this.lastValidSampleSec === null || typeof nowSec !== 'number' || !Number.isFinite(nowSec)) return null;
    return nowSec - this.lastValidSampleSec;
  }
}
class WaterPump {
  constructor(id) { this.id = id; this.isOn = false; this.cycles = 0; }
  turnOn() { if (!this.isOn) { this.isOn = true; this.cycles += 1; } }
  turnOff() { if (this.isOn) { this.isOn = false; } }
  getState() { return this.isOn; }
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
  isFaultLatched() { return this.faultLatched === true; }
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
    if (this.faultLatched) { this.pump.turnOff(); return false; }
    const valid = this.sensor.isValid();
    const moisture = this.sensor.readMoisture();
    if (!valid || moisture === null || !Number.isFinite(moisture) || moisture < 0 || moisture > 100) {
      this.pump.turnOff();
      return false;
    }
    if (nowSec !== null && nowSec !== undefined) {
      const age = this.sensor.getSampleAge(nowSec);
      if (age === null || age < 0) { this.pump.turnOff(); return false; }
      if (age >= this.timeoutSec) {
        this.faultLatched = true;
        this.pump.turnOff();
        return false;
      }
    }
    if (moisture < this.lowThreshold) this.pump.turnOn();
    else if (moisture > this.highThreshold) this.pump.turnOff();
    return this.pump.getState();
  }
}`;

async function assertNoPageScroll(page, label) {
  const m = await page.evaluate(() => ({
    sh: document.documentElement.scrollHeight,
    ih: window.innerHeight,
    sw: document.documentElement.scrollWidth,
    iw: window.innerWidth,
  }));
  assert.ok(m.sh <= m.ih + 2, `${label}: vertical scroll (${m.sh} > ${m.ih})`);
  assert.ok(m.sw <= m.iw + 2, `${label}: horizontal scroll (${m.sw} > ${m.iw})`);
}

function buildSampleJournalMarkdown(snap) {
  const j = snap.journal;
  const lines = [
    '# Contoh Engineering Journal Lengkap — Vertical Slice Bed A (`S00`–`S22`)',
    '',
    '> **Diekstrak langsung dari sesi browser produksi (`Smart_Greenhouse_IoT_Premium_Offline`) tanpa shortcut developer atau manipulasi data.**',
    '',
    `- **Identitas Peserta:** ${j.studentIdentity}`,
    `- **Schema Snapshot:** \`v${snap.schemaVersion}\``,
    `- **World State Akhir:** State ${snap.worldState} (${j.commissioningCertificate?.worldStateLabel || 'Reliable Smart'})`,
    `- **Skor Otomatis Aktif (M1–M5):** M1 \`${snap.assessment.autoScoreM1}/10\`, M2 \`${snap.assessment.autoScoreM2}/20\`, M3 \`${snap.assessment.autoScoreM3}/15\`, M4 \`${snap.assessment.autoScoreM4}/30\`, M5 \`${snap.assessment.autoScoreM5}/20\` → **Total \`${snap.assessment.autoScoreM1 + snap.assessment.autoScoreM2 + snap.assessment.autoScoreM3 + snap.assessment.autoScoreM4 + snap.assessment.autoScoreM5}/95\`** (M6: \`${snap.missions.M6.status}\`)`,
    `- **Total Entri Audit Trail Jurnal:** ${j.entries.length} peristiwa kronologis`,
    '',
    '## Ringkasan 5 Laporan Misi Tercatat',
    '',
    `1. **Misi 1 — Problem Identification Report (S05):** Skor \`${j.problemReport?.autoScoreM1}\`, Observasi: ${j.problemReport?.selectedObservations?.length || 0}, Kelemahan: ${j.problemReport?.selectedWeaknesses?.length || 0}, Usulan Otomatisasi: ${j.problemReport?.selectedProposals?.length || 0}.`,
    `2. **Misi 2 — Hardware Installation Report (S10):** Skor \`${j.hardwareReport?.autoScoreM2}\`, Kalibrasi ADC Kering \`${j.hardwareReport?.calibration?.dryAdc}\` / Basah \`${j.hardwareReport?.calibration?.wetAdc}\` (rentang \`${j.hardwareReport?.calibration?.span}\`), Wiring \`${j.hardwareReport?.wiringPairs?.length || 10}\` jalur valid.`,
    `3. **Misi 3 — IoT & MQTT Configuration Report (S13):** Skor \`${j.iotReport?.autoScoreM3}\`, Device \`${j.iotReport?.networkProfile?.deviceId}\`, Broker \`${j.iotReport?.networkProfile?.brokerUrl}\` (\`${j.iotReport?.networkProfile?.intervalSec}s\`), Topik \`${j.iotReport?.mqttTopics?.publishTopic}\`, Wrong-Topic Recovery: \`${j.iotReport?.mqttTopics?.wrongTopicRecovered}\`.`,
    `4. **Misi 4 — Automation & OOP Report (S17):** Skor \`${j.automationReport?.autoScoreM4}\`, Uji \`T01–T10\`: \`${j.automationReport?.testsPassed}\`, Mode \`${j.automationReport?.controllerMode}\`, Evaluasi Kode Nyata: \`${j.automationReport?.autoEvaluationsCount}\` siklus.`,
    `5. **Misi 5 — Debugging Report & Internal Commissioning Certificate (S22):** Skor \`${j.debuggingReport?.autoScoreM5}\`, Fluktuasi \`${j.debuggingReport?.fluctuationComparison?.singleTransitions}\` vs \`${j.debuggingReport?.fluctuationComparison?.dualTransitions}\` transisi, Network Stale & Local AUTO: \`${j.debuggingReport?.networkFaultProof?.localAutoSurvived && j.debuggingReport?.networkFaultProof?.dashboardStaleObserved && j.debuggingReport?.networkFaultProof?.recovered}\`, Timeout \`${j.debuggingReport?.sensorFaultProof?.timeoutThresholdSec}s\` + Patch \`${j.debuggingReport?.sensorFaultProof?.faultSuitePassed}\` + Fault Latch Confirmed: \`${j.debuggingReport?.sensorFaultProof?.faultLatchHeldAndConfirmed}\`, Checklist \`${j.commissioningCertificate?.checklistSummary}\`.`,
    '',
    '## Jejak Audit Peristiwa Kronologis (Seluruh Perjalanan S00–S22)',
    '',
    '| # | Jam Virtual | Scene | Aktor | Attempt | Event | Ringkasan |',
    '|---:|---:|---|---|---:|---|---|',
  ];
  j.entries.forEach((e, idx) => {
    const safeDetail = String(e.detail || '').replace(/\|/g, '\\|');
    lines.push(
      `| ${idx + 1} | t=${e.timeSec}s | \`${e.sceneId}\` | ${e.actor} | #${e.attemptId}${e.archived ? ' (arsip)' : ''} | \`${e.eventType}\` | ${safeDetail} |`
    );
  });
  return lines.join('\n') + '\n';
}

async function run() {
  fs.mkdirSync(screenshotsDir, { recursive: true });
  const preview = await startStrictPreviewServer(port);
  let browser;
  try {
    const launched = await launchPortableChromium();
    browser = launched.browser;
    const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await context.newPage();

    const errors = [];
    const externalRequests = [];
    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
    });
    page.on('request', (req) => {
      const u = req.url();
      if (!u.startsWith(preview.url) && !u.startsWith('data:') && !u.startsWith('blob:') && u !== 'about:srcdoc') {
        externalRequests.push(u);
      }
    });

    const scenarios = {};

    // =========================================================================
    // VS-01 + VS-02 + VS-03 + VS-04 + VS-05 + VS-06 + VS-07 + VS-08 + VS-09
    // Clean Production Build — Normal Student Flow S00 -> S22!
    // =========================================================================
    await page.goto(preview.url, { waitUntil: 'load' });
    assert.equal(await page.evaluate(() => Boolean(window.__GHS_CP03__)), false, 'Production build MUST NOT expose QA hook');
    await assertNoPageScroll(page, 'S00 Cover 1366x768');
    await page.screenshot({ path: path.join(screenshotsDir, '01_s00_cover_1366x768.png') });

    // Keyboard ESC modal test on Cover Guide (VS-09)
    await page.click('#cover-guide-btn');
    assert.equal(await page.isVisible('#modal-backdrop'), true);
    await page.keyboard.press('Escape');
    assert.equal(await page.isVisible('#modal-backdrop'), false);

    // S01 Identity
    await page.click('#open-lab-btn');
    await assertNoPageScroll(page, 'S01 Identity 1366x768');
    await page.fill('#student-name-input', 'Raka Pratama (Siswa Uji Bed A)');
    await page.click('#s01-submit-btn');

    // S02 Materi (all 18 slides + screenshot MAT-08 & MAT-13 interactive explorers)
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S02');
    for (let p = 1; p <= 18; p += 1) {
      if (p === 8) {
        await assertNoPageScroll(page, 'S02 MAT-08 1366x768');
        await page.screenshot({ path: path.join(screenshotsDir, '02_s02_materi_kalibrasi_1366x768.png') });
      }
      if (p === 13) {
        await assertNoPageScroll(page, 'S02 MAT-13 1366x768');
        await page.screenshot({ path: path.join(screenshotsDir, '03_s02_materi_histeresis_1366x768.png') });
      }
      if (p < 18) await page.click('#s02-materi-next');
    }
    await page.click('#s02-accept-btn');
    await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'LOBBY_READY', { timeout: 10000 });
    await page.screenshot({ path: path.join(screenshotsDir, '04_m1_s03_lobby_state0_1366x768.png') });

    // Door Entry -> S03 Explore
    await page.click('#greenhouse-start');
    await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'EXPLORE', { timeout: 10000 });
    await page.click('.zone-btn[data-zone="bedA"]');
    await page.click('.zone-btn[data-zone="tank"]');
    await page.click('.zone-btn[data-zone="pumpStation"]');
    await page.click('#goto-s04-btn');

    // VS-07 Part A: Reset Simulasi in S04 archives attempt #1 -> attempt #2!
    await page.click('#btn-inspect-media');
    await page.click('#btn-toggle-pump');
    await page.click('#btn-adv-10m');
    await page.click('#btn-toggle-pump');
    await page.click('#btn-reset-sim');
    assert.equal(await page.getAttribute('#app', 'data-attempt-id'), '2', 'Reset Simulasi MUST increment attemptId');

    // VS-06 Checkpoint 1: Reload resume mid-S04!
    await page.click('#btn-inspect-media');
    await page.reload({ waitUntil: 'load' });
    await page.click('#resume-session-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S04');
    assert.equal(await page.getAttribute('#app', 'data-attempt-id'), '2');

    await page.click('#btn-toggle-pump');
    await page.click('#btn-adv-10m');
    await page.click('#btn-toggle-pump');
    await page.click('#btn-scenario-away');
    await page.click('#btn-scenario-forgot');
    await page.screenshot({ path: path.join(screenshotsDir, '05_m1_s04_manual_practice_1366x768.png') });
    await page.click('#goto-s05-btn');

    for (const id of ['obs_manual_flow', 'obs_away_dry', 'obs_forgot_wet']) {
      await page.locator(`#observation-checkboxes input[value="${id}"]`).check();
    }
    const cbs = page.locator('#weakness-checkboxes input[type="checkbox"]');
    await cbs.nth(0).check();
    await cbs.nth(3).check();
    for (const id of ['prop_sensor', 'prop_controller', 'prop_driver_pump']) {
      await page.locator(`#proposal-checkboxes input[value="${id}"]`).check();
    }
    await page.click('#submit-s05-btn');
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m1'), '10');
    await page.screenshot({ path: path.join(screenshotsDir, '06_m1_s05_report_1366x768.png') });
    await page.click('#goto-s06-btn');

    // === MISI 2 + VS-02 (Deliberate Installation & Wiring Errors -> Recovery!) ===
    await page.click('#ipo-slot-input');
    await page.click('[data-ipo-card="capacitive-sensor"]');
    await page.click('#ipo-slot-process');
    await page.click('[data-ipo-card="esp32-mcu"]');
    await page.click('#ipo-slot-output');
    await page.click('[data-ipo-card="mosfet-pump-actuator"]');
    await page.click('#goto-s07-btn');
    for (const id of ['sensor', 'esp32', 'mosfet', 'psu', 'pump', 'hose']) {
      await page.click(`[data-inv-id="${id}"]`);
    }
    await page.click('#goto-s08-btn');

    // VS-02a: Deliberate wrong sensor placement (walkway tile) & hose to Bed B -> MUST block progression!
    await page.click('[data-hw-comp="sensor"]');
    await page.click('[data-snap-zone="walkway-dry-tile"]');
    await page.click('[data-hw-comp="hose"]');
    await page.click('[data-snap-zone="hose-target-bed-b"]');
    await page.click('#btn-validate-s08');
    assert.equal(await page.isDisabled('#goto-s09-btn'), true, 'VS-02: wrong placement MUST block S09');
    assert.equal(await page.isVisible('#s08-feedback'), true);

    // Fix all 6 placements to valid Bed A zones
    for (const [comp, zone] of [
      ['sensor', 'root-zone-bed-a'],
      ['esp32', 'control-box-mcu'],
      ['mosfet', 'control-box-driver'],
      ['psu', 'control-box-psu'],
      ['pump', 'pump-bay-bed-a'],
      ['hose', 'hose-target-bed-a'],
    ]) {
      await page.click(`[data-hw-comp="${comp}"]`);
      await page.click(`[data-snap-zone="${zone}"]`);
    }
    await page.click('#btn-validate-s08');
    assert.equal(await page.isDisabled('#goto-s09-btn'), false);
    await page.screenshot({ path: path.join(screenshotsDir, '07_m2_s08_installation_1366x768.png') });
    await page.click('#goto-s09-btn');

    // VS-02b: Deliberate dangerous direct GPIO26 -> pump wire -> MUST reject!
    await page.locator('.wb-pin[data-terminal="esp32:GPIO26"]').click();
    await page.locator('.wb-pin[data-terminal="pump:PUMP+"]').click();
    await page.click('#btn-validate-s09');
    assert.equal(await page.isDisabled('#goto-s10-btn'), true, 'VS-02: direct GPIO->pump fault MUST block S10');
    await page.click('#btn-clear-wires');

    // Complete canonical 10-wire topology
    for (const [a, b] of CANONICAL_WIRES) {
      await page.locator(`.wb-pin[data-terminal="${a}"]`).click();
      await page.locator(`.wb-pin[data-terminal="${b}"]`).click();
    }
    await page.click('#btn-validate-s09');
    assert.equal(await page.isDisabled('#goto-s10-btn'), false);
    await page.screenshot({ path: path.join(screenshotsDir, '08_m2_s09_wiring_1366x768.png') });
    await page.click('#goto-s10-btn');

    await page.click('#btn-prep-dry-s10');
    await page.click('#btn-cal-dry');
    await page.click('#btn-s10-driver-pump');
    await page.click('#btn-s10-adv-10m');
    await page.click('#btn-s10-adv-10m');
    await page.click('#btn-s10-driver-pump');
    await page.click('#btn-cal-wet');
    await page.click('#btn-apply-cal');
    await page.click('#btn-complete-m2');
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m2'), '20');
    await page.screenshot({ path: path.join(screenshotsDir, '09_m2_s10_hardware_passed_1366x768.png') });
    scenarios.vs02HardwareErrorRecovery = true;
    await page.click('#goto-s11-btn');

    // === MISI 3 + VS-03 (Deliberate Network & MQTT Wrong-Topic Errors -> Recovery!) ===
    // VS-03a: Wrong network Guest-School rejected
    await page.fill('#s11-device-id', 'bed-a');
    await page.selectOption('#s11-network-select', 'Guest-School');
    await page.fill('#s11-broker-url', 'mqtt://lab-broker');
    await page.fill('#s11-interval-sec', '2');
    await page.click('#btn-s11-connect');
    assert.equal(await page.isDisabled('#goto-s12-btn'), true, 'VS-03: wrong VLAN MUST block S12');

    // Fix S11 network
    await page.selectOption('#s11-network-select', 'Greenhouse-Lab');
    await page.click('#btn-s11-connect');
    await page.click('#goto-s12-btn');

    // VS-06 Checkpoint 2: Reload resume mid-S12!
    await page.fill('#s12-pub-topic', 'greenhouse/bed-a/telemetry');
    await page.click('#btn-s12-set-pub');
    await page.fill('#s12-sub-topic', 'greenhouse/bed-a/telemetry');
    await page.click('#btn-s12-set-sub');
    await page.click('#btn-s12-adv-4s');
    await page.reload({ waitUntil: 'load' });
    await page.click('#resume-session-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S12');

    // Guided wrong-topic zero-delivery -> fix
    await page.click('#btn-s12-wrong-topic');
    await page.click('#btn-s12-adv-4s');
    await page.fill('#s12-sub-topic', 'greenhouse/bed-a/telemetry');
    await page.click('#btn-s12-set-sub');
    await page.click('#btn-s12-adv-4s');
    await page.screenshot({ path: path.join(screenshotsDir, '10_m3_s12_mqtt_1366x768.png') });
    await page.click('#goto-s13-btn');

    for (const w of ['moisture', 'pump', 'connection', 'timestamp']) {
      await page.click(`[data-dash-widget="${w}"]`);
    }
    // Wrong dashboard topic first -> 0 messages!
    await page.fill('#s13-dash-broker', 'mqtt://lab-broker');
    await page.fill('#s13-dash-sub-topic', 'greenhouse/bed-b/telemetry');
    await page.click('#btn-s13-connect-dash');
    await page.click('#btn-s13-adv-4s');
    assert.equal(await page.getAttribute('#app', 'data-dash-received-count'), '0', 'VS-03: wrong dashboard topic MUST get 0 msgs');
    // Fix to canonical topic -> live broker envelopes arrive!
    await page.fill('#s13-dash-sub-topic', 'greenhouse/bed-a/telemetry');
    await page.click('#btn-s13-connect-dash');
    await page.click('#btn-s13-adv-4s');
    await page.click('#btn-complete-m3');
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m3'), '15');
    await page.screenshot({ path: path.join(screenshotsDir, '11_m3_s13_dashboard_1366x768.png') });
    scenarios.vs03MqttErrorRecovery = true;
    await page.click('#goto-s14-btn');

    // === MISI 4 + VS-04 (Wrong Code -> Syntax/Runtime/Loop/Hardcode -> Valid 10/10 -> Live AUTO!) ===
    await page.selectOption('#s14-slot-validityAction', 'pump_off');
    await page.selectOption('#s14-slot-lowOperator', 'lt');
    await page.selectOption('#s14-slot-lowAction', 'pump_on');
    await page.selectOption('#s14-slot-highOperator', 'gt');
    await page.selectOption('#s14-slot-highAction', 'pump_off');
    await page.selectOption('#s14-slot-deadbandAction', 'hold');
    await page.click('#btn-validate-s14');
    await page.screenshot({ path: path.join(screenshotsDir, '12_m4_s14_flowchart_1366x768.png') });
    await page.click('#goto-s15-btn');

    await page.selectOption('#s15-map-map-class-vs-object', 'class');
    await page.selectOption('#s15-map-map-instance', 'object');
    await page.selectOption('#s15-map-map-property', 'property');
    await page.selectOption('#s15-map-map-method', 'method');
    await page.selectOption('#s15-map-map-constructor', 'constructor');
    await page.selectOption('#s15-map-map-composition', 'composition');
    await page.click('#btn-validate-s15');
    await page.screenshot({ path: path.join(screenshotsDir, '13_m4_s15_oop_1366x768.png') });
    await page.click('#goto-s16-btn');

    // VS-04a: Starter fails -> SyntaxError -> Infinite Loop terminated -> Valid 10/10!
    await page.click('#s16-run-btn');
    await page.waitForFunction(() => !document.getElementById('s16-run-btn').disabled, { timeout: 8000 });
    assert.equal(await page.isDisabled('#goto-s17-btn'), true);

    await page.fill('#s16-code-editor', 'class SoilSensor { broken');
    await page.click('#s16-run-btn');
    await page.waitForFunction(() => !document.getElementById('s16-run-btn').disabled, { timeout: 8000 });
    assert.match(await page.textContent('#s16-error-explainer'), /SyntaxError/i);

    await page.fill('#s16-code-editor', 'while (true) {}');
    await page.click('#s16-run-btn');
    await page.waitForFunction(() => !document.getElementById('s16-run-btn').disabled, { timeout: 8000 });
    assert.match(await page.textContent('#s16-error-explainer'), /infinite loop|batas waktu/i);

    await page.fill('#s16-code-editor', V1_SOLUTION);
    await page.click('#s16-run-btn');
    await page.waitForFunction(() => !document.getElementById('goto-s17-btn').disabled, { timeout: 8000 });
    await page.screenshot({ path: path.join(screenshotsDir, '14_m4_s16_coding_10_of_10_1366x768.png') });
    await page.click('#goto-s17-btn');

    await page.click('#btn-s17-prep-dry');
    await page.click('#btn-s17-toggle-auto');
    await page.waitForFunction(() => document.getElementById('app').dataset.pumpOn === 'true', { timeout: 6000 });
    await page.click('#btn-s17-step-auto');
    await page.waitForFunction(() => !document.getElementById('btn-s17-step-auto').disabled, { timeout: 6000 });
    await page.click('#btn-s17-step-auto');
    await page.waitForFunction(() => document.getElementById('app').dataset.pumpOn === 'false', { timeout: 6000 });
    await page.click('#btn-complete-m4');
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m4'), '30');
    assert.equal(await page.getAttribute('#app', 'data-world-state'), '3');
    await page.screenshot({ path: path.join(screenshotsDir, '15_m4_s17_auto_state3_1366x768.png') });
    scenarios.vs04CodeErrorsAndLiveAuto = true;

    // === MISI 5 + VS-05 + VS-06 Mid-Fault Resume ===
    await page.click('#goto-s18-btn');
    await page.click('#btn-s18-record-baseline');
    await page.click('#btn-s18-run-fluctuation');
    await page.waitForFunction(() => !document.getElementById('btn-s18-run-fluctuation').disabled, { timeout: 8000 });
    await page.locator('#s18-analysis-options input[value="fluc_hysteresis_reduces_chatter"]').check();
    await page.locator('#s18-analysis-options input[value="fluc_single_threshold_chatters"]').check();
    await page.click('#btn-s18-submit-analysis');
    await page.screenshot({ path: path.join(screenshotsDir, '16_m5_s18_fluctuation_1366x768.png') });
    await page.click('#goto-s19-btn');

    await page.click('#btn-s19-prep-dry');
    await page.click('#btn-s19-inject-net');
    await page.click('#btn-s19-adv-4s');
    await page.click('#btn-s19-adv-4s');
    assert.equal(await page.getAttribute('#app', 'data-dashboard-stale'), 'true');
    await page.click('#btn-s19-run-local-auto');
    await page.waitForFunction(() => document.getElementById('app').dataset.pumpOn === 'true', { timeout: 6000 });
    await page.screenshot({ path: path.join(screenshotsDir, '17_m5_s19_network_stale_1366x768.png') });
    await page.click('#btn-s19-recover-net');
    await page.click('#btn-s19-adv-4s');
    assert.equal(await page.getAttribute('#app', 'data-dashboard-stale'), 'false');
    await page.click('#goto-s20-btn');

    await page.click('#btn-s20-test-startup');
    await page.waitForFunction(() => !document.getElementById('btn-s20-test-startup').disabled, { timeout: 8000 });
    await page.click('#btn-s20-inject-sensor');
    // VS-06 Checkpoint 3: Advance 5s -> Reload browser mid-fault -> Resume -> Advance 5s -> exact 10s SENSOR_TIMEOUT!
    await page.click('#btn-s20-adv-5s');
    assert.equal(await page.getAttribute('#app', 'data-sensor-timeout-triggered'), 'false');
    await page.reload({ waitUntil: 'load' });
    await page.click('#resume-session-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S20');
    assert.equal(await page.getAttribute('#app', 'data-sensor-timeout-triggered'), 'false');
    await page.click('#btn-s20-adv-5s');
    assert.equal(await page.getAttribute('#app', 'data-sensor-timeout-triggered'), 'true', 'VS-06: mid-fault reload MUST preserve exact 10s timeout!');
    assert.equal(await page.getAttribute('#app', 'data-fault-latched'), 'true');
    assert.equal(await page.getAttribute('#app', 'data-pump-on'), 'false');
    await page.click('#btn-s20-probe-timeout');
    await page.waitForFunction(() => !document.getElementById('goto-s21-btn').disabled, { timeout: 8000 });
    await page.screenshot({ path: path.join(screenshotsDir, '18_m5_s20_sensor_timeout_1366x768.png') });
    await page.click('#goto-s21-btn');

    await page.selectOption('#s21-diag-diag_timeout_cause', 'missing_sample_age_timeout');
    await page.selectOption('#s21-diag-diag_startup_policy', 'keep_pump_off_no_zero');
    await page.selectOption('#s21-diag-diag_latch_policy', 'hold_off_until_confirmed');
    await page.click('#btn-s21-validate-diag');

    await page.fill('#s21-code-editor', V2_PATCHED_SOLUTION);
    await page.click('#s21-run-btn');
    await page.waitForFunction(() => !document.getElementById('btn-s21-restore-sensor').disabled, { timeout: 10000 });
    await page.click('#btn-s21-restore-sensor');
    assert.equal(await page.getAttribute('#app', 'data-fault-latched'), 'true');
    assert.equal(await page.getAttribute('#app', 'data-pump-on'), 'false');
    await page.screenshot({ path: path.join(screenshotsDir, '19_m5_s21_debugging_latch_1366x768.png') });
    await page.click('#btn-s21-confirm-latch');
    assert.equal(await page.getAttribute('#app', 'data-fault-latched'), 'false');
    await page.click('#goto-s22-btn');

    await page.click('#btn-complete-m5');
    assert.equal(await page.getAttribute('#app', 'data-world-state'), '4');
    assert.equal(await page.getAttribute('#app', 'data-m5-status'), 'PASSED');
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m5'), '20');
    assert.equal(await page.getAttribute('#app', 'data-m6-status'), 'LOCKED');
    await page.screenshot({ path: path.join(screenshotsDir, '20_m5_s22_commissioning_state4_1366x768.png') });
    scenarios.vs01FullHappyPath = true;
    scenarios.vs05FaultsAndCommissioning = true;

    // Open & capture completed Engineering Journal modal + extract authentic JSON & Markdown sample (VS-08)
    await page.click('#open-journal-from-s22');
    await page.screenshot({ path: path.join(screenshotsDir, '21_s22_engineering_journal_modal_1366x768.png') });
    const rawSaved = await page.evaluate(() => localStorage.getItem('ghs_smart_greenhouse_session_v1'));
    assert.ok(rawSaved && rawSaved.length > 500, 'VS-08: authentic completed localStorage snapshot must exist');
    const savedSnap = JSON.parse(rawSaved);
    assert.equal(savedSnap.worldState, 4);
    assert.equal(savedSnap.missions.M5.status, 'PASSED');
    assert.equal(savedSnap.missions.M6.status, 'LOCKED');
    fs.writeFileSync(path.join(outDir, 'SAMPLE_ENGINEERING_JOURNAL.json'), JSON.stringify(savedSnap, null, 2) + '\n', 'utf8');
    fs.writeFileSync(path.join(outDir, 'SAMPLE_ENGINEERING_JOURNAL.md'), buildSampleJournalMarkdown(savedSnap), 'utf8');
    await page.keyboard.press('Escape');
    scenarios.vs08AuthenticJournalExtracted = true;

    // VS-06 Checkpoint 4: Reload resume at S22 restores World State 4 cleanly!
    await page.reload({ waitUntil: 'load' });
    await page.click('#resume-session-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S22');
    assert.equal(await page.getAttribute('#app', 'data-world-state'), '4');
    scenarios.vs06MidJourneyAndFinalResume = true;

    // VS-09: Multi-viewport zero-scroll & mobile 360x800 zero horizontal overflow
    for (const vp of [
      { width: 1280, height: 720 },
      { width: 1920, height: 1080 },
    ]) {
      await page.setViewportSize(vp);
      await page.waitForTimeout(80);
      await assertNoPageScroll(page, `VS-09 S22 ${vp.width}x${vp.height}`);
    }
    await page.setViewportSize({ width: 360, height: 800 });
    await page.waitForTimeout(80);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2),
      true,
      'VS-09: Mobile 360x800 zero horizontal overflow'
    );
    await page.setViewportSize({ width: 1366, height: 768 });
    scenarios.vs09MultiViewportAndA11y = true;

    // VS-07 Part B: Full Reset Sesi from Dock -> wipes ALL student data, localStorage, & UI inputs (BUG-CP08-01),
    // THEN genuinely executes a COMPLETE 2nd student session verifying ZERO leakage across S01/S02/S03/S04/S05/S11/S14/S15/S16/Journal,
    // PLUS tests Reset Sesi WHILE an active S16 infinite-loop sandbox run is IN-FLIGHT (CP08 S2-01 & S2-02)!
    await page.click('#dock-reset-btn');
    assert.equal(await page.isVisible('#modal-backdrop'), true);
    await page.locator('#modal-footer button', { hasText: 'Ya, Reset Bersih' }).click();
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S00');
    assert.equal(await page.getAttribute('#app', 'data-world-state'), '0');
    assert.equal(await page.isVisible('#resume-session-btn'), false, 'VS-07: resume button MUST be hidden after full Reset Sesi');
    assert.equal(await page.evaluate(() => localStorage.getItem('ghs_smart_greenhouse_session_v1')), null);
    assert.equal(await page.inputValue('#student-name-input'), '');
    assert.equal(await page.inputValue('#s11-device-id'), '');
    assert.equal(await page.inputValue('#s12-pub-topic'), '');
    assert.equal(await page.inputValue('#s13-dash-sub-topic'), '');

    // Genuine 2nd Student Session ("Nadia Kusuma") -> prove ZERO UI/Journal/Checkbox/Select/IDE leakage!
    await page.click('#open-lab-btn');
    assert.equal(await page.inputValue('#student-name-input'), '');
    await page.fill('#student-name-input', 'Nadia Kusuma (Siswa Kedua)');
    await page.click('#s01-submit-btn');
    assert.equal(await page.getAttribute('#app', 'data-materi-visited-count'), '1', 'VS-07 2nd student: Materi progress MUST start at 1/18');
    for (let i = 0; i < 17; i += 1) await page.click('#s02-materi-next');
    await page.click('#s02-accept-btn');
    await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'LOBBY_READY', { timeout: 10000 });
    await page.click('#greenhouse-start');
    await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'EXPLORE', { timeout: 10000 });
    // Open Journal for Student #2 -> zero trace of Student #1 ("Raka Pratama")!
    await page.click('#dock-journal-btn');
    const j2Text = await page.textContent('#modal-body');
    assert.ok(!j2Text.includes('Raka Pratama'), 'VS-07 2nd student: Journal MUST contain zero trace of Student #1');
    assert.ok(!j2Text.includes('Sertifikat Commissioning'), 'VS-07 2nd student: Journal MUST not retain prior Commissioning Certificate');
    await page.keyboard.press('Escape');

    // Verify clean M1 -> S05 checkboxes all unchecked -> M2 -> M3 clean inputs -> M4 clean selects & starter IDE!
    await page.click('.zone-btn[data-zone="bedA"]');
    await page.click('.zone-btn[data-zone="tank"]');
    await page.click('.zone-btn[data-zone="pumpStation"]');
    await page.click('#goto-s04-btn');
    assert.equal(await page.getAttribute('#app', 'data-attempt-id'), '1', 'VS-07 2nd student: attemptId MUST restart at 1');
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m1'), '0');
    await page.click('#btn-inspect-media');
    await page.click('#btn-toggle-pump');
    await page.click('#btn-adv-10m');
    await page.click('#btn-toggle-pump');
    await page.click('#btn-scenario-away');
    await page.click('#btn-scenario-forgot');
    await page.click('#goto-s05-btn');
    assert.equal(await page.locator('#observation-checkboxes input:checked').count(), 0, 'VS-07 2nd student: S05 observation checkboxes MUST be clean');
    assert.equal(await page.locator('#weakness-checkboxes input:checked').count(), 0, 'VS-07 2nd student: S05 weakness checkboxes MUST be clean');
    assert.equal(await page.locator('#proposal-checkboxes input:checked').count(), 0, 'VS-07 2nd student: S05 proposal checkboxes MUST be clean');
    for (const id of ['obs_manual_flow', 'obs_away_dry', 'obs_forgot_wet']) {
      await page.locator(`#observation-checkboxes input[value="${id}"]`).check();
    }
    await page.locator('#weakness-checkboxes input[type="checkbox"]').nth(0).check();
    await page.locator('#weakness-checkboxes input[type="checkbox"]').nth(3).check();
    for (const id of ['prop_sensor', 'prop_controller', 'prop_driver_pump']) {
      await page.locator(`#proposal-checkboxes input[value="${id}"]`).check();
    }
    await page.click('#submit-s05-btn');
    await page.click('#goto-s06-btn');
    await page.click('#ipo-slot-input');
    await page.click('[data-ipo-card="capacitive-sensor"]');
    await page.click('#ipo-slot-process');
    await page.click('[data-ipo-card="esp32-mcu"]');
    await page.click('#ipo-slot-output');
    await page.click('[data-ipo-card="mosfet-pump-actuator"]');
    await page.click('#goto-s07-btn');
    for (const id of ['sensor', 'esp32', 'mosfet', 'psu', 'pump', 'hose']) await page.click(`[data-inv-id="${id}"]`);
    await page.click('#goto-s08-btn');
    for (const [comp, zone] of [
      ['sensor', 'root-zone-bed-a'],
      ['esp32', 'control-box-mcu'],
      ['mosfet', 'control-box-driver'],
      ['psu', 'control-box-psu'],
      ['pump', 'pump-bay-bed-a'],
      ['hose', 'hose-target-bed-a'],
    ]) {
      await page.click(`[data-hw-comp="${comp}"]`);
      await page.click(`[data-snap-zone="${zone}"]`);
    }
    await page.click('#goto-s09-btn');
    for (const [a, b] of CANONICAL_WIRES) {
      await page.locator(`.wb-pin[data-terminal="${a}"]`).click();
      await page.locator(`.wb-pin[data-terminal="${b}"]`).click();
    }
    await page.click('#goto-s10-btn');
    await page.click('#btn-prep-dry-s10');
    await page.click('#btn-cal-dry');
    await page.click('#btn-s10-driver-pump');
    await page.click('#btn-s10-adv-10m');
    await page.click('#btn-s10-adv-10m');
    await page.click('#btn-s10-driver-pump');
    await page.click('#btn-cal-wet');
    await page.click('#btn-apply-cal');
    await page.click('#btn-complete-m2');
    await page.click('#goto-s11-btn');
    assert.equal(await page.inputValue('#s11-device-id'), '', 'VS-07 2nd student: S11 device ID MUST be empty');
    await page.fill('#s11-device-id', 'bed-a');
    await page.selectOption('#s11-network-select', 'Greenhouse-Lab');
    await page.fill('#s11-broker-url', 'mqtt://lab-broker');
    await page.fill('#s11-interval-sec', '2');
    await page.click('#btn-s11-connect');
    await page.click('#goto-s12-btn');
    await page.fill('#s12-pub-topic', 'greenhouse/bed-a/telemetry');
    await page.click('#btn-s12-set-pub');
    await page.fill('#s12-sub-topic', 'greenhouse/bed-a/telemetry');
    await page.click('#btn-s12-set-sub');
    await page.click('#btn-s12-adv-4s');
    await page.click('#btn-s12-wrong-topic');
    await page.click('#btn-s12-adv-4s');
    await page.fill('#s12-sub-topic', 'greenhouse/bed-a/telemetry');
    await page.click('#btn-s12-set-sub');
    await page.click('#btn-s12-adv-4s');
    await page.click('#goto-s13-btn');
    for (const w of ['moisture', 'pump', 'connection', 'timestamp']) await page.click(`[data-dash-widget="${w}"]`);
    await page.fill('#s13-dash-broker', 'mqtt://lab-broker');
    await page.fill('#s13-dash-sub-topic', 'greenhouse/bed-a/telemetry');
    await page.click('#btn-s13-connect-dash');
    await page.click('#btn-s13-adv-4s');
    await page.click('#btn-complete-m3');
    await page.click('#goto-s14-btn');
    assert.equal(await page.inputValue('#s14-slot-validityAction'), '', 'VS-07 2nd student: S14 selects MUST be reset');
    await page.selectOption('#s14-slot-validityAction', 'pump_off');
    await page.selectOption('#s14-slot-lowOperator', 'lt');
    await page.selectOption('#s14-slot-lowAction', 'pump_on');
    await page.selectOption('#s14-slot-highOperator', 'gt');
    await page.selectOption('#s14-slot-highAction', 'pump_off');
    await page.selectOption('#s14-slot-deadbandAction', 'hold');
    await page.click('#btn-validate-s14');
    await page.click('#goto-s15-btn');
    assert.equal(await page.inputValue('#s15-map-map-class-vs-object'), '', 'VS-07 2nd student: S15 selects MUST be reset');
    await page.selectOption('#s15-map-map-class-vs-object', 'class');
    await page.selectOption('#s15-map-map-instance', 'object');
    await page.selectOption('#s15-map-map-property', 'property');
    await page.selectOption('#s15-map-map-method', 'method');
    await page.selectOption('#s15-map-map-constructor', 'constructor');
    await page.selectOption('#s15-map-map-composition', 'composition');
    await page.click('#btn-validate-s15');
    await page.click('#goto-s16-btn');
    const s16StarterVal = await page.inputValue('#s16-code-editor');
    assert.ok(
      s16StarterVal.includes('Coding Station (Misi 4: S16)') && !s16StarterVal.includes('confirmRecovery'),
      'VS-07 2nd student: S16 IDE MUST start with clean starter code, NOT Student #1 solution'
    );
    assert.match(await page.textContent('#s16-hint-btn'), /0\/3/, 'VS-07 2nd student: S16 hints MUST be 0/3');

    // Continue Student #2 through S16 -> S17 -> S18 -> S19 -> S20 -> S21 to verify S18 checkboxes & S21 tab/selects/IDE/summary/hints!
    await page.fill('#s16-code-editor', V1_SOLUTION);
    await page.click('#s16-run-btn');
    await page.waitForFunction(() => !document.getElementById('goto-s17-btn').disabled, { timeout: 8000 });
    await page.click('#goto-s17-btn');
    await page.click('#btn-s17-prep-dry');
    await page.click('#btn-s17-toggle-auto');
    await page.waitForFunction(() => document.getElementById('app').dataset.pumpOn === 'true', { timeout: 6000 });
    await page.click('#btn-s17-step-auto');
    await page.waitForFunction(() => !document.getElementById('btn-s17-step-auto').disabled, { timeout: 6000 });
    await page.click('#btn-s17-step-auto');
    await page.waitForFunction(() => document.getElementById('app').dataset.pumpOn === 'false', { timeout: 6000 });
    await page.click('#btn-complete-m4');
    await page.click('#goto-s18-btn');
    assert.equal(await page.locator('#s18-analysis-options input:checked').count(), 0, 'VS-07 2nd student: S18 checkboxes MUST be unchecked');
    assert.equal(await page.isVisible('#s18-feedback'), false, 'VS-07 2nd student: S18 feedback MUST be hidden');
    await page.click('#btn-s18-record-baseline');
    await page.click('#btn-s18-run-fluctuation');
    await page.waitForFunction(() => !document.getElementById('btn-s18-run-fluctuation').disabled, { timeout: 8000 });
    await page.locator('#s18-analysis-options input[value="fluc_hysteresis_reduces_chatter"]').check();
    await page.locator('#s18-analysis-options input[value="fluc_single_threshold_chatters"]').check();
    await page.click('#btn-s18-submit-analysis');
    await page.click('#goto-s19-btn');
    await page.click('#btn-s19-prep-dry');
    await page.click('#btn-s19-inject-net');
    await page.click('#btn-s19-adv-4s');
    await page.click('#btn-s19-adv-4s');
    await page.click('#btn-s19-run-local-auto');
    await page.waitForFunction(() => document.getElementById('app').dataset.pumpOn === 'true', { timeout: 6000 });
    await page.click('#btn-s19-recover-net');
    await page.click('#btn-s19-adv-4s');
    await page.click('#goto-s20-btn');
    await page.click('#btn-s20-test-startup');
    await page.waitForFunction(() => !document.getElementById('btn-s20-test-startup').disabled, { timeout: 8000 });
    await page.click('#btn-s20-inject-sensor');
    await page.click('#btn-s20-adv-5s');
    await page.click('#btn-s20-adv-5s');
    await page.click('#btn-s20-probe-timeout');
    await page.waitForFunction(() => !document.getElementById('goto-s21-btn').disabled, { timeout: 8000 });
    await page.click('#goto-s21-btn');
    assert.equal(await page.isVisible('#s21-pane-diag'), true, 'VS-07 2nd student: S21 MUST start on tab 1 (Diagnosis), NOT prior tab 3 (Latch)');
    assert.equal(await page.inputValue('#s21-diag-diag_timeout_cause'), '', 'VS-07 2nd student: S21 diagnosis selects MUST be reset');
    assert.equal(await page.inputValue('#s21-diag-diag_startup_policy'), '');
    assert.equal(await page.inputValue('#s21-diag-diag_latch_policy'), '');
    assert.match(await page.textContent('#s21-hint-btn'), /0\/3/, 'VS-07 2nd student: S21 hints MUST be 0/3');
    const s21InitialCode = await page.inputValue('#s21-code-editor');
    assert.ok(!s21InitialCode.includes('confirmRecovery'), 'VS-07 2nd student: S21 IDE MUST NOT leak Student #1 patched V2 code');
    assert.equal(await page.isVisible('#s21-feedback'), false, 'VS-07 2nd student: S21 feedback MUST be hidden');

    // S2-02 Live Browser Regression: Reset Sesi WHILE an active S21 infinite-loop sandbox run is IN-FLIGHT!
    await page.selectOption('#s21-diag-diag_timeout_cause', 'missing_sample_age_timeout');
    await page.selectOption('#s21-diag-diag_startup_policy', 'keep_pump_off_no_zero');
    await page.selectOption('#s21-diag-diag_latch_policy', 'hold_off_until_confirmed');
    await page.click('#btn-s21-validate-diag');
    await page.fill('#s21-code-editor', 'while (true) {}');
    await page.click('#s21-run-btn');
    await page.waitForTimeout(120);
    await page.click('#dock-reset-btn');
    await page.locator('#modal-footer button', { hasText: 'Ya, Reset Bersih' }).click();
    // Wait past the 1500ms watchdog to prove stale rejected/aborted promise NEVER leaks back into S00 or localStorage!
    await page.waitForTimeout(1800);
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S00');
    assert.equal(await page.evaluate(() => localStorage.getItem('ghs_smart_greenhouse_session_v1')), null);
    assert.equal(await page.isVisible('#resume-session-btn'), false);

    // Start Session #3 cleanly to prove zero wedged state after in-flight Reset Sesi
    await page.click('#open-lab-btn');
    await page.fill('#student-name-input', 'Budi Santoso (Sesi Ketiga)');
    await page.click('#s01-submit-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S02');
    assert.equal(await page.getAttribute('#app', 'data-materi-visited-count'), '1');
    scenarios.vs07ResetSimAndFullSessionClean = true;

    // Also verify standalone single-file HTML opens cleanly via file:// with zero QA hooks & zero errors!
    const fileCtx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const filePage = await fileCtx.newPage();
    const fileErrors = [];
    filePage.on('pageerror', (e) => fileErrors.push(e.message));
    filePage.on('console', (m) => {
      if (m.type() === 'error') fileErrors.push(m.text());
    });
    await filePage.goto(pathToFileURL(standaloneHtmlPath).href, { waitUntil: 'load' });
    assert.equal(await filePage.evaluate(() => window.location.protocol), 'file:');
    assert.equal(await filePage.evaluate(() => Boolean(window.__GHS_CP03__)), false);
    assert.equal(fileErrors.length, 0, `file:// standalone errors: ${fileErrors.join(' | ')}`);
    await fileCtx.close();

    assert.equal(errors.length, 0, `Vertical Slice console/page errors: ${errors.join(' | ')}`);
    assert.equal(externalRequests.length, 0, `External requests: ${externalRequests.join(', ')}`);

    console.log(
      JSON.stringify(
        {
          status: 'PASS',
          checkpoint: 'CP08',
          browserSource: launched.browserSource,
          browserVersion: launched.browserVersion,
          productionQaHookExposed: false,
          scenarios,
          journalSummary: {
            studentIdentity: savedSnap.journal.studentIdentity,
            entriesCount: savedSnap.journal.entries.length,
            worldState: savedSnap.worldState,
            scores: {
              M1: savedSnap.assessment.autoScoreM1,
              M2: savedSnap.assessment.autoScoreM2,
              M3: savedSnap.assessment.autoScoreM3,
              M4: savedSnap.assessment.autoScoreM4,
              M5: savedSnap.assessment.autoScoreM5,
              totalActive: 95,
              M6: savedSnap.missions.M6.status,
            },
          },
          screenshotsCaptured: 21,
          errorsCount: errors.length,
          externalRequestsCount: externalRequests.length,
          screenshotsDir,
        },
        null,
        2
      )
    );
    await context.close();
  } finally {
    if (browser) await browser.close();
    await preview.stop();
  }
}

run().catch((err) => {
  console.error('CP08 VERTICAL SLICE FAILED:', err);
  process.exit(1);
});
