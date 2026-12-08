import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const REPORT_SHOTS_DIR = path.resolve('../CHECKPOINT_REPORTS/screenshots');
fs.mkdirSync(REPORT_SHOTS_DIR, { recursive: true });

function startPreviewServer() {
  return new Promise((resolve, reject) => {
    const proc = spawn('npx', ['--no-install', 'vite', 'preview', '--host', '127.0.0.1', '--port', '4173'], {
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let output = '';
    const timer = setTimeout(() => {
      proc.kill('SIGKILL');
      reject(new Error(`Timeout starting vite preview. Output: ${output}`));
    }, 10000);

    proc.stdout.on('data', (chunk) => {
      output += chunk.toString();
      if (output.includes('4173')) {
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

  const url = 'http://127.0.0.1:4173/';
  const errors = [];

  try {
    // 1. Desktop 1280x720 + keyboard Enter from BUKA LAB
    const desktopCtx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await desktopCtx.newPage();
    page.on('pageerror', (e) => errors.push(`desktop pageerror: ${e.message}`));

    await page.goto(url, { waitUntil: 'networkidle' });
    const initialFocusedId = await page.evaluate(() => document.activeElement?.id);
    assert.equal(initialFocusedId, 'open-lab-btn', 'Fokus awal harus di tombol BUKA LAB');

    await page.screenshot({ path: path.join(REPORT_SHOTS_DIR, 'cp02_s01_desktop.png') });

    // Keyboard Enter -> masuk S02 Lobby
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.getElementById('app').dataset.stage === 'LOBBY_READY', null, {
      timeout: 8000,
    });

    // Wait a brief moment for first 3D frame
    await page.waitForTimeout(300);

    const desktopLobbyInfo = await page.evaluate(() => {
      const app = document.getElementById('app');
      const canvas = document.querySelector('.greenhouse-canvas');
      const diorama = document.getElementById('diorama-viewport').getBoundingClientRect();
      const startBtn = document.getElementById('greenhouse-start').getBoundingClientRect();
      return {
        stage: app.dataset.stage,
        renderMode: app.dataset.renderMode,
        hasCanvas: Boolean(canvas && canvas.width > 0 && canvas.height > 0),
        startBelowDiorama: startBtn.top >= diorama.bottom - 2,
        startSize: { w: startBtn.width, h: startBtn.height },
        noHorizontalScroll: document.documentElement.scrollWidth <= window.innerWidth,
      };
    });

    assert.equal(desktopLobbyInfo.stage, 'LOBBY_READY');
    assert.equal(desktopLobbyInfo.renderMode, '3d');
    assert.equal(desktopLobbyInfo.hasCanvas, true, 'Canvas WebGL 3D harus ter-render');
    assert.equal(desktopLobbyInfo.startBelowDiorama, true, 'Tombol START harus berada di bawah diorama');
    assert.ok(desktopLobbyInfo.startSize.h >= 48 && desktopLobbyInfo.startSize.w >= 152);
    assert.equal(desktopLobbyInfo.noHorizontalScroll, true);

    await page.screenshot({ path: path.join(REPORT_SHOTS_DIR, 'cp02_s02_lobby_desktop.png') });

    // Rapid double click on START must trigger only 1 entry
    await page.dblclick('#greenhouse-start');
    const entryCount = await page.evaluate(() => window.__GHS_PILOT__.store.state.entryCount);
    assert.equal(entryCount, 1, 'Double click START harus idempoten (entryCount = 1)');
    await desktopCtx.close();

    // 2. Mobile 360x800 + touch tap
    const mobileCtx = await browser.newContext({
      viewport: { width: 360, height: 800 },
      hasTouch: true,
      isMobile: true,
    });
    const mPage = await mobileCtx.newPage();
    mPage.on('pageerror', (e) => errors.push(`mobile pageerror: ${e.message}`));

    await mPage.goto(url, { waitUntil: 'networkidle' });
    const mobileCoverCheck = await mPage.evaluate(() => {
      const h1 = document.getElementById('cover-title');
      const btn = document.getElementById('open-lab-btn').getBoundingClientRect();
      return {
        h1Visible: getComputedStyle(h1).display !== 'none' && h1.getBoundingClientRect().height > 0,
        btnHeight: btn.height,
        noHorizontalScroll: document.documentElement.scrollWidth <= window.innerWidth,
      };
    });
    assert.equal(mobileCoverCheck.h1Visible, true, 'Judul HTML harus tampil di mobile');
    assert.ok(mobileCoverCheck.btnHeight >= 48);
    assert.equal(mobileCoverCheck.noHorizontalScroll, true, 'Sampul mobile 360px bebas gulir horizontal');

    await mPage.screenshot({ path: path.join(REPORT_SHOTS_DIR, 'cp02_s01_mobile_360.png') });

    await mPage.tap('#open-lab-btn');
    await mPage.waitForFunction(() => document.getElementById('app').dataset.stage === 'LOBBY_READY', null, {
      timeout: 8000,
    });
    await mPage.waitForTimeout(300);

    const mobileLobbyCheck = await mPage.evaluate(() => {
      const diorama = document.getElementById('diorama-viewport').getBoundingClientRect();
      const start = document.getElementById('greenhouse-start').getBoundingClientRect();
      return {
        renderMode: document.getElementById('app').dataset.renderMode,
        startBelowDiorama: start.top >= diorama.bottom - 2,
        startHeight: start.height,
        noHorizontalScroll: document.documentElement.scrollWidth <= window.innerWidth,
      };
    });
    assert.equal(mobileLobbyCheck.startBelowDiorama, true);
    assert.ok(mobileLobbyCheck.startHeight >= 48);
    assert.equal(mobileLobbyCheck.noHorizontalScroll, true, 'Lobi mobile 360px bebas gulir horizontal');

    await mPage.screenshot({ path: path.join(REPORT_SHOTS_DIR, 'cp02_s02_lobby_mobile_360.png') });
    await mobileCtx.close();

    // 3. WebGL unavailable simulation -> must fall back cleanly to 2D without hanging
    const noGlCtx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const noGlPage = await noGlCtx.newPage();
    await noGlPage.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    await noGlPage.goto(url, { waitUntil: 'networkidle' });
    await noGlPage.click('#open-lab-btn');
    await noGlPage.waitForFunction(() => document.getElementById('app').dataset.stage === 'LOBBY_READY', null, {
      timeout: 5000,
    });
    const noGlState = await noGlPage.evaluate(() => ({
      renderMode: document.getElementById('app').dataset.renderMode,
      fallbackVisible: !document.getElementById('fallback-2d-layer').hidden,
      startDisabled: document.getElementById('greenhouse-start').disabled,
    }));
    assert.equal(noGlState.renderMode, '2d');
    assert.equal(noGlState.fallbackVisible, true);
    assert.equal(noGlState.startDisabled, false);
    await noGlCtx.close();

    assert.equal(errors.length, 0, `Page errors ditemukan: ${errors.join('; ')}`);
    console.log('CP02 E2E PASS: desktop 1280x720, mobile 360x800, keyboard Enter, touch tap, double-click guard, dan fallback WebGL-off.');
  } finally {
    await browser.close();
    server.kill('SIGTERM');
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
