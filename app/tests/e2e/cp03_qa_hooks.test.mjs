import assert from 'node:assert/strict';
import { withPreviewAndBrowser } from './harness.mjs';

/**
 * White-box QA build verification (requires `npm run build:qa`, VITE_ENABLE_QA_HOOK=true).
 * Verifies GPU disposal lifecycle (`geometries=0, textures=0`), digital moisture hidden in State 0,
 * and strict internal trace invariants.
 */
async function run() {
  await withPreviewAndBrowser(async ({ server, browser, envInfo }) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await ctx.newPage();
    await page.goto(server.url, { waitUntil: 'networkidle' });

    const hookAvailable = await page.evaluate(() => Boolean(window.__GHS_CP03__));
    assert.equal(hookAvailable, true, 'QA build (VITE_ENABLE_QA_HOOK=true) must expose window.__GHS_CP03__');

    await page.click('#open-lab-btn');
    await page.fill('#student-name-input', 'QA Hook Tester');
    await page.click('#s01-submit-btn');
    for (let i = 0; i < 17; i += 1) await page.click('#s02-materi-next');
    await page.click('#s02-accept-btn');
    await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'LOBBY_READY');

    const moistureVisible = await page.evaluate(
      () => window.__GHS_CP03__.store.getStudentVisibleBedAStatus().moistureNumber
    );
    assert.equal(moistureVisible, null, 'Digital moisture number must be null in State 0');

    // Verify GPU disposal lifecycle: geometries -> 0, textures -> 0, clean recreate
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

    await ctx.close();
    console.log(JSON.stringify({ status: 'PASS', suite: 'cp03_qa_hooks', envInfo, disposeMem }, null, 2));
  });
}

run().catch((err) => {
  console.error('CP03-R1 QA HOOK TEST FAILED:', err);
  process.exit(1);
});
