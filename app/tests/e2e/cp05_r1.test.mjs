import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { resolveEvidenceDir, withPreviewAndBrowser } from './harness.mjs';

const { screenshotsDir: rootShots } = resolveEvidenceDir('../evidence/checkpoints/CP05-R1');
const afterDir = path.join(rootShots, 'after');
fs.mkdirSync(afterDir, { recursive: true });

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

async function measureViewportFit(page, label, { enforceZeroVertical = true } = {}) {
  const m = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    iw: window.innerWidth,
    sh: document.documentElement.scrollHeight,
    ih: window.innerHeight,
    scene: document.getElementById('app')?.dataset.scene || '',
    cue: document.getElementById('app')?.dataset.voCueId || '',
  }));
  assert.ok(m.sw <= m.iw + 1, `${label}: horizontal overflow (${m.sw} > ${m.iw})`);
  if (enforceZeroVertical) {
    assert.ok(m.sh <= m.ih + 1, `${label}: desktop page vertical scroll detected (${m.sh} > ${m.ih})`);
  }
  return m;
}

async function runFullStudentJourney(browser, url, viewport, { captureAfter = false } = {}) {
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();
  const errors = [];
  const externalRequests = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });
  page.on('request', (req) => {
    const reqUrl = req.url();
    if (!reqUrl.startsWith(url) && !reqUrl.startsWith('data:') && !reqUrl.startsWith('blob:')) {
      externalRequests.push(reqUrl);
    }
  });

  const tag = `${viewport.width}x${viewport.height}`;
  const fitMatrix = [];
  const seenCues = [];

  await page.goto(url, { waitUntil: 'networkidle' });
  const prodHook = await page.evaluate(() => Boolean(window.__GHS_CP03__));
  assert.equal(prodHook, false, 'Production student build MUST NOT expose window.__GHS_CP03__');

  // S00 Cover
  fitMatrix.push({ step: 'S00', ...(await measureViewportFit(page, `S00 ${tag}`)) });
  if (captureAfter) await page.screenshot({ path: path.join(afterDir, `s00_${tag}.png`) });

  // S01 Identity
  await page.click('#open-lab-btn');
  fitMatrix.push({ step: 'S01', ...(await measureViewportFit(page, `S01 ${tag}`)) });
  if (captureAfter) await page.screenshot({ path: path.join(afterDir, `s01_${tag}.png`) });

  await page.fill('#student-name-input', 'Siswa CP05-R1 Pedagogi');
  await page.click('#s01-submit-btn');

  // S02 Visual Materi Deck (MAT-01..MAT-18): enforce strict gating before praktik + zero vertical scroll on every slide!
  assert.equal(await page.getAttribute('#app', 'data-scene'), 'S02');
  for (let p = 1; p <= 18; p += 1) {
    const pad = String(p).padStart(2, '0');
    assert.equal(await page.getAttribute('#app', 'data-materi-page'), String(p));
    assert.equal(await page.getAttribute('#app', 'data-vo-cue-id'), `DUB-MAT-${pad}`);
    const visualAudit = await page.evaluate(() => {
      const svgs = document.querySelectorAll('#s02-diagram-stage svg').length;
      const imgs = Array.from(document.querySelectorAll('#s02-diagram-stage img'));
      return {
        svgs,
        imgCount: imgs.length,
        allLoaded: imgs.every((im) => im.complete && im.naturalWidth >= 400),
      };
    });
    assert.ok(visualAudit.svgs >= 1, `MAT-${pad} must render SVG connector/chart`);
    assert.ok(visualAudit.imgCount >= 1 && visualAudit.allLoaded, `MAT-${pad} must render loaded 3D studio item assets`);
    if (p === 8 || p === 13) {
      assert.equal(await page.isVisible('#s02-mini-sim .mini-sim-slider'), true, `MAT-${pad} must show interactive variable explorer`);
    }
    const acceptDisabled = await page.locator('#s02-accept-btn').isDisabled();
    if (p < 18) {
      assert.equal(acceptDisabled, true, `Accept button MUST stay disabled on Materi slide ${p}`);
    } else {
      assert.equal(acceptDisabled, false, 'Accept button MUST unlock after completing all 18 Materi slides');
    }
    fitMatrix.push({ step: `MAT-${pad}`, ...(await measureViewportFit(page, `MAT-${pad} ${tag}`)) });
    if (captureAfter && (p === 1 || p === 6 || p === 10 || p === 13 || p === 18)) {
      await page.evaluate(() => Promise.all(Array.from(document.querySelectorAll('#s02-diagram-stage img')).map((im) => im.decode().catch(() => {}))));
      await page.screenshot({ path: path.join(afterDir, `s02_mat${pad}_${tag}.png`) });
    }
    if (p === 1) {
      // Test VO Replay button on Materi bar
      await page.click('#s02-vo-replay-btn');
    }
    if (p < 18) await page.click('#s02-materi-next');
  }
  await page.click('#s02-accept-btn');

  // S03 Lobby
  await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'LOBBY_READY', { timeout: 8000 });
  seenCues.push(await page.getAttribute('#app', 'data-vo-cue-id'));
  assert.equal(seenCues.at(-1), 'DUB-S03-LOBBY');
  fitMatrix.push({ step: 'S03_LOBBY', ...(await measureViewportFit(page, `S03 Lobby ${tag}`)) });
  if (captureAfter) await page.screenshot({ path: path.join(afterDir, `s03_lobby_${tag}.png`) });

  // S03 Door Entry -> Explore
  await page.click('#greenhouse-start');
  await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'EXPLORE', { timeout: 8000 });
  seenCues.push(await page.getAttribute('#app', 'data-vo-cue-id'));
  assert.equal(seenCues.at(-1), 'DUB-S03');

  // Test Dock "Materi" Review Modal without resetting progress!
  await page.click('#dock-materi-btn');
  assert.equal(await page.isVisible('#modal-backdrop'), true);
  assert.ok((await page.locator('#modal-body .studio-showcase img.studio-asset-img').count()) >= 1);
  assert.ok((await page.locator('#modal-body .studio-showcase svg').count()) >= 1);
  await page.click('#modal-materi-next');
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('#modal-backdrop'), false);
  assert.equal(await page.getAttribute('#app', 'data-scene'), 'S03');

  // Test Dock "Narasi" Subtitle Bar + Replay / Skip + Daftar Pustaka modal
  assert.equal(await page.isVisible('#vo-subtitle-bar'), true);
  await page.click('#vo-replay-btn');
  await page.click('#vo-skip-btn');
  assert.equal(await page.isVisible('#vo-subtitle-bar'), false);
  await page.click('#dock-vo-btn');
  assert.equal(await page.isVisible('#vo-subtitle-bar'), true);

  await page.click('#dock-bib-btn');
  assert.equal(await page.isVisible('#modal-backdrop'), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('#modal-backdrop'), false);

  fitMatrix.push({ step: 'S03_EXPLORE', ...(await measureViewportFit(page, `S03 Explore ${tag}`)) });
  if (captureAfter) await page.screenshot({ path: path.join(afterDir, `s03_explore_${tag}.png`) });

  await page.click('.zone-btn[data-zone="bedA"]');
  await page.click('.zone-btn[data-zone="tank"]');
  await page.click('.zone-btn[data-zone="pumpStation"]');
  await page.click('#goto-s04-btn');

  // S04 Manual Irrigation + Verify scenario buttons are NOT clipped behind sticky footer on 1366x768+
  seenCues.push(await page.getAttribute('#app', 'data-vo-cue-id'));
  assert.equal(seenCues.at(-1), 'DUB-S04');
  fitMatrix.push({ step: 'S04', ...(await measureViewportFit(page, `S04 ${tag}`)) });
  if (viewport.height >= 768) {
    const s04Geom = await page.evaluate(() => {
      const away = document.getElementById('btn-scenario-away').getBoundingClientRect();
      const footer = document.querySelector('#panel-s04-manual .panel-sticky-footer').getBoundingClientRect();
      return { awayBottom: away.bottom, footerTop: footer.top };
    });
    assert.ok(
      s04Geom.awayBottom <= s04Geom.footerTop + 2,
      `S04 scenario buttons clipped behind sticky footer on ${tag} (${s04Geom.awayBottom} > ${s04Geom.footerTop})`
    );
  }
  if (captureAfter) await page.screenshot({ path: path.join(afterDir, `s04_${tag}.png`) });

  await page.click('#btn-inspect-media');
  await page.click('#btn-toggle-pump');
  await page.click('#btn-adv-10m');
  await page.click('#btn-toggle-pump');
  await page.click('#btn-scenario-away');
  await page.click('#btn-scenario-forgot');
  await page.click('#goto-s05-btn');

  // S05 Problem Identification
  seenCues.push(await page.getAttribute('#app', 'data-vo-cue-id'));
  assert.equal(seenCues.at(-1), 'DUB-S05');
  fitMatrix.push({ step: 'S05', ...(await measureViewportFit(page, `S05 ${tag}`)) });
  if (captureAfter) await page.screenshot({ path: path.join(afterDir, `s05_${tag}.png`) });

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

  // S06 IPO Design
  seenCues.push(await page.getAttribute('#app', 'data-vo-cue-id'));
  assert.equal(seenCues.at(-1), 'DUB-S06');
  fitMatrix.push({ step: 'S06', ...(await measureViewportFit(page, `S06 ${tag}`)) });
  if (captureAfter) await page.screenshot({ path: path.join(afterDir, `s06_${tag}.png`) });

  await page.click('#ipo-slot-input');
  await page.click('[data-ipo-card="capacitive-sensor"]');
  await page.click('#ipo-slot-process');
  await page.click('[data-ipo-card="esp32-mcu"]');
  await page.click('#ipo-slot-output');
  await page.click('[data-ipo-card="mosfet-pump-actuator"]');
  await page.click('#btn-validate-s06');
  await page.click('#goto-s07-btn');

  // S07 Engineering Workshop: ZERO "distraktor" spoilers + 8 loaded 3D studio hardware thumbnails!
  seenCues.push(await page.getAttribute('#app', 'data-vo-cue-id'));
  assert.equal(seenCues.at(-1), 'DUB-S07');
  const s07Audit = await page.evaluate(async () => {
    const panel = document.getElementById('panel-s07-workshop');
    const imgs = Array.from(panel?.querySelectorAll('img.hw-comp-thumb') || []);
    await Promise.all(imgs.map((im) => im.decode().catch(() => {})));
    return {
      textLower: (panel?.textContent || '').toLowerCase(),
      iconCount: imgs.length,
      allLoaded: imgs.every((im) => im.complete && im.naturalWidth >= 400),
    };
  });
  assert.equal(s07Audit.textLower.includes('distraktor'), false, 'S07 UI MUST NOT leak spoiler word "distraktor"');
  assert.equal(s07Audit.iconCount, 8, 'S07 MUST render 8 recognizable 3D studio hardware thumbnails');
  assert.equal(s07Audit.allLoaded, true, 'All 8 S07 3D hardware thumbnails MUST load cleanly');

  // Verify selecting non-essential item still gets rejected functionally
  for (const id of ['sensor', 'esp32', 'mosfet', 'psu', 'pump', 'hose', 'rgb-lamp']) {
    await page.click(`[data-inv-id="${id}"]`);
  }
  await page.click('#btn-validate-s07');
  assert.equal(await page.locator('#goto-s08-btn').isDisabled(), true);
  await page.click('[data-inv-id="rgb-lamp"]'); // unselect non-essential
  await page.click('#btn-validate-s07');
  assert.equal(await page.locator('#goto-s08-btn').isDisabled(), false);

  fitMatrix.push({ step: 'S07', ...(await measureViewportFit(page, `S07 ${tag}`)) });
  if (captureAfter) await page.screenshot({ path: path.join(afterDir, `s07_${tag}.png`) });
  await page.click('#goto-s08-btn');

  // S08 Installation: 6 loaded 3D studio hardware thumbnails in component tray
  seenCues.push(await page.getAttribute('#app', 'data-vo-cue-id'));
  assert.equal(seenCues.at(-1), 'DUB-S08');
  const s08Audit = await page.evaluate(async () => {
    const imgs = Array.from(document.querySelectorAll('#s08-component-tray img.hw-comp-thumb'));
    await Promise.all(imgs.map((im) => im.decode().catch(() => {})));
    return { count: imgs.length, allLoaded: imgs.every((im) => im.complete && im.naturalWidth >= 400) };
  });
  assert.equal(s08Audit.count, 6, 'S08 component tray MUST render 6 3D studio hardware thumbnails');
  assert.equal(s08Audit.allLoaded, true, 'All 6 S08 3D hardware thumbnails MUST load cleanly');
  fitMatrix.push({ step: 'S08', ...(await measureViewportFit(page, `S08 ${tag}`)) });
  if (captureAfter) await page.screenshot({ path: path.join(afterDir, `s08_${tag}.png`) });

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

  // S09 Wiring Station
  seenCues.push(await page.getAttribute('#app', 'data-vo-cue-id'));
  assert.equal(seenCues.at(-1), 'DUB-S09');
  for (const [a, b] of CANONICAL_WIRES) {
    await page.locator(`.wb-pin[data-terminal="${a}"]`).click();
    await page.locator(`.wb-pin[data-terminal="${b}"]`).click();
  }
  await page.click('#btn-validate-s09');
  fitMatrix.push({ step: 'S09', ...(await measureViewportFit(page, `S09 ${tag}`)) });
  if (captureAfter) await page.screenshot({ path: path.join(afterDir, `s09_${tag}.png`) });
  await page.click('#goto-s10-btn');

  // S10 Hardware Testing
  seenCues.push(await page.getAttribute('#app', 'data-vo-cue-id'));
  assert.equal(seenCues.at(-1), 'DUB-S10');
  await page.click('#btn-prep-dry-s10');
  await page.click('#btn-cal-dry');
  await page.click('#btn-s10-driver-pump');
  await page.click('#btn-s10-adv-10m');
  await page.click('#btn-s10-adv-10m');
  await page.click('#btn-s10-driver-pump');
  await page.click('#btn-cal-wet');
  await page.click('#btn-apply-cal');
  await page.click('#btn-complete-m2');
  fitMatrix.push({ step: 'S10', ...(await measureViewportFit(page, `S10 ${tag}`)) });
  if (captureAfter) await page.screenshot({ path: path.join(afterDir, `s10_${tag}.png`) });
  await page.click('#goto-s11-btn');

  // S11 Network Configuration
  seenCues.push(await page.getAttribute('#app', 'data-vo-cue-id'));
  assert.equal(seenCues.at(-1), 'DUB-S11');
  await page.fill('#s11-device-id', 'bed-a');
  await page.selectOption('#s11-network-select', 'Greenhouse-Lab');
  await page.fill('#s11-broker-url', 'mqtt://lab-broker');
  await page.fill('#s11-interval-sec', '2');
  await page.click('#btn-s11-connect');
  fitMatrix.push({ step: 'S11', ...(await measureViewportFit(page, `S11 ${tag}`)) });
  if (captureAfter) await page.screenshot({ path: path.join(afterDir, `s11_${tag}.png`) });
  await page.click('#goto-s12-btn');

  // S12 MQTT Communication
  seenCues.push(await page.getAttribute('#app', 'data-vo-cue-id'));
  assert.equal(seenCues.at(-1), 'DUB-S12');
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
  fitMatrix.push({ step: 'S12', ...(await measureViewportFit(page, `S12 ${tag}`)) });
  if (captureAfter) await page.screenshot({ path: path.join(afterDir, `s12_${tag}.png`) });
  await page.click('#goto-s13-btn');

  // S13 Dashboard Builder
  seenCues.push(await page.getAttribute('#app', 'data-vo-cue-id'));
  assert.equal(seenCues.at(-1), 'DUB-S13');
  for (const w of ['moisture', 'pump', 'connection', 'timestamp']) {
    await page.click(`[data-dash-widget="${w}"]`);
  }
  await page.fill('#s13-dash-broker', 'mqtt://lab-broker');
  await page.fill('#s13-dash-sub-topic', 'greenhouse/bed-a/telemetry');
  await page.click('#btn-s13-connect-dash');
  await page.click('#btn-s13-adv-4s');
  await page.click('#btn-complete-m3');
  fitMatrix.push({ step: 'S13_PASSED', ...(await measureViewportFit(page, `S13 Passed ${tag}`)) });
  if (captureAfter) await page.screenshot({ path: path.join(afterDir, `s13_passed_${tag}.png`) });

  assert.equal(errors.length, 0, `Errors on ${tag}: ${errors.join(' | ')}`);
  assert.equal(externalRequests.length, 0, `External requests on ${tag}: ${externalRequests.join(', ')}`);

  await ctx.close();
  return { viewport: tag, stepsChecked: fitMatrix.length, zeroVerticalOverflow: true, zeroHorizontalOverflow: true, seenCuesCount: seenCues.length };
}

async function run() {
  await withPreviewAndBrowser(async ({ server, browser, envInfo }) => {
    const desktopResults = [];
    desktopResults.push(await runFullStudentJourney(browser, server.url, { width: 1366, height: 768 }, { captureAfter: true }));
    desktopResults.push(await runFullStudentJourney(browser, server.url, { width: 1280, height: 720 }, { captureAfter: false }));
    desktopResults.push(await runFullStudentJourney(browser, server.url, { width: 1920, height: 1080 }, { captureAfter: false }));

    // Mobile 360x800 zero horizontal overflow check on S00, S02 Materi, S03 Lobby
    const ctxMob = await browser.newContext({
      viewport: { width: 360, height: 800 },
      hasTouch: true,
      isMobile: true,
    });
    const mobPage = await ctxMob.newPage();
    await mobPage.goto(server.url, { waitUntil: 'networkidle' });
    await measureViewportFit(mobPage, 'S00 Mobile 360', { enforceZeroVertical: false });
    await mobPage.tap('#open-lab-btn');
    await mobPage.fill('#student-name-input', 'Siswa HP CP05-R1');
    await mobPage.tap('#s01-submit-btn');
    await measureViewportFit(mobPage, 'S02-M1 Mobile 360', { enforceZeroVertical: false });
    await mobPage.screenshot({ path: path.join(afterDir, 's02_m1_mobile_360x800.png'), fullPage: true });
    for (let i = 0; i < 17; i += 1) await mobPage.tap('#s02-materi-next');
    await mobPage.tap('#s02-accept-btn');
    await mobPage.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'LOBBY_READY', { timeout: 8000 });
    await measureViewportFit(mobPage, 'S03 Lobby Mobile 360', { enforceZeroVertical: false });
    await ctxMob.close();

    console.log(
      JSON.stringify(
        {
          status: 'PASS',
          checkpoint: 'CP05-R1',
          envInfo,
          desktopResults,
          mobile360ZeroHorizontalOverflow: true,
          afterScreenshotsDir: afterDir,
        },
        null,
        2
      )
    );
  });
}

run().catch((err) => {
  console.error('CP05-R1 E2E FAILED:', err);
  process.exit(1);
});
