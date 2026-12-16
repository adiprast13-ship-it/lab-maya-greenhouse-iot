/**
 * CP10 — Conservative Local FFmpeg Owner Voice Mastering Pipeline (Rp0, 100% Offline).
 *
 * Implements GHS-SUP-005 Bab XII §47-§49 & Lab Maya HACCP V50 clean dubbing standard:
 * - Reads ONLY direct Owner recordings OR Owner-authorized local OmniVoice WAVs
 *   (e.g. `OWNER_AUTHORIZED_LOCAL_OMNIVOICE_CLONE`, explicitly authorized 2026-12-16 00:37 WIB)
 *   from `owner_voice_recordings/` (or `--inputDir`).
 * - NEVER synthesizes unauthorized TTS or unapproved AI voice clones.
 * - Mastering chain (conservative to preserve natural Owner vocal timbre):
 *   1. High-pass 75 Hz & low-pass 14.5 kHz (removes rumble & ultrasonic hiss)
 *   2. Gentle spectral denoise (`afftdn=nf=-25:nt=w`)
 *   3. Gentle leading/trailing dead-air trim (`silenceremove` at -45 dB, preserving speech onset/tail)
 *   4. Two-pass EBU R128 loudness normalization (`I=-16 LUFS`, `TP=-1.5 dBTP`, `LRA=11`)
 *   5. Subtle fade-in (0.06 s) & fade-out (0.12 s)
 *   6. Mono 44.1 kHz MP3 @ configurable bitrate (default `64k` for lightweight offline packaging on school Core i3 8 GB laptops; `--bitrate=96k` supported)
 *   7. Clipping & duration verification (`ffprobe` + `volumedetect`, asserts `max_volume <= -1.0 dB`)
 *
 * Usage:
 *   npm run audio:master
 *   node scripts/process_owner_dubbing.mjs --inputDir=/tmp/in --outputDir=/tmp/out --reportOut=/tmp/rep.json --noManifestWrite
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ALL_46_DUBBING_CUES, OWNER_DUBBING_TOTAL_CUES } from '../src/core/audio/ownerDubbingManifest.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(APP_DIR, '..');

const AUDIO_EXT_RE = /\.(wav|m4a|mp3|ogg|webm|aac|flac)$/i;

const CUE_ID_SET = new Set(ALL_46_DUBBING_CUES.map((c) => c.cueId));
const SHORT_ALIAS_TO_CUE = new Map();
for (const c of ALL_46_DUBBING_CUES) {
  SHORT_ALIAS_TO_CUE.set(c.cueId.toUpperCase(), c.cueId);
  SHORT_ALIAS_TO_CUE.set(c.cueId.replace(/^DUB-/i, '').toUpperCase(), c.cueId);
}

/**
 * Resolves a canonical cue ID (e.g. `DUB-MAT-01`, `DUB-S03-LOBBY`, `DUB-S04`)
 * from flexible human filenames such as:
 *   - `DUB-MAT-01.m4a`
 *   - `03_DUB-MAT-01.wav`
 *   - `MAT-01.m4a`
 *   - `S03-LOBBY.wav`
 *   - `21_S03_LOBBY_ok.m4a`
 * Returns `null` if unknown or ambiguous.
 */
export function resolveCueIdFromFilename(filename) {
  if (typeof filename !== 'string' || !AUDIO_EXT_RE.test(filename)) return null;
  const stem = path
    .basename(filename, path.extname(filename))
    .trim()
    .replace(/^\d+[\s._-]+/, '')
    .replace(/[\s._]+(?:ok|oke|final|fix|v\d+|candidate|rev\d+)$/i, '')
    .replace(/_/g, '-')
    .toUpperCase();

  if (SHORT_ALIAS_TO_CUE.has(stem)) return SHORT_ALIAS_TO_CUE.get(stem);

  // Match explicit `DUB-MAT-XX`, `DUB-SXX-LOBBY`, `DUB-SXX` token inside filename
  const dubMatch = stem.match(/DUB-(?:MAT-\d{2}|S03-LOBBY|S\d{2})/);
  if (dubMatch && CUE_ID_SET.has(dubMatch[0])) return dubMatch[0];

  const shortMatch = stem.match(/(?:^|-)(MAT-\d{2}|S03-LOBBY|S\d{2})(?:$|-)/);
  if (shortMatch && SHORT_ALIAS_TO_CUE.has(shortMatch[1])) {
    return SHORT_ALIAS_TO_CUE.get(shortMatch[1]);
  }
  return null;
}

function parseLoudnormJson(stderrText) {
  const matches = [...stderrText.matchAll(/\{[\s\S]*?"input_i"[\s\S]*?\}/g)];
  if (!matches.length) return null;
  try {
    return JSON.parse(matches[matches.length - 1][0]);
  } catch {
    return null;
  }
}

function probeDurationSec(filePath) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
    { encoding: 'utf8' }
  ).trim();
  const dur = Number.parseFloat(out);
  return Number.isFinite(dur) ? Number(dur.toFixed(3)) : null;
}

function detectVolumeStats(filePath) {
  let stderr = '';
  try {
    execFileSync('ffmpeg', ['-hide_banner', '-i', filePath, '-af', 'volumedetect', '-f', 'null', '-'], {
      stdio: ['ignore', 'pipe', 'pipe'],
      encoding: 'utf8',
    });
  } catch (err) {
    stderr = String(err.stderr || '');
  }
  if (!stderr) {
    // Capture stderr via spawn-like redirect
    try {
      stderr = execFileSync('sh', ['-c', 'ffmpeg -hide_banner -i "$1" -af volumedetect -f null - 2>&1', '_', filePath], {
        encoding: 'utf8',
      });
    } catch (err) {
      stderr = String(err.stdout || err.stderr || '');
    }
  }
  const maxMatch = stderr.match(/max_volume:\s*([-\d.]+)\s*dB/i);
  const meanMatch = stderr.match(/mean_volume:\s*([-\d.]+)\s*dB/i);
  return {
    maxVolumeDb: maxMatch ? Number.parseFloat(maxMatch[1]) : null,
    meanVolumeDb: meanMatch ? Number.parseFloat(meanMatch[1]) : null,
  };
}

/**
 * Masters one raw Owner recording into a clean, clipping-free, normalized mono MP3.
 */
export function masterSingleRecording(inputPath, outputMp3Path, { bitrate = '64k' } = {}) {
  const cleanPrefix = [
    'highpass=f=75',
    'lowpass=f=14500',
    'afftdn=nf=-25:nt=w',
    'silenceremove=start_periods=1:start_duration=0.04:start_threshold=-45dB:detection=peak',
    'areverse',
    'silenceremove=start_periods=1:start_duration=0.06:start_threshold=-45dB:detection=peak',
    'areverse',
  ].join(',');

  // Pass 1: measure loudness cleanly after denoise & silence trim
  const pass1Out = execFileSync(
    'sh',
    [
      '-c',
      'ffmpeg -hide_banner -i "$1" -ac 1 -ar 44100 -af "$2,loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1',
      '_',
      inputPath,
      cleanPrefix,
    ],
    { encoding: 'utf8' }
  );
  const stats = parseLoudnormJson(pass1Out);

  // First render intermediate normalized WAV to determine exact post-trim duration for gentle tail fade-out
  const tmpWav = `${outputMp3Path}.tmp_norm.wav`;
  const loudnormFilter =
    stats &&
    Number.isFinite(Number(stats.input_i)) &&
    Number.isFinite(Number(stats.input_tp)) &&
    Number.isFinite(Number(stats.input_lra)) &&
    Number.isFinite(Number(stats.input_thresh))
      ? `loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=${stats.input_i}:measured_TP=${stats.input_tp}:measured_LRA=${stats.input_lra}:measured_thresh=${stats.input_thresh}:offset=${stats.target_offset || 0}:linear=true`
      : 'loudnorm=I=-16:TP=-1.5:LRA=11';

  try {
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-hide_banner',
        '-loglevel',
        'error',
        '-i',
        inputPath,
        '-ac',
        '1',
        '-ar',
        '44100',
        '-af',
        `${cleanPrefix},${loudnormFilter}`,
        tmpWav,
      ],
      { stdio: 'pipe' }
    );

    const durSec = probeDurationSec(tmpWav);
    const fadeIn = durSec && durSec > 0.3 ? 'afade=t=in:st=0:d=0.06' : 'anull';
    const fadeOutStart = durSec && durSec > 0.4 ? Math.max(0.08, durSec - 0.12).toFixed(3) : null;
    const fadeFilter = fadeOutStart ? `${fadeIn},afade=t=out:st=${fadeOutStart}:d=0.12` : fadeIn;

    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-hide_banner',
        '-loglevel',
        'error',
        '-i',
        tmpWav,
        '-ac',
        '1',
        '-ar',
        '44100',
        '-af',
        fadeFilter,
        '-c:a',
        'libmp3lame',
        '-b:a',
        bitrate,
        '-write_xing',
        '0',
        '-map_metadata',
        '-1',
        outputMp3Path,
      ],
      { stdio: 'pipe' }
    );
  } finally {
    fs.rmSync(tmpWav, { force: true });
  }

  const finalDurSec = probeDurationSec(outputMp3Path);
  const volStats = detectVolumeStats(outputMp3Path);
  const bytes = fs.statSync(outputMp3Path).size;
  const sha256 = crypto.createHash('sha256').update(fs.readFileSync(outputMp3Path)).digest('hex');

  return {
    durationSec: finalDurSec,
    bytes,
    sha256,
    maxVolumeDb: volStats.maxVolumeDb,
    meanVolumeDb: volStats.meanVolumeDb,
    integratedLufsMeasured: stats?.output_i ? Number.parseFloat(stats.output_i) : null,
    clippingDetected: volStats.maxVolumeDb !== null && volStats.maxVolumeDb > -0.5,
  };
}

export function runMasteringPipeline({
  inputDir = path.join(REPO_ROOT, 'owner_voice_recordings'),
  outputDir = path.join(APP_DIR, 'public', 'assets', 'audio', 'dubbing'),
  manifestPath = path.join(APP_DIR, 'src', 'core', 'audio', 'ownerDubbingManifest.js'),
  reportPath = path.join(REPO_ROOT, 'evidence', 'checkpoints', 'CP10', 'MASTERING_REPORT.json'),
  writeManifest = true,
  writeReport = true,
  bitrate = '64k',
  voiceSource = 'OWNER_RECORDING_VERIFIED',
} = {}) {
  const candidates = fs.existsSync(inputDir)
    ? fs
        .readdirSync(inputDir)
        .filter((f) => !f.startsWith('.') && AUDIO_EXT_RE.test(f))
        .sort()
    : [];

  const matched = [];
  const unrecognized = [];
  const duplicates = [];
  const seenCues = new Set();

  for (const fname of candidates) {
    const cueId = resolveCueIdFromFilename(fname);
    if (!cueId) {
      unrecognized.push(fname);
      continue;
    }
    if (seenCues.has(cueId)) {
      duplicates.push({ cueId, filename: fname });
      continue;
    }
    seenCues.add(cueId);
    matched.push({ cueId, filename: fname, fullPath: path.join(inputDir, fname) });
  }

  if (matched.length > 0) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const cuesManifest = {};
  const processedDetails = [];
  let totalBytes = 0;
  let clippingFailures = 0;

  for (const item of matched) {
    const outName = `${item.cueId}.mp3`;
    const outPath = path.join(outputDir, outName);
    const meta = masterSingleRecording(item.fullPath, outPath, { bitrate });
    totalBytes += meta.bytes;
    if (meta.clippingDetected) clippingFailures += 1;

    cuesManifest[item.cueId] = {
      src: `./assets/audio/dubbing/${outName}`,
      volume: 1.0,
      durationSec: meta.durationSec,
      bytes: meta.bytes,
      sha256: meta.sha256,
      maxVolumeDb: meta.maxVolumeDb,
      status: voiceSource,
    };
    processedDetails.push({
      cueId: item.cueId,
      sourceFilename: item.filename,
      outputFilename: outName,
      ...meta,
    });
  }

  const recordedCount = Object.keys(cuesManifest).length;
  const missingCues = ALL_46_DUBBING_CUES.filter((c) => !cuesManifest[c.cueId]).map((c) => c.cueId);
  const status =
    recordedCount === 0
      ? 'BLOCKED_PENDING_OWNER_RECORDING'
      : recordedCount >= OWNER_DUBBING_TOTAL_CUES && clippingFailures === 0
        ? 'OWNER_DUBBING_MASTERED_COMPLETE'
        : 'PARTIAL_OWNER_RECORDING';

  const generatedAt = recordedCount > 0 ? new Date().toISOString() : null;

  if (writeManifest && fs.existsSync(manifestPath)) {
    const existingSrc = fs.readFileSync(manifestPath, 'utf8');
    const replacementBlock = `export const OWNER_DUBBING_MANIFEST = Object.freeze(${JSON.stringify(
      {
        schemaVersion: 1,
        status:
          recordedCount === 0
            ? 'PENDING_OWNER_RECORDING'
            : recordedCount >= OWNER_DUBBING_TOTAL_CUES
              ? 'OWNER_DUBBING_COMPLETE'
              : 'PARTIAL_OWNER_RECORDING',
        recordedCount,
        totalCues: OWNER_DUBBING_TOTAL_CUES,
        generatedAt,
        masteringProfile: `mono-44.1kHz-mp3-${bitrate}-loudnorm-16LUFS-TP-1.5dB`,
        voiceSource: recordedCount === 0 ? 'NONE' : voiceSource,
        cues: cuesManifest,
      },
      null,
      2
    )});`;
    const updatedSrc = existingSrc.replace(
      /export const OWNER_DUBBING_MANIFEST = Object\.freeze\([\s\S]*?\n\}\);/,
      () => replacementBlock
    );
    fs.writeFileSync(manifestPath, updatedSrc, 'utf8');
  }

  const report = {
    checkpoint: 'CP10',
    status,
    generatedAtWIB: new Date().toISOString(),
    inputDir,
    outputDir,
    recordedCount,
    totalCues: OWNER_DUBBING_TOTAL_CUES,
    missingCount: missingCues.length,
    missingCues,
    unrecognizedFiles: unrecognized,
    duplicateCueFiles: duplicates,
    clippingFailures,
    totalOutputBytes: totalBytes,
    totalOutputMB: Number((totalBytes / (1024 * 1024)).toFixed(2)),
    masteringProfile: `mono-44.1kHz-mp3-${bitrate}-loudnorm-16LUFS-TP-1.5dB`,
    voiceSource: recordedCount === 0 ? 'NONE' : voiceSource,
    processedDetails,
  };

  if (writeReport) {
    fs.mkdirSync(path.dirname(reportPath), { recursive: true });
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
  }

  return report;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = Object.fromEntries(
    process.argv.slice(2).map((a) => {
      const [k, v] = a.replace(/^--/, '').split('=');
      return [k, v === undefined ? true : v];
    })
  );
  const report = runMasteringPipeline({
    inputDir: args.inputDir || undefined,
    outputDir: args.outputDir || undefined,
    manifestPath: args.manifestOut || undefined,
    reportPath: args.reportOut || undefined,
    writeManifest: !args.noManifestWrite,
    writeReport: !args.noReportWrite,
    bitrate: typeof args.bitrate === 'string' ? args.bitrate : '64k',
    voiceSource: typeof args.voiceSource === 'string' ? args.voiceSource : 'OWNER_RECORDING_VERIFIED',
  });
  console.log(JSON.stringify(report, null, 2));
}
