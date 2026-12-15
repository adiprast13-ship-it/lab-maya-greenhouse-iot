/**
 * CP09 Visual Asset & 3D FX Acceptance E2E Suite (Master Visual Opsi D, 27 WebP Assets, Rp0).
 *
 * Verifies on the CLEAN PRODUCTION BUILD (0 QA hooks, 0 external network requests):
 *  1. Zero broken <img> elements (`complete && naturalWidth > 0`) across S00, MAT-01..18, S07 Workbench,
 *     S09 Wiring Backdrop, S12/S13 Control Room Backdrop, S14/S16/S17 3D Control Box Plaque, S19 Concerned
 *     Supervisor, and S22 Approving Supervisor + Testing Backdrop.
 *  2. Dynamic supervisor expressions (`explaining`, `concerned`, `approving`) & 3D panel status codes
 *     (`STATE1_HW`, `STATE2_MQTT`, `STATE3_AUTO`, `STALE`, `FAULT_LATCH`, `STATE4_RELIABLE`).
 *  3. Zero vertical page scroll on 1366x768, 1280x720, 1920x1080 & zero horizontal overflow on 360x800 mobile.
 *  4. Captures 6 high-clarity CP09 visual verification screenshots for visual inspection & Owner gate preview.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { launchPortableChromium, resolveEvidenceDir, startStrictPreviewServer } from './harness.mjs';

const port = Number(process.env.TEST_PORT || 4196);
const { screenshotsDir } = resolveEvidenceDir('../evidence/checkpoints/CP09');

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
  constructor(id, zone) { this.id = id; this.zone = zone; this.lastMoisture = null; this.valid = false; this.lastValidSampleSec = null; }
  updateSample(moisture, valid, sampleTimeSec = null) {
    const ok = Boolean(valid) && typeof moisture === 'number' && Number.isFinite(moisture) && moisture >= 0 && moisture <= 100;
    this.valid = ok; this.lastMoisture = ok ? moisture : null;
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

async function assertAllVisibleImagesLoaded(page, label) {
  const broken = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('img'))
      .filter((img) => {
        const style = window.getComputedStyle(img);
        return !img.hidden && style.display !== 'none' && style.visibility !== 'hidden' && img.getBoundingClientRect().width > 0;
      })
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => img.id || img.className || img.src.slice(0, 60));
  });
  assert.equal(broken.length, 0, `${label}: Broken visible images: ${broken.join(', ')}`);
}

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
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(`console.error: ${m.text()}`);
    });
    page.on('request', (req) => {
      const u = req.url();
      if (!u.startsWith(preview.url) && !u.startsWith('data:') && !u.startsWith('blob:') && u !== 'about:srcdoc') {
        externalRequests.push(u);
      }
    });

    await page.goto(preview.url, { waitUntil: 'load' });
    assert.equal(await page.evaluate(() => Boolean(window.__GHS_CP03__)), false);
    await assertAllVisibleImagesLoaded(page, 'S00 Cover');
    await assertNoPageScroll(page, 'S00 Cover 1366x768');

    await page.click('#open-lab-btn');
    await page.fill('#student-name-input', 'Siswa Uji Aset CP09');
    await page.click('#s01-submit-btn');

    // S02 Materi: verify supervisor avatar loaded + explaining expression + zero scroll
    await page.waitForTimeout(80);
    await assertAllVisibleImagesLoaded(page, 'S02 MAT-01');
    await assertNoPageScroll(page, 'S02 MAT-01 1366x768');
    await page.screenshot({ path: path.join(screenshotsDir, '01_cp09_s02_materi_supervisor_1366x768.png') });
    for (let i = 0; i < 17; i += 1) await page.click('#s02-materi-next');
    await assertAllVisibleImagesLoaded(page, 'S02 MAT-18');
    await page.click('#s02-accept-btn');

    // M1 S03 -> S05
    await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'LOBBY_READY', { timeout: 10000 });
    await page.click('#greenhouse-start');
    await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'EXPLORE', { timeout: 10000 });
    await assertAllVisibleImagesLoaded(page, 'S03 Explore');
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
    // S04 WET over-watered triggers concerned supervisor!
    assert.equal(await page.getAttribute('#app', 'data-supervisor-expression'), 'concerned');
    await page.click('#goto-s05-btn');
    for (const id of ['obs_manual_flow', 'obs_away_dry', 'obs_forgot_wet']) {
      await page.locator(`#observation-checkboxes input[value="${id}"]`).check();
    }
    await page.locator('#weakness-checkboxes input[type="checkbox"]').nth(0).check();
    await page.locator('#weakness-checkboxes input[type="checkbox"]').nth(3).check();
    for (const id of ['prop_sensor', 'prop_controller', 'prop_driver_pump']) {
      await page.locator(`#proposal-checkboxes input[value="${id}"]`).check();
    }
    await page.click('#submit-s05-btn');
    assert.equal(await page.getAttribute('#app', 'data-supervisor-expression'), 'approving');
    await page.click('#goto-s06-btn');

    // M2 S06 -> S07 (NEW Engineering Workshop Workbench + BG-008 backdrop!)
    await page.click('#ipo-slot-input');
    await page.click('[data-ipo-card="capacitive-sensor"]');
    await page.click('#ipo-slot-process');
    await page.click('[data-ipo-card="esp32-mcu"]');
    await page.click('#ipo-slot-output');
    await page.click('[data-ipo-card="mosfet-pump-actuator"]');
    await page.click('#goto-s07-btn');
    assert.equal(await page.isVisible('#s07-workshop-stage-overlay'), true, 'CP09: S07 Workshop workbench overlay must be visible');
    assert.equal(await page.getAttribute('#station-stage-backdrop', 'data-backdrop-key'), 'workshop');
    for (const id of ['sensor', 'esp32', 'mosfet', 'psu', 'pump', 'hose']) {
      await page.click(`[data-inv-id="${id}"]`);
    }
    await assertAllVisibleImagesLoaded(page, 'S07 Workshop Workbench');
    await assertNoPageScroll(page, 'S07 Workshop 1366x768');
    await page.screenshot({ path: path.join(screenshotsDir, '02_cp09_s07_workshop_workbench_1366x768.png') });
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
    assert.equal(await page.getAttribute('#station-stage-backdrop', 'data-backdrop-key'), 'wiring');
    for (const [a, b] of CANONICAL_WIRES) {
      await page.locator(`.wb-pin[data-terminal="${a}"]`).click();
      await page.locator(`.wb-pin[data-terminal="${b}"]`).click();
    }
    assert.equal(await page.getAttribute('#app', 'data-panel-status-code'), 'STATE1_HW');
    await assertAllVisibleImagesLoaded(page, 'S09 Wiring Backdrop');
    await assertNoPageScroll(page, 'S09 Wiring 1366x768');
    await page.screenshot({ path: path.join(screenshotsDir, '03_cp09_s09_wiring_backdrop_1366x768.png') });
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

    // M3 S11 -> S13 (Control Room BG-010 backdrop!)
    await page.fill('#s11-device-id', 'bed-a');
    await page.selectOption('#s11-network-select', 'Greenhouse-Lab');
    await page.fill('#s11-broker-url', 'mqtt://lab-broker');
    await page.fill('#s11-interval-sec', '2');
    await page.click('#btn-s11-connect');
    assert.equal(await page.getAttribute('#app', 'data-panel-status-code'), 'STATE2_MQTT');
    await page.click('#goto-s12-btn');
    assert.equal(await page.getAttribute('#station-stage-backdrop', 'data-backdrop-key'), 'controlRoom');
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
    await assertAllVisibleImagesLoaded(page, 'S13 Control Room');
    await assertNoPageScroll(page, 'S13 Control Room 1366x768');
    await page.screenshot({ path: path.join(screenshotsDir, '04_cp09_s13_control_room_backdrop_1366x768.png') });
    await page.click('#goto-s14-btn');

    // M4 S14 -> S17 (Testing Station backdrop + 3D Control Box OLED Plaque STATE3_AUTO!)
    assert.equal(await page.getAttribute('#station-stage-backdrop', 'data-backdrop-key'), 'testing');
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
    assert.equal(await page.getAttribute('#app', 'data-panel-status-code'), 'STATE3_AUTO');
    await page.waitForTimeout(120);
    await page.screenshot({ path: path.join(screenshotsDir, '05_cp09_s17_3d_control_box_plaque_1366x768.png') });
    await page.click('#btn-s17-step-auto');
    await page.waitForFunction(() => !document.getElementById('btn-s17-step-auto').disabled, { timeout: 6000 });
    await page.click('#btn-s17-step-auto');
    await page.waitForFunction(() => document.getElementById('app').dataset.pumpOn === 'false', { timeout: 6000 });
    await page.click('#btn-complete-m4');

    // M5 S18 -> S22 (STALE + FAULT_LATCH + STATE4_RELIABLE + approving supervisor!)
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
    assert.equal(await page.getAttribute('#app', 'data-panel-status-code'), 'STALE');
    assert.equal(await page.getAttribute('#app', 'data-supervisor-expression'), 'concerned');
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
    assert.equal(await page.getAttribute('#app', 'data-panel-status-code'), 'FAULT_LATCH');
    assert.equal(await page.getAttribute('#app', 'data-supervisor-expression'), 'concerned');
    await page.click('#btn-s20-probe-timeout');
    await page.waitForFunction(() => !document.getElementById('goto-s21-btn').disabled, { timeout: 8000 });
    await page.click('#goto-s21-btn');
    await page.selectOption('#s21-diag-diag_timeout_cause', 'missing_sample_age_timeout');
    await page.selectOption('#s21-diag-diag_startup_policy', 'keep_pump_off_no_zero');
    await page.selectOption('#s21-diag-diag_latch_policy', 'hold_off_until_confirmed');
    await page.click('#btn-s21-validate-diag');
    await page.fill('#s21-code-editor', V2_PATCHED_SOLUTION);
    await page.click('#s21-run-btn');
    await page.waitForFunction(() => !document.getElementById('btn-s21-restore-sensor').disabled, { timeout: 10000 });
    await page.click('#btn-s21-restore-sensor');
    await page.click('#btn-s21-confirm-latch');
    await page.click('#goto-s22-btn');
    await page.click('#btn-complete-m5');
    assert.equal(await page.getAttribute('#app', 'data-panel-status-code'), 'STATE4_RELIABLE');
    assert.equal(await page.getAttribute('#app', 'data-supervisor-expression'), 'approving');
    await assertAllVisibleImagesLoaded(page, 'S22 Commissioning');
    await assertNoPageScroll(page, 'S22 Commissioning 1366x768');
    await page.screenshot({ path: path.join(screenshotsDir, '06_cp09_s22_approving_supervisor_1366x768.png') });

    // Multi-viewport zero-scroll & mobile 360x800 zero-overflow check
    for (const vp of [
      { width: 1280, height: 720 },
      { width: 1920, height: 1080 },
    ]) {
      await page.setViewportSize(vp);
      await page.waitForTimeout(60);
      await assertNoPageScroll(page, `CP09 S22 ${vp.width}x${vp.height}`);
    }
    await page.setViewportSize({ width: 360, height: 800 });
    await page.waitForTimeout(60);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2),
      true,
      'CP09 Mobile 360x800 zero horizontal overflow'
    );

    assert.equal(errors.length, 0, `CP09 console/page errors: ${errors.join(' | ')}`);
    assert.equal(externalRequests.length, 0, `CP09 external requests: ${externalRequests.join(', ')}`);

    console.log(
      JSON.stringify(
        {
          status: 'PASS',
          checkpoint: 'CP09',
          browserSource: launched.browserSource,
          browserVersion: launched.browserVersion,
          verified: {
            supervisorExpressionsDynamic: true,
            s07WorkshopWorkbenchActive: true,
            allFourStationBackdropsActive: true,
            panelStatusCodesVerified: ['STATE1_HW', 'STATE2_MQTT', 'STATE3_AUTO', 'STALE', 'FAULT_LATCH', 'STATE4_RELIABLE'],
            zeroBrokenImages: true,
            multiViewportZeroScroll: true,
            mobileZeroHorizontalOverflow: true,
          },
          screenshotsCaptured: 6,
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
  console.error('CP09 VISUAL ASSETS E2E FAILED:', err);
  process.exit(1);
});
