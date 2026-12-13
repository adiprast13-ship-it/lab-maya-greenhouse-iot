import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { launchPortableChromium, resolveEvidenceDir } from './harness.mjs';

const premiumHtmlPath = path.resolve(process.cwd(), '../Smart_Greenhouse_IoT_Premium_Offline.html');
const distIndexPath = fs.existsSync(premiumHtmlPath) ? premiumHtmlPath : path.resolve(process.cwd(), 'dist/index.html');
const fileUrl = pathToFileURL(distIndexPath).href;
const { screenshotsDir } = resolveEvidenceDir('../evidence/checkpoints/CP05-R1');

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
      if (!u.startsWith('file://') && !u.startsWith('data:') && !u.startsWith('blob:')) {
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
    await page.fill('#obs-notes-input', 'Media kering tanpa petugas dan terlalu basah jika pompa lupa dimatikan.');
    const cbs = page.locator('#weakness-checkboxes input[type="checkbox"]');
    await cbs.nth(0).check();
    await cbs.nth(3).check();
    await page.fill('#proposal-input', 'Pasang sensor kapasitif, ESP32, driver MOSFET, dan MQTT virtual.');
    await page.click('#submit-s05-btn');
    await page.click('#goto-s06-btn');

    // Misi 2 (S06 -> S10)
    await page.click('#ipo-slot-input');
    await page.click('[data-ipo-card="capacitive-sensor"]');
    await page.click('#ipo-slot-process');
    await page.click('[data-ipo-card="esp32-mcu"]');
    await page.click('#ipo-slot-output');
    await page.click('[data-ipo-card="mosfet-pump-actuator"]');
    await page.click('#btn-validate-s06');
    await page.click('#goto-s07-btn');
    for (const id of ['sensor', 'esp32', 'mosfet', 'psu', 'pump', 'hose']) {
      await page.click(`[data-inv-id="${id}"]`);
    }
    await page.click('#btn-validate-s07');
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
    await page.click('#btn-validate-s08');
    await page.click('#goto-s09-btn');
    for (const [a, b] of CANONICAL_WIRES) {
      await page.locator(`.wb-pin[data-terminal="${a}"]`).click();
      await page.locator(`.wb-pin[data-terminal="${b}"]`).click();
    }
    await page.click('#btn-validate-s09');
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
    assert.equal(finalState.scoreM1, '4');
    assert.equal(finalState.scoreM2, '20');
    assert.equal(finalState.scoreM3, '15');

    await page.screenshot({ path: path.join(screenshotsDir, 'after', 's13_direct_file_protocol_1366x768.png') });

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
