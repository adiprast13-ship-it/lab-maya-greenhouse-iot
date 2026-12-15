import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { AudioManager, isSafeDubbingSrc } from '../../src/audio/audioManager.js';
import {
  ALL_46_DUBBING_CUES,
  OWNER_DUBBING_MANIFEST,
  OWNER_DUBBING_TOTAL_CUES,
  getOwnerDubbingSummary,
} from '../../src/core/audio/ownerDubbingManifest.js';
import { VOICE_OVER_CUES } from '../../src/core/audio/voiceOverCatalog.js';
import { resolveCueIdFromFilename, runMasteringPipeline } from '../../scripts/process_owner_dubbing.mjs';

test('CP10 Catalog: All 46 cues match active subtitles 1:1, zero internal code leaks, and manifest integrity holds', () => {
  assert.equal(OWNER_DUBBING_TOTAL_CUES, 46);
  assert.equal(ALL_46_DUBBING_CUES.length, 46);

  const uniqueIds = new Set(ALL_46_DUBBING_CUES.map((c) => c.cueId));
  assert.equal(uniqueIds.size, 46, 'All 46 dubbing cue IDs must be unique');

  const activeCues = ALL_46_DUBBING_CUES.filter((c) => c.activeInRuntime);
  const lockedCues = ALL_46_DUBBING_CUES.filter((c) => !c.activeInRuntime);
  assert.equal(activeCues.length, 41, 'Active runtime covers 41 cues (S00-S22 + MAT-01..18)');
  assert.equal(lockedCues.length, 5, 'Locked CP11/CP12 cues cover 5 cues (S23-S27)');

  // Verify every active cue subtitle matches VOICE_OVER_CUES verbatim & contains no internal CP code leak
  const runtimeById = new Map(Object.values(VOICE_OVER_CUES).map((c) => [c.cueId, c]));
  for (const cue of activeCues) {
    const rt = runtimeById.get(cue.cueId);
    assert.ok(rt, `Active cue ${cue.cueId} must exist in VOICE_OVER_CUES`);
    assert.equal(cue.text, rt.subtitle, `Spoken script for ${cue.cueId} must match on-screen subtitle verbatim`);
    assert.ok(!/\bCP\d{2}\b/.test(cue.text), `Spoken script for ${cue.cueId} must not read internal checkpoint codes aloud`);
  }

  const summary = getOwnerDubbingSummary();
  assert.equal(summary.totalCues, 46);
  assert.equal(summary.recordedCount, Object.keys(OWNER_DUBBING_MANIFEST.cues).length);
  assert.equal(summary.recordedCount, 46, 'CP10 mastered manifest must contain all 46 cues');
  assert.equal(summary.status, 'OWNER_DUBBING_COMPLETE');

  const dubDir = path.resolve(process.cwd(), 'public', 'assets', 'audio', 'dubbing');
  for (const cue of ALL_46_DUBBING_CUES) {
    const entry = OWNER_DUBBING_MANIFEST.cues[cue.cueId];
    assert.ok(entry, `Manifest entry missing for ${cue.cueId}`);
    assert.equal(isSafeDubbingSrc(entry.src), true, `Unsafe src for ${cue.cueId}`);
    assert.ok(entry.durationSec >= 3 && entry.durationSec <= 25, `Duration outlier for ${cue.cueId}: ${entry.durationSec}`);
    assert.ok(entry.maxVolumeDb <= -0.5, `Clipping detected in ${cue.cueId}: ${entry.maxVolumeDb} dB`);
    const diskPath = path.join(dubDir, `${cue.cueId}.mp3`);
    if (fs.existsSync(diskPath)) {
      assert.equal(fs.statSync(diskPath).size, entry.bytes, `Byte mismatch for ${cue.cueId}`);
    }
  }
});

test('CP10 AudioManager: 3 independent channel volumes, 30% ambience ducking, zero overlap on scene change & safe src guard', () => {
  // Strict source URL whitelist (blocks XSS, remote URLs, path traversal)
  assert.equal(isSafeDubbingSrc('./assets/audio/dubbing/DUB-S00.mp3'), true);
  assert.equal(isSafeDubbingSrc('data:audio/mpeg;base64,SUQzAw=='), true);
  assert.equal(isSafeDubbingSrc('https://evil.example/a.mp3'), false);
  assert.equal(isSafeDubbingSrc('../secret.mp3'), false);
  assert.equal(isSafeDubbingSrc('javascript:alert(1)'), false);

  // Mock Audio & window.GHS_OWNER_DUBBING cleanly in Node test scope
  const createdAudios = [];
  const prevAudio = globalThis.Audio;
  const prevWindow = globalThis.window;

  class MockAudio {
    constructor(src) {
      this.src = src;
      this.volume = 1;
      this.currentTime = 0;
      this.paused = true;
      this.loop = false;
      this.onplaying = null;
      this.onended = null;
      this.onerror = null;
      createdAudios.push(this);
    }
    play() {
      this.paused = false;
      if (this.onplaying) this.onplaying();
      return Promise.resolve();
    }
    pause() {
      this.paused = true;
    }
  }

  globalThis.Audio = MockAudio;
  globalThis.window = {
    GHS_OWNER_DUBBING: {
      records: {
        'DUB-S00': { src: './assets/audio/dubbing/DUB-S00.mp3', volume: 0.9, durationSec: 6.4 },
        'DUB-S01': { src: 'data:audio/mpeg;base64,SUQzAw==', volume: 1.0, durationSec: 5.2 },
        'DUB-EVIL': { src: 'https://cdn.evil.test/fake.mp3', volume: 1.0 },
      },
    },
  };

  try {
    const mgr = new AudioManager();
    mgr.setMuted(false);
    mgr.setChannelVolumes({ voVolume: 0.8, sfxVolume: 0.5, ambienceVolume: 0.2 });
    mgr.toggleBgm(true);
    assert.ok(mgr.bgmAudio, 'Ambience channel initialized when unmuted');
    assert.equal(mgr.bgmAudio.volume, 0.2, 'Ambience plays at full channel volume when idle');

    // Auto-play on scene change when Owner recording exists + ambience ducks to 30%
    mgr.setSceneCue('DUB-S00');
    assert.equal(mgr.narrating, true);
    assert.ok(Math.abs(mgr.voAudio.volume - 0.72) < 1e-6, 'VO channel multiplies voVolume * entryGain (0.8 * 0.9 = 0.72)');
    assert.equal(mgr.bgmAudio.volume, 0.06, 'Ambience ducks to 30% (0.2 * 0.3 = 0.06) during VO');
    const firstVo = mgr.voAudio;

    // Switching scene MUST immediately stop previous VO (zero overlap!) and start new cue cleanly
    mgr.setSceneCue('DUB-S01');
    assert.equal(firstVo.paused, true, 'Previous VO stopped immediately on scene change');
    assert.equal(mgr.narrating, true);
    assert.equal(mgr.voAudio.src, 'data:audio/mpeg;base64,SUQzAw==');

    // Stopping/ending VO restores ambience smoothly
    mgr.skipVO();
    assert.equal(mgr.narrating, false);
    assert.equal(mgr.bgmAudio.volume, 0.2, 'Ambience restored cleanly after skipVO');

    // Unsafe external URL is strictly rejected (falls back to PENDING_OWNER_RECORDING)
    const badRes = mgr.replayVO('DUB-EVIL');
    assert.equal(badRes.played, false);
    assert.equal(badRes.status, 'PENDING_OWNER_RECORDING');

    // Unrecorded unknown cue never fakes playback
    const missingRes = mgr.replayVO('DUB-NONEXISTENT');
    assert.equal(missingRes.played, false);
    assert.equal(missingRes.status, 'PENDING_OWNER_RECORDING');

    mgr.dispose();
  } finally {
    globalThis.Audio = prevAudio;
    globalThis.window = prevWindow;
  }
});

test('CP10 Mastering Pipeline: resolves flexible filenames & runs real FFmpeg conservative chain with 0 clipping in isolated /tmp', () => {
  // Filename resolution cases
  assert.equal(resolveCueIdFromFilename('DUB-S00.m4a'), 'DUB-S00');
  assert.equal(resolveCueIdFromFilename('03_DUB-MAT-01.wav'), 'DUB-MAT-01');
  assert.equal(resolveCueIdFromFilename('MAT-13_ok.m4a'), 'DUB-MAT-13');
  assert.equal(resolveCueIdFromFilename('21_S03_LOBBY_final.wav'), 'DUB-S03-LOBBY');
  assert.equal(resolveCueIdFromFilename('S22.mp3'), 'DUB-S22');
  assert.equal(resolveCueIdFromFilename('catatan_rapat.m4a'), null);
  assert.equal(resolveCueIdFromFilename('DUB-S00.txt'), null);

  // Isolated /tmp test run (NEVER mutates workspace owner_voice_recordings or app/public/assets)
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'ghs-cp10-master-'));
  const inDir = path.join(tmpRoot, 'in');
  const outDir = path.join(tmpRoot, 'out');
  const repPath = path.join(tmpRoot, 'report.json');
  fs.mkdirSync(inDir, { recursive: true });

  try {
    // Empty inbox must honestly report BLOCKED_PENDING_OWNER_RECORDING (0/46)
    const emptyReport = runMasteringPipeline({
      inputDir: inDir,
      outputDir: outDir,
      reportPath: repPath,
      writeManifest: false,
      writeReport: true,
    });
    assert.equal(emptyReport.status, 'BLOCKED_PENDING_OWNER_RECORDING');
    assert.equal(emptyReport.recordedCount, 0);
    assert.equal(emptyReport.missingCount, 46);

    // Generate temporary synthetic 440Hz test tone WAV (strictly temp test signal, NOT voice/TTS)
    const sampleWav = path.join(inDir, '01_DUB-S00.wav');
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-hide_banner',
        '-loglevel',
        'error',
        '-f',
        'lavfi',
        '-i',
        'sine=frequency=440:duration=1.6',
        '-ac',
        '1',
        '-ar',
        '48000',
        sampleWav,
      ],
      { stdio: 'pipe' }
    );

    const masteredReport = runMasteringPipeline({
      inputDir: inDir,
      outputDir: outDir,
      reportPath: repPath,
      writeManifest: false,
      writeReport: true,
    });

    assert.equal(masteredReport.status, 'PARTIAL_OWNER_RECORDING');
    assert.equal(masteredReport.recordedCount, 1);
    assert.equal(masteredReport.missingCount, 45);
    assert.equal(masteredReport.clippingFailures, 0, 'Mastered MP3 must have zero digital clipping');
    assert.equal(masteredReport.processedDetails.length, 1);
    const detail = masteredReport.processedDetails[0];
    assert.equal(detail.cueId, 'DUB-S00');
    assert.equal(detail.outputFilename, 'DUB-S00.mp3');
    assert.ok(detail.durationSec > 0.5 && detail.durationSec <= 2.5);
    assert.ok(detail.bytes > 2000);
    assert.ok(detail.maxVolumeDb !== null && detail.maxVolumeDb <= -0.5, `Expected safe peak <= -0.5 dB, got ${detail.maxVolumeDb}`);
    assert.ok(fs.existsSync(path.join(outDir, 'DUB-S00.mp3')));
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});
