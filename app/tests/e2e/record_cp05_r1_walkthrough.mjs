import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { launchPortableChromium, resolveEvidenceDir } from './harness.mjs';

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
  const { evidenceDir: outDir } = resolveEvidenceDir('../evidence/checkpoints/CP05-R1');
  const videoTmpDir = path.join(outDir, 'video_tmp');
  fs.rmSync(videoTmpDir, { recursive: true, force: true });
  fs.mkdirSync(videoTmpDir, { recursive: true });

  const standalonePath = path.resolve(process.cwd(), '../Smart_Greenhouse_IoT_Premium_Offline.html');
  const targetUrl = pathToFileURL(fs.existsSync(standalonePath) ? standalonePath : path.resolve(process.cwd(), 'dist/index.html')).href;

  const { browser } = await launchPortableChromium();
  try {
    const ctx = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      recordVideo: { dir: videoTmpDir, size: { width: 1280, height: 720 } },
    });
    const page = await ctx.newPage();

    // S00 Full-Bleed Cover -> S01 -> S02 MAT-01..MAT-18 (pause on MAT-01, MAT-06, MAT-13 interactive hysteresis, MAT-18)
    await page.goto(targetUrl, { waitUntil: 'load' });
    await page.waitForTimeout(1200);
    await page.click('#open-lab-btn');
    await page.waitForTimeout(500);
    await page.fill('#student-name-input', 'Siswa Walkthrough CP05-R1');
    await page.waitForTimeout(450);
    await page.click('#s01-submit-btn');
    await page.waitForTimeout(900);

    for (let p = 1; p <= 18; p += 1) {
      if (p === 1 || p === 6 || p === 10 || p === 18) await page.waitForTimeout(650);
      if (p === 13) {
        await page.waitForTimeout(500);
        await page.locator('#s02-mini-sim .mini-sim-toggle').click();
        await page.waitForTimeout(500);
      }
      if (p < 18) {
        await page.click('#s02-materi-next');
        await page.waitForTimeout(160);
      }
    }
    await page.click('#s02-accept-btn');

    // S03 Lobby -> Smooth Door Entry -> Explore
    await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'LOBBY_READY', { timeout: 8000 });
    await page.waitForTimeout(900);
    await page.click('#greenhouse-start');
    await page.waitForFunction(() => document.getElementById('app').dataset.s03Phase === 'EXPLORE', { timeout: 8000 });
    await page.waitForTimeout(700);
    await page.click('.zone-btn[data-zone="bedA"]');
    await page.waitForTimeout(300);
    await page.click('.zone-btn[data-zone="tank"]');
    await page.waitForTimeout(300);
    await page.click('.zone-btn[data-zone="pumpStation"]');
    await page.waitForTimeout(400);
    await page.click('#goto-s04-btn');

    // S04 Manual Practice -> S05 Report
    await page.waitForTimeout(800);
    await page.click('#btn-inspect-media');
    await page.waitForTimeout(350);
    await page.click('#btn-toggle-pump');
    await page.waitForTimeout(550);
    await page.click('#btn-adv-10m');
    await page.waitForTimeout(450);
    await page.click('#btn-toggle-pump');
    await page.waitForTimeout(350);
    await page.click('#btn-scenario-away');
    await page.waitForTimeout(450);
    await page.click('#btn-scenario-forgot');
    await page.waitForTimeout(500);
    await page.click('#goto-s05-btn');
    await page.waitForTimeout(600);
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
    await page.waitForTimeout(600);
    await page.click('#goto-s06-btn');

    // M2: S06 -> S07 -> S08 -> S09 -> S10
    await page.waitForTimeout(500);
    await page.click('#ipo-slot-input');
    await page.click('[data-ipo-card="capacitive-sensor"]');
    await page.click('#ipo-slot-process');
    await page.click('[data-ipo-card="esp32-mcu"]');
    await page.click('#ipo-slot-output');
    await page.click('[data-ipo-card="mosfet-pump-actuator"]');
    await page.click('#btn-validate-s06');
    await page.click('#goto-s07-btn');
    await page.waitForTimeout(550);

    for (const id of ['sensor', 'esp32', 'mosfet', 'psu', 'pump', 'hose']) {
      await page.click(`[data-inv-id="${id}"]`);
    }
    await page.click('#btn-validate-s07');
    await page.click('#goto-s08-btn');
    await page.waitForTimeout(650);

    const placements = [
      ['sensor', 'root-zone-bed-a'],
      ['esp32', 'control-box-mcu'],
      ['mosfet', 'control-box-driver'],
      ['psu', 'control-box-psu'],
      ['pump', 'pump-bay-bed-a'],
      ['hose', 'hose-target-bed-a'],
    ];
    for (const [comp, zone] of placements) {
      await page.click(`[data-hw-comp="${comp}"]`);
      await page.click(`[data-snap-zone="${zone}"]`);
    }
    await page.click('#btn-validate-s08');
    await page.click('#goto-s09-btn');
    await page.waitForTimeout(650);

    for (const [from, to] of CANONICAL_WIRES) {
      await page.click(`.wb-pin[data-terminal="${from}"]`);
      await page.click(`.wb-pin[data-terminal="${to}"]`);
    }
    await page.click('#btn-validate-s09');
    await page.waitForTimeout(600);
    await page.click('#goto-s10-btn');
    await page.waitForTimeout(600);

    await page.click('#btn-prep-dry-s10');
    await page.click('#btn-cal-dry');
    await page.click('#btn-s10-refill');
    await page.click('#btn-s10-driver-pump');
    await page.click('#btn-s10-adv-10m');
    await page.click('#btn-s10-adv-10m');
    await page.click('#btn-s10-driver-pump');
    await page.click('#btn-cal-wet');
    await page.click('#btn-apply-cal');
    await page.click('#btn-complete-m2');
    await page.waitForTimeout(600);
    await page.click('#goto-s11-btn');

    // M3: S11 -> S12 -> S13
    await page.waitForTimeout(500);
    await page.fill('#s11-device-id', 'bed-a');
    await page.selectOption('#s11-network-select', 'Greenhouse-Lab');
    await page.fill('#s11-broker-url', 'mqtt://lab-broker');
    await page.fill('#s11-interval-sec', '2');
    await page.click('#btn-s11-connect');
    await page.click('#goto-s12-btn');
    await page.waitForTimeout(600);

    await page.fill('#s12-pub-topic', 'greenhouse/bed-a/telemetry');
    await page.click('#btn-s12-set-pub');
    await page.fill('#s12-sub-topic', 'greenhouse/bed-a/telemetry');
    await page.click('#btn-s12-set-sub');
    await page.click('#btn-s12-adv-4s');
    await page.waitForTimeout(550);
    await page.click('#btn-s12-wrong-topic');
    await page.click('#btn-s12-adv-4s');
    await page.waitForTimeout(500);
    await page.fill('#s12-sub-topic', 'greenhouse/bed-a/telemetry');
    await page.click('#btn-s12-set-sub');
    await page.click('#btn-s12-adv-4s');
    await page.waitForTimeout(550);
    await page.click('#goto-s13-btn');
    await page.waitForTimeout(600);

    for (const wid of ['moisture', 'pump', 'connection', 'timestamp']) {
      await page.click(`[data-dash-widget="${wid}"]`);
    }
    await page.fill('#s13-dash-broker', 'mqtt://lab-broker');
    await page.fill('#s13-dash-sub-topic', 'greenhouse/bed-a/telemetry');
    await page.click('#btn-s13-connect-dash');
    await page.click('#btn-s13-adv-4s');
    await page.click('#btn-complete-m3');
    await page.waitForTimeout(1200);

    const video = page.video();
    await ctx.close();
    const rawWebm = await video.path();
    const outWebm = path.join(outDir, 'CP05-R1_walkthrough_S00_S13.webm');
    const outMp4 = path.join(outDir, 'CP05-R1_walkthrough_S00_S13.mp4');
    fs.copyFileSync(rawWebm, outWebm);

    let mp4Created = false;
    try {
      execFileSync(
        'ffmpeg',
        ['-y', '-i', outWebm, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-crf', '26', outMp4],
        { stdio: 'pipe' }
      );
      mp4Created = fs.existsSync(outMp4);
    } catch {
      mp4Created = false;
    }

    fs.rmSync(videoTmpDir, { recursive: true, force: true });
    console.log(
      JSON.stringify(
        {
          status: 'RECORDED',
          sourceUrl: targetUrl,
          webmPath: outWebm,
          webmBytes: fs.statSync(outWebm).size,
          mp4Path: mp4Created ? outMp4 : null,
          mp4Bytes: mp4Created ? fs.statSync(outMp4).size : 0,
        },
        null,
        2
      )
    );
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error('WALKTHROUGH RECORDING FAILED:', err);
  process.exit(1);
});
