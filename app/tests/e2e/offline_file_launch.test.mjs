import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { launchPortableChromium, resolveEvidenceDir } from './harness.mjs';

const premiumHtmlPath = path.resolve(process.cwd(), '../Smart_Greenhouse_IoT_Premium_Offline.html');
const distIndexPath = fs.existsSync(premiumHtmlPath) ? premiumHtmlPath : path.resolve(process.cwd(), 'dist/index.html');
const fileUrl = pathToFileURL(distIndexPath).href;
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

async function run() {
  const { browser, browserSource } = await launchPortableChromium();
  const browserVersion = browser.version();
  try {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await ctx.newPage();
    const errors = [];
    const externalRequests = [];

    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
    });
    page.on('request', (req) => {
      const u = req.url();
      if (!u.startsWith('file://') && !u.startsWith('data:') && !u.startsWith('blob:') && u !== 'about:srcdoc') {
        externalRequests.push(u);
      }
    });

    // Open dist/index.html DIRECTLY via file:// with ZERO HTTP server running!
    await page.goto(fileUrl, { waitUntil: 'load' });
    await page.waitForTimeout(250);

    const boot = await page.evaluate(() => {
      const img = document.querySelector('.hero-visual-img');
      return {
        protocol: window.location.protocol,
        scene: document.getElementById('app')?.dataset.scene,
        prodHook: Boolean(window.__GHS_CP03__),
        coverImgLoaded: Boolean(img && img.complete && img.naturalWidth >= 1200),
        cssLoaded: getComputedStyle(document.body).backgroundColor !== 'rgba(0, 0, 0, 0)',
        sh: document.documentElement.scrollHeight,
        ih: window.innerHeight,
      };
    });

    assert.equal(boot.protocol, 'file:', 'Must be running directly over file:// protocol');
    assert.equal(boot.scene, 'S00');
    assert.equal(boot.prodHook, false, 'Production dist MUST NOT expose QA hook');
    assert.equal(boot.coverImgLoaded, true, 'Cover WebP image MUST load over file://');
    assert.equal(boot.cssLoaded, true, 'Stylesheet MUST load over file://');
    assert.ok(boot.sh <= boot.ih + 1, `S00 vertical scroll over file:// (${boot.sh} > ${boot.ih})`);

    // S00 -> S01 -> S02 (all 18 visual Materi slides) -> S03 3D WebGL Lobby
    await page.click('#cover-audio-btn'); // Enable audio over file:// to verify ZERO external audio 404 errors!
    await page.click('#cover-audio-btn'); // Mute back
    await page.click('#open-lab-btn');
    await page.fill('#student-name-input', 'Siswa Offline File Direct');
    await page.click('#s01-submit-btn');
    for (let p = 1; p <= 18; p += 1) {
      const ok = await page.evaluate(() => {
        const imgs = Array.from(document.querySelectorAll('#s02-diagram-stage img'));
        return imgs.length >= 1 && imgs.every((im) => im.complete && im.naturalWidth >= 400);
      });
      assert.equal(ok, true, `Slide ${p} 3D item image MUST load directly over file://`);
      if (p < 18) await page.click('#s02-materi-next');
    }
    await page.click('#s02-accept-btn');
    await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'LOBBY_READY', {
      timeout: 8000,
    });

    const stageCheck = await page.evaluate(() => {
      const canvas = document.querySelector('#webgl-mount canvas');
      return {
        renderMode: document.getElementById('app').dataset.renderMode,
        hasCanvas: Boolean(canvas && canvas.width > 0 && canvas.height > 0),
        sh: document.documentElement.scrollHeight,
        ih: window.innerHeight,
      };
    });
    assert.equal(stageCheck.renderMode, '3d', '3D WebGL greenhouse MUST run over file://');
    assert.equal(stageCheck.hasCanvas, true, 'WebGL canvas must render over file://');
    assert.ok(stageCheck.sh <= stageCheck.ih + 1);

    // Door entry -> S03 Explore -> S04 -> S05 -> S06..S10 -> S11..S13 full offline journey!
    await page.click('#greenhouse-start');
    await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'EXPLORE', {
      timeout: 8000,
    });
    await page.click('.zone-btn[data-zone="bedA"]');
    await page.click('.zone-btn[data-zone="tank"]');
    await page.click('.zone-btn[data-zone="pumpStation"]');
    await page.click('#goto-s04-btn');

    // Verify localStorage persistence & reload resume directly over file://!
    await page.click('#btn-inspect-media');
    await page.reload({ waitUntil: 'load' });
    const canResumeOverFile = await page.isVisible('#resume-session-btn');
    if (canResumeOverFile) {
      await page.click('#resume-session-btn');
      assert.equal(await page.getAttribute('#app', 'data-scene'), 'S04');
    } else {
      // Some strict browser modes isolate file:// localStorage; if unavailable, re-enter cleanly
      await page.click('#open-lab-btn');
      await page.fill('#student-name-input', 'Siswa Offline File Direct');
      await page.click('#s01-submit-btn');
      for (let i = 0; i < 17; i += 1) await page.click('#s02-materi-next');
      await page.click('#s02-accept-btn');
      await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'LOBBY_READY');
      await page.click('#greenhouse-start');
      await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'EXPLORE');
      await page.click('.zone-btn[data-zone="bedA"]');
      await page.click('.zone-btn[data-zone="tank"]');
      await page.click('.zone-btn[data-zone="pumpStation"]');
      await page.click('#goto-s04-btn');
      await page.click('#btn-inspect-media');
    }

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

    // Misi 2 (S06 -> S10)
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

    // Misi 3 (S11 -> S13)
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

    const finalState = await page.evaluate(() => ({
      scene: document.getElementById('app').dataset.scene,
      m2Status: document.getElementById('app').dataset.m2Status,
      m3Status: document.getElementById('app').dataset.m3Status,
      scoreM1: document.getElementById('app').dataset.autoScoreM1,
      scoreM2: document.getElementById('app').dataset.autoScoreM2,
      scoreM3: document.getElementById('app').dataset.autoScoreM3,
    }));
    assert.equal(finalState.scene, 'S13');
    assert.equal(finalState.m2Status, 'PASSED');
    assert.equal(finalState.m3Status, 'PASSED');
    assert.equal(finalState.scoreM1, '10');
    assert.equal(finalState.scoreM2, '20');
    assert.equal(finalState.scoreM3, '15');

    // Misi 4 (CP06: S14 -> S17) directly over file:// proving null-origin sandbox iframe + Blob Worker + Mode AUTO!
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

    const solutionCode = `class SoilSensor {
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
    await page.fill('#s16-code-editor', solutionCode);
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

    const cp06FileState = await page.evaluate(() => ({
      scene: document.getElementById('app').dataset.scene,
      worldState: document.getElementById('app').dataset.worldState,
      controllerMode: document.getElementById('app').dataset.controllerMode,
      m4Status: document.getElementById('app').dataset.m4Status,
      m5Status: document.getElementById('app').dataset.m5Status,
      m6Status: document.getElementById('app').dataset.m6Status,
      scoreM4: document.getElementById('app').dataset.autoScoreM4,
    }));
    assert.equal(cp06FileState.scene, 'S17');
    assert.equal(cp06FileState.worldState, '3');
    assert.equal(cp06FileState.controllerMode, 'STUDENT_OOP_AUTO');
    assert.equal(cp06FileState.m4Status, 'PASSED');
    assert.equal(cp06FileState.m5Status, 'AVAILABLE');
    assert.equal(cp06FileState.m6Status, 'LOCKED');
    assert.equal(cp06FileState.scoreM4, '30');

    // Misi 5 (CP07: S18 -> S22) directly over file:// proving Fault Engine, Patch Sandbox F01-F06, Fault Latch & World State 4!
    await page.click('#goto-s18-btn');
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
    assert.equal(await page.getAttribute('#app', 'data-dashboard-stale'), 'true');
    await page.click('#btn-s19-run-local-auto');
    await page.waitForFunction(() => document.getElementById('app').dataset.pumpOn === 'true', { timeout: 6000 });
    await page.click('#btn-s19-recover-net');
    await page.click('#btn-s19-adv-4s');
    assert.equal(await page.getAttribute('#app', 'data-dashboard-stale'), 'false');
    await page.click('#goto-s20-btn');

    await page.click('#btn-s20-test-startup');
    await page.waitForFunction(() => !document.getElementById('btn-s20-test-startup').disabled, { timeout: 8000 });
    await page.click('#btn-s20-inject-sensor');
    await page.click('#btn-s20-adv-5s');
    await page.click('#btn-s20-adv-5s');
    assert.equal(await page.getAttribute('#app', 'data-sensor-timeout-triggered'), 'true');
    assert.equal(await page.getAttribute('#app', 'data-fault-latched'), 'true');
    await page.click('#btn-s20-probe-timeout');
    await page.waitForFunction(() => !document.getElementById('goto-s21-btn').disabled, { timeout: 8000 });
    await page.click('#goto-s21-btn');

    await page.selectOption('#s21-diag-diag_timeout_cause', 'missing_sample_age_timeout');
    await page.selectOption('#s21-diag-diag_startup_policy', 'keep_pump_off_no_zero');
    await page.selectOption('#s21-diag-diag_latch_policy', 'hold_off_until_confirmed');
    await page.click('#btn-s21-validate-diag');

    const patchedCode = `class SoilSensor {
  constructor(id, zone) { this.id = id; this.zone = zone; this.lastMoisture = null; this.valid = false; this.lastValidSampleSec = null; }
  updateSample(moisture, valid, sampleTimeSec = null) {
    const ok = Boolean(valid) && typeof moisture === 'number' && Number.isFinite(moisture) && moisture >= 0 && moisture <= 100;
    this.valid = ok;
    this.lastMoisture = ok ? moisture : null;
    if (ok && typeof sampleTimeSec === 'number' && Number.isFinite(sampleTimeSec) && sampleTimeSec >= 0) this.lastValidSampleSec = sampleTimeSec;
  }
  readMoisture() { return this.valid ? this.lastMoisture : null; }
  isValid() { return this.valid === true; }
  getSampleAge(nowSec) { return this.lastValidSampleSec === null || typeof nowSec !== 'number' ? null : nowSec - this.lastValidSampleSec; }
}
class WaterPump {
  constructor(id) { this.id = id; this.isOn = false; this.cycles = 0; }
  turnOn() { if (!this.isOn) { this.isOn = true; this.cycles += 1; } }
  turnOff() { if (this.isOn) { this.isOn = false; } }
  getState() { return this.isOn; }
}
class IrrigationController {
  constructor(sensor, pump, lowThreshold = 35, highThreshold = 45, timeoutSec = 10) {
    this.sensor = sensor; this.pump = pump; this.lowThreshold = lowThreshold; this.highThreshold = highThreshold; this.timeoutSec = timeoutSec; this.faultLatched = false;
  }
  isFaultLatched() { return this.faultLatched === true; }
  confirmRecovery(nowSec = null) {
    if (!this.sensor.isValid()) return false;
    if (nowSec !== null && nowSec !== undefined) { const age = this.sensor.getSampleAge(nowSec); if (age === null || age < 0 || age >= this.timeoutSec) return false; }
    this.faultLatched = false; return true;
  }
  evaluate(nowSec = null) {
    if (this.faultLatched) { this.pump.turnOff(); return false; }
    const valid = this.sensor.isValid(); const moisture = this.sensor.readMoisture();
    if (!valid || moisture === null || !Number.isFinite(moisture) || moisture < 0 || moisture > 100) { this.pump.turnOff(); return false; }
    if (nowSec !== null && nowSec !== undefined) {
      const age = this.sensor.getSampleAge(nowSec);
      if (age === null || age < 0) { this.pump.turnOff(); return false; }
      if (age >= this.timeoutSec) { this.faultLatched = true; this.pump.turnOff(); return false; }
    }
    if (moisture < this.lowThreshold) this.pump.turnOn();
    else if (moisture > this.highThreshold) this.pump.turnOff();
    return this.pump.getState();
  }
}`;
    await page.fill('#s21-code-editor', patchedCode);
    await page.click('#s21-run-btn');
    await page.waitForFunction(() => !document.getElementById('btn-s21-restore-sensor').disabled, { timeout: 10000 });
    await page.click('#btn-s21-restore-sensor');
    assert.equal(await page.getAttribute('#app', 'data-fault-latched'), 'true');
    assert.equal(await page.getAttribute('#app', 'data-pump-on'), 'false');
    await page.click('#btn-s21-confirm-latch');
    assert.equal(await page.getAttribute('#app', 'data-fault-latched'), 'false');
    await page.click('#goto-s22-btn');
    await page.click('#btn-complete-m5');

    const cp07FileState = await page.evaluate(() => ({
      scene: document.getElementById('app').dataset.scene,
      worldState: document.getElementById('app').dataset.worldState,
      m5Status: document.getElementById('app').dataset.m5Status,
      m6Status: document.getElementById('app').dataset.m6Status,
      scoreM5: document.getElementById('app').dataset.autoScoreM5,
    }));
    assert.equal(cp07FileState.scene, 'S22');
    assert.equal(cp07FileState.worldState, '4');
    assert.equal(cp07FileState.m5Status, 'PASSED');
    assert.equal(cp07FileState.m6Status, 'LOCKED');
    assert.equal(cp07FileState.scoreM5, '20');

    fs.mkdirSync(screenshotsDir, { recursive: true });
    await page.screenshot({ path: path.join(screenshotsDir, 's22_direct_file_protocol_1366x768.png') });

    assert.equal(errors.length, 0, `Errors over file://: ${errors.join(' | ')}`);
    assert.equal(externalRequests.length, 0, `External requests over file://: ${externalRequests.join(', ')}`);

    // Also verify true single-file portability: copy dist/index.html ALONE to an empty temp dir (no assets/ folder!)
    const loneDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ghs-lone-html-'));
    const loneFile = path.join(loneDir, 'Smart_Greenhouse_IoT_Offline.html');
    fs.copyFileSync(distIndexPath, loneFile);
    let loneOk = false;
    try {
      const lonePage = await ctx.newPage();
      const loneErrors = [];
      lonePage.on('pageerror', (err) => loneErrors.push(err.message));
      lonePage.on('console', (msg) => {
        if (msg.type() === 'error') loneErrors.push(msg.text());
      });
      await lonePage.goto(pathToFileURL(loneFile).href, { waitUntil: 'load' });
      await lonePage.waitForTimeout(200);
      const loneState = await lonePage.evaluate(() => {
        const img = document.querySelector('.hero-visual-img');
        return {
          coverImgLoaded: Boolean(img && img.complete && img.naturalWidth >= 1200),
          cssLoaded: getComputedStyle(document.body).backgroundColor !== 'rgba(0, 0, 0, 0)',
          scene: document.getElementById('app')?.dataset.scene,
        };
      });
      assert.equal(loneState.coverImgLoaded, true, 'Lone copied single-file HTML must load embedded cover WebP');
      assert.equal(loneState.cssLoaded, true, 'Lone copied single-file HTML must apply embedded CSS');
      assert.equal(loneState.scene, 'S00');
      assert.equal(loneErrors.length, 0, `Lone single-file HTML errors: ${loneErrors.join(' | ')}`);
      loneOk = true;
      await lonePage.close();
    } finally {
      fs.rmSync(loneDir, { recursive: true, force: true });
    }

    console.log(
      JSON.stringify(
        {
          status: 'PASS',
          launchMode: 'DIRECT_SINGLE_FILE_PROTOCOL',
          fileUrl,
          browserSource,
          browserVersion,
          loneStandaloneHtmlVerified: loneOk,
          localStorageResumeOverFile: canResumeOverFile,
          webgl3dActiveOverFile: stageCheck.hasCanvas,
          finalState,
          cp06FileState,
          cp07FileState,
          errorsCount: errors.length,
          externalRequestsCount: externalRequests.length,
        },
        null,
        2
      )
    );
    await ctx.close();
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error('OFFLINE FILE:// LAUNCH TEST FAILED:', err);
  process.exit(1);
});
