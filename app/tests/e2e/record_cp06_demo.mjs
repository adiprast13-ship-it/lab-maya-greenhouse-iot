/**
 * Records an MP4 demo walkthrough of CP06 (Misi 4: S14 Flowchart -> S15 OOP -> S16 Coding Station
 * [starter fail, syntax error, infinite loop stopped, valid 10/10 T01-T10] -> S17 Live Mode AUTO World State 3)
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

const VALID_SOLUTION = `class SoilSensor {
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
    if (moisture < this.lowThreshold) { this.pump.turnOn(); }
    else if (moisture > this.highThreshold) { this.pump.turnOff(); }
    return this.pump.getState();
  }
}`;

async function run() {
  const repoRoot = path.resolve(process.cwd(), '..');
  const htmlPath = path.join(repoRoot, 'Smart_Greenhouse_IoT_Premium_Offline.html');
  const outDir = path.join(repoRoot, 'evidence', 'checkpoints', 'CP06');
  const tmpVidDir = path.join(outDir, '_tmp_video');
  fs.mkdirSync(tmpVidDir, { recursive: true });

  const { browser } = await launchPortableChromium();
  let webmPath;
  try {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      recordVideo: { dir: tmpVidDir, size: { width: 1280, height: 720 } },
    });
    const page = await context.newPage();
    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
    await page.waitForTimeout(700);

    // Quick path through S00 -> S13
    await page.click('#open-lab-btn');
    await page.fill('#student-name-input', 'Demo Siswa CP06');
    await page.click('#s01-submit-btn');
    for (let i = 0; i < 17; i += 1) await page.click('#s02-materi-next');
    await page.click('#s02-accept-btn');
    await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'LOBBY_READY', { timeout: 15000 });
    await page.click('#greenhouse-start');
    await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'EXPLORE', { timeout: 10000 });
    for (const z of ['bedA', 'tank', 'pumpStation']) await page.locator(`#panel-s03-explore [data-zone="${z}"]`).click();
    await page.click('#goto-s04-btn');
    await page.click('#btn-inspect-media');
    await page.click('#btn-toggle-pump');
    await page.click('#btn-adv-10m');
    await page.click('#btn-toggle-pump');
    await page.click('#btn-scenario-away');
    await page.click('#btn-scenario-forgot');
    await page.click('#goto-s05-btn');
    await page.waitForTimeout(500);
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
    await page.waitForTimeout(500);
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
    for (const [c, z] of [
      ['sensor', 'root-zone-bed-a'],
      ['esp32', 'control-box-mcu'],
      ['mosfet', 'control-box-driver'],
      ['psu', 'control-box-psu'],
      ['pump', 'pump-bay-bed-a'],
      ['hose', 'hose-target-bed-a'],
    ]) {
      await page.click(`[data-hw-comp="${c}"]`);
      await page.click(`[data-snap-zone="${z}"]`);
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

    // === CP06 SHOWCASE (S14 -> S17) ===
    await page.click('#goto-s14-btn');
    await page.waitForTimeout(900);
    await page.selectOption('#s14-slot-validityAction', 'pump_off');
    await page.selectOption('#s14-slot-lowOperator', 'lt');
    await page.selectOption('#s14-slot-lowAction', 'pump_on');
    await page.selectOption('#s14-slot-highOperator', 'gt');
    await page.selectOption('#s14-slot-highAction', 'pump_off');
    await page.selectOption('#s14-slot-deadbandAction', 'hold');
    await page.click('#s14-sim-prev-toggle');
    await page.click('#btn-validate-s14');
    await page.waitForTimeout(1000);

    await page.click('#goto-s15-btn');
    await page.waitForTimeout(1000);
    await page.selectOption('#s15-map-map-class-vs-object', 'class');
    await page.selectOption('#s15-map-map-instance', 'object');
    await page.selectOption('#s15-map-map-property', 'property');
    await page.selectOption('#s15-map-map-method', 'method');
    await page.selectOption('#s15-map-map-constructor', 'constructor');
    await page.selectOption('#s15-map-map-composition', 'composition');
    await page.click('#btn-validate-s15');
    await page.waitForTimeout(900);

    await page.click('#goto-s16-btn');
    await page.waitForTimeout(800);
    // 1. Starter fail
    await page.click('#s16-run-btn');
    await page.waitForFunction(() => !document.getElementById('s16-run-btn').disabled, { timeout: 8000 });
    await page.waitForTimeout(900);
    // 2. Syntax error
    await page.fill('#s16-code-editor', 'class SoilSensor { syntax error');
    await page.click('#s16-run-btn');
    await page.waitForFunction(() => !document.getElementById('s16-run-btn').disabled, { timeout: 8000 });
    await page.waitForTimeout(900);
    // 3. Infinite loop stopped cleanly
    await page.fill('#s16-code-editor', 'while (true) {}');
    await page.click('#s16-run-btn');
    await page.waitForFunction(() => !document.getElementById('s16-run-btn').disabled, { timeout: 8000 });
    await page.waitForTimeout(1000);
    // 4. Fixed valid OOP code -> 10/10 PASS!
    await page.fill('#s16-code-editor', VALID_SOLUTION);
    await page.click('#s16-run-btn');
    await page.waitForFunction(() => !document.getElementById('goto-s17-btn').disabled, { timeout: 8000 });
    await page.waitForTimeout(1200);

    // 5. S17 Live Mode AUTO -> World State 3!
    await page.click('#goto-s17-btn');
    await page.waitForTimeout(900);
    await page.click('#btn-s17-prep-dry');
    await page.click('#btn-s17-toggle-auto');
    await page.waitForFunction(() => document.getElementById('app').dataset.pumpOn === 'true', { timeout: 6000 });
    await page.waitForTimeout(1400);
    await page.click('#btn-s17-step-auto');
    await page.waitForFunction(() => !document.getElementById('btn-s17-step-auto').disabled, { timeout: 6000 });
    await page.waitForTimeout(800);
    await page.click('#btn-s17-step-auto');
    await page.waitForFunction(() => document.getElementById('app').dataset.pumpOn === 'false', { timeout: 6000 });
    await page.waitForTimeout(900);
    await page.click('#btn-complete-m4');
    await page.waitForTimeout(1500);

    webmPath = await page.video().path();
    await context.close();
  } finally {
    await browser.close();
  }

  const mp4Path = path.join(outDir, 'CP06_demo_S14_S17.mp4');
  execFileSync(
    'ffmpeg',
    ['-y', '-i', webmPath, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '26', '-preset', 'fast', mp4Path],
    { stdio: 'ignore' }
  );
  fs.rmSync(tmpVidDir, { recursive: true, force: true });
  const mp4Bytes = fs.statSync(mp4Path).size;
  console.log(JSON.stringify({ status: 'RECORDED', sourceUrl: pathToFileURL(htmlPath).href, mp4Path, mp4Bytes }, null, 2));
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
