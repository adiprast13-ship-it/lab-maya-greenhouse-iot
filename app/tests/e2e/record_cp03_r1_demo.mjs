import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { resolveEvidenceDir, withPreviewAndBrowser } from './harness.mjs';

/**
 * Records the mandatory CP03-R1 learning integrity walkthrough video (Mandate Section 10):
 * 1. Student tries bypassing manual practice with the two scenario buttons.
 * 2. S05 remains strictly locked (2/4).
 * 3. Student inspects media, turns manual pump ON, waters media (+10 min -> DRY -> MOIST), turns pump OFF.
 * 4. Evidence comes from real manual actions + scenarios (4/4).
 * 5. S05 unlocks and opens cleanly.
 * 6. Reset Simulasi clears active evidence (0/4, S05 locked) & archives prior attempt in Engineering Journal.
 */
async function run() {
  const { screenshotsDir } = resolveEvidenceDir('../evidence/checkpoints/CP03-R1');
  const videoTmpDir = path.join(screenshotsDir, '_video_tmp');
  fs.rmSync(videoTmpDir, { recursive: true, force: true });
  fs.mkdirSync(videoTmpDir, { recursive: true });

  await withPreviewAndBrowser(
    async ({ server, browser, envInfo }) => {
      const ctx = await browser.newContext({
        viewport: { width: 1280, height: 720 },
        recordVideo: { dir: videoTmpDir, size: { width: 1280, height: 720 } },
      });
      const page = await ctx.newPage();

      await page.goto(server.url, { waitUntil: 'networkidle' });
      await page.waitForTimeout(900);
      await page.click('#open-lab-btn');
      await page.fill('#student-name-input', 'Siswa Uji CP03-R1');
      await page.waitForTimeout(600);
      await page.click('#s01-submit-btn');
      await page.waitForTimeout(500);
      for (let i = 0; i < 5; i += 1) {
        await page.click('#s02-materi-next');
        await page.waitForTimeout(200);
      }
      await page.click('#s02-accept-btn');
      await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'LOBBY_READY');
      await page.waitForTimeout(900);
      await page.click('#greenhouse-start');
      await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'EXPLORE');
      await page.waitForTimeout(600);
      await page.click('.hotspot-pin[data-zone="bedA"]');
      await page.waitForTimeout(450);
      await page.click('.hotspot-pin[data-zone="tank"]');
      await page.waitForTimeout(450);
      await page.click('.hotspot-pin[data-zone="pumpStation"]');
      await page.waitForTimeout(550);
      await page.click('#goto-s04-btn');
      await page.waitForTimeout(900);

      // Step 1 & 2: Try bypassing manual practice using ONLY the 2 scenario buttons -> S05 stays LOCKED!
      await page.click('#btn-scenario-forgot');
      await page.waitForTimeout(1000);
      await page.click('#btn-scenario-away');
      await page.waitForTimeout(1100);
      assert.equal(await page.getAttribute('#app', 'data-auto-score-m1'), '2');
      assert.equal(await page.isDisabled('#goto-s05-btn'), true);
      await page.locator('#goto-s05-btn').scrollIntoViewIfNeeded();
      await page.waitForTimeout(1500);

      // Step 3 & 4: Perform genuine student manual practice (Inspect -> ON -> +10m media change -> OFF)
      await page.locator('#btn-inspect-media').scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      await page.click('#btn-inspect-media');
      await page.waitForTimeout(700);
      await page.click('#btn-toggle-pump'); // ON
      await page.waitForTimeout(1100);
      await page.click('#btn-adv-10m'); // real media change DRY -> MOIST
      await page.waitForTimeout(1400);
      await page.click('#btn-toggle-pump'); // OFF
      await page.waitForTimeout(900);

      // Step 5: Evidence complete (4/4) -> S05 UNLOCKS cleanly!
      assert.equal(await page.getAttribute('#app', 'data-auto-score-m1'), '4');
      assert.equal(await page.isDisabled('#goto-s05-btn'), false);
      await page.locator('#goto-s05-btn').scrollIntoViewIfNeeded();
      await page.waitForTimeout(1600);

      // Step 6: Reset Simulasi clears active evidence (0/4, S05 locked) & archives Attempt #1 in Engineering Journal
      await page.locator('#btn-reset-sim').scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      await page.click('#btn-reset-sim');
      await page.waitForTimeout(700);
      assert.equal(await page.getAttribute('#app', 'data-attempt-id'), '2');
      assert.equal(await page.getAttribute('#app', 'data-auto-score-m1'), '0');
      assert.equal(await page.isDisabled('#goto-s05-btn'), true);
      await page.locator('#goto-s05-btn').scrollIntoViewIfNeeded();
      await page.waitForTimeout(1300);

      // Open Engineering Journal to show Attempt #1 archived & preserved as audit trail
      await page.click('#dock-journal-btn');
      await page.waitForTimeout(1800);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);

      // Complete Attempt #2 cleanly and open S05 Problem Identification Report
      await page.locator('#btn-inspect-media').scrollIntoViewIfNeeded();
      await page.click('#btn-inspect-media');
      await page.click('#btn-toggle-pump');
      await page.click('#btn-adv-10m');
      await page.click('#btn-toggle-pump');
      await page.click('#btn-scenario-away');
      await page.click('#btn-scenario-forgot');
      assert.equal(await page.getAttribute('#app', 'data-auto-score-m1'), '4');
      assert.equal(await page.isDisabled('#goto-s05-btn'), false);
      await page.click('#goto-s05-btn');
      assert.equal(await page.getAttribute('#app', 'data-scene'), 'S05');
      await page.waitForTimeout(1600);

      const videoPath = await page.video().path();
      await ctx.close();

      const outMp4 = path.join(screenshotsDir, 'cp03_r1_walkthrough.mp4');

      // Transcode to H.264 MP4 locally using ffmpeg (Rp0) for universal macOS/QuickTime/browser playback
      execFileSync(
        'ffmpeg',
        ['-y', '-i', videoPath, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-crf', '24', outMp4],
        { stdio: 'ignore' }
      );
      fs.rmSync(videoTmpDir, { recursive: true, force: true });

      console.log(
        JSON.stringify(
          {
            status: 'PASS',
            envInfo,
            mp4: outMp4,
            mp4KB: Math.round(fs.statSync(outMp4).size / 1024),
          },
          null,
          2
        )
      );
    },
    { port: process.env.TEST_PORT || '4175' }
  );
}

run().catch((err) => {
  console.error('CP03-R1 DEMO RECORDING FAILED:', err);
  process.exit(1);
});
