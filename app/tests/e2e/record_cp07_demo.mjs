/**
 * Records an MP4 demo walkthrough of CP07 (Misi 5: S18 Normal Operation & Fluctuation ->
 * S19 Network Failure STALE >6s + Local AUTO -> S20 Sensor Failure 10s SENSOR_TIMEOUT ->
 * S21 Debugging Station Diagnosis + Patch F01-F06 + Fault Latch Hold-OFF & Operator Confirm ->
 * S22 Final Commissioning World State 4 Reliable Smart)
 * directly from the standalone offline HTML (`file://.../Smart_Greenhouse_IoT_Premium_Offline.html`).
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { launchPortableChromium } from './harness.mjs';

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
  constructor(id, zone) { this.id = id; this.zone = zone; this.lastMoisture = null; this.valid = false; }
  updateSample(moisture, valid) { this.valid = Boolean(valid) && typeof moisture === 'number' && Number.isFinite(moisture); this.lastMoisture = this.valid ? moisture : null; }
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
  constructor(sensor, pump, lowThreshold = 35, highThreshold = 45) { this.sensor = sensor; this.pump = pump; this.lowThreshold = lowThreshold; this.highThreshold = highThreshold; }
  evaluate() {
    const valid = this.sensor.isValid();
    const moisture = this.sensor.readMoisture();
    if (!valid || moisture === null || !Number.isFinite(moisture)) { this.pump.turnOff(); return false; }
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

async function run() {
  const repoRoot = path.resolve(process.cwd(), '..');
  const htmlPath = path.join(repoRoot, 'Smart_Greenhouse_IoT_Premium_Offline.html');
  const outDir = path.join(repoRoot, 'evidence', 'checkpoints', 'CP07');
  const tmpVidDir = path.join(outDir, '_tmp_video');
  fs.mkdirSync(tmpVidDir, { recursive: true });

  const { browser } = await launchPortableChromium();
  let webmPath;
  try {
    // Fast-forward M1-M4 in a non-recorded context to get clean S17 -> S18 starting state or record cleanly from S17->S22!
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      recordVideo: { dir: tmpVidDir, size: { width: 1280, height: 720 } },
    });
    const page = await context.newPage();
    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });

    // Fast run M1 -> M4
    await page.click('#open-lab-btn');
    await page.fill('#student-name-input', 'Demo Siswa CP07');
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
    await page.waitForTimeout(900);

    // === CP07 FEATURED DEMO WALKTHROUGH (S18 -> S22) ===
    // S18
    await page.click('#goto-s18-btn');
    await page.waitForTimeout(900);
    await page.click('#btn-s18-record-baseline');
    await page.waitForTimeout(600);
    await page.click('#btn-s18-run-fluctuation');
    await page.waitForFunction(() => !document.getElementById('btn-s18-run-fluctuation').disabled, { timeout: 8000 });
    await page.waitForTimeout(1100);
    await page.locator('#s18-analysis-options input[value="fluc_hysteresis_reduces_chatter"]').check();
    await page.locator('#s18-analysis-options input[value="fluc_single_threshold_chatters"]').check();
    await page.click('#btn-s18-submit-analysis');
    await page.waitForTimeout(900);

    // S19
    await page.click('#goto-s19-btn');
    await page.waitForTimeout(800);
    await page.click('#btn-s19-prep-dry');
    await page.click('#btn-s19-inject-net');
    await page.waitForTimeout(700);
    await page.click('#btn-s19-adv-4s');
    await page.waitForTimeout(600);
    await page.click('#btn-s19-adv-4s');
    await page.waitForTimeout(900);
    await page.click('#btn-s19-run-local-auto');
    await page.waitForFunction(() => document.getElementById('app').dataset.pumpOn === 'true', { timeout: 6000 });
    await page.waitForTimeout(1200);
    await page.click('#btn-s19-recover-net');
    await page.click('#btn-s19-adv-4s');
    await page.waitForTimeout(900);

    // S20
    await page.click('#goto-s20-btn');
    await page.waitForTimeout(800);
    await page.click('#btn-s20-test-startup');
    await page.waitForFunction(() => !document.getElementById('btn-s20-test-startup').disabled, { timeout: 8000 });
    await page.waitForTimeout(700);
    await page.click('#btn-s20-inject-sensor');
    await page.waitForTimeout(700);
    await page.click('#btn-s20-adv-5s');
    await page.waitForTimeout(700);
    await page.click('#btn-s20-adv-5s');
    await page.waitForTimeout(1100);
    await page.click('#btn-s20-probe-timeout');
    await page.waitForFunction(() => !document.getElementById('goto-s21-btn').disabled, { timeout: 8000 });
    await page.waitForTimeout(900);

    // S21
    await page.click('#goto-s21-btn');
    await page.waitForTimeout(800);
    await page.selectOption('#s21-diag-diag_timeout_cause', 'missing_sample_age_timeout');
    await page.selectOption('#s21-diag-diag_startup_policy', 'keep_pump_off_no_zero');
    await page.selectOption('#s21-diag-diag_latch_policy', 'hold_off_until_confirmed');
    await page.click('#btn-s21-validate-diag');
    await page.waitForTimeout(800);
    await page.fill('#s21-code-editor', V2_PATCHED_SOLUTION);
    await page.waitForTimeout(700);
    await page.click('#s21-run-btn');
    await page.waitForFunction(() => !document.getElementById('btn-s21-restore-sensor').disabled, { timeout: 10000 });
    await page.click('#s21-tab-tests');
    await page.waitForTimeout(1200);
    await page.click('#s21-tab-latch');
    await page.waitForTimeout(600);
    await page.click('#btn-s21-restore-sensor');
    await page.waitForTimeout(1200);
    await page.click('#btn-s21-confirm-latch');
    await page.waitForTimeout(900);

    // S22
    await page.click('#goto-s22-btn');
    await page.waitForTimeout(900);
    await page.click('#btn-complete-m5');
    await page.waitForTimeout(1800);

    webmPath = await page.video().path();
    await context.close();
  } finally {
    await browser.close();
  }

  const mp4Out = path.join(outDir, 'CP07_demo_S18_S22.mp4');
  execFileSync(
    'ffmpeg',
    ['-y', '-i', webmPath, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-crf', '24', mp4Out],
    { stdio: 'pipe' }
  );
  fs.rmSync(tmpVidDir, { recursive: true, force: true });
  const stat = fs.statSync(mp4Out);
  console.log(JSON.stringify({ status: 'RECORDED', mp4Out, bytes: stat.size }));
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
