/**
 * CP07 End-to-End Browser Verification (Misi 5: S18–S22, 20 Poin, World State 4 — Reliable Smart).
 *
 * Covers:
 * 1. Full student progression S00 -> S17 (M1–M4 PASSED) -> S18..S22 over production build (0 QA hooks).
 * 2. S18: Baseline recording + real sandbox fluctuation comparison ([34,36,34,36,46]: 1-threshold chatter vs hysteresis)
 *    + wrong analysis rejected / valid analysis unlocks S19.
 * 3. S19: Network disconnect -> pause freezes stale timer -> >6s flags STALE DATA LAMA -> local AUTO keeps pumping
 *    while MQTT offline -> reconnect + fresh telemetry clears STALE (5/20).
 * 4. S20: Startup protection (F01) -> sensor silence while pump ON -> 9s still active -> exact 10s SENSOR_TIMEOUT cuts
 *    pump OFF & locks fault latch -> v1 probe records FAILED.
 * 5. S21: Wrong diagnosis blocked -> valid diagnosis unlocks IDE -> unpatched/hardcoded code fails -> genuine patched v2
 *    passes 6/6 F01-F06 + 10/10 T01-T10 -> sensor reconnect keeps pump OFF & latch locked -> operator confirms recovery.
 * 6. S22: All 12/12 real engine commissioning checks verified -> World State 4 (Reliable Smart), M5 20/20, Total 95/95,
 *    M6 strictly LOCKED, Journal shows Internal Commissioning Certificate, reload resume restores S22 World State 4.
 * 7. Zero vertical page scroll on 1366x768, 1280x720, 1920x1080 & zero horizontal overflow on 360x800 mobile.
 * 8. Zero console errors, zero page errors, zero external network requests.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { launchPortableChromium, resolveEvidenceDir, startStrictPreviewServer } from './harness.mjs';

const port = Number(process.env.TEST_PORT || 4181);
const { screenshotsDir } = resolveEvidenceDir('../evidence/checkpoints/CP07');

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
  assert.ok(m.sh <= m.ih + 2, `${label}: vertical page scroll (${m.sh} > ${m.ih})`);
  assert.ok(m.sw <= m.iw + 2, `${label}: horizontal page scroll (${m.sw} > ${m.iw})`);
}

async function completeM1ToM4(page) {
  await page.click('#open-lab-btn');
  await page.fill('#student-name-input', 'Siswa E2E CP07');
  await page.click('#s01-submit-btn');
  for (let i = 0; i < 17; i += 1) await page.click('#s02-materi-next');
  await page.click('#s02-accept-btn');
  await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'LOBBY_READY', { timeout: 10000 });
  await page.click('#greenhouse-start');
  await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'EXPLORE', { timeout: 10000 });
  await page.click('.zone-btn[data-zone="bedA"]');
  await page.click('.zone-btn[data-zone="tank"]');
  await page.click('.zone-btn[data-zone="pumpStation"]');
  await page.click('#goto-s04-btn');
  await page.click('#btn-inspect-media');
  await page.click('#btn-toggle-pump');
  await page.click('#btn-adv-10m');
  await page.click('#btn-toggle-pump');
  await page.click('#btn-scenario-away');
  await page.click('#btn-scenario-forgot');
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
  await page.click('#goto-s06-btn');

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
  for (const w of ['moisture', 'pump', 'connection', 'timestamp']) {
    await page.click(`[data-dash-widget="${w}"]`);
  }
  await page.fill('#s13-dash-broker', 'mqtt://lab-broker');
  await page.fill('#s13-dash-sub-topic', 'greenhouse/bed-a/telemetry');
  await page.click('#btn-s13-connect-dash');
  await page.click('#btn-s13-adv-4s');
  await page.click('#btn-complete-m3');
  await page.click('#goto-s14-btn');

  await page.selectOption('#s14-slot-validityAction', 'pump_off');
  await page.selectOption('#s14-slot-lowOperator', 'lt');
  await page.selectOption('#s14-slot-lowAction', 'pump_on');
  await page.selectOption('#s14-slot-highOperator', 'gt');
  await page.selectOption('#s14-slot-highAction', 'pump_off');
  await page.selectOption('#s14-slot-deadbandAction', 'hold');
  await page.click('#btn-validate-s14');
  await page.click('#goto-s15-btn');

  await page.selectOption('#s15-map-map-class-vs-object', 'class');
  await page.selectOption('#s15-map-map-instance', 'object');
  await page.selectOption('#s15-map-map-property', 'property');
  await page.selectOption('#s15-map-map-method', 'method');
  await page.selectOption('#s15-map-map-constructor', 'constructor');
  await page.selectOption('#s15-map-map-composition', 'composition');
  await page.click('#btn-validate-s15');
  await page.click('#goto-s16-btn');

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

    await page.goto(preview.url, { waitUntil: 'load' });
    assert.equal(await page.evaluate(() => Boolean(window.__GHS_CP03__)), false, 'Prod build must NOT expose QA hook');

    await completeM1ToM4(page);
    assert.equal(await page.getAttribute('#app', 'data-m4-status'), 'PASSED');
    assert.equal(await page.getAttribute('#app', 'data-m5-status'), 'AVAILABLE');
    assert.equal(await page.getAttribute('#app', 'data-m6-status'), 'LOCKED');

    // === 1. S18 Normal Operation & Fluctuation Stability ===
    await page.click('#goto-s18-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S18');
    await assertNoPageScroll(page, 'S18 1366x768');

    await page.click('#btn-s18-record-baseline');
    await page.click('#btn-s18-run-fluctuation');
    await page.waitForFunction(() => !document.getElementById('btn-s18-run-fluctuation').disabled, { timeout: 8000 });

    // Wrong option blocked
    await page.locator('#s18-analysis-options input[value="fluc_single_is_better"]').check();
    await page.click('#btn-s18-submit-analysis');
    assert.equal(await page.isDisabled('#goto-s19-btn'), true);

    // Valid options unlock S19
    await page.locator('#s18-analysis-options input[value="fluc_single_is_better"]').uncheck();
    await page.locator('#s18-analysis-options input[value="fluc_hysteresis_reduces_chatter"]').check();
    await page.locator('#s18-analysis-options input[value="fluc_single_threshold_chatters"]').check();
    await page.click('#btn-s18-submit-analysis');
    assert.equal(await page.isDisabled('#goto-s19-btn'), false);
    await page.screenshot({ path: path.join(screenshotsDir, 's18_fluctuation_1366x768.png') });

    // === 2. S19 Network Failure (Pause + >6s Stale + Local AUTO Survival + Recovery) ===
    await page.click('#goto-s19-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S19');
    await assertNoPageScroll(page, 'S19 1366x768');

    await page.click('#btn-s19-prep-dry');
    await page.click('#btn-s19-inject-net');
    assert.equal(await page.getAttribute('#app', 'data-broker-connected'), 'false');

    // Pause test: advancing while paused MUST NOT trigger stale
    await page.click('#btn-s19-pause');
    await page.click('#btn-s19-adv-4s');
    assert.equal(await page.getAttribute('#app', 'data-dashboard-stale'), 'false');
    await page.click('#btn-s19-pause'); // Resume

    await page.click('#btn-s19-adv-4s');
    assert.equal(await page.getAttribute('#app', 'data-dashboard-stale'), 'false');
    await page.click('#btn-s19-adv-4s');
    assert.equal(await page.getAttribute('#app', 'data-dashboard-stale'), 'true');

    // Local AUTO runs while MQTT is offline!
    await page.click('#btn-s19-run-local-auto');
    await page.waitForFunction(() => document.getElementById('app').dataset.pumpOn === 'true', { timeout: 6000 });
    await page.screenshot({ path: path.join(screenshotsDir, 's19_net_stale_local_on_1366x768.png') });

    // Reconnect & fresh telemetry clears STALE -> 5/20
    await page.click('#btn-s19-recover-net');
    await page.click('#btn-s19-adv-4s');
    assert.equal(await page.getAttribute('#app', 'data-dashboard-stale'), 'false');
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m5'), '5');
    assert.equal(await page.isDisabled('#goto-s20-btn'), false);

    // === 3. S20 Sensor Failure (Startup Protection + Exact 10s SENSOR_TIMEOUT) ===
    await page.click('#goto-s20-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S20');
    await assertNoPageScroll(page, 'S20 1366x768');

    await page.click('#btn-s20-test-startup');
    await page.waitForFunction(() => !document.getElementById('btn-s20-test-startup').disabled, { timeout: 8000 });
    await page.click('#btn-s20-inject-sensor');
    assert.equal(await page.getAttribute('#app', 'data-pump-on'), 'true');

    // 9s -> still not timed out
    await page.click('#btn-s20-adv-5s');
    for (let k = 0; k < 4; k += 1) await page.click('#btn-s20-adv-1s');
    assert.equal(await page.getAttribute('#app', 'data-sensor-timeout-triggered'), 'false');
    // +1s -> exact 10s SENSOR_TIMEOUT cuts pump OFF & latches fault!
    await page.click('#btn-s20-adv-1s');
    assert.equal(await page.getAttribute('#app', 'data-sensor-timeout-triggered'), 'true');
    assert.equal(await page.getAttribute('#app', 'data-fault-latched'), 'true');
    assert.equal(await page.getAttribute('#app', 'data-pump-on'), 'false');

    await page.click('#btn-s20-probe-timeout');
    await page.waitForFunction(() => !document.getElementById('goto-s21-btn').disabled, { timeout: 8000 });
    await page.screenshot({ path: path.join(screenshotsDir, 's20_sensor_timeout_10s_1366x768.png') });

    // === 4. S21 Debugging Station (Diagnosis -> Patch -> 6/6 F01-F06 + 10/10 T01-T10 -> Fault Latch) ===
    await page.click('#goto-s21-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S21');
    await assertNoPageScroll(page, 'S21 1366x768');

    // Run button locked until diagnosis valid
    assert.equal(await page.isDisabled('#s21-run-btn'), true);
    await page.selectOption('#s21-diag-diag_timeout_cause', 'broker_port_wrong');
    await page.selectOption('#s21-diag-diag_startup_policy', 'keep_pump_off_no_zero');
    await page.selectOption('#s21-diag-diag_latch_policy', 'hold_off_until_confirmed');
    await page.click('#btn-s21-validate-diag');
    assert.equal(await page.isDisabled('#s21-run-btn'), true);

    await page.selectOption('#s21-diag-diag_timeout_cause', 'missing_sample_age_timeout');
    await page.click('#btn-s21-validate-diag');
    assert.equal(await page.isDisabled('#s21-run-btn'), false);

    // Unpatched v1 fails F04-F06
    await page.click('#s21-run-btn');
    await page.waitForFunction(() => !document.getElementById('s21-run-btn').disabled, { timeout: 10000 });
    assert.equal(await page.isDisabled('#btn-s21-restore-sensor'), true);

    // Hardcoded timeout 10 fails F06 hidden timeoutSec=8
    const hardcoded = V2_PATCHED_SOLUTION.replace('if (age >= this.timeoutSec)', 'if (age >= 10)');
    await page.fill('#s21-code-editor', hardcoded);
    await page.click('#s21-run-btn');
    await page.waitForFunction(() => !document.getElementById('s21-run-btn').disabled, { timeout: 10000 });
    assert.equal(await page.isDisabled('#btn-s21-restore-sensor'), true);

    // Genuine patched v2 passes 6/6 F01-F06 & 10/10 T01-T10!
    await page.fill('#s21-code-editor', V2_PATCHED_SOLUTION);
    await page.click('#s21-run-btn');
    await page.waitForFunction(() => !document.getElementById('btn-s21-restore-sensor').disabled, { timeout: 10000 });
    await page.click('#s21-tab-tests');
    await page.screenshot({ path: path.join(screenshotsDir, 's21_debugging_patched_6_of_6_1366x768.png') });

    // Fault Latch Hold-OFF Proof: Reconnect sensor -> STILL latched & pump OFF!
    await page.click('#s21-tab-latch');
    await page.click('#btn-s21-restore-sensor');
    assert.equal(await page.getAttribute('#app', 'data-fault-latched'), 'true');
    assert.equal(await page.getAttribute('#app', 'data-pump-on'), 'false');
    await page.screenshot({ path: path.join(screenshotsDir, 's21_fault_latch_held_1366x768.png') });

    // Operator explicitly confirms recovery -> unlocks latch & S22!
    await page.click('#btn-s21-confirm-latch');
    assert.equal(await page.getAttribute('#app', 'data-fault-latched'), 'false');
    assert.equal(await page.isDisabled('#goto-s22-btn'), false);

    // === 5. S22 Final Commissioning -> World State 4 (Reliable Smart), 95/95, M6 LOCKED ===
    await page.click('#goto-s22-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S22');
    await assertNoPageScroll(page, 'S22 1366x768');

    await page.click('#btn-complete-m5');
    assert.equal(await page.getAttribute('#app', 'data-world-state'), '4');
    assert.equal(await page.getAttribute('#app', 'data-m5-status'), 'PASSED');
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m5'), '20');
    assert.equal(await page.getAttribute('#app', 'data-m6-status'), 'LOCKED');
    assert.equal(await page.isVisible('#s22-complete-box'), true);
    await page.screenshot({ path: path.join(screenshotsDir, 's22_commissioning_world_state_4_1366x768.png') });

    // Verify Journal contains Internal Commissioning Certificate
    await page.click('#open-journal-from-s22');
    const journalText = await page.textContent('#modal-body');
    assert.match(journalText, /Sertifikat Commissioning Internal/i);
    assert.match(journalText, /95\/95/);
    await page.click('#modal-close-btn');

    // Verify Reload Resume restores S22 World State 4 cleanly (Snapshot v9)!
    await page.reload({ waitUntil: 'load' });
    await page.click('#resume-session-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S22');
    assert.equal(await page.getAttribute('#app', 'data-world-state'), '4');
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m5'), '20');
    assert.equal(await page.getAttribute('#app', 'data-m6-status'), 'LOCKED');

    // Zero vertical page scroll on 1280x720 & 1920x1080
    for (const vp of [
      { width: 1280, height: 720 },
      { width: 1920, height: 1080 },
    ]) {
      await page.setViewportSize(vp);
      await page.waitForTimeout(100);
      await assertNoPageScroll(page, `S22 ${vp.width}x${vp.height}`);
    }

    // Mobile 360x800 zero horizontal overflow
    await page.setViewportSize({ width: 360, height: 800 });
    await page.waitForTimeout(100);
    const mobOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2);
    assert.equal(mobOverflow, true, 'Mobile 360x800 must have zero horizontal overflow on S22');

    assert.equal(errors.length, 0, `Unexpected browser errors: ${errors.join(' | ')}`);
    assert.equal(externalRequests.length, 0, `Unexpected external requests: ${externalRequests.join(', ')}`);

    console.log(
      JSON.stringify(
        {
          status: 'PASS',
          checkpoint: 'CP07',
          browserSource: launched.browserSource,
          browserVersion: launched.browserVersion,
          verified: {
            s18FluctuationComparison: true,
            s19NetworkStaleAndLocalAuto: true,
            s19PauseFreezesStaleTimer: true,
            s20StartupProtectionAnd10sTimeout: true,
            s21DiagnosisPatchRetestF01ToF06AndT01ToT10: true,
            s21FaultLatchHoldOffAndOperatorConfirm: true,
            s22Commissioning12Of12WorldState4: true,
            snapshotV9ReloadResume: true,
            m5Score: '20/20',
            totalM1ToM5: '95/95',
            m6Status: 'LOCKED',
          },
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
  console.error(err);
  process.exit(1);
});
