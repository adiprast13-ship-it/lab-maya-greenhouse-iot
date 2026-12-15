/**
 * Offline User Distribution Packager (GHS-SUP-006 §14–§15, §18):
 * Generates and verifies two clean user-ready offline deliverables from `app/dist/index.html`:
 *   1. /Volumes/ADI/Lab Maya Greenhouse/Smart_Greenhouse_IoT_Premium_Offline.html
 *   2. /Volumes/ADI/Lab Maya Greenhouse/Smart_Greenhouse_IoT_Premium_Offline.zip
 *      (containing ONLY clean runtime files: standalone HTML, BACA_DULU_OFFLINE.txt,
 *       optional zero-dependency local launchers for macOS/Linux/Windows, & SHA256SUMS.txt).
 *
 * Strictly enforces zero QA hooks, zero `type="module"`, zero `crossorigin`, zero `'unsafe-inline'` scripts,
 * exact SHA-256 script CSP match, zero `node_modules`, and zero `.git`.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { IFRAME_BOOTSTRAP_SCRIPT, IFRAME_BOOTSTRAP_SHA256 } from '../src/core/coding/studentSandbox.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(__dirname, '..');
const repoRoot = path.resolve(appDir, '..');
const distHtmlPath = path.join(appDir, 'dist', 'index.html');

if (!fs.existsSync(distHtmlPath)) {
  console.error(`ERROR: ${distHtmlPath} tidak ditemukan. Jalankan "npm run build" terlebih dahulu.`);
  process.exit(1);
}

const html = fs.readFileSync(distHtmlPath, 'utf8');

// 1. Hard Integrity & Security Gate on Production Single-File HTML
const failures = [];
if (html.includes('__GHS_CP03__')) failures.push('Ditemukan QA hook __GHS_CP03__ pada build produksi!');
if (/type=["']module["']/i.test(html)) failures.push('Ditemukan <script type="module"> yang diblokir CORS file://!');
if (/\bcrossorigin\b/i.test(html)) failures.push('Ditemukan atribut crossorigin pada dist/index.html!');
if (/script-src[^;]*'unsafe-inline'/i.test(html)) failures.push("Ditemukan 'unsafe-inline' pada script-src CSP!");

const cspMatch = html.match(/script-src\s+'self'\s+'sha256-([^']+)'\s+'sha256-([^']+)'/i);
const inlineScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)];
if (!cspMatch || inlineScripts.length !== 1) {
  failures.push(`CSP SHA-256 atau jumlah inline <script> tidak valid (found=${inlineScripts.length}).`);
} else {
  const actualHash = crypto.createHash('sha256').update(inlineScripts[0][1], 'utf8').digest('base64');
  if (actualHash !== cspMatch[1]) {
    failures.push(`Hash SHA-256 inline script tidak cocok: CSP=${cspMatch[1]} vs aktual=${actualHash}`);
  }
  const actualIframeHash = crypto.createHash('sha256').update(IFRAME_BOOTSTRAP_SCRIPT, 'utf8').digest('base64');
  if (actualIframeHash !== IFRAME_BOOTSTRAP_SHA256 || cspMatch[2] !== IFRAME_BOOTSTRAP_SHA256) {
    failures.push(`Hash SHA-256 sandbox iframe tidak cocok: CSP=${cspMatch[2]} vs aktual=${actualIframeHash}`);
  }
}

if (failures.length > 0) {
  console.error('OFFLINE PACKAGE INTEGRITY FAILED:\n - ' + failures.join('\n - '));
  process.exit(1);
}

const sha256File = (filePath) =>
  crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');

const standaloneHtmlOut = path.join(repoRoot, 'Smart_Greenhouse_IoT_Premium_Offline.html');
const zipOut = path.join(repoRoot, 'Smart_Greenhouse_IoT_Premium_Offline.zip');
const stageDir = path.join(repoRoot, 'releases', 'CP10', 'Smart_Greenhouse_IoT_Premium_Offline');

// Enforce Core i3 / 8 GB school package budget:
// - <= 4.0 MiB when 0 Owner VO MP3s are embedded (CP09 visual baseline)
// - <= 25.0 MiB when Owner VO MP3s are embedded (CP10 audio budget per DEVICE_COMPATIBILITY.md)
const hasEmbeddedOwnerVo = html.includes('data:audio/mpeg;base64,');
const maxBudgetBytes = (hasEmbeddedOwnerVo ? 25 : 4) * 1024 * 1024;
const htmlByteSize = Buffer.byteLength(html, 'utf8');
if (htmlByteSize > maxBudgetBytes) {
  console.error(
    `OFFLINE PACKAGE BUDGET EXCEEDED: ${htmlByteSize} B > ${hasEmbeddedOwnerVo ? '25 MiB (with Owner VO)' : '4 MiB (visual baseline)'} limit!`
  );
  process.exit(1);
}

fs.rmSync(stageDir, { recursive: true, force: true });
fs.mkdirSync(stageDir, { recursive: true });

// Copy standalone HTML to repo root AND staging dir
fs.copyFileSync(distHtmlPath, standaloneHtmlOut);
const stagedHtml = path.join(stageDir, 'Smart_Greenhouse_IoT_Premium_Offline.html');
fs.copyFileSync(distHtmlPath, stagedHtml);

// Short user-facing offline guide
const guideTxt = `====================================================================
LAB MAYA SMART GREENHOUSE IoT — OFFLINE BUILD (CP10 AUDIO READY)
From Manual Farming to Smart Farming • KKA Fase F • 100% Offline
====================================================================

CARA MEMBUKA LANGSUNG (TANPA INTERNET / TANPA SERVER):
1. Klik ganda file:
   Smart_Greenhouse_IoT_Premium_Offline.html
2. Buka dengan Safari (macOS), Google Chrome, Microsoft Edge, atau Firefox.
3. Seluruh tampilan, 27 aset WebP teroptimasi (3 Master Visual Opsi D, 16 item studio
   3D PBR, 4 ekspresi karakter pembina greenhouse, & 4 latar ruang kerja stasiun),
   mesin audio multi-kanal (Narasi, Efek Suara, Suasana dengan auto-ducking & kontrol
   volume), 18 slide materi visual (MAT-01..MAT-18), greenhouse 3D dengan panel status
   non-warna, workbench S07, wiring station, broker MQTT virtual, Coding Station
   Sandbox OOP, dan Fault & Debugging Station sudah tertanam di 1 file HTML ini.

ALTERNATIF SERVER LOKAL (OPSIONAL — JIKA BROWSER SEKOLAH MEMBATASI localStorage file://):
- macOS / Linux: klik ganda atau jalankan ./buka_lokal_mac_linux.sh
- Windows:       klik ganda buka_lokal_windows.bat
  (Hanya memakai Python bawaan atau membuka file HTML langsung, nol unduhan internet.)

CAKUPAN AKTIF SAAT INI (BEDENG A S00–S22 + ASET FINAL + MESIN AUDIO MULTI-KANAL):
- S00 Sampul -> S01 Identitas -> S02 Materi Visual (MAT-01..MAT-18 + 2 mini-simulator)
- Misi 1 (S03-S05): Greenhouse State 0 Konvensional, Penyiraman Manual, & Identifikasi Masalah
- Misi 2 (S06-S10): Virtual Hardware, Workbench S07, Instalasi, Wiring ESP32 + MOSFET, Kalibrasi
- Misi 3 (S11-S13): Jaringan Virtual, Broker MQTT, & Dashboard Builder
- Misi 4 (S14-S17): Flowchart Histeresis, Pemetaan OOP 3 Class, Coding Station Sandbox (T01-T10), & Mode AUTO (World State 3)
- Misi 5 (S18-S22): Uji Fluktuasi, Putus Jaringan (STALE > 6 dtk), Timeout Sensor 10 dtk, Debugging Station (F01-F06 & Fault Latch), & Final Commissioning (World State 4 — Reliable Smart)
- Tahap Lanjut (Evaluasi & Laporan Misi 6, Perluasan Bedeng B): Tetap TERKUNCI menunggu persetujuan Owner.

CATATAN KEAMANAN & AUDIO:
- Tidak membutuhkan akun, internet, CDN, atau layanan berbayar (Rp0).
- ${
    hasEmbeddedOwnerVo
      ? '46 narasi suara (berbasis sampel suara asli Owner atas izin eksplisit Owner) telah tertanam 100% offline dengan kontrol volume 3 kanal dan auto-ducking 30%.'
      : 'Voice-over menggunakan subtitel sinkron sambil menunggu rekaman suara asli Owner (CP10).'
  }
`;

const macLauncher = `#!/usr/bin/env bash
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
PORT=4188
if command -v python3 >/dev/null 2>&1; then
  echo "Menjalankan Lab Maya Smart Greenhouse IoT lokal di http://127.0.0.1:$PORT/Smart_Greenhouse_IoT_Premium_Offline.html"
  echo "Tekan Ctrl+C untuk berhenti."
  (sleep 1 && (open "http://127.0.0.1:$PORT/Smart_Greenhouse_IoT_Premium_Offline.html" 2>/dev/null || xdg-open "http://127.0.0.1:$PORT/Smart_Greenhouse_IoT_Premium_Offline.html" 2>/dev/null || true)) &
  cd "$DIR"
  python3 -m http.server "$PORT" --bind 127.0.0.1
else
  open "$DIR/Smart_Greenhouse_IoT_Premium_Offline.html" 2>/dev/null || xdg-open "$DIR/Smart_Greenhouse_IoT_Premium_Offline.html"
fi
`;

const winLauncher = `@echo off
setlocal
cd /d "%~dp0"
where python >nul 2>&1
if %ERRORLEVEL%==0 (
  echo Menjalankan Lab Maya Smart Greenhouse IoT di http://127.0.0.1:4188/Smart_Greenhouse_IoT_Premium_Offline.html
  start "" "http://127.0.0.1:4188/Smart_Greenhouse_IoT_Premium_Offline.html"
  python -m http.server 4188 --bind 127.0.0.1
) else (
  start "" "%~dp0Smart_Greenhouse_IoT_Premium_Offline.html"
)
`;

const guidePath = path.join(stageDir, 'BACA_DULU_OFFLINE.txt');
const macPath = path.join(stageDir, 'buka_lokal_mac_linux.sh');
const winPath = path.join(stageDir, 'buka_lokal_windows.bat');
fs.writeFileSync(guidePath, guideTxt, 'utf8');
fs.writeFileSync(macPath, macLauncher, 'utf8');
fs.chmodSync(macPath, 0o755);
fs.writeFileSync(winPath, winLauncher.replace(/\n/g, '\r\n'), 'utf8');

const shaLines = [
  `${sha256File(stagedHtml)}  Smart_Greenhouse_IoT_Premium_Offline.html`,
  `${sha256File(guidePath)}  BACA_DULU_OFFLINE.txt`,
  `${sha256File(macPath)}  buka_lokal_mac_linux.sh`,
  `${sha256File(winPath)}  buka_lokal_windows.bat`,
].join('\n') + '\n';
const shaPath = path.join(stageDir, 'SHA256SUMS.txt');
fs.writeFileSync(shaPath, shaLines, 'utf8');

// Normalize timestamps & permissions so the ZIP archive is 100% byte-for-byte reproducible (AUD-SUP006-S2-01)
const FIXED_MTIME = new Date('2026-12-15T00:00:00Z');
const stagedEntries = [
  'BACA_DULU_OFFLINE.txt',
  'SHA256SUMS.txt',
  'Smart_Greenhouse_IoT_Premium_Offline.html',
  'buka_lokal_mac_linux.sh',
  'buka_lokal_windows.bat',
];
for (const name of stagedEntries) {
  const full = path.join(stageDir, name);
  fs.chmodSync(full, name.endsWith('.sh') ? 0o755 : 0o644);
  fs.utimesSync(full, FIXED_MTIME, FIXED_MTIME);
}
fs.chmodSync(stageDir, 0o755);
fs.utimesSync(stageDir, FIXED_MTIME, FIXED_MTIME);

// Build reproducible clean ZIP archive (-X strips UID/GID/extended timestamps; TZ=UTC locks DOS mtime)
fs.rmSync(zipOut, { force: true });
const relEntries = stagedEntries.map((name) => `Smart_Greenhouse_IoT_Premium_Offline/${name}`);
execFileSync('zip', ['-q', '-X', zipOut, ...relEntries], {
  cwd: path.dirname(stageDir),
  env: { ...process.env, TZ: 'UTC' },
});

// Verify ZIP contents strictly exclude dev leakage
const zipList = execFileSync('unzip', ['-l', zipOut], { encoding: 'utf8' });
if (/node_modules|\.git|\.DS_Store|__GHS_CP03__/i.test(zipList)) {
  console.error('ERROR: Paket ZIP mengandung berkas terlarang!');
  process.exit(1);
}

const htmlSize = fs.statSync(standaloneHtmlOut).size;
const zipSize = fs.statSync(zipOut).size;

console.log(
  JSON.stringify(
    {
      status: 'PACKAGED_VERIFIED',
      standaloneHtml: {
        path: standaloneHtmlOut,
        bytes: htmlSize,
        humanSize: `${(htmlSize / (1024 * 1024)).toFixed(2)} MB`,
        sha256: sha256File(standaloneHtmlOut),
        cspScriptSha256: `sha256-${cspMatch[1]}`,
      },
      offlineZip: {
        path: zipOut,
        bytes: zipSize,
        humanSize: `${(zipSize / (1024 * 1024)).toFixed(2)} MB`,
        sha256: sha256File(zipOut),
      },
      containedFiles: [
        'Smart_Greenhouse_IoT_Premium_Offline.html',
        'BACA_DULU_OFFLINE.txt',
        'buka_lokal_mac_linux.sh',
        'buka_lokal_windows.bat',
        'SHA256SUMS.txt',
      ],
    },
    null,
    2
  )
);
