/**
 * Generates the 100% standalone offline Owner Voice Recording Studio (`tools/Studio_Rekam_Suara_Owner.html`)
 * directly from `ALL_46_DUBBING_CUES` so the teleprompter text is guaranteed 100% synced with runtime subtitles.
 *
 * Strictly an authoring tool in `tools/` — NEVER bundled into student `Smart_Greenhouse_IoT_Premium_Offline.{html,zip}`.
 * Zero external CDN, zero cloud API, zero AI/TTS voice synthesis.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_46_DUBBING_CUES } from '../src/core/audio/ownerDubbingManifest.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const OUT_PATH = path.join(REPO_ROOT, 'tools', 'Studio_Rekam_Suara_Owner.html');

const cuesJson = JSON.stringify(ALL_46_DUBBING_CUES).replace(/<\/script/gi, '<\\/script');

const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Studio Rekam Suara Asli Owner — Lab Maya Smart Greenhouse IoT</title>
  <style>
    :root {
      --bg: #071512;
      --surface: #0e221d;
      --surface-2: #132e27;
      --border: rgba(110, 231, 183, 0.28);
      --accent: #10b981;
      --accent-blue: #38bdf8;
      --danger: #ef4444;
      --warn: #f59e0b;
      --text: #ecfdf5;
      --muted: #9ec5ba;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font: 15px/1.5 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: var(--bg);
      color: var(--text);
    }
    header {
      position: sticky;
      top: 0;
      z-index: 20;
      background: rgba(7, 21, 18, 0.96);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
      padding: 14px 20px;
    }
    .head-inner {
      max-width: 1080px;
      margin: 0 auto;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .title-block h1 {
      margin: 0;
      font-size: 1.2rem;
      color: #ffffff;
    }
    .title-block p {
      margin: 2px 0 0;
      font-size: 0.84rem;
      color: var(--muted);
    }
    .head-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    .progress-pill {
      padding: 8px 14px;
      border-radius: 999px;
      background: rgba(16, 185, 129, 0.16);
      border: 1px solid rgba(52, 211, 153, 0.5);
      color: #a7f3d0;
      font-weight: 800;
      font-size: 0.86rem;
    }
    button, .file-label {
      min-height: 44px;
      padding: 8px 14px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--surface-2);
      color: var(--text);
      font: 700 0.86rem/1.2 system-ui, sans-serif;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      text-decoration: none;
    }
    button:hover, .file-label:hover {
      border-color: var(--accent);
      background: rgba(16, 185, 129, 0.18);
    }
    button:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
    .btn-primary {
      background: #0d7a58;
      border-color: #34d399;
      color: #ffffff;
    }
    .btn-primary:hover:not(:disabled) {
      background: #0f946b;
    }
    .btn-rec {
      background: #991b1b;
      border-color: #f87171;
      color: #ffffff;
    }
    .btn-rec.is-recording {
      background: #dc2626;
      box-shadow: 0 0 0 3px rgba(248, 113, 113, 0.35);
      animation: pulseRec 1s infinite;
    }
    @keyframes pulseRec {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.03); }
    }
    main {
      max-width: 1080px;
      margin: 0 auto;
      padding: 18px 20px 64px;
    }
    .guide-box {
      padding: 14px 16px;
      border-radius: 12px;
      background: rgba(56, 189, 248, 0.1);
      border: 1px solid rgba(125, 211, 252, 0.38);
      margin-bottom: 16px;
      font-size: 0.88rem;
      color: #e0f2fe;
    }
    .guide-box ol {
      margin: 6px 0 0;
      padding-left: 20px;
    }
    .filter-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 16px;
    }
    .filter-btn.is-active {
      background: rgba(56, 189, 248, 0.22);
      border-color: var(--accent-blue);
      color: #ffffff;
    }
    .cue-list {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .cue-card {
      padding: 16px 18px;
      border-radius: 14px;
      background: var(--surface);
      border: 1.5px solid var(--border);
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .cue-card.is-done {
      border-color: #34d399;
      background: rgba(6, 78, 59, 0.22);
    }
    .cue-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .cue-badges {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    .badge {
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 0.76rem;
      font-weight: 800;
      background: rgba(56, 189, 248, 0.18);
      border: 1px solid rgba(125, 211, 252, 0.45);
      color: #e0f2fe;
    }
    .badge-batch {
      background: rgba(255, 255, 255, 0.08);
      border-color: var(--border);
      color: var(--muted);
    }
    .badge-done {
      background: rgba(16, 185, 129, 0.22);
      border-color: #34d399;
      color: #a7f3d0;
    }
    .cue-title {
      margin: 0;
      font-size: 1rem;
      color: #ffffff;
    }
    .cue-brief {
      margin: 0;
      font-size: 0.84rem;
      color: #fde68a;
    }
    .teleprompter {
      margin: 0;
      padding: 14px 16px;
      border-radius: 12px;
      background: #06100d;
      border: 1px solid rgba(110, 231, 183, 0.35);
      font-size: 1.18rem;
      line-height: 1.55;
      font-weight: 600;
      color: #ffffff;
    }
    .cue-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    .meter-wrap {
      flex: 0 0 120px;
      height: 12px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.1);
      overflow: hidden;
      display: none;
    }
    .meter-wrap.is-active {
      display: block;
    }
    .meter-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #10b981, #fbbf24, #ef4444);
      transition: width 60ms linear;
    }
    audio {
      height: 40px;
      max-width: 280px;
    }
    input[type="file"] {
      display: none;
    }
    .status-line {
      font-size: 0.82rem;
      color: var(--muted);
    }
    .status-line.is-err {
      color: #fca5a5;
    }
  </style>
</head>
<body>
  <header>
    <div class="head-inner">
      <div class="title-block">
        <h1>Studio Rekam Suara Asli Owner — Lab Maya Smart Greenhouse IoT</h1>
        <p>100% Offline • Tanpa Suara AI/TTS • 46 Kalimat Singkat (~8–15 detik per kalimat)</p>
      </div>
      <div class="head-actions">
        <span id="progress-pill" class="progress-pill">Terekam: 0 / 46</span>
        <button type="button" id="download-zip-btn" class="btn-primary" disabled>
          📦 Unduh Semua sebagai ZIP
        </button>
      </div>
    </div>
  </header>

  <main>
    <section class="guide-box">
      <strong>Cara Cepat Merekam & Memasang Suara Asli (100% Offline):</strong>
      <ol>
        <li>Baca teks putih besar dengan gaya santai seperti mendampingi siswa praktik di greenhouse (tidak perlu membaca kode nomor atau judul).</li>
        <li>Klik <strong>🎙️ Rekam Langsung</strong> memakai mikrofon MacBook (bisa diulang kapan saja), <strong>ATAU</strong> klik <strong>📁 Pilih File</strong> bila sudah merekam lewat Voice Memos iPhone/Mac (<code>.m4a</code> / <code>.wav</code> / <code>.mp3</code>).</li>
        <li>Setelah selesai (boleh bertahap per bagian atau sekaligus 46 kalimat), klik <strong>📦 Unduh Semua sebagai ZIP</strong>, ekstrak isinya ke folder <code>owner_voice_recordings/</code> di dalam folder proyek, lalu beri tahu AGY untuk memproses audio dan memasangnya otomatis ke aplikasi.</li>
      </ol>
    </section>

    <div id="filter-bar" class="filter-bar" role="tablist" aria-label="Filter bagian rekaman"></div>
    <div id="cue-list" class="cue-list"></div>
  </main>

  <script>
    (function () {
      'use strict';
      const CUES = ${cuesJson};
      const recorded = new Map(); // cueId -> { blob, ext, url, durationSec, name }
      let activeFilter = 'ALL';
      let activeRec = null;

      const progressPill = document.getElementById('progress-pill');
      const downloadZipBtn = document.getElementById('download-zip-btn');
      const filterBar = document.getElementById('filter-bar');
      const cueList = document.getElementById('cue-list');

      function el(tag, attrs, children) {
        const node = document.createElement(tag);
        if (attrs) {
          for (const [k, v] of Object.entries(attrs)) {
            if (k === 'className') node.className = v;
            else if (k === 'text') node.textContent = v;
            else node.setAttribute(k, v);
          }
        }
        if (children) {
          for (const ch of children) if (ch) node.appendChild(ch);
        }
        return node;
      }

      function encodeMonoWav(floatSamples, sampleRate) {
        const len = floatSamples.length;
        const buf = new ArrayBuffer(44 + len * 2);
        const view = new DataView(buf);
        const writeStr = (off, str) => {
          for (let i = 0; i < str.length; i += 1) view.setUint8(off + i, str.charCodeAt(i));
        };
        writeStr(0, 'RIFF');
        view.setUint32(4, 36 + len * 2, true);
        writeStr(8, 'WAVE');
        writeStr(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        writeStr(36, 'data');
        view.setUint32(40, len * 2, true);
        let offset = 44;
        for (let i = 0; i < len; i += 1) {
          const s = Math.max(-1, Math.min(1, floatSamples[i]));
          view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
          offset += 2;
        }
        return new Blob([buf], { type: 'audio/wav' });
      }

      // Minimal zero-dependency Store-ZIP generator (CRC32 + local/central headers)
      const crcTable = (() => {
        const tbl = new Uint32Array(256);
        for (let i = 0; i < 256; i += 1) {
          let c = i;
          for (let k = 0; k < 8; k += 1) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
          tbl[i] = c >>> 0;
        }
        return tbl;
      })();

      function crc32(bytes) {
        let crc = 0xffffffff;
        for (let i = 0; i < bytes.length; i += 1) {
          crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
        }
        return (crc ^ 0xffffffff) >>> 0;
      }

      async function buildStoreZip(entries) {
        const enc = new TextEncoder();
        const localParts = [];
        const centralParts = [];
        let offset = 0;

        for (const entry of entries) {
          const nameBytes = enc.encode(entry.filename);
          const dataBytes = new Uint8Array(await entry.blob.arrayBuffer());
          const crc = crc32(dataBytes);
          const size = dataBytes.length;

          const lh = new ArrayBuffer(30);
          const lv = new DataView(lh);
          lv.setUint32(0, 0x04034b50, true);
          lv.setUint16(4, 20, true);
          lv.setUint16(6, 0, true);
          lv.setUint16(8, 0, true); // store (no compression)
          lv.setUint16(10, 0, true);
          lv.setUint16(12, 0x5990, true);
          lv.setUint32(14, crc, true);
          lv.setUint32(18, size, true);
          lv.setUint32(22, size, true);
          lv.setUint16(26, nameBytes.length, true);
          lv.setUint16(28, 0, true);
          localParts.push(new Uint8Array(lh), nameBytes, dataBytes);

          const ch = new ArrayBuffer(46);
          const cv = new DataView(ch);
          cv.setUint32(0, 0x02014b50, true);
          cv.setUint16(4, 20, true);
          cv.setUint16(6, 20, true);
          cv.setUint16(8, 0, true);
          cv.setUint16(10, 0, true);
          cv.setUint16(12, 0, true);
          cv.setUint16(14, 0x5990, true);
          cv.setUint32(16, crc, true);
          cv.setUint32(20, size, true);
          cv.setUint32(24, size, true);
          cv.setUint16(28, nameBytes.length, true);
          cv.setUint16(30, 0, true);
          cv.setUint16(32, 0, true);
          cv.setUint16(34, 0, true);
          cv.setUint16(36, 0, true);
          cv.setUint32(38, 0, true);
          cv.setUint32(42, offset, true);
          centralParts.push(new Uint8Array(ch), nameBytes);

          offset += 30 + nameBytes.length + size;
        }

        const centralSize = centralParts.reduce((acc, p) => acc + p.length, 0);
        const eocd = new ArrayBuffer(22);
        const ev = new DataView(eocd);
        ev.setUint32(0, 0x06054b50, true);
        ev.setUint16(4, 0, true);
        ev.setUint16(6, 0, true);
        ev.setUint16(8, entries.length, true);
        ev.setUint16(10, entries.length, true);
        ev.setUint32(12, centralSize, true);
        ev.setUint32(16, offset, true);
        ev.setUint16(20, 0, true);

        return new Blob([...localParts, ...centralParts, new Uint8Array(eocd)], { type: 'application/zip' });
      }

      async function startRecording(cueId, recBtn, meterWrap, meterFill, statusNode) {
        if (activeRec) {
          if (activeRec.cueId === cueId) {
            stopActiveRecording();
            return;
          }
          stopActiveRecording();
        }
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
          });
          const Ctx = window.AudioContext || window.webkitAudioContext;
          const ctx = new Ctx();
          const src = ctx.createMediaStreamSource(stream);
          const proc = ctx.createScriptProcessor(4096, 1, 1);
          const chunks = [];
          const startedAt = Date.now();

          proc.onaudioprocess = (ev) => {
            const ch = ev.inputBuffer.getChannelData(0);
            chunks.push(new Float32Array(ch));
            let peak = 0;
            for (let i = 0; i < ch.length; i += 1) {
              const a = Math.abs(ch[i]);
              if (a > peak) peak = a;
            }
            meterFill.style.width = Math.min(100, Math.round(peak * 130)) + '%';
            const sec = ((Date.now() - startedAt) / 1000).toFixed(1);
            statusNode.textContent = 'Merekam... ' + sec + ' detik (klik lagi untuk berhenti)';
          };

          src.connect(proc);
          proc.connect(ctx.destination);

          recBtn.classList.add('is-recording');
          recBtn.textContent = '⏹ Hentikan Rekam';
          meterWrap.classList.add('is-active');
          statusNode.classList.remove('is-err');

          activeRec = {
            cueId,
            stop: () => {
              proc.disconnect();
              src.disconnect();
              stream.getTracks().forEach((t) => t.stop());
              const sampleRate = ctx.sampleRate || 48000;
              ctx.close().catch(() => {});

              const totalLen = chunks.reduce((acc, c) => acc + c.length, 0);
              const merged = new Float32Array(totalLen);
              let pos = 0;
              for (const c of chunks) {
                merged.set(c, pos);
                pos += c.length;
              }
              const blob = encodeMonoWav(merged, sampleRate);
              const dur = totalLen / sampleRate;
              saveRecordedBlob(cueId, blob, 'wav', dur, cueId + '.wav');
            },
          };
        } catch (err) {
          statusNode.classList.add('is-err');
          statusNode.textContent =
            'Mikrofon belum diizinkan browser (' +
            (err && err.message ? err.message : 'izin ditolak') +
            '). Anda tetap bisa memilih rekaman .m4a/.wav dari Voice Memos lewat tombol Pilih File.';
        }
      }

      function stopActiveRecording() {
        if (!activeRec) return;
        const current = activeRec;
        activeRec = null;
        current.stop();
        renderAll();
      }

      function saveRecordedBlob(cueId, blob, ext, durationSec, name) {
        const prev = recorded.get(cueId);
        if (prev && prev.url) URL.revokeObjectURL(prev.url);
        const url = URL.createObjectURL(blob);
        recorded.set(cueId, { blob, ext, url, durationSec, name });
        updateHeader();
      }

      function updateHeader() {
        progressPill.textContent = 'Terekam: ' + recorded.size + ' / ' + CUES.length;
        downloadZipBtn.disabled = recorded.size === 0;
        downloadZipBtn.textContent =
          recorded.size > 0
            ? '📦 Unduh ' + recorded.size + ' Rekaman sebagai ZIP'
            : '📦 Unduh Semua sebagai ZIP';
      }

      downloadZipBtn.addEventListener('click', async () => {
        if (recorded.size === 0) return;
        downloadZipBtn.disabled = true;
        downloadZipBtn.textContent = 'Menyiapkan ZIP...';
        try {
          const entries = [];
          for (const cue of CUES) {
            const rec = recorded.get(cue.cueId);
            if (!rec) continue;
            const num = String(cue.index).padStart(2, '0');
            entries.push({ filename: num + '_' + cue.cueId + '.' + rec.ext, blob: rec.blob });
          }
          const zipBlob = await buildStoreZip(entries);
          const a = document.createElement('a');
          a.href = URL.createObjectURL(zipBlob);
          a.download = 'rekaman_suara_owner.zip';
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 5000);
        } finally {
          updateHeader();
        }
      });

      function renderFilters() {
        const batches = ['ALL', 'UNRECORDED', ...new Set(CUES.map((c) => c.batch))];
        filterBar.replaceChildren();
        for (const b of batches) {
          let label = b;
          if (b === 'ALL') label = 'Semua (' + CUES.length + ')';
          else if (b === 'UNRECORDED') label = 'Belum Direkam (' + (CUES.length - recorded.size) + ')';
          const btn = el('button', {
            type: 'button',
            className: 'filter-btn' + (activeFilter === b ? ' is-active' : ''),
            text: label,
          });
          btn.addEventListener('click', () => {
            activeFilter = b;
            renderAll();
          });
          filterBar.appendChild(btn);
        }
      }

      function renderCards() {
        cueList.replaceChildren();
        const visible = CUES.filter((cue) => {
          if (activeFilter === 'ALL') return true;
          if (activeFilter === 'UNRECORDED') return !recorded.has(cue.cueId);
          return cue.batch === activeFilter;
        });

        for (const cue of visible) {
          const rec = recorded.get(cue.cueId);
          const card = el('article', { className: 'cue-card' + (rec ? ' is-done' : '') });
          const numStr = String(cue.index).padStart(2, '0');

          const badges = el('div', { className: 'cue-badges' }, [
            el('span', { className: 'badge', text: '#' + numStr + ' • ' + cue.cueId }),
            el('span', { className: 'badge badge-batch', text: cue.batch }),
            rec ? el('span', { className: 'badge badge-done', text: '✓ Siap (' + rec.name + ')' }) : null,
          ]);

          const head = el('div', { className: 'cue-head' }, [
            badges,
            el('span', { className: 'status-line', text: 'Target file: ' + cue.expectedFile }),
          ]);

          const title = el('h2', { className: 'cue-title', text: cue.title });
          const brief = el('p', { className: 'cue-brief', text: 'Gaya bicara: ' + cue.brief });
          const prompter = el('p', { className: 'teleprompter', text: '“' + cue.text + '”' });

          const statusNode = el('span', {
            className: 'status-line',
            text: rec
              ? 'Terekam' + (rec.durationSec ? ' (' + rec.durationSec.toFixed(1) + ' detik)' : '') + ' — siap diunduh.'
              : 'Belum ada rekaman untuk kalimat ini.',
          });

          const meterFill = el('div', { className: 'meter-fill' });
          const meterWrap = el('div', { className: 'meter-wrap' }, [meterFill]);

          const recBtn = el('button', {
            type: 'button',
            className: 'btn-rec',
            text: rec ? '🎙️ Rekam Ulang' : '🎙️ Rekam Langsung',
          });
          recBtn.addEventListener('click', () => startRecording(cue.cueId, recBtn, meterWrap, meterFill, statusNode));

          const fileInput = el('input', {
            type: 'file',
            id: 'file-' + cue.cueId,
            accept: '.wav,.m4a,.mp3,.ogg,.webm,.aac,.flac',
          });
          fileInput.addEventListener('change', () => {
            const f = fileInput.files && fileInput.files[0];
            if (!f) return;
            const ext = (f.name.split('.').pop() || 'm4a').toLowerCase();
            saveRecordedBlob(cue.cueId, f, ext, null, f.name);
            renderAll();
          });
          const fileLabel = el('label', { className: 'file-label', for: 'file-' + cue.cueId, text: '📁 Pilih File' });

          const controls = el('div', { className: 'cue-controls' }, [recBtn, fileLabel, fileInput, meterWrap]);

          if (rec) {
            const player = el('audio', { controls: '', preload: 'metadata', src: rec.url });
            const dlBtn = el('button', { type: 'button', text: '⬇ Unduh File Ini' });
            dlBtn.addEventListener('click', () => {
              const a = document.createElement('a');
              a.href = rec.url;
              a.download = numStr + '_' + cue.cueId + '.' + rec.ext;
              a.click();
            });
            const delBtn = el('button', { type: 'button', text: '✕ Hapus' });
            delBtn.addEventListener('click', () => {
              URL.revokeObjectURL(rec.url);
              recorded.delete(cue.cueId);
              updateHeader();
              renderAll();
            });
            controls.append(player, dlBtn, delBtn);
          }

          card.append(head, title, brief, prompter, controls, statusNode);
          cueList.appendChild(card);
        }
      }

      function renderAll() {
        updateHeader();
        renderFilters();
        renderCards();
      }

      renderAll();
    })();
  </script>
</body>
</html>
`;

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, html, 'utf8');
console.log(
  JSON.stringify(
    {
      status: 'OWNER_RECORDING_STUDIO_GENERATED',
      path: OUT_PATH,
      cuesCount: ALL_46_DUBBING_CUES.length,
      bytes: Buffer.byteLength(html, 'utf8'),
    },
    null,
    2
  )
);
