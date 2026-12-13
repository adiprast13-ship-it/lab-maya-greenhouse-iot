import assert from 'node:assert/strict';
import path from 'node:path';
import { resolveEvidenceDir, withPreviewAndBrowser } from './harness.mjs';

const { screenshotsDir } = resolveEvidenceDir('../evidence/checkpoints/CP04');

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

async function assertNoHorizontalOverflow(page, label) {
  const { sw, iw } = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    iw: window.innerWidth,
  }));
  assert.ok(sw <= iw + 1, `${label}: horizontal overflow detected (${sw} > ${iw})`);
}

async function completeM1ToS06(page, studentName = 'Siswa CP04 Hardware') {
  await page.click('#open-lab-btn');
  await page.fill('#student-name-input', studentName);
  await page.click('#s01-submit-btn');
  for (let i = 0; i < 17; i += 1) await page.click('#s02-materi-next');
  await page.click('#s02-accept-btn');
  await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'LOBBY_READY', {
    timeout: 8000,
  });
  await page.click('#greenhouse-start');
  await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'EXPLORE', {
    timeout: 8000,
  });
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
  const checkboxes = page.locator('#weakness-checkboxes input[type="checkbox"]');
  await checkboxes.nth(0).check();
  await checkboxes.nth(3).check();
  for (const id of ['prop_sensor', 'prop_controller', 'prop_driver_pump']) {
    await page.locator(`#proposal-checkboxes input[value="${id}"]`).check();
  }
  await page.click('#submit-s05-btn');
  await page.click('#goto-s06-btn');
  assert.equal(await page.getAttribute('#app', 'data-scene'), 'S06');
}

async function clickPin(page, termId) {
  await page.locator(`.wb-pin[data-terminal="${termId}"]`).click();
}

async function run() {
  const errors = [];
  const externalRequests = [];
  const metrics = {};

  await withPreviewAndBrowser(async ({ server, browser, envInfo }) => {
    const url = server.url;

    function attachGuards(page, tag) {
      page.on('pageerror', (e) => errors.push(`${tag} pageerror: ${e.message}`));
      page.on('response', (res) => {
        if (res.status() >= 400) errors.push(`${tag} HTTP ${res.status()}: ${res.url()}`);
      });
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(`${tag} console.error: ${msg.text()}`);
      });
      page.on('request', (req) => {
        const reqUrl = req.url();
        if (!reqUrl.startsWith(url) && !reqUrl.startsWith('data:') && !reqUrl.startsWith('blob:')) {
          externalRequests.push(`${tag}: ${reqUrl}`);
        }
      });
    }

    // =========================================================================
    // 1. Desktop 1366x768 — Full CP04 Mission 2 Walkthrough (S06 -> S10)
    // =========================================================================
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await ctx.newPage();
    attachGuards(page, 'cp04-desktop-1366');

    await page.goto(url, { waitUntil: 'networkidle' });
    const hasHook = await page.evaluate(() => typeof window.__GHS_CP03__ !== 'undefined');
    assert.equal(hasHook, false, 'Student production build MUST NOT expose window.__GHS_CP03__');

    await completeM1ToS06(page);
    assert.equal(await page.getAttribute('#app', 'data-world-state'), '0');
    assert.equal(await page.getAttribute('#app', 'data-dashboard-active'), 'false');

    // --- S06: IPO Architecture (4 pts) ---
    await page.click('#ipo-slot-input');
    await page.click('[data-ipo-card="capacitive-sensor"]');
    await page.click('#ipo-slot-process');
    await page.click('[data-ipo-card="esp32-mcu"]');
    await page.click('#ipo-slot-output');
    await page.click('[data-ipo-card="direct-gpio-pump"]'); // wrong distractor!
    await page.click('#btn-validate-s06');
    assert.equal(await page.isVisible('#s06-feedback'), true);
    assert.match(await page.textContent('#s06-feedback'), /MOSFET/i);
    assert.equal(await page.isDisabled('#goto-s07-btn'), true);

    await page.click('#ipo-slot-output');
    await page.click('[data-ipo-card="mosfet-pump-actuator"]');
    await page.click('#btn-validate-s06');
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m2'), '4');
    assert.equal(await page.isDisabled('#goto-s07-btn'), false);
    await page.screenshot({ path: path.join(screenshotsDir, 's06_ipo_design.png') });
    await page.click('#goto-s07-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S07');

    // --- S07: Engineering Workshop Inventory (QA08, +2 pts -> 6/20) ---
    for (const id of ['sensor', 'esp32', 'psu', 'pump', 'hose']) {
      await page.click(`[data-inv-id="${id}"]`);
    }
    await page.click('#btn-validate-s07');
    assert.equal(await page.isVisible('#s07-feedback'), true);
    assert.match(await page.textContent('#s07-feedback'), /MOSFET/i);
    assert.equal(await page.isDisabled('#goto-s08-btn'), true);

    await page.click('[data-inv-id="mosfet"]');
    await page.click('[data-inv-id="rgb-lamp"]'); // distractor must block!
    assert.equal(await page.isDisabled('#goto-s08-btn'), true);
    await page.click('[data-inv-id="rgb-lamp"]'); // deselect distractor
    await page.click('#btn-validate-s07');
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m2'), '6');
    assert.equal(await page.isDisabled('#goto-s08-btn'), false);
    await page.screenshot({ path: path.join(screenshotsDir, 's07_workshop_inventory.png') });
    await page.click('#goto-s08-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S08');

    // --- S08: Installation Drag/Click + Trap Zones (QA08, QA09, +3 pts -> 9/20) ---
    await page.click('[data-hw-comp="sensor"]');
    await page.click('[data-snap-zone="walkway-dry-tile"]'); // trap zone!
    await page.click('[data-hw-comp="hose"]');
    await page.click('[data-snap-zone="hose-target-bed-b"]'); // wrong bed trap!
    await page.click('#btn-validate-s08');
    assert.equal(await page.isVisible('#s08-feedback'), true);
    assert.equal(await page.isDisabled('#goto-s09-btn'), true);
    await page.screenshot({ path: path.join(screenshotsDir, 's08_wrong_placement_rejected.png') });

    // Place all 6 components in valid positions
    await page.click('[data-hw-comp="sensor"]');
    await page.click('[data-snap-zone="root-zone-bed-a"]');
    await page.click('[data-hw-comp="esp32"]');
    await page.click('[data-snap-zone="control-box-mcu"]');
    await page.click('[data-hw-comp="mosfet"]');
    await page.click('[data-snap-zone="control-box-driver"]');
    await page.click('[data-hw-comp="psu"]');
    await page.click('[data-snap-zone="control-box-psu"]');
    await page.click('[data-hw-comp="pump"]');
    await page.click('[data-snap-zone="pump-bay-bed-a"]');
    await page.click('[data-hw-comp="hose"]');
    await page.click('[data-snap-zone="hose-target-bed-a"]');
    await page.click('#btn-validate-s08');
    assert.equal(await page.getAttribute('#app', 'data-world-state'), '1');
    assert.equal(await page.getAttribute('#app', 'data-dashboard-active'), 'false');
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m2'), '9');
    assert.equal(await page.isDisabled('#goto-s09-btn'), false);
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(screenshotsDir, 's08_installation_state1.png') });
    await page.click('#goto-s09-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S09');

    // --- S09: Wiring Station (QA10, QA11, +5 pts -> 14/20) ---
    // Direct pump -> GPIO26 MUST fail with OVERCURRENT fault!
    await clickPin(page, 'esp32:GPIO26');
    await clickPin(page, 'pump:PUMP+');
    assert.equal(await page.isVisible('#s09-feedback'), true);
    assert.match(await page.textContent('#s09-feedback'), /OVERCURRENT|MOSFET/i);
    assert.equal(await page.isDisabled('#goto-s10-btn'), true);
    await page.screenshot({ path: path.join(screenshotsDir, 's09_wiring_fault_direct_gpio.png') });

    // Clear and wire complete valid topology
    await page.click('#btn-clear-wires');
    for (const [a, b] of CANONICAL_WIRES) {
      await clickPin(page, a);
      await clickPin(page, b);
    }

    // AUD-CP04-01 browser regression: adding extra cross-rail wire PSU 5V <-> ESP32 3V3 MUST fault & lock S10!
    await clickPin(page, 'psu:5V');
    await clickPin(page, 'esp32:3V3');
    assert.equal(await page.getAttribute('#app', 'data-wiring-valid'), 'false');
    assert.equal(await page.isDisabled('#goto-s10-btn'), true);
    assert.equal(await page.isVisible('#s09-feedback'), true);
    assert.match(await page.textContent('#s09-feedback'), /5V.*3\.3V|KONFLIK/i);
    // Remove the faulty extra wire via its wire chip -> topology recovers cleanly!
    await page.click('.wire-chip[data-wire-id="esp32:3V3__psu:5V"]');

    await page.click('#btn-validate-s09');
    assert.equal(await page.getAttribute('#app', 'data-wiring-valid'), 'true');
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m2'), '14');
    assert.equal(await page.isDisabled('#goto-s10-btn'), false);
    await page.screenshot({ path: path.join(screenshotsDir, 's09_wiring_valid.png') });
    await page.click('#goto-s10-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S10');

    // --- S10: Calibration (QA12, +3) & Virtual Driver Actuator Test (QA13, QA36, +3 -> 20/20) ---
    const dryAdcBefore = Number(await page.getAttribute('#app', 'data-sensor-adc'));
    const bedBStart = Number(await page.getAttribute('#app', 'data-bed-b-moisture'));
    assert.ok(dryAdcBefore > 2500, `Expected dry ADC > 2500, got ${dryAdcBefore}`);
    assert.match(await page.textContent('#s10-cal-pct'), /Belum Dikalibrasi/);

    // Invalid calibration on identical dry media MUST be rejected!
    await page.click('#btn-cal-dry');
    await page.click('#btn-cal-wet');
    await page.click('#btn-apply-cal');
    assert.equal(await page.isVisible('#s10-feedback'), true);
    assert.equal(await page.getAttribute('#app', 'data-calibration-valid'), 'false');

    // Drive virtual pump ON via GPIO26 -> MOSFET -> Bed A ONLY!
    await page.click('#btn-s10-driver-pump');
    assert.equal(await page.getAttribute('#app', 'data-flow-active'), 'true');
    await page.click('#btn-s10-adv-10m');
    await page.click('#btn-s10-adv-10m');
    const wetAdcAfter = Number(await page.getAttribute('#app', 'data-sensor-adc'));
    const bedBAfter = Number(await page.getAttribute('#app', 'data-bed-b-moisture'));
    assert.ok(wetAdcAfter < dryAdcBefore - 400, `Sensor ADC must drop on watering (${dryAdcBefore} -> ${wetAdcAfter})`);
    assert.equal(bedBAfter, bedBStart, 'QA36: Bed B MUST stay strictly isolated during Bed A driver pump test');

    await page.click('#btn-s10-driver-pump'); // OFF
    assert.equal(await page.getAttribute('#app', 'data-flow-active'), 'false');

    await page.click('#btn-cal-wet');
    await page.click('#btn-apply-cal');
    assert.equal(await page.getAttribute('#app', 'data-calibration-valid'), 'true');
    assert.match(await page.textContent('#s10-cal-pct'), /%/);
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m2'), '20');
    assert.equal(await page.isDisabled('#btn-complete-m2'), false);

    await page.click('#btn-complete-m2');
    assert.equal(await page.isVisible('#s10-complete-box'), true);
    assert.equal(await page.getAttribute('#app', 'data-m2-status'), 'PASSED');
    assert.equal(await page.getAttribute('#app', 'data-m3-status'), 'AVAILABLE');
    assert.equal(await page.getAttribute('#app', 'data-dashboard-active'), 'false');
    await page.locator('#s10-complete-box').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(screenshotsDir, 's10_hardware_testing_passed.png') });

    // Verify Hardware Installation Report & Wiring Diagram inside Engineering Journal
    await page.click('#open-journal-from-s10');
    const jText = await page.textContent('#modal-body');
    assert.match(jText, /Hardware Installation Report/);
    assert.match(jText, /20\/20/);
    assert.match(jText, /simulasi edukasi/i);
    await page.keyboard.press('Escape');

    // Verify Save & Resume v4 snapshot directly back to S10 PASSED
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.isVisible('#resume-session-btn'), true);
    await page.click('#resume-session-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S10');
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m2'), '20');
    assert.equal(await page.getAttribute('#app', 'data-m2-status'), 'PASSED');
    assert.equal(await page.getAttribute('#app', 'data-world-state'), '1');

    metrics.dryAdcBefore = dryAdcBefore;
    metrics.wetAdcAfter = wetAdcAfter;
    metrics.calibrationSpan = dryAdcBefore - wetAdcAfter;
    metrics.bedBIsolated = bedBAfter === bedBStart;
    await ctx.close();

    // =========================================================================
    // 2. Mobile 360x800 Responsive Check on S09 Wiring Station
    // =========================================================================
    const ctxMob = await browser.newContext({
      viewport: { width: 360, height: 800 },
      hasTouch: true,
      isMobile: true,
    });
    const mobPage = await ctxMob.newPage();
    attachGuards(mobPage, 'cp04-mobile-360');
    await mobPage.goto(url, { waitUntil: 'networkidle' });
    await completeM1ToS06(mobPage, 'Siswa HP CP04');
    await assertNoHorizontalOverflow(mobPage, 'S06 Mobile 360');
    await mobPage.click('#ipo-slot-input');
    await mobPage.click('[data-ipo-card="capacitive-sensor"]');
    await mobPage.click('#ipo-slot-process');
    await mobPage.click('[data-ipo-card="esp32-mcu"]');
    await mobPage.click('#ipo-slot-output');
    await mobPage.click('[data-ipo-card="mosfet-pump-actuator"]');
    await mobPage.click('#goto-s07-btn');
    for (const id of ['sensor', 'esp32', 'mosfet', 'psu', 'pump', 'hose']) {
      await mobPage.click(`[data-inv-id="${id}"]`);
    }
    await mobPage.click('#goto-s08-btn');
    await assertNoHorizontalOverflow(mobPage, 'S08 Mobile 360');
    await mobPage.click('[data-hw-comp="sensor"]');
    await mobPage.click('[data-snap-zone="root-zone-bed-a"]');
    await mobPage.click('[data-hw-comp="esp32"]');
    await mobPage.click('[data-snap-zone="control-box-mcu"]');
    await mobPage.click('[data-hw-comp="mosfet"]');
    await mobPage.click('[data-snap-zone="control-box-driver"]');
    await mobPage.click('[data-hw-comp="psu"]');
    await mobPage.click('[data-snap-zone="control-box-psu"]');
    await mobPage.click('[data-hw-comp="pump"]');
    await mobPage.click('[data-snap-zone="pump-bay-bed-a"]');
    await mobPage.click('[data-hw-comp="hose"]');
    await mobPage.click('[data-snap-zone="hose-target-bed-a"]');
    await mobPage.click('#goto-s09-btn');
    await assertNoHorizontalOverflow(mobPage, 'S09 Wiring Mobile 360');
    await mobPage.screenshot({ path: path.join(screenshotsDir, 's09_mobile_360.png'), fullPage: true });
    await ctxMob.close();

    assert.deepEqual(errors, [], `Runtime errors detected: ${errors.join('; ')}`);
    assert.deepEqual(externalRequests, [], `External network requests detected: ${externalRequests.join('; ')}`);

    console.log(
      JSON.stringify(
        {
          status: 'PASS',
          checkpoint: 'CP04',
          envInfo,
          metrics,
          errorsCount: errors.length,
          externalRequestsCount: externalRequests.length,
          screenshotsDir,
        },
        null,
        2
      )
    );
  });
}

run().catch((err) => {
  console.error('CP04 E2E TEST FAILED:', err);
  process.exit(1);
});
