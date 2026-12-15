/**
 * CP10 — Owner-Authorized Local Voice-Cloned Dubbing Generator (Rp0, 100% Offline, Apple Silicon MPS).
 *
 * Uses the `realistic-voice-dubbing` skill (`omnivoice_worker.py` + `k2-fsa/OmniVoice` cached locally
 * at `/Volumes/ADI/.hf_cache` inside `/Volumes/ADI/.omnivoice_env`) with Owner Nur Kodrad Adi Prastowo's
 * own verified 9.7s studio voice sample (`/Volumes/ADI/GEMINI/vo_aquaponics/ref_voice/ref_9s.wav`),
 * explicitly authorized by Owner on 2026-12-16 00:37 WIB.
 *
 * Outputs raw WAV files into gitignored `owner_voice_recordings/01_DUB-S00.wav` .. `46_DUB-S27.wav`,
 * ready for conservative FFmpeg broadcast mastering (`npm run audio:master`).
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ALL_46_DUBBING_CUES } from '../src/core/audio/ownerDubbingManifest.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(APP_DIR, '..');

const OMNIVOICE_PYTHON = '/Volumes/ADI/.omnivoice_env/bin/python3';
const OMNIVOICE_WORKER =
  '/Users/ardillahmanissekarpujaningrum/.gemini/config/skills/realistic-voice-dubbing/scripts/omnivoice_worker.py';
const DEFAULT_REF_AUDIO = '/Volumes/ADI/GEMINI/vo_aquaponics/ref_voice/ref_9s.wav';
const DEFAULT_REF_TEXT =
  'Setelah proses pembersihan selesai, lakukan pemeriksaan akhir pada area. Pastikan lantai sudah bersih, kering, dan tidak licin.';

/**
 * Step 1 of `realistic-voice-dubbing` skill: Spoken-word prosody conditioning for fluent
 * Indonesian pronunciation of technical terms, units, symbols, and numbers.
 * Does NOT alter the crisp written subtitles displayed on screen.
 */
export function conditionIndonesianSpokenText(text) {
  let out = String(text || '').trim();
  const replacements = [
    [/—/g, ', '],
    [/\bIoT\b/g, 'I O T'],
    [/\bESP32\b/g, 'E S P tiga puluh dua'],
    [/\bGPIO34\b/g, 'Ge Pe I O tiga puluh empat'],
    [/\bGPIO26\b/g, 'Ge Pe I O dua puluh enam'],
    [/\bGPIO\b/g, 'Ge Pe I O'],
    [/\bMOSFET\b/g, 'Mosfet'],
    [/\bADC\b/g, 'A D C'],
    [/\bMQTT\b/g, 'M Q T T'],
    [/\bOOP\b/g, 'O O P'],
    [/\bJSON\b/g, 'Jeyson'],
    [/\bPDF\b/g, 'P D F'],
    [/\bHTML\b/g, 'H T M L'],
    [/\bAUTO\b/g, 'otomatis'],
    [/\b5V\/12V\/3V3\b/g, 'lima volt, dua belas volt, dan tiga koma tiga volt'],
    [/\b5V,\s*12V,\s*dan\s*3V3\b/g, 'lima volt, dua belas volt, dan tiga koma tiga volt'],
    [/\b12V\b/g, 'dua belas volt'],
    [/\b12 volt\b/gi, 'dua belas volt'],
    [/\b3,3 volt\b/gi, 'tiga koma tiga volt'],
    [/\bState 0\b/g, 'State nol'],
    [/\bT01 hingga T10\b/g, 'T nol satu hingga T sepuluh'],
    [/\bmqtt:\/\/lab-broker\b/g, 'M Q T T lab broker'],
    [/\bgreenhouse\/bed-a\/telemetry\b/g, 'greenhouse garis miring bed A garis miring telemetri'],
    [/\bGreenhouse-Lab\b/g, 'Greenhouse Lab'],
    [/\bbed-a\b/g, 'bed A'],
    [/\bIrrigationController\.evaluate\(\)/g, 'Irrigation Controller evaluate'],
    [/\bIrrigationController\b/g, 'Irrigation Controller'],
    [/\bSoilSensor\b/g, 'Soil Sensor'],
    [/\bWaterPump\b/g, 'Water Pump'],
    [/\b35%\b/g, 'tiga puluh lima persen'],
    [/\b45%\b/g, 'empat puluh lima persen'],
    [/\b65%\b/g, 'enam puluh lima persen'],
    [/\b35 sampai 65 persen\b/g, 'tiga puluh lima sampai enam puluh lima persen'],
    [/\b35 dan 45 persen\b/g, 'tiga puluh lima dan empat puluh lima persen'],
    [/\b35 persen\b/g, 'tiga puluh lima persen'],
    [/\b65 persen\b/g, 'enam puluh lima persen'],
    [/\b400\b/g, 'empat ratus'],
    [/\b10 kabel\b/g, 'sepuluh kabel'],
    [/\b10 detik\b/g, 'sepuluh detik'],
    [/\b6 detik\b/g, 'enam detik'],
    [/\b2 detik\b/g, 'dua detik'],
    [/\b4 jam\b/g, 'empat jam'],
    [/\s+/g, ' '],
  ];
  for (const [pattern, rep] of replacements) {
    out = out.replace(pattern, rep);
  }
  return out.trim();
}

function speedForCue(cue) {
  if (cue.cueId === 'DUB-S00' || cue.cueId === 'DUB-MAT-18' || cue.cueId === 'DUB-S27') return 1.01;
  if (cue.cueId === 'DUB-S09' || cue.cueId === 'DUB-S20' || cue.cueId === 'DUB-S21') return 0.98;
  return 1.0;
}

function main() {
  const args = Object.fromEntries(
    process.argv.slice(2).map((a) => {
      const [k, v] = a.replace(/^--/, '').split('=');
      return [k, v === undefined ? true : v];
    })
  );

  const outDir = path.resolve(args.outDir || path.join(REPO_ROOT, 'owner_voice_recordings'));
  const refAudio = path.resolve(args.refAudio || DEFAULT_REF_AUDIO);
  const refText = typeof args.refText === 'string' ? args.refText : DEFAULT_REF_TEXT;
  const numStep = Number(args.numStep || 20);
  const force = Boolean(args.force);

  if (!fs.existsSync(OMNIVOICE_PYTHON)) {
    throw new Error(`OmniVoice python env tidak ditemukan: ${OMNIVOICE_PYTHON}`);
  }
  if (!fs.existsSync(OMNIVOICE_WORKER)) {
    throw new Error(`OmniVoice worker tidak ditemukan: ${OMNIVOICE_WORKER}`);
  }
  if (!fs.existsSync(refAudio)) {
    throw new Error(`Sample suara Owner tidak ditemukan: ${refAudio}`);
  }

  fs.mkdirSync(outDir, { recursive: true });

  const jobs = [];
  let skipped = 0;
  for (const cue of ALL_46_DUBBING_CUES) {
    const num = String(cue.index).padStart(2, '0');
    const outWav = path.join(outDir, `${num}_${cue.cueId}.wav`);
    if (!force && fs.existsSync(outWav) && fs.statSync(outWav).size > 16000) {
      skipped += 1;
      continue;
    }
    jobs.push({
      cueId: cue.cueId,
      text: conditionIndonesianSpokenText(cue.text),
      speed: speedForCue(cue),
      out_wav: outWav,
    });
  }

  console.log(
    JSON.stringify(
      {
        status: 'STARTING_OMNIVOICE_CLONE_GENERATION',
        totalCues: ALL_46_DUBBING_CUES.length,
        toGenerate: jobs.length,
        skippedExisting: skipped,
        refAudio,
        numStep,
        outDir,
      },
      null,
      2
    )
  );

  if (jobs.length === 0) {
    console.log('ALL_46_RAW_WAVS_ALREADY_EXIST');
    return;
  }

  const jobsFile = path.join(os.tmpdir(), `ghs_cp10_omnivoice_jobs_${Date.now()}.json`);
  fs.writeFileSync(jobsFile, JSON.stringify(jobs, null, 2), 'utf8');

  try {
    execFileSync(
      OMNIVOICE_PYTHON,
      [
        OMNIVOICE_WORKER,
        '--jobs-json',
        jobsFile,
        '--ref-audio',
        refAudio,
        '--ref-text',
        refText,
        '--language',
        'id',
        '--num-step',
        String(numStep),
      ],
      {
        stdio: 'inherit',
        env: {
          ...process.env,
          HF_HOME: '/Volumes/ADI/.hf_cache',
          HF_HUB_DISABLE_XET: '1',
        },
      }
    );
  } finally {
    fs.rmSync(jobsFile, { force: true });
  }

  console.log('OMNIVOICE_46_CUES_COMPLETE');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
