import assert from 'node:assert/strict';
import net from 'node:net';
import path from 'node:path';
import { assertPortFree, resolveEvidenceDir, withPreviewAndBrowser } from './harness.mjs';

const { screenshotsDir } = resolveEvidenceDir('../evidence/checkpoints/CP03-R1');

async function completeS02Materi(page, { tap = false } = {}) {
  for (let i = 0; i < 17; i += 1) {
    if (tap) await page.tap('#s02-materi-next');
    else await page.click('#s02-materi-next');
  }
  if (tap) await page.tap('#s02-accept-btn');
  else await page.click('#s02-accept-btn');
}

async function assertNoHorizontalOverflow(page, label) {
  const { sw, iw } = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    iw: window.innerWidth,
  }));
  assert.ok(sw <= iw + 1, `${label}: horizontal overflow detected (${sw} > ${iw})`);
}

async function assertHotspotsDisjoint(page, label) {
  const boxes = await page.evaluate(() =>
    Array.from(document.querySelectorAll('#s03-hotspot-overlay .hotspot-pin')).map((el) => {
      const r = el.getBoundingClientRect();
      return { zone: el.dataset.zone, left: r.left, right: r.right, top: r.top, bottom: r.bottom, height: r.height };
    })
  );
  assert.equal(boxes.length, 3, `${label}: expected 3 State-0 hotspot pins`);
  for (const b of boxes) {
    assert.ok(b.height >= 44, `${label}: hotspot ${b.zone} height ${b.height} < 44px`);
  }
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const b = boxes[j];
      const overlap = !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top);
      assert.equal(overlap, false, `${label}: hotspot overlap between ${a.zone} and ${b.zone}`);
    }
  }
}

async function run() {
  const errors = [];
  const externalRequests = [];
  const bgmRequestsWhenMuted = [];
  const metrics = {};

  await withPreviewAndBrowser(async ({ server, browser, envInfo }) => {
    const url = server.url;

    function attachGuards(page, tag) {
      page.on('pageerror', (e) => errors.push(`${tag} pageerror: ${e.message}`));
      page.on('response', (res) => {
        if (res.status() >= 400) {
          errors.push(`${tag} HTTP ${res.status()}: ${res.url()}`);
        }
      });
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(`${tag} console.error: ${msg.text()}`);
      });
      page.on('request', (req) => {
        const reqUrl = req.url();
        if (!reqUrl.startsWith(url) && !reqUrl.startsWith('data:') && !reqUrl.startsWith('blob:')) {
          externalRequests.push(`${tag}: ${reqUrl}`);
        }
        if (reqUrl.includes('bgm_exploration')) {
          bgmRequestsWhenMuted.push(`${tag}: ${reqUrl}`);
        }
      });
    }

    // =========================================================================
    // 1. Desktop 1366x768 — Full Production Build E2E + REG-001..005 + SUP-003/004 + XSS + Modal Focus
    // =========================================================================
    const ctx1366 = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await ctx1366.newPage();
    attachGuards(page, 'desktop-1366');

    await page.goto(url, { waitUntil: 'networkidle' });
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S00');
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'open-lab-btn');

    // GHS-SUP-003: Student production build MUST NOT expose mutable window.__GHS_CP03__ hook!
    const hasMutableHook = await page.evaluate(() => typeof window.__GHS_CP03__ !== 'undefined');
    assert.equal(hasMutableHook, false, 'Student production build MUST NOT expose window.__GHS_CP03__');
    metrics.productionMutableHookExposed = hasMutableHook;

    const coverImg = await page.evaluate(() => {
      const img = document.querySelector('.hero-visual-img');
      return { complete: img.complete, w: img.naturalWidth, h: img.naturalHeight };
    });
    assert.equal(coverImg.complete, true);
    assert.equal(coverImg.w, 1920);
    assert.equal(coverImg.h, 1080);
    await assertNoHorizontalOverflow(page, 'S00 1366');
    await page.screenshot({ path: path.join(screenshotsDir, 's00_cover.png') });

    // QA01 + QA46: Keyboard Enter from S00 -> S01
    await page.keyboard.press('Enter');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S01');
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'student-name-input');

    // QA02: Reject invalid short identity -> accept valid identity via Enter
    await page.fill('#student-name-input', 'A');
    await page.click('#s01-submit-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S01');
    assert.equal(await page.isVisible('#identity-error'), true);
    await page.fill('#student-name-input', 'Raka Pratama (XII-A)');
    await page.keyboard.press('Enter');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S02');

    // QA03 & QA04: S02 Materi (6 modules) -> S03 Lobby (Option D State 0 Conventional)
    await completeS02Materi(page);
    await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'LOBBY_READY', {
      timeout: 8000,
    });
    await page.waitForTimeout(200);

    const state0Audit = await page.evaluate(() => {
      const app = document.getElementById('app').dataset;
      const stageRect = document.getElementById('diorama-viewport').getBoundingClientRect();
      const startRect = document.getElementById('greenhouse-start').getBoundingClientRect();
      const canvas = document.querySelector('#webgl-mount canvas');
      return {
        worldState: app.worldState,
        hardwareInstalled: app.hardwareInstalled,
        dashboardActive: app.dashboardActive,
        sensorInstalled: app.sensorInstalled,
        startBelowStage: startRect.top >= stageRect.bottom - 2,
        startHeight: startRect.height,
        hasCanvas: Boolean(canvas && canvas.width > 100),
      };
    });
    assert.equal(state0Audit.worldState, '0');
    assert.equal(state0Audit.hardwareInstalled, 'false');
    assert.equal(state0Audit.dashboardActive, 'false');
    assert.equal(state0Audit.sensorInstalled, 'false');
    assert.equal(state0Audit.startBelowStage, true);
    assert.ok(state0Audit.startHeight >= 48);
    assert.equal(state0Audit.hasCanvas, true);
    await page.screenshot({ path: path.join(screenshotsDir, 's03_lobby_option_d.png') });

    // Double-click START idempotency + Door-Open Warp crossing check (via immutable telemetry attrs)
    await page.click('#greenhouse-start');
    await page.click('#greenhouse-start', { force: true }).catch(() => {});
    await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'EXPLORE', {
      timeout: 8000,
    });
    await page.waitForTimeout(150);

    const warpReport = await page.evaluate(() => {
      const d = document.getElementById('app').dataset;
      return {
        entryCount: Number(d.entryCount),
        totalFrames: Number(d.warpFrames),
        crossedCount: Number(d.doorCrossedCount),
        badCount: Number(d.doorBadCrossings),
        minDoorDegAtCrossing: Number(d.doorMinDeg),
        entryCameraSpanZ: Number(d.entryCameraSpanZ),
        entryMinRenderedZ: Number(d.entryMinRenderedZ),
        entryStageModeOk: d.entryStageModeOk === 'true',
        actualEntryMs: Number(d.actualEntryMs),
      };
    });
    assert.equal(warpReport.entryCount, 1);
    assert.ok(warpReport.totalFrames >= 6);
    assert.ok(warpReport.crossedCount > 0);
    assert.equal(warpReport.badCount, 0);
    assert.ok(warpReport.minDoorDegAtCrossing >= 80);
    assert.equal(warpReport.entryStageModeOk, true, '3D scene stageMode MUST switch to ENTERING during START transition');
    assert.ok(warpReport.entryCameraSpanZ >= 8, `Actual Three.js camera must glide from exterior through door into interior (spanZ=${warpReport.entryCameraSpanZ})`);
    assert.ok(warpReport.entryMinRenderedZ <= -1.8, `Actual Three.js camera must enter interior aisle (minZ=${warpReport.entryMinRenderedZ})`);
    metrics.warpReport = warpReport;

    await assertHotspotsDisjoint(page, 'S03 Explore 1366');
    assert.equal(await page.isDisabled('#goto-s04-btn'), true);
    await page.click('.hotspot-pin[data-zone="bedA"]');
    await page.click('.hotspot-pin[data-zone="tank"]');
    await page.click('.hotspot-pin[data-zone="pumpStation"]');
    assert.equal(await page.isDisabled('#goto-s04-btn'), false);
    await page.click('#goto-s04-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S04');

    // Verify ZERO digital moisture number in S04 DOM
    const initialVisualText = await page.textContent('#s04-soil-visual');
    assert.equal(/\d/.test(initialVisualText), false);
    assert.match(initialVisualText, /Kering/);

    // -------------------------------------------------------------------------
    // REG-001 (Browser): Fresh S04 -> Away -> Forgot -> S05 MUST remain LOCKED
    // -------------------------------------------------------------------------
    await page.click('#btn-scenario-away');
    assert.match(await page.textContent('#s04-soil-visual'), /Kering/);
    await page.click('#btn-scenario-forgot');
    assert.match(await page.textContent('#s04-soil-visual'), /Terlalu Basah/);
    assert.equal(await page.isDisabled('#goto-s05-btn'), true, 'REG-001: S05 must stay locked after Away->Forgot only');
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m1'), '2');
    await page.locator('#goto-s05-btn').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(screenshotsDir, 'reg001_scenarios_only_locked.png') });

    // Turning off scenario-started pump must NOT unlock S05
    await page.click('#btn-toggle-pump');
    assert.equal(await page.isDisabled('#goto-s05-btn'), true);

    // -------------------------------------------------------------------------
    // REG-002 (Browser): Reset -> Fresh S04 -> Forgot -> Away -> S05 MUST remain LOCKED
    // -------------------------------------------------------------------------
    await page.click('#btn-reset-sim');
    assert.equal(await page.getAttribute('#app', 'data-attempt-id'), '2');
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m1'), '0');
    await page.click('#btn-scenario-forgot');
    assert.match(await page.textContent('#s04-soil-visual'), /Terlalu Basah/);
    await page.click('#btn-scenario-away');
    assert.match(await page.textContent('#s04-soil-visual'), /Kering/);
    assert.equal(await page.isDisabled('#goto-s05-btn'), true, 'REG-002: S05 must stay locked after Forgot->Away only');
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m1'), '2');

    // -------------------------------------------------------------------------
    // REG-003 (Browser): Reset -> Inspect + ON + OFF without media change -> S05 LOCKED
    // -------------------------------------------------------------------------
    await page.click('#btn-reset-sim');
    await page.click('#btn-inspect-media');
    await page.click('#btn-toggle-pump'); // ON
    await page.click('#btn-toggle-pump'); // OFF immediately (no watering change)
    await page.click('#btn-scenario-away');
    await page.click('#btn-scenario-forgot');
    assert.equal(await page.isDisabled('#goto-s05-btn'), true, 'REG-003: S05 must stay locked without manual watering change');
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m1'), '3');

    // -------------------------------------------------------------------------
    // GHS-SUP-004 (Browser): Flow state consistency under Pause + Pump ON + Refill + Scenario while Paused
    // -------------------------------------------------------------------------
    await page.click('#btn-reset-sim');
    await page.click('#btn-pause-clock');
    assert.equal(await page.getAttribute('#app', 'data-clock-paused'), 'true');
    await page.click('#btn-toggle-pump'); // Pause -> Pump ON
    assert.equal(await page.getAttribute('#app', 'data-pump-on'), 'true');
    assert.equal(await page.getAttribute('#app', 'data-flow-active'), 'false');
    assert.equal(await page.getAttribute('#app', 'data-scene-flowing'), 'false');
    assert.equal(await page.getAttribute('#app', 'data-flow-reason'), 'PAUSED');

    await page.click('#btn-refill-tank'); // Pause -> Refill Tank
    assert.equal(await page.getAttribute('#app', 'data-flow-active'), 'false');
    assert.equal(await page.getAttribute('#app', 'data-scene-flowing'), 'false');

    const clockPausedBefore = await page.getAttribute('#app', 'data-clock-sec');
    await page.click('#btn-scenario-away'); // Scenario while paused -> blocked cleanly
    assert.equal(await page.isVisible('#s04-feedback'), true);
    assert.equal(await page.getAttribute('#app', 'data-clock-sec'), clockPausedBefore);

    await page.click('#btn-pause-clock'); // Resume with Pump ON -> immediately FLOWING!
    assert.equal(await page.getAttribute('#app', 'data-flow-active'), 'true');
    assert.equal(await page.getAttribute('#app', 'data-scene-flowing'), 'true');
    assert.equal(await page.getAttribute('#app', 'data-flow-reason'), 'FLOWING');

    // -------------------------------------------------------------------------
    // REG-004 (Browser): Real student manual practice + both scenarios -> 4/4 & S05 UNLOCKED
    // -------------------------------------------------------------------------
    await page.click('#btn-reset-sim');
    await page.click('#btn-inspect-media');
    await page.click('#btn-toggle-pump'); // ON
    assert.equal(await page.getAttribute('#app', 'data-flow-active'), 'true');
    await page.click('#btn-adv-10m'); // real manual watering changes media DRY -> MOIST
    const moistText = await page.textContent('#s04-soil-visual');
    assert.equal(/\d/.test(moistText), false);
    assert.match(moistText, /Lembap Cukup/);
    await page.screenshot({ path: path.join(screenshotsDir, 'reg004_manual_watering_active.png') });

    await page.click('#btn-toggle-pump'); // OFF
    assert.equal(await page.getAttribute('#app', 'data-flow-active'), 'false');
    assert.equal(await page.getAttribute('#app', 'data-scene-flowing'), 'false');

    await page.click('#btn-scenario-away');
    await page.click('#btn-scenario-forgot');
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m1'), '4');
    assert.equal(await page.isDisabled('#goto-s05-btn'), false, 'REG-004: S05 must unlock at 4/4');
    await page.locator('#goto-s05-btn').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(screenshotsDir, 'reg004_s05_unlocked.png') });

    // -------------------------------------------------------------------------
    // REG-005 + GHS-DELTA-001 (Browser): Reset Simulasi after passing clears active evidence/score & archives journal
    // -------------------------------------------------------------------------
    const attemptBeforeReset = Number(await page.getAttribute('#app', 'data-attempt-id'));
    await page.click('#btn-reset-sim');
    assert.equal(Number(await page.getAttribute('#app', 'data-attempt-id')), attemptBeforeReset + 1);
    assert.equal(await page.getAttribute('#app', 'data-auto-score-m1'), '0');
    assert.equal(await page.isDisabled('#goto-s05-btn'), true, 'REG-005: S05 must lock again after Reset Simulasi');
    await page.click('#dock-journal-btn');
    const resetJournalText = await page.textContent('#modal-body');
    assert.match(resetJournalText, /Arsip Percobaan #/);
    assert.match(resetJournalText, /arsip audit/i);
    await page.keyboard.press('Escape');

    // Complete REG-004 cleanly once more to verify S05 submission, modal focus trap, Resume, & Reset Sesi
    await page.click('#btn-inspect-media');
    await page.click('#btn-toggle-pump');
    await page.click('#btn-adv-10m');
    await page.click('#btn-toggle-pump');
    await page.click('#btn-scenario-away');
    await page.click('#btn-scenario-forgot');
    await page.click('#goto-s05-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S05');

    await page.click('#submit-s05-btn');
    assert.equal(await page.isVisible('#s05-error'), true);
    // Owner-approved zero-essay S05: verify ZERO <textarea> in S05 panel!
    assert.equal(await page.locator('#panel-s05-report textarea').count(), 0);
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
    assert.equal(await page.isVisible('#s05-complete-box'), true);
    const scoreSummary = await page.textContent('#s05-score-summary');
    assert.match(scoreSummary, /10\/10/);
    await page.screenshot({ path: path.join(screenshotsDir, 's05_problem_report.png') });

    // GHS-REV-002: Modal Focus Trap (Tab / Shift+Tab) & Focus Restoration (Escape + Backdrop)
    await page.focus('#dock-journal-btn');
    await page.keyboard.press('Enter');
    assert.equal(await page.isVisible('#modal-backdrop'), true);
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'modal-close-btn');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.getElementById('modal-backdrop').contains(document.activeElement)), true);
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'modal-close-btn');
    await page.keyboard.press('Shift+Tab');
    assert.equal(await page.evaluate(() => document.getElementById('modal-footer').contains(document.activeElement)), true);
    await page.keyboard.press('Escape');
    assert.equal(await page.isVisible('#modal-backdrop'), false);
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'dock-journal-btn');

    await page.click('#dock-map-btn');
    await page.mouse.click(8, 8);
    assert.equal(await page.isVisible('#modal-backdrop'), false);
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'dock-map-btn');

    // QA40: Save & Resume valid v3 snapshot
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S00');
    assert.equal(await page.isVisible('#resume-session-btn'), true);
    await page.click('#resume-session-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S05');
    assert.match(await page.textContent('#meta-student'), /Raka Pratama/);

    // QA41: Reset Sesi wipes localStorage, identity, and journal cleanly
    await page.click('#dock-reset-btn');
    await page.click('#modal-footer .btn-primary');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S00');
    assert.equal(await page.isVisible('#resume-session-btn'), false);
    assert.equal(await page.evaluate(() => localStorage.getItem('ghs_smart_greenhouse_session_v1')), null);

    // GHS-REV-001: Stored DOM XSS regression (live + after reload/resume)
    const xssPayload = `<img src=x onerror="window.__XSS_PWNED__=true"> & "'Raka'" <script>window.__XSS_PWNED__=true</script>`;
    await page.click('#open-lab-btn');
    await page.fill('#student-name-input', xssPayload);
    await page.click('#s01-submit-btn');
    await completeS02Materi(page);
    await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'LOBBY_READY');
    await page.click('#dock-journal-btn');
    const xssCheck1 = await page.evaluate(() => ({
      pwned: Boolean(window.__XSS_PWNED__),
      injectedTags: document.querySelectorAll('#modal-body img, #modal-body script, #modal-body svg').length,
      bodyText: document.getElementById('modal-body').textContent,
    }));
    assert.equal(xssCheck1.pwned, false);
    assert.equal(xssCheck1.injectedTags, 0);
    assert.match(xssCheck1.bodyText, /<img src=x/);
    await page.keyboard.press('Escape');

    await page.reload({ waitUntil: 'networkidle' });
    await page.click('#resume-session-btn');
    await page.click('#dock-journal-btn');
    const xssCheck2 = await page.evaluate(() => ({
      pwned: Boolean(window.__XSS_PWNED__),
      injectedTags: document.querySelectorAll('#modal-body img, #modal-body script, #modal-body svg').length,
    }));
    assert.equal(xssCheck2.pwned, false);
    assert.equal(xssCheck2.injectedTags, 0);
    await page.keyboard.press('Escape');

    // GHS-SUP-003: Invalid boolean ("false") in localStorage snapshot MUST be rejected via recovery notice!
    await page.evaluate(() => {
      const raw = JSON.parse(localStorage.getItem('ghs_smart_greenhouse_session_v1'));
      raw.clock.paused = 'false'; // invalid non-boolean string!
      localStorage.setItem('ghs_smart_greenhouse_session_v1', JSON.stringify(raw));
    });
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.isVisible('#resume-session-btn'), false, 'Invalid boolean snapshot must NOT allow resume');
    assert.equal(await page.isVisible('#corrupt-session-notice'), true);
    await page.click('#clear-corrupt-btn');
    assert.equal(await page.isVisible('#corrupt-session-notice'), false);
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'open-lab-btn');

    await ctx1366.close();

    // =========================================================================
    // 2. Desktop 1920x1080 Full HD
    // =========================================================================
    const ctx1920 = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    const fhdPage = await ctx1920.newPage();
    attachGuards(fhdPage, 'desktop-1920');
    await fhdPage.goto(url, { waitUntil: 'networkidle' });
    await fhdPage.click('#open-lab-btn');
    await fhdPage.fill('#student-name-input', 'FHD Tester');
    await fhdPage.click('#s01-submit-btn');
    await completeS02Materi(fhdPage);
    await fhdPage.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'LOBBY_READY');
    await assertNoHorizontalOverflow(fhdPage, 'S03 1920x1080');
    await ctx1920.close();

    // =========================================================================
    // 3. Reduced Motion (QA47)
    // =========================================================================
    const ctxReduced = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      reducedMotion: 'reduce',
    });
    const rmPage = await ctxReduced.newPage();
    attachGuards(rmPage, 'reduced-motion');
    await rmPage.goto(url, { waitUntil: 'networkidle' });
    await rmPage.click('#open-lab-btn');
    await rmPage.fill('#student-name-input', 'RM User');
    await rmPage.click('#s01-submit-btn');
    await completeS02Materi(rmPage);
    await rmPage.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'LOBBY_READY');
    await rmPage.click('#greenhouse-start');
    await rmPage.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'EXPLORE');
    const rmCheck = await rmPage.evaluate(() => ({
      actualEntryMs: Number(document.getElementById('app').dataset.actualEntryMs),
      traceLen: Number(document.getElementById('app').dataset.warpFrames),
    }));
    assert.ok(rmCheck.actualEntryMs <= 350, `Reduced motion entry took ${rmCheck.actualEntryMs}ms > 350ms`);
    assert.equal(rmCheck.traceLen, 0);
    metrics.reducedMotionEntryMs = rmCheck.actualEntryMs;
    await ctxReduced.close();

    // =========================================================================
    // 4. WebGL-Off 2D Fallback (Option D v002 WebP)
    // =========================================================================
    const ctxNoGl = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    await ctxNoGl.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    const noGlPage = await ctxNoGl.newPage();
    attachGuards(noGlPage, 'webgl-off');
    await noGlPage.goto(url, { waitUntil: 'networkidle' });
    await noGlPage.click('#open-lab-btn');
    await noGlPage.fill('#student-name-input', 'NoWebGL Student');
    await noGlPage.click('#s01-submit-btn');
    await completeS02Materi(noGlPage);
    await noGlPage.waitForFunction(() => document.getElementById('app').dataset.renderMode === '2d');
    await noGlPage.click('#greenhouse-start');
    await noGlPage.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'EXPLORE');
    await noGlPage.click('.zone-btn[data-zone="bedA"]');
    await noGlPage.click('.zone-btn[data-zone="tank"]');
    await noGlPage.click('.zone-btn[data-zone="pumpStation"]');
    await noGlPage.click('#goto-s04-btn');
    await noGlPage.click('#btn-toggle-pump');
    await noGlPage.click('#btn-adv-10m');
    await noGlPage.waitForTimeout(150);
    const img2dOk = await noGlPage.evaluate(() => {
      const img = document.getElementById('fallback-2d-img');
      return {
        complete: img.complete,
        naturalWidth: img.naturalWidth,
        src: img.getAttribute('src'),
        assetName: img.dataset.assetName || '',
      };
    });
    assert.equal(img2dOk.complete, true);
    assert.ok(img2dOk.naturalWidth >= 1200);
    assert.ok(
      img2dOk.assetName === 'bg_bed_a_closeup_v002.webp' || /bg_bed_a_closeup_v002\.webp/.test(img2dOk.src || ''),
      '2D fallback image must be bg_bed_a_closeup_v002.webp'
    );
    await noGlPage.screenshot({ path: path.join(screenshotsDir, 's04_webgl_off_2d.png') });
    await ctxNoGl.close();

    // =========================================================================
    // 5. Mobile 360x800 Touch
    // =========================================================================
    const ctxMob = await browser.newContext({
      viewport: { width: 360, height: 800 },
      hasTouch: true,
      isMobile: true,
    });
    const mobPage = await ctxMob.newPage();
    attachGuards(mobPage, 'mobile-360');
    await mobPage.goto(url, { waitUntil: 'networkidle' });
    await assertNoHorizontalOverflow(mobPage, 'S00 Mobile 360');
    await mobPage.tap('#open-lab-btn');
    await mobPage.fill('#student-name-input', 'Siswa HP');
    await mobPage.tap('#s01-submit-btn');
    await completeS02Materi(mobPage, { tap: true });
    await mobPage.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'LOBBY_READY');
    await assertNoHorizontalOverflow(mobPage, 'S03 Lobby Mobile 360');
    await mobPage.tap('#greenhouse-start');
    await mobPage.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'EXPLORE');
    await mobPage.waitForTimeout(150);
    await assertHotspotsDisjoint(mobPage, 'S03 Explore Mobile 360');
    await mobPage.tap('.zone-btn[data-zone="bedA"]');
    await mobPage.tap('.zone-btn[data-zone="tank"]');
    await mobPage.tap('.zone-btn[data-zone="pumpStation"]');
    await mobPage.tap('#goto-s04-btn');
    await assertNoHorizontalOverflow(mobPage, 'S04 Mobile 360');
    await mobPage.screenshot({ path: path.join(screenshotsDir, 's04_mobile_360.png'), fullPage: true });
    await ctxMob.close();

    // =========================================================================
    // 6. Offline & Zero Error Gate (QA48)
    // =========================================================================
    assert.deepEqual(errors, [], `Runtime errors detected: ${errors.join('; ')}`);
    assert.deepEqual(externalRequests, [], `External network requests detected: ${externalRequests.join('; ')}`);
    assert.deepEqual(bgmRequestsWhenMuted, [], `BGM fetched while muted: ${bgmRequestsWhenMuted.join('; ')}`);

    console.log(
      JSON.stringify(
        {
          status: 'PASS',
          checkpoint: 'CP03-R1',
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

  // =========================================================================
  // 7. GHS-SUP-002 Harness Resilience Checks (Strict Port + Browser-Fail Cleanup)
  // =========================================================================
  const probePort = Number(process.env.TEST_PORT || '4174') + 2;
  const blocker = net.createServer();
  await new Promise((resolve, reject) => {
    blocker.once('error', reject);
    blocker.listen(probePort, '127.0.0.1', resolve);
  });
  try {
    await assert.rejects(() => assertPortFree(probePort, '127.0.0.1'), /already in use/i);
  } finally {
    await new Promise((resolve) => blocker.close(resolve));
  }

  // Verify preview server is cleanly terminated when CHROME_EXECUTABLE fails to launch
  const prevExec = process.env.CHROME_EXECUTABLE;
  process.env.CHROME_EXECUTABLE = '/nonexistent/ghs_invalid_chromium_binary';
  try {
    await assert.rejects(
      () => withPreviewAndBrowser(async () => {}, { port: String(probePort) }),
      /CHROME_EXECUTABLE does not exist/i
    );
  } finally {
    if (prevExec === undefined) delete process.env.CHROME_EXECUTABLE;
    else process.env.CHROME_EXECUTABLE = prevExec;
  }
  // Port MUST be immediately free again after browser launch failure
  await assertPortFree(probePort, '127.0.0.1');
  console.log(JSON.stringify({ harnessResilience: 'PASS', strictPortCheck: true, browserFailCleanup: true }));
}

run().catch((err) => {
  console.error('CP03-R1 E2E TEST FAILED:', err);
  process.exit(1);
});
