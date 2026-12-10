import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const EVIDENCE_SHOTS_DIR = path.resolve('../evidence/checkpoints/CP03/screenshots');
fs.mkdirSync(EVIDENCE_SHOTS_DIR, { recursive: true });

const TEST_PORT = process.env.TEST_PORT || '4174';

function startPreviewServer() {
  return new Promise((resolve, reject) => {
    const proc = spawn('npx', ['--no-install', 'vite', 'preview', '--host', '127.0.0.1', '--port', TEST_PORT], {
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let output = '';
    const timer = setTimeout(() => {
      proc.kill('SIGKILL');
      reject(new Error(`Timeout starting vite preview. Output: ${output}`));
    }, 10000);

    proc.stdout.on('data', (chunk) => {
      output += chunk.toString();
      if (output.includes(TEST_PORT)) {
        clearTimeout(timer);
        resolve(proc);
      }
    });
    proc.stderr.on('data', (chunk) => {
      output += chunk.toString();
    });
  });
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
  const server = await startPreviewServer();
  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
  });

  const url = `http://127.0.0.1:${TEST_PORT}/`;
  const errors = [];
  const externalRequests = [];
  const bgmRequestsWhenMuted = [];
  const metrics = {};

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

  try {
    // =========================================================================
    // 1. Desktop 1366x768 (Primary School Laptop Spec — Bab XVII §17.1)
    //    Covers QA01, QA02, QA03, QA04, QA05, QA06, QA07, QA38, QA40, QA41, QA46, QA48
    // =========================================================================
    const ctx1366 = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await ctx1366.newPage();
    attachGuards(page, 'desktop-1366');

    await page.goto(url, { waitUntil: 'networkidle' });
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S00');
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'open-lab-btn');

    const coverImg = await page.evaluate(() => {
      const img = document.querySelector('.hero-visual-img');
      return { complete: img.complete, w: img.naturalWidth, h: img.naturalHeight };
    });
    assert.equal(coverImg.complete, true);
    assert.equal(coverImg.w, 1920);
    assert.equal(coverImg.h, 1080);
    await assertNoHorizontalOverflow(page, 'S00 1366');
    await page.screenshot({ path: path.join(EVIDENCE_SHOTS_DIR, 's00_cover.png') });

    // QA01 + QA46: Keyboard Enter from S00 -> S01
    await page.keyboard.press('Enter');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S01');
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'student-name-input');

    // QA02: Reject invalid short identity
    await page.fill('#student-name-input', 'A');
    await page.click('#s01-submit-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S01');
    assert.equal(await page.isVisible('#identity-error'), true);
    await page.screenshot({ path: path.join(EVIDENCE_SHOTS_DIR, 's01_identity.png') });

    // QA02: Accept valid identity via Enter -> S02
    await page.fill('#student-name-input', 'Raka Pratama (XII-A)');
    await page.keyboard.press('Enter');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S02');
    await page.screenshot({ path: path.join(EVIDENCE_SHOTS_DIR, 's02_briefing.png') });

    // QA03 & QA04: S02 -> S03 Lobby (Option D State 0 Conventional)
    await page.click('#s02-accept-btn');
    await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'LOBBY_READY', {
      timeout: 8000,
    });
    await page.waitForTimeout(250);

    const state0Audit = await page.evaluate(() => {
      const s = window.__GHS_CP03__.store.state;
      const stageRect = document.getElementById('diorama-viewport').getBoundingClientRect();
      const startRect = document.getElementById('greenhouse-start').getBoundingClientRect();
      const canvas = document.querySelector('#webgl-mount canvas');
      return {
        worldState: s.worldState,
        hardwareInstalled: s.hardware.installed,
        dashboardActive: s.dashboard.active,
        sensorInstalled: s.bedA.sensor.installed,
        moistureVisible: window.__GHS_CP03__.store.getStudentVisibleBedAStatus().moistureNumber,
        startBelowStage: startRect.top >= stageRect.bottom - 2,
        startHeight: startRect.height,
        hasCanvas: Boolean(canvas && canvas.width > 100),
      };
    });
    assert.equal(state0Audit.worldState, 0);
    assert.equal(state0Audit.hardwareInstalled, false);
    assert.equal(state0Audit.dashboardActive, false);
    assert.equal(state0Audit.sensorInstalled, false);
    assert.equal(state0Audit.moistureVisible, null);
    assert.equal(state0Audit.startBelowStage, true, 'START button must sit strictly below 3D diorama');
    assert.ok(state0Audit.startHeight >= 48);
    assert.equal(state0Audit.hasCanvas, true);
    await assertNoHorizontalOverflow(page, 'S03 Lobby 1366');
    await page.screenshot({ path: path.join(EVIDENCE_SHOTS_DIR, 's03_lobby_option_d.png') });

    // Double-click START idempotency + Door-Open Warp crossing check
    await page.click('#greenhouse-start');
    await page.click('#greenhouse-start', { force: true }).catch(() => {});
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(EVIDENCE_SHOTS_DIR, 's03_warp_crossing.png') });

    await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'EXPLORE', {
      timeout: 8000,
    });
    await page.waitForTimeout(150);

    const warpReport = await page.evaluate(() => {
      const trace = window.__GHS_CP03__.entryTrace;
      const crossed = trace.filter((f) => f.z <= 0);
      const bad = crossed.filter((f) => f.doorDeg < 80);
      return {
        entryCount: window.__GHS_CP03__.store.state.entryCount,
        totalFrames: trace.length,
        crossedCount: crossed.length,
        badCount: bad.length,
        minDoorDegAtCrossing: crossed.length ? Math.min(...crossed.map((f) => f.doorDeg)) : 0,
        actualEntryMs: window.__GHS_CP03__.store.state.actualEntryMs,
      };
    });
    assert.equal(warpReport.entryCount, 1, 'Double-clicking START must trigger entry only once');
    assert.ok(warpReport.totalFrames >= 6);
    assert.ok(warpReport.crossedCount > 0);
    assert.equal(warpReport.badCount, 0, 'Door must be >= 80 deg before camera crosses z=0');
    metrics.warpReport = warpReport;

    await assertHotspotsDisjoint(page, 'S03 Explore 1366');
    await page.screenshot({ path: path.join(EVIDENCE_SHOTS_DIR, 's03_state0_explore.png') });

    // Inspect all 3 State-0 zones before S04 unlocks
    assert.equal(await page.isDisabled('#goto-s04-btn'), true);
    await page.click('.hotspot-pin[data-zone="bedA"]');
    await page.click('.hotspot-pin[data-zone="tank"]');
    assert.equal(await page.isDisabled('#goto-s04-btn'), true);
    await page.click('.hotspot-pin[data-zone="pumpStation"]');
    assert.equal(await page.isDisabled('#goto-s04-btn'), false);
    await page.click('#goto-s04-btn');

    // QA05, QA06, QA07: S04 Manual Irrigation Core Simulation
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S04');
    await assertNoHorizontalOverflow(page, 'S04 1366');

    const initialVisualText = await page.textContent('#s04-soil-visual');
    assert.equal(/\d/.test(initialVisualText), false, 'State 0 must NEVER display digital moisture numbers');
    assert.match(initialVisualText, /Kering/);

    await page.click('#btn-inspect-media');
    await page.click('#btn-toggle-pump'); // Pump ON
    const afterOn = await page.evaluate(() => ({
      pumpOn: window.__GHS_CP03__.store.state.bedA.pump.on,
      isFlowing: window.__GHS_CP03__.store.state.bedA.irrigation.isFlowing,
      sceneFlowing: window.__GHS_CP03__.getScene().isFlowing,
    }));
    assert.equal(afterOn.pumpOn, true);
    assert.equal(afterOn.isFlowing, true);
    assert.equal(afterOn.sceneFlowing, true);

    await page.click('#btn-adv-10m'); // +10 min while pump ON -> moist soil!
    await page.waitForTimeout(200);
    const moistText = await page.textContent('#s04-soil-visual');
    assert.equal(/\d/.test(moistText), false, 'Moisture must still be visual/qualitative only in State 0');
    assert.match(moistText, /Lembap Cukup/);
    await page.screenshot({ path: path.join(EVIDENCE_SHOTS_DIR, 's04_manual_sim.png') });

    // Pump OFF -> stops flow immediately
    await page.click('#btn-toggle-pump');
    const afterOff = await page.evaluate(() => ({
      pumpOn: window.__GHS_CP03__.store.state.bedA.pump.on,
      isFlowing: window.__GHS_CP03__.store.state.bedA.irrigation.isFlowing,
      sceneFlowing: window.__GHS_CP03__.getScene().isFlowing,
    }));
    assert.equal(afterOff.pumpOn, false);
    assert.equal(afterOff.isFlowing, false);
    assert.equal(afterOff.sceneFlowing, false);

    // QA07: Pause freezes clock & prevents advancing
    await page.click('#btn-pause-clock');
    const pausedSec = await page.evaluate(() => window.__GHS_CP03__.store.state.clock.nowSec);
    await page.click('#btn-adv-10m');
    const stillPausedSec = await page.evaluate(() => window.__GHS_CP03__.store.state.clock.nowSec);
    assert.equal(stillPausedSec, pausedSec, 'Paused clock must not advance on +10 Menit');
    await page.click('#btn-pause-clock'); // Unpause

    // Two mandatory failure scenarios
    await page.click('#btn-scenario-away');
    assert.match(await page.textContent('#s04-soil-visual'), /Kering/);
    await page.click('#btn-scenario-forgot');
    assert.match(await page.textContent('#s04-soil-visual'), /Terlalu Basah/);

    assert.equal(await page.isDisabled('#goto-s05-btn'), false);
    await page.click('#goto-s05-btn');

    // S05 Problem Identification + QA38 REVIEW_REQUIRED
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S05');
    await page.click('#submit-s05-btn');
    assert.equal(await page.isVisible('#s05-error'), true, 'Empty S05 report must be rejected');

    await page.fill(
      '#obs-notes-input',
      'Saat sakelar manual OFF dan petugas pergi 4 jam, media Bed A menjadi kering. Saat pompa lupa dimatikan 45 menit, media terlalu basah.'
    );
    const checkboxes = page.locator('#weakness-checkboxes input[type="checkbox"]');
    await checkboxes.nth(0).check();
    await checkboxes.nth(3).check();
    await page.fill(
      '#proposal-input',
      'Perlu sensor kelembapan media, ESP32, dan driver pompa untuk menyiram otomatis sesuai ambang batas.'
    );
    await page.click('#submit-s05-btn');

    assert.equal(await page.isVisible('#s05-complete-box'), true);
    const scoreSummary = await page.textContent('#s05-score-summary');
    assert.match(scoreSummary, /4\/4/);
    assert.match(scoreSummary, /REVIEW_REQUIRED/);
    await page.screenshot({ path: path.join(EVIDENCE_SHOTS_DIR, 's05_problem_report.png') });

    // Journal modal + Focus Trap + Focus Restoration (GHS-REV-002 / QA46)
    await page.focus('#dock-journal-btn');
    await page.keyboard.press('Enter');
    assert.equal(await page.isVisible('#modal-backdrop'), true);
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'modal-close-btn');
    const journalBody = await page.textContent('#modal-body');
    assert.match(journalBody, /REVIEW_REQUIRED/);
    assert.match(journalBody, /simulasi/i);

    // Tab & Shift+Tab must remain trapped inside modal-card
    await page.keyboard.press('Tab');
    assert.equal(
      await page.evaluate(() => document.getElementById('modal-backdrop').contains(document.activeElement)),
      true,
      'Tab focus must stay inside modal'
    );
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'modal-close-btn', 'Tab must wrap cyclically');
    await page.keyboard.press('Shift+Tab');
    assert.equal(
      await page.evaluate(() => document.getElementById('modal-footer').contains(document.activeElement)),
      true,
      'Shift+Tab from first button must wrap to last footer button'
    );

    // Escape closes modal AND restores focus to #dock-journal-btn
    await page.keyboard.press('Escape');
    assert.equal(await page.isVisible('#modal-backdrop'), false);
    assert.equal(
      await page.evaluate(() => document.activeElement?.id),
      'dock-journal-btn',
      'Focus must return to trigger button after Escape'
    );

    // Backdrop click closes modal AND restores focus to #dock-map-btn
    await page.click('#dock-map-btn');
    assert.equal(await page.isVisible('#modal-backdrop'), true);
    await page.mouse.click(8, 8);
    assert.equal(await page.isVisible('#modal-backdrop'), false);
    assert.equal(
      await page.evaluate(() => document.activeElement?.id),
      'dock-map-btn',
      'Focus must return to trigger button after backdrop click'
    );

    // GHS-REV-003: GPU dispose -> recreate memory lifecycle check
    const disposeMem = await page.evaluate(() => {
      const sc = window.__GHS_CP03__.getScene();
      const before = { ...sc.renderer.info.memory };
      sc.dispose();
      const after = { ...sc.renderer.info.memory };
      const rebuilt = window.__GHS_CP03__.recreateScene();
      return { before, after, rebuiltOk: Boolean(rebuilt && !rebuilt.disposed) };
    });
    assert.ok(disposeMem.before.geometries > 0 && disposeMem.before.textures > 0);
    assert.equal(disposeMem.after.geometries, 0, 'All GPU geometries must be disposed');
    assert.equal(disposeMem.after.textures, 0, 'All GPU textures must be disposed');
    assert.equal(disposeMem.rebuiltOk, true);
    metrics.gpuDisposal = disposeMem;

    // QA40: Reload & Resume local session
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S00');
    assert.equal(await page.isVisible('#resume-session-btn'), true);
    await page.click('#resume-session-btn');
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S05');
    assert.match(await page.textContent('#meta-student'), /Raka Pratama/);

    // QA41: Reset Session with confirmation modal leaves zero residual data
    await page.click('#dock-reset-btn');
    assert.equal(await page.isVisible('#modal-backdrop'), true);
    await page.click('#modal-footer .btn-primary'); // "Ya, Reset Bersih"
    assert.equal(await page.getAttribute('#app', 'data-scene'), 'S00');
    assert.equal(await page.isVisible('#resume-session-btn'), false);
    const afterReset = await page.evaluate(() => ({
      storage: localStorage.getItem('ghs_smart_greenhouse_session_v1'),
      identity: window.__GHS_CP03__.store.state.journal.studentIdentity,
      entries: window.__GHS_CP03__.store.state.journal.entries.length,
    }));
    assert.equal(afterReset.storage, null);
    assert.equal(afterReset.identity, '');
    assert.equal(afterReset.entries, 0);

    // =========================================================================
    // 1B. GHS-REV-001 Stored DOM XSS Regression + GHS-REV-005 Corrupted Snapshot UI
    // =========================================================================
    const xssPayload = `<img src=x onerror="window.__XSS_PWNED__=true"> & "'Raka'" <script>window.__XSS_PWNED__=true</script>`;
    await page.click('#open-lab-btn');
    await page.fill('#student-name-input', xssPayload);
    await page.click('#s01-submit-btn');
    await page.click('#s02-accept-btn');
    await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'LOBBY_READY');

    // Open Engineering Journal with XSS payload in studentIdentity & journal entry
    await page.click('#dock-journal-btn');
    assert.equal(await page.isVisible('#modal-backdrop'), true);
    const xssCheck1 = await page.evaluate(() => ({
      pwned: Boolean(window.__XSS_PWNED__),
      injectedTags: document.querySelectorAll('#modal-body img, #modal-body script, #modal-body svg').length,
      titleText: document.getElementById('modal-title').textContent,
      bodyText: document.getElementById('modal-body').textContent,
    }));
    assert.equal(xssCheck1.pwned, false, 'Stored XSS must NEVER execute');
    assert.equal(xssCheck1.injectedTags, 0, 'HTML tags must NEVER be parsed inside modal-body');
    assert.match(xssCheck1.titleText, /<img src=x/);
    assert.match(xssCheck1.bodyText, /<img src=x/);
    await page.keyboard.press('Escape');

    // Reload -> Resume -> Re-open Journal to confirm stored XSS remains neutralized after localStorage reload
    await page.reload({ waitUntil: 'networkidle' });
    await page.click('#resume-session-btn');
    await page.waitForFunction(() => document.getElementById('app').dataset.scene === 'S03');
    await page.click('#dock-journal-btn');
    const xssCheck2 = await page.evaluate(() => ({
      pwned: Boolean(window.__XSS_PWNED__),
      injectedTags: document.querySelectorAll('#modal-body img, #modal-body script, #modal-body svg').length,
    }));
    assert.equal(xssCheck2.pwned, false);
    assert.equal(xssCheck2.injectedTags, 0);
    await page.keyboard.press('Escape');

    // Corrupted localStorage snapshot recovery notice (GHS-REV-005)
    await page.evaluate(() => {
      localStorage.setItem('ghs_smart_greenhouse_session_v1', JSON.stringify({ schemaVersion: 999, hacked: true }));
    });
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.isVisible('#resume-session-btn'), false);
    assert.equal(await page.isVisible('#corrupt-session-notice'), true);
    await page.click('#clear-corrupt-btn');
    assert.equal(await page.isVisible('#corrupt-session-notice'), false);
    assert.equal(await page.evaluate(() => localStorage.getItem('ghs_smart_greenhouse_session_v1')), null);
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'open-lab-btn');

    await ctx1366.close();

    // =========================================================================
    // 2. Desktop 1920x1080 Full HD Layout Verification (Bab XVII §17.1)
    // =========================================================================
    const ctx1920 = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    const fhdPage = await ctx1920.newPage();
    attachGuards(fhdPage, 'desktop-1920');
    await fhdPage.goto(url, { waitUntil: 'networkidle' });
    await fhdPage.click('#open-lab-btn');
    await fhdPage.fill('#student-name-input', 'FHD Tester');
    await fhdPage.click('#s01-submit-btn');
    await fhdPage.click('#s02-accept-btn');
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
    await rmPage.click('#s02-accept-btn');
    await rmPage.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'LOBBY_READY');
    await rmPage.click('#greenhouse-start');
    await rmPage.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'EXPLORE');
    const rmCheck = await rmPage.evaluate(() => ({
      actualEntryMs: window.__GHS_CP03__.store.state.actualEntryMs,
      traceLen: window.__GHS_CP03__.entryTrace.length,
    }));
    assert.ok(rmCheck.actualEntryMs <= 350, `Reduced motion entry took ${rmCheck.actualEntryMs}ms > 350ms`);
    assert.equal(rmCheck.traceLen, 0);
    metrics.reducedMotionEntryMs = rmCheck.actualEntryMs;
    await ctxReduced.close();

    // =========================================================================
    // 4. WebGL-Off 2D Fallback (Option D WebP Masters)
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
    await noGlPage.click('#s02-accept-btn');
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
      return { complete: img.complete, naturalWidth: img.naturalWidth, src: img.getAttribute('src') };
    });
    assert.equal(img2dOk.complete, true);
    assert.ok(img2dOk.naturalWidth >= 1200);
    assert.match(img2dOk.src, /bg_bed_a_closeup_v00[12]\.webp/);
    await noGlPage.screenshot({ path: path.join(EVIDENCE_SHOTS_DIR, 's04_webgl_off_2d.png') });
    await ctxNoGl.close();

    // =========================================================================
    // 5. Mobile 360x800 Touch Layout & Tap Targets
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
    await mobPage.tap('#s02-accept-btn');
    await mobPage.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'LOBBY_READY');
    await assertNoHorizontalOverflow(mobPage, 'S03 Lobby Mobile 360');
    await mobPage.tap('#greenhouse-start');
    await mobPage.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'EXPLORE');
    await mobPage.waitForTimeout(200);
    await assertHotspotsDisjoint(mobPage, 'S03 Explore Mobile 360');
    await mobPage.tap('.zone-btn[data-zone="bedA"]');
    await mobPage.tap('.zone-btn[data-zone="tank"]');
    await mobPage.tap('.zone-btn[data-zone="pumpStation"]');
    await mobPage.tap('#goto-s04-btn');
    await assertNoHorizontalOverflow(mobPage, 'S04 Mobile 360');
    await mobPage.screenshot({ path: path.join(EVIDENCE_SHOTS_DIR, 's04_mobile_360.png'), fullPage: true });
    await ctxMob.close();

    // =========================================================================
    // 6. Final Offline & Runtime Error Gates (QA48)
    // =========================================================================
    assert.deepEqual(errors, [], `Runtime errors detected: ${errors.join('; ')}`);
    assert.deepEqual(externalRequests, [], `External network requests detected: ${externalRequests.join('; ')}`);
    assert.deepEqual(bgmRequestsWhenMuted, [], `BGM fetched while muted: ${bgmRequestsWhenMuted.join('; ')}`);

    console.log(
      JSON.stringify(
        {
          status: 'PASS',
          checkpoint: 'CP03',
          port: TEST_PORT,
          metrics,
          errorsCount: errors.length,
          externalRequestsCount: externalRequests.length,
          screenshotsDir: EVIDENCE_SHOTS_DIR,
        },
        null,
        2
      )
    );
  } finally {
    await browser.close();
    server.kill('SIGTERM');
  }
}

run().catch((err) => {
  console.error('CP03 E2E TEST FAILED:', err);
  process.exit(1);
});
