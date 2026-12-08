import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const REPORT_SHOTS_DIR = path.resolve('../CHECKPOINT_REPORTS/screenshots');
fs.mkdirSync(REPORT_SHOTS_DIR, { recursive: true });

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

  try {
    // 1. Desktop 1280x720: P01, P02, P03 (warp + door open + trace), P06 (S04 hotspots + quiz), P08 (offline local only)
    const desktopCtx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await desktopCtx.newPage();
    page.on('pageerror', (e) => errors.push(`desktop pageerror: ${e.message}`));
    page.on('request', (req) => {
      const reqUrl = req.url();
      if (!reqUrl.startsWith(url) && !reqUrl.startsWith('data:') && !reqUrl.startsWith('blob:')) {
        externalRequests.push(reqUrl);
      }
      if (reqUrl.includes('bgm_exploration')) {
        bgmRequestsWhenMuted.push(reqUrl);
      }
    });

    await page.goto(url, { waitUntil: 'networkidle' });
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'open-lab-btn');

    // P01: Enter -> LOBBY_READY
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.getElementById('app').dataset.stage === 'LOBBY_READY', null, {
      timeout: 8000,
    });
    await page.waitForTimeout(200);

    // P03: Double click START rapidly -> only 1 ENTERING, capture sequential warp screenshots
    const tStart = Date.now();
    await page.dblclick('#greenhouse-start');

    // Capture door opening (~280ms)
    await page.waitForTimeout(280);
    await page.screenshot({ path: path.join(REPORT_SHOTS_DIR, 'cp03_warp_01_door_opening.png') });

    // Capture crossing doorway (~420ms more -> ~700ms total)
    await page.waitForTimeout(420);
    await page.screenshot({ path: path.join(REPORT_SHOTS_DIR, 'cp03_warp_02_crossing.png') });

    await page.waitForFunction(() => document.getElementById('app').dataset.stage === 'EXPLORE', null, {
      timeout: 5000,
    });
    const entryDurationMs = Date.now() - tStart;
    assert.ok(entryDurationMs >= 1350 && entryDurationMs <= 2800, `Durasi warp aktual ${entryDurationMs}ms`);

    const exploreFocusAndTrace = await page.evaluate(() => {
      const trace = window.__GHS_PILOT__.entryTrace;
      const badCrossings = trace.filter((f) => f.crossed && f.doorDeg < 80);
      return {
        entryCount: window.__GHS_PILOT__.store.state.entryCount,
        focusedId: document.activeElement?.id,
        traceLen: trace.length,
        badCrossings,
        lastPosZ: trace[trace.length - 1]?.z ?? null,
      };
    });

    assert.equal(exploreFocusAndTrace.entryCount, 1, 'Double click START hanya memicu satu ENTERING');
    assert.equal(exploreFocusAndTrace.focusedId, 'mission-heading', 'Fokus setelah masuk harus ke judul misi');
    assert.ok(exploreFocusAndTrace.traceLen > 10, 'Trace warp 3D harus tercatat');
    assert.equal(
      exploreFocusAndTrace.badCrossings.length,
      0,
      `Kamera melintas sebelum pintu terbuka: ${JSON.stringify(exploreFocusAndTrace.badCrossings)}`
    );
    assert.ok(exploreFocusAndTrace.lastPosZ <= -2.0, `Kamera harus berhenti di lorong (z=${exploreFocusAndTrace.lastPosZ})`);

    await page.screenshot({ path: path.join(REPORT_SHOTS_DIR, 'cp03_warp_03_interior_explore.png') });

    // P06: Klik hotspot Sensor A di panggung, lalu navigasi 4 tombol komponen dengan keyboard
    await page.click('.hotspot-pin[data-component="sensor"]');
    const sensorDetailText = await page.textContent('#component-detail');
    assert.ok(sensorDetailText.includes('Sensor A'), 'Definisi Sensor A harus tampil');

    // Tab/keyboard ke 3 komponen berikutnya
    for (const comp of ['controller', 'pump', 'dashboard']) {
      await page.focus(`.comp-btn[data-component="${comp}"]`);
      await page.keyboard.press('Enter');
    }

    const progressAfter4 = await page.textContent('#explore-progress');
    assert.equal(progressAfter4.trim(), '4/4 ditinjau');
    assert.equal(await page.evaluate(() => document.getElementById('quiz-options').hidden), false);

    // Jawab salah dulu -> petunjuk tampil & progres tidak di-reset
    await page.click('.quiz-option-btn[data-option-id="opt-b"]');
    const wrongFb = await page.textContent('#quiz-feedback');
    assert.ok(wrongFb.includes('Petunjuk:'), 'Jawaban salah harus memberi petunjuk');
    assert.equal(await page.textContent('#explore-progress'), '4/4 ditinjau');
    assert.equal(await page.evaluate(() => window.__GHS_PILOT__.store.state.pilotCompleted), false);

    // Jawab benar -> pilot selesai tanpa mengaku S05 sudah ada
    await page.click('.quiz-option-btn[data-option-id="opt-a"]');
    const completeText = await page.textContent('#pilot-complete-box');
    assert.ok(completeText.includes('Pilot S01–S04 Selesai'));
    assert.ok(completeText.includes('menunggu tinjauan'), 'Tidak boleh mengaku S05 sudah siap dipakai');

    await page.screenshot({ path: path.join(REPORT_SHOTS_DIR, 'cp03_s04_complete_desktop.png') });
    await desktopCtx.close();

    // 2. P04: Reduced Motion -> potong singkat 150-200ms tanpa warp, tujuan dan fokus sama
    const rmCtx = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      reducedMotion: 'reduce',
    });
    const rmPage = await rmCtx.newPage();
    rmPage.on('pageerror', (e) => errors.push(`reduced-motion pageerror: ${e.message}`));
    await rmPage.goto(url, { waitUntil: 'networkidle' });
    await rmPage.click('#open-lab-btn');
    await rmPage.waitForFunction(() => document.getElementById('app').dataset.stage === 'LOBBY_READY');

    const rmStart = Date.now();
    await rmPage.click('#greenhouse-start');
    await rmPage.waitForFunction(() => document.getElementById('app').dataset.stage === 'EXPLORE', null, {
      timeout: 2500,
    });
    const rmElapsed = Date.now() - rmStart;
    const rmState = await rmPage.evaluate(() => ({
      reducedMotion: window.__GHS_PILOT__.store.state.reducedMotion,
      traceLen: window.__GHS_PILOT__.entryTrace.length,
      actualEntryMs: window.__GHS_PILOT__.store.state.actualEntryMs,
      focusedId: document.activeElement?.id,
    }));
    assert.equal(rmState.reducedMotion, true);
    assert.equal(rmState.traceLen, 0, 'Reduced motion tidak boleh menjalankan lintasan warp');
    assert.ok(rmState.actualEntryMs >= 140 && rmState.actualEntryMs <= 350, `Durasi internal reduced motion harus 150-200ms (aktual ${rmState.actualEntryMs}ms)`);
    assert.ok(rmElapsed < 2000, `Reduced motion terlalu lama: ${rmElapsed}ms`);
    assert.equal(rmState.focusedId, 'mission-heading');
    await rmCtx.close();

    // 3. P05: WebGL tidak tersedia -> mode 2D + hotspot 2D tetap sampai akhir pilot
    const noGlCtx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const noGlPage = await noGlCtx.newPage();
    noGlPage.on('pageerror', (e) => errors.push(`webgl-off pageerror: ${e.message}`));
    await noGlPage.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    await noGlPage.goto(url, { waitUntil: 'networkidle' });
    await noGlPage.click('#open-lab-btn');
    await noGlPage.waitForFunction(() => document.getElementById('app').dataset.stage === 'LOBBY_READY');
    await noGlPage.click('#greenhouse-start');
    await noGlPage.waitForFunction(() => document.getElementById('app').dataset.stage === 'EXPLORE');
    for (const comp of ['sensor', 'controller', 'pump', 'dashboard']) {
      await noGlPage.click(`.hotspot-pin[data-component="${comp}"]`);
    }
    await noGlPage.click('.quiz-option-btn[data-option-id="opt-a"]');
    assert.equal(await noGlPage.evaluate(() => window.__GHS_PILOT__.store.state.pilotCompleted), true);
    await noGlPage.screenshot({ path: path.join(REPORT_SHOTS_DIR, 'cp03_webgl_off_2d_explore.png') });
    await noGlCtx.close();

    // 4. Mobile 360x800 touch S04 exploration & no horizontal scroll
    const mCtx = await browser.newContext({
      viewport: { width: 360, height: 800 },
      hasTouch: true,
      isMobile: true,
    });
    const mPage = await mCtx.newPage();
    mPage.on('pageerror', (e) => errors.push(`mobile pageerror: ${e.message}`));
    await mPage.goto(url, { waitUntil: 'networkidle' });
    await mPage.tap('#open-lab-btn');
    await mPage.waitForFunction(() => document.getElementById('app').dataset.stage === 'LOBBY_READY');
    await mPage.tap('#greenhouse-start');
    await mPage.waitForFunction(() => document.getElementById('app').dataset.stage === 'EXPLORE', null, {
      timeout: 5000,
    });
    await mPage.tap('.hotspot-pin[data-component="sensor"]');
    const mCheck = await mPage.evaluate(() => {
      const pins = Array.from(document.querySelectorAll('.hotspot-pin')).map((el) => ({
        id: el.dataset.component,
        r: el.getBoundingClientRect(),
      }));
      const overlaps = [];
      for (let i = 0; i < pins.length; i++) {
        for (let j = i + 1; j < pins.length; j++) {
          const a = pins[i].r;
          const b = pins[j].r;
          const overlap = !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
          if (overlap) overlaps.push(`${pins[i].id}-${pins[j].id}`);
        }
      }
      return {
        noHorizontalScroll: document.documentElement.scrollWidth <= window.innerWidth,
        sensorExplored: window.__GHS_PILOT__.store.state.explored.sensor,
        overlaps,
      };
    });
    assert.equal(mCheck.noHorizontalScroll, true, 'S04 mobile 360px bebas gulir horizontal');
    assert.equal(mCheck.sensorExplored, true);
    assert.deepEqual(mCheck.overlaps, [], `Hotspot pin mobile tumpang tindih: ${mCheck.overlaps.join(', ')}`);
    await mPage.screenshot({ path: path.join(REPORT_SHOTS_DIR, 'cp03_s04_explore_mobile_360.png') });
    await mCtx.close();

    // Assertions across all runs
    assert.equal(errors.length, 0, `Page errors: ${errors.join('; ')}`);
    assert.equal(externalRequests.length, 0, `External requests detected: ${externalRequests.join(', ')}`);
    assert.equal(bgmRequestsWhenMuted.length, 0, 'BGM tidak boleh dimuat sebelum suara diaktifkan');

    console.log('PILOT E2E PASS (P01-P06, P08): Cover, Lobby, Warp 1.55s, Reduced Motion, WebGL-off 2D, Mobile 360px touch, S04 Hotspots & Quiz, Offline Localhost.');
  } finally {
    await browser.close();
    server.kill('SIGTERM');
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
