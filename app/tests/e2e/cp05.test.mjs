import assert from 'node:assert/strict';
import path from 'node:path';
import { resolveEvidenceDir, withPreviewAndBrowser } from './harness.mjs';

const { screenshotsDir } = resolveEvidenceDir('../evidence/checkpoints/CP05');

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

async function clickPin(page, termId) {
  await page.locator(`.wb-pin[data-terminal="${termId}"]`).click();
}

async function completeM1AndM2ToS11(page, studentName = 'Siswa CP05 IoT') {
  // Mission 1 (S00 -> S05)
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

  // Mission 2 (S06 -> S10)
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
  await page.click('#goto-s09-btn');
  for (const [a, b] of CANONICAL_WIRES) {
    await clickPin(page, a);
    await clickPin(page, b);
  }
  await page.click('#goto-s10-btn');
  await page.click('#btn-cal-dry');
  await page.click('#btn-s10-driver-pump');
  await page.click('#btn-s10-adv-10m');
  await page.click('#btn-s10-adv-10m');
  await page.click('#btn-s10-driver-pump');
  await page.click('#btn-cal-wet');
  await page.click('#btn-apply-cal');
  await page.click('#btn-complete-m2');

  // Enter S11
  await page.click('#goto-s11-btn');
  assert.equal(await page.getAttribute('#app', 'data-scene'), 'S11');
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
    // 1. Desktop 1366x768 — Full CP05 Mission 3 Walkthrough (S11 -> S13)
    // =========================================================================
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await ctx.newPage();
    attachGuards(page, 'cp05-desktop-1366');

    await page.goto(url, { waitUntil: 'networkidle' });
    const hasHook = await page.evaluate(() => typeof window.__GHS_CP03__ !== 'undefined');
    assert.equal(hasHook, false, 'Student production build MUST NOT expose window.__GHS_CP03__');

    await completeM1AndM2ToS11(page);
    assert.equal(await page.getAttribute('#app', 'data-world-state'), '1');
    assert.equal(await page.getAttribute('#app', 'data-dashboard-active'), 'false');

    // --- S11: Network Configuration (QA14, 4 pts) ---
    // Test wrong broker rejected
    await page.fill('#s11-device-id', 'bed-a');
    await page.selectOption('#s11-network-select', 'Greenhouse-Lab');
    await page.fill('#s11-broker-url', 'mqtt://wrong-broker');
    await page.fill('#s11-interval-sec', '2');
    await page.click('#btn-s11-connect');
    assert.equal(await page.isVisible('#s11-feedback'), true);
    assert.equal(await page.getAttribute('#app', 'data-broker-connected'), 'false');
    assert.equal(await page.isDisabled('#goto-s12-btn'), true);

    // Test wrong network rejected
    await page.selectOption('#s11-network-select', 'Guest-School');
    await page.fill('#s11-broker-url', 'mqtt://lab-broker');
    await page.click('#btn-s11-connect');
    assert.equal(await page.isVisible('#s11-feedback'), true);
    assert.equal(await page.getAttribute('#app', 'data-broker-connected'), 'false');
    assert.equal(await page.isDisabled('#goto-s12-btn'), true);

    // Configure valid S11 settings -> 4/15 & unlock S12
    await page.selectOption('#s11-network-select', 'Greenhouse-Lab');
    await page.click('#btn-s11-connect');
    assert.equal(await page.getAttribute('#app', 'data-broker-connected'), 'true');
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m3'), '4');
    assert.equal(await page.isDisabled('#goto-s12-btn'), false);
    await page.screenshot({ path: path.join(screenshotsDir, 's11_network_config.png') });
    await page.click('#goto-s12-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S12');
    assert.equal(await page.getAttribute('#app', 'data-world-state'), '2');
    assert.equal(await page.getAttribute('#app', 'data-dashboard-active'), 'false');

    // --- S12: MQTT Publish/Subscribe (2s Cadence) & Wrong-Topic Recovery (QA15, QA17, QA18, +6 -> 10/15) ---
    await page.fill('#s12-pub-topic', 'greenhouse/bed-a/telemetry');
    await page.click('#btn-s12-set-pub');
    await page.fill('#s12-sub-topic', 'greenhouse/bed-a/telemetry');
    await page.click('#btn-s12-set-sub');
    await page.click('#btn-s12-adv-4s');
    assert.equal(await page.getAttribute('#app', 'data-published-count'), '2');
    assert.equal(await page.isDisabled('#goto-s13-btn'), true, 'Cannot enter S13 before wrong-topic recovery');
    const logAfter2 = await page.textContent('#mqtt-broker-log');
    assert.match(logAfter2, /"device_id":"bed-a"/);
    assert.match(logAfter2, /"moisture_index":/);
    assert.match(logAfter2, /"sequence":2/);

    // Guided wrong-topic test -> broker connected, messages published, 0 delivered!
    await page.click('#btn-s12-wrong-topic');
    await page.click('#btn-s12-adv-4s');
    assert.equal(await page.getAttribute('#app', 'data-broker-connected'), 'true');
    assert.equal(await page.getAttribute('#app', 'data-published-count'), '4');
    assert.equal(await page.isDisabled('#goto-s13-btn'), true);
    const logDropped = await page.textContent('#mqtt-broker-log');
    assert.match(logDropped, /0 Penerima/);
    await page.screenshot({ path: path.join(screenshotsDir, 's12_wrong_topic_zero_delivery.png') });

    // Recover wrong topic back to greenhouse/bed-a/telemetry -> data arrives -> 10/15 & unlock S13!
    await page.fill('#s12-sub-topic', 'greenhouse/bed-a/telemetry');
    await page.click('#btn-s12-set-sub');
    await page.click('#btn-s12-adv-4s');
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m3'), '10');
    assert.equal(await page.isDisabled('#goto-s13-btn'), false);
    await page.screenshot({ path: path.join(screenshotsDir, 's12_mqtt_recovered.png') });
    await page.click('#goto-s13-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S13');

    // --- S13: Empty-First Dashboard Builder & Broker-Only Provenance (QA16, QA19, +5 -> 15/15) ---
    assert.equal(await page.isVisible('#s13-dash-empty'), true, 'Dashboard MUST start strictly empty');
    assert.equal(await page.getAttribute('#app', 'data-dash-widgets-count'), '0');
    assert.equal(await page.getAttribute('#app', 'data-dashboard-active'), 'false');

    // Add all 4 required widgets
    for (const w of ['moisture', 'pump', 'connection', 'timestamp']) {
      await page.click(`[data-dash-widget="${w}"]`);
    }
    assert.equal(await page.getAttribute('#app', 'data-dash-widgets-count'), '4');

    // Connect dashboard to WRONG topic -> toggle pump ON + advance 4s -> dashboard MUST receive 0 messages & NOT read engine!
    await page.fill('#s13-dash-broker', 'mqtt://lab-broker');
    await page.fill('#s13-dash-sub-topic', 'greenhouse/wrong/topic');
    await page.click('#btn-s13-connect-dash');
    await page.click('#btn-s13-toggle-pump'); // Pump ON in simulation engine!
    await page.click('#btn-s13-adv-4s');
    assert.equal(await page.getAttribute('#app', 'data-dash-received-count'), '0');
    assert.equal(await page.textContent('[data-widget-val="pump"]'), 'Menunggu MQTT…');
    assert.equal(await page.textContent('[data-widget-val="moisture"]'), 'Menunggu MQTT…');
    assert.equal(await page.isDisabled('#btn-complete-m3'), true);
    await page.screenshot({ path: path.join(screenshotsDir, 's13_dashboard_wrong_topic_empty.png') });

    // Fix dashboard subscribe topic to greenhouse/bed-a/telemetry -> receives live broker data!
    await page.fill('#s13-dash-sub-topic', 'greenhouse/bed-a/telemetry');
    await page.click('#btn-s13-connect-dash');
    await page.click('#btn-s13-adv-4s');
    assert.equal(await page.getAttribute('#app', 'data-dash-received-count'), '2');
    assert.equal(await page.textContent('[data-widget-val="pump"]'), 'ON');
    assert.match(await page.textContent('[data-widget-val="moisture"]'), /%$/);

    // QA19 live browser proof: toggle pump OFF -> BEFORE next 2s publish tick, dashboard STILL displays 'ON'!
    await page.click('#btn-s13-toggle-pump');
    assert.equal(await page.getAttribute('#app', 'data-pump-on'), 'false');
    assert.equal(
      await page.textContent('[data-widget-val="pump"]'),
      'ON',
      'QA19: Dashboard UI MUST NOT read simulation engine directly before next broker publish!'
    );
    // After advancing virtual time -> broker delivers new envelope -> dashboard updates to 'OFF'!
    await page.click('#btn-s13-adv-4s');
    assert.equal(await page.textContent('[data-widget-val="pump"]'), 'OFF');
    assert.equal(await page.getAttribute('#app', 'data-dash-received-count'), '4');
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m3'), '15');
    assert.equal(await page.isDisabled('#btn-complete-m3'), false);

    // Finalize M3 IoT Configuration Report -> M3 PASSED, M4 AVAILABLE
    await page.click('#btn-complete-m3');
    assert.equal(await page.isVisible('#s13-complete-box'), true);
    assert.equal(await page.getAttribute('#app', 'data-m3-status'), 'PASSED');
    assert.equal(await page.getAttribute('#app', 'data-m4-status'), 'AVAILABLE');
    assert.equal(await page.getAttribute('#app', 'data-dashboard-active'), 'true');
    await page.locator('#s13-complete-box').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(screenshotsDir, 's13_dashboard_live_passed.png') });

    // Verify IoT Configuration Report inside Engineering Journal
    await page.click('#open-journal-from-s13');
    const jText = await page.textContent('#modal-body');
    assert.match(jText, /IoT Configuration Report/);
    assert.match(jText, /15\/15/);
    assert.match(jText, /greenhouse\/bed-a\/telemetry/);
    assert.match(jText, /mqtt:\/\/lab-broker/);
    await page.keyboard.press('Escape');

    // Verify Save & Resume v5 snapshot back to S13 PASSED & continued live delivery!
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.isVisible('#resume-session-btn'), true);
    await page.click('#resume-session-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S13');
    assert.equal(await page.getAttribute('#app', 'data-world-state'), '2');
    assert.equal(await page.getAttribute('#app', 'data-m3-status'), 'PASSED');
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m3'), '15');
    const recvAfterResume = Number(await page.getAttribute('#app', 'data-dash-received-count'));
    await page.click('#btn-s13-adv-4s');
    const recvAfterTick = Number(await page.getAttribute('#app', 'data-dash-received-count'));
    assert.equal(recvAfterTick, recvAfterResume + 2, 'Resumed v5 dashboard broker subscription must keep receiving 2s packets');

    metrics.publishedCountFinal = Number(await page.getAttribute('#app', 'data-published-count'));
    metrics.dashReceivedFinal = recvAfterTick;
    metrics.qa19BrokerOnlyVerified = true;
    metrics.v5ResumeLiveDeliveryVerified = true;
    await ctx.close();

    // =========================================================================
    // 2. Mobile 360x800 Responsive Check on S11, S12, S13
    // =========================================================================
    const ctxMob = await browser.newContext({
      viewport: { width: 360, height: 800 },
      hasTouch: true,
      isMobile: true,
    });
    const mobPage = await ctxMob.newPage();
    attachGuards(mobPage, 'cp05-mobile-360');
    await mobPage.goto(url, { waitUntil: 'networkidle' });
    await completeM1AndM2ToS11(mobPage, 'Siswa HP CP05');
    await assertNoHorizontalOverflow(mobPage, 'S11 Mobile 360');

    await mobPage.fill('#s11-device-id', 'bed-a');
    await mobPage.selectOption('#s11-network-select', 'Greenhouse-Lab');
    await mobPage.fill('#s11-broker-url', 'mqtt://lab-broker');
    await mobPage.fill('#s11-interval-sec', '2');
    await mobPage.click('#btn-s11-connect');
    await mobPage.click('#goto-s12-btn');
    await assertNoHorizontalOverflow(mobPage, 'S12 Mobile 360');

    await mobPage.fill('#s12-pub-topic', 'greenhouse/bed-a/telemetry');
    await mobPage.click('#btn-s12-set-pub');
    await mobPage.fill('#s12-sub-topic', 'greenhouse/bed-a/telemetry');
    await mobPage.click('#btn-s12-set-sub');
    await mobPage.click('#btn-s12-adv-4s');
    await mobPage.click('#btn-s12-wrong-topic');
    await mobPage.click('#btn-s12-adv-4s');
    await mobPage.fill('#s12-sub-topic', 'greenhouse/bed-a/telemetry');
    await mobPage.click('#btn-s12-set-sub');
    await mobPage.click('#btn-s12-adv-4s');
    await mobPage.click('#goto-s13-btn');
    for (const w of ['moisture', 'pump', 'connection', 'timestamp']) {
      await mobPage.click(`[data-dash-widget="${w}"]`);
    }
    await mobPage.fill('#s13-dash-broker', 'mqtt://lab-broker');
    await mobPage.fill('#s13-dash-sub-topic', 'greenhouse/bed-a/telemetry');
    await mobPage.click('#btn-s13-connect-dash');
    await mobPage.click('#btn-s13-adv-4s');
    await assertNoHorizontalOverflow(mobPage, 'S13 Mobile 360');
    await mobPage.screenshot({ path: path.join(screenshotsDir, 's13_mobile_360.png'), fullPage: true });
    await ctxMob.close();

    assert.deepEqual(errors, [], `Runtime errors detected: ${errors.join('; ')}`);
    assert.deepEqual(externalRequests, [], `External network requests detected: ${externalRequests.join('; ')}`);

    console.log(
      JSON.stringify(
        {
          status: 'PASS',
          checkpoint: 'CP05',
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
  console.error('CP05 E2E TEST FAILED:', err);
  process.exit(1);
});
