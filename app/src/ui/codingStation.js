/**
 * CP06 — Safe-DOM Stage Renderers for S14 (Flowchart), S15 (OOP Composition), & S16 (Coding Station IDE).
 *
 * Security & UX invariants:
 * - ZERO `.innerHTML` — all DOM nodes & syntax tokens built via createElement / createElementNS / textContent.
 * - Uses real studio 3D PBR item WebPs (`ITEM_ASSET_MAP`) on S15 OOP Class cards.
 * - Zero outer vertical page scroll on desktop 16:9 viewports (internal scroll confined to editor/console/tests).
 */

import {
  FLOWCHART_SLOTS,
  evaluateStudentFlowchart,
} from '../core/coding/flowchartModel.js';
import { OOP_CLASSES } from '../core/coding/oopCatalog.js';
import { TEST_DEFINITIONS } from '../core/coding/testRunner.js';
import { ITEM_ASSET_MAP } from './componentIcons.js';

const JS_KEYWORDS = new Set([
  'class', 'constructor', 'const', 'let', 'var', 'if', 'else', 'return',
  'new', 'this', 'true', 'false', 'null', 'undefined', 'typeof', 'for', 'while',
  'function', 'try', 'catch', 'throw',
]);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = String(text);
  return node;
}

/**
 * Lightweight zero-CDN JavaScript syntax highlighter using pure DOM Text & <span> nodes (NO innerHTML).
 */
export function renderSyntaxHighlightedCode(container, code) {
  container.replaceChildren();
  const lines = String(code || '').split('\n');
  const frag = document.createDocumentFragment();

  const tokenRe =
    /(\/\/[^\n]*|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][A-Za-z0-9_$]*\b)/g;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    let lastIdx = 0;
    let m;
    tokenRe.lastIndex = 0;
    while ((m = tokenRe.exec(line)) !== null) {
      if (m.index > lastIdx) {
        frag.appendChild(document.createTextNode(line.slice(lastIdx, m.index)));
      }
      const tok = m[0];
      let cls = '';
      if (tok.startsWith('//')) cls = 'tok-comment';
      else if (tok.startsWith("'") || tok.startsWith('"')) cls = 'tok-string';
      else if (/^\d/.test(tok)) cls = 'tok-num';
      else if (JS_KEYWORDS.has(tok)) cls = 'tok-kw';
      else if (['SoilSensor', 'WaterPump', 'IrrigationController', 'Number', 'Boolean', 'console'].includes(tok)) {
        cls = 'tok-class';
      }
      if (cls) {
        frag.appendChild(el('span', cls, tok));
      } else {
        frag.appendChild(document.createTextNode(tok));
      }
      lastIdx = tokenRe.lastIndex;
    }
    if (lastIdx < line.length) {
      frag.appendChild(document.createTextNode(line.slice(lastIdx)));
    }
    if (i < lines.length - 1) {
      frag.appendChild(document.createTextNode('\n'));
    }
  }
  // Trailing newline keeps highlight layer scroll height aligned with textarea
  frag.appendChild(document.createTextNode('\n'));
  container.appendChild(frag);
}

export function renderLineNumbers(container, code) {
  const count = Math.max(1, String(code || '').split('\n').length);
  const nums = [];
  for (let i = 1; i <= count; i += 1) nums.push(String(i));
  container.textContent = nums.join('\n');
}

function getSlotChoiceLabel(slotId, optionId) {
  const slot = FLOWCHART_SLOTS.find((s) => s.id === slotId);
  if (!slot) return '—';
  const opt = slot.options.find((o) => o.id === optionId);
  return opt ? opt.label : 'Belum dipilih';
}

/**
 * Renders the interactive S14 Flowchart visual stage & live boundary simulator.
 */
export function renderS14FlowchartStage(
  container,
  { slots, simInput, onSimInputChange, lastResult }
) {
  container.replaceChildren();

  const evalOut = evaluateStudentFlowchart(slots, {
    moisture: simInput.sensorValid ? simInput.moisture : null,
    sensorValid: simInput.sensorValid,
    prevPumpOn: simInput.prevPumpOn,
    lowThreshold: 35,
    highThreshold: 45,
  });

  const head = el('div', 'cp06-stage-head');
  const titleWrap = el('div');
  titleWrap.append(
    el('span', 'eyebrow', 'S14 • INTERACTIVE FLOWCHART & SIMULATOR BATAS'),
    el('h3', 'cp06-stage-title', 'Diagram Alir Pengendali Irigasi Histeresis (35% / 45%)')
  );
  const statusPill = el(
    'span',
    `cp06-status-pill ${lastResult?.valid ? 'is-ok' : lastResult ? 'is-err' : ''}`,
    lastResult?.valid
      ? `✓ Lulus ${lastResult.passedCount}/${lastResult.totalCount} Uji Batas`
      : lastResult
        ? `✕ Gagal (${lastResult.passedCount}/${lastResult.totalCount})`
        : 'Susun 6 blok di panel kanan lalu uji'
  );
  head.append(titleWrap, statusPill);

  // Visual flowchart nodes showing live active branch highlighting
  const flowGrid = el('div', 'fc-diagram-grid');
  const makeNode = (badge, heading, body, active, kind = 'step') => {
    const card = el('div', `fc-node fc-node-${kind}${active ? ' is-active' : ''}`);
    card.append(el('span', 'fc-node-badge', badge), el('strong', 'fc-node-title', heading), el('small', 'fc-node-val', body));
    return card;
  };

  flowGrid.append(
    makeNode('MULAI', 'Baca Sensor Bed A', 'sensor.isValid() & sensor.readMoisture()', true, 'start'),
    makeNode(
      'BLOK 1 • VALIDITAS',
      'Jika Sensor TIDAK Valid',
      getSlotChoiceLabel('validityAction', slots.validityAction),
      evalOut.branch === 'INVALID_SENSOR',
      'decision'
    ),
    makeNode(
      'BLOK 2 & 3 • BAWAH',
      getSlotChoiceLabel('lowOperator', slots.lowOperator),
      `Aksi: ${getSlotChoiceLabel('lowAction', slots.lowAction)}`,
      evalOut.branch === 'LOW_THRESHOLD',
      'decision'
    ),
    makeNode(
      'BLOK 4 & 5 • ATAS',
      getSlotChoiceLabel('highOperator', slots.highOperator),
      `Aksi: ${getSlotChoiceLabel('highAction', slots.highAction)}`,
      evalOut.branch === 'HIGH_THRESHOLD',
      'decision'
    ),
    makeNode(
      'BLOK 6 • PITA [35..45]',
      'Zona Tengah Histeresis (Inklusif)',
      `Aksi: ${getSlotChoiceLabel('deadbandAction', slots.deadbandAction)}`,
      evalOut.branch === 'DEADBAND_HOLD',
      'action'
    ),
    makeNode(
      'OUTPUT POMPA',
      evalOut.complete ? (evalOut.nextPumpOn ? 'POMPA: ON (MENYIRAM)' : 'POMPA: OFF (BERHENTI)') : 'Menunggu 6 Blok',
      evalOut.explanation,
      evalOut.complete,
      evalOut.complete && evalOut.nextPumpOn ? 'out-on' : 'out-off'
    )
  );

  // Interactive Input Test Simulator Bar
  const simBar = el('div', 'fc-sim-bar');
  const simTitle = el('strong', '', 'Simulator Uji Nilai Masukan Flowchart:');
  const controls = el('div', 'fc-sim-controls');

  const validBtn = el(
    'button',
    `pill-btn${simInput.sensorValid ? ' is-on' : ''}`,
    `Sensor: ${simInput.sensorValid ? 'Valid' : 'Invalid (null)'}`
  );
  validBtn.type = 'button';
  validBtn.id = 's14-sim-valid-toggle';
  validBtn.addEventListener('click', () => onSimInputChange({ ...simInput, sensorValid: !simInput.sensorValid }));

  const prevBtn = el(
    'button',
    `pill-btn${simInput.prevPumpOn ? ' is-on' : ''}`,
    `Awal Pompa: ${simInput.prevPumpOn ? 'ON' : 'OFF'}`
  );
  prevBtn.type = 'button';
  prevBtn.id = 's14-sim-prev-toggle';
  prevBtn.addEventListener('click', () => onSimInputChange({ ...simInput, prevPumpOn: !simInput.prevPumpOn }));

  const sliderWrap = el('label', 'fc-slider-wrap');
  const sliderVal = el('span', 'fc-slider-val', `Kelembapan Uji: ${simInput.moisture}%`);
  const slider = document.createElement('input');
  slider.type = 'range';
  slider.id = 's14-sim-moisture-slider';
  slider.min = '15';
  slider.max = '75';
  slider.step = '1';
  slider.value = String(simInput.moisture);
  slider.disabled = !simInput.sensorValid;
  slider.addEventListener('input', () => {
    onSimInputChange({ ...simInput, moisture: Number(slider.value) });
  });
  sliderWrap.append(sliderVal, slider);

  // Quick boundary presets (30%, 35%, 40%, 45%, 50%)
  const presets = el('div', 'fc-presets');
  for (const val of [30, 35, 40, 45, 50]) {
    const pBtn = el('button', `fc-preset-btn${simInput.sensorValid && simInput.moisture === val ? ' is-active' : ''}`, `${val}%`);
    pBtn.type = 'button';
    pBtn.addEventListener('click', () => onSimInputChange({ ...simInput, sensorValid: true, moisture: val }));
    presets.appendChild(pBtn);
  }

  controls.append(validBtn, prevBtn, sliderWrap, presets);
  simBar.append(simTitle, controls);

  container.append(head, flowGrid, simBar);
}

/**
 * Renders the interactive S15 OOP Composition visual stage featuring real 3D Studio PBR WebP items.
 */
export function renderS15OopStage(container, { selectedClassId, onSelectClass }) {
  container.replaceChildren();

  const head = el('div', 'cp06-stage-head');
  const titleWrap = el('div');
  titleWrap.append(
    el('span', 'eyebrow', 'S15 • PEMETAAN PERANGKAT GREENHOUSE KE 3 CLASS OOP'),
    el('h3', 'cp06-stage-title', 'Diagram Komposisi: SoilSensor + WaterPump → IrrigationController')
  );
  head.append(titleWrap);

  const cardsRow = el('div', 'oop-class-grid');
  for (const cls of OOP_CLASSES) {
    const isSel = selectedClassId === cls.id;
    const card = el('button', `oop-class-card${isSel ? ' is-selected' : ''}`);
    card.type = 'button';
    card.dataset.oopClass = cls.id;
    card.addEventListener('click', () => onSelectClass(cls.id));

    const imgWrap = el('div', 'oop-thumb-wrap');
    const src = ITEM_ASSET_MAP[cls.itemAssetKey];
    if (src) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = cls.hardwareDevice;
      img.decoding = 'sync';
      img.className = 'oop-studio-thumb';
      imgWrap.appendChild(img);
    }

    const headBox = el('div', 'oop-card-head');
    headBox.append(el('strong', 'oop-class-name', cls.title), el('small', 'oop-hw-name', cls.hardwareDevice));

    const section = el('div', 'oop-members');
    section.append(
      el('div', 'oop-member-row', `Constructor: ${cls.constructorSig}`),
      el('div', 'oop-member-row', `Properties: ${cls.properties.join(', ')}`),
      el('div', 'oop-member-row', `Methods: ${cls.methods.join(', ')}`)
    );

    const codeEl = el('code', 'oop-snippet', cls.snippet);
    card.append(imgWrap, headBox, section, codeEl);
    cardsRow.appendChild(card);
  }

  const active = OOP_CLASSES.find((c) => c.id === selectedClassId) || OOP_CLASSES[2];
  const detailBanner = el('div', 'oop-composition-banner');
  detailBanner.append(
    el('strong', '', `Fokus Class Aktif: ${active.title} — ${active.hardwareDevice}`),
    el(
      'p',
      '',
      `${active.role}. Komposisi OOP: objek IrrigationController menyimpan referensi ke objek SoilSensor dan WaterPump lewat constructor, sehingga 1 cetakan class dapat dipakai ulang untuk Bed A maupun Bed B.`
    )
  );

  container.append(head, cardsRow, detailBanner);
}

/**
 * Mounts and updates the S16 Coding Station IDE overlay inside the workspace stage.
 */
export function createS16CodingStageController(container, { onCodeChange, onRun, onStop, onReset, onHint }) {
  container.replaceChildren();

  const shell = el('div', 'ide-stage-shell');

  // Top toolbar
  const toolbar = el('div', 'ide-toolbar');
  const titleGroup = el('div', 'ide-title-group');
  titleGroup.append(
    el('span', 'eyebrow', 'S16 • CODING STATION (SANDBOX TERISOLASI LAPIS 1–5)'),
    el('strong', 'ide-file-label', 'irrigationController.js — JavaScript ES Offline')
  );
  const btnGroup = el('div', 'ide-btn-group');

  const runBtn = el('button', 'btn-primary ide-btn', '▶ Run & Uji T01–T10');
  runBtn.type = 'button';
  runBtn.id = 's16-run-btn';
  runBtn.addEventListener('click', () => onRun());

  const stopBtn = el('button', 'btn-danger ide-btn', '■ Stop');
  stopBtn.type = 'button';
  stopBtn.id = 's16-stop-btn';
  stopBtn.disabled = true;
  stopBtn.addEventListener('click', () => onStop());

  const resetBtn = el('button', 'btn-secondary ide-btn', '↺ Reset Starter');
  resetBtn.type = 'button';
  resetBtn.id = 's16-reset-btn';
  resetBtn.addEventListener('click', () => onReset());

  const hintBtn = el('button', 'btn-secondary ide-btn', '💡 Petunjuk (0/3)');
  hintBtn.type = 'button';
  hintBtn.id = 's16-hint-btn';
  hintBtn.addEventListener('click', () => onHint());

  btnGroup.append(runBtn, stopBtn, resetBtn, hintBtn);
  toolbar.append(titleGroup, btnGroup);

  // Main split: Code Editor (left/top) + Console & Diagnostics (bottom)
  const mainBody = el('div', 'ide-main-body');

  const editorWrap = el('div', 'ide-editor-wrap');
  const lineGutter = el('pre', 'ide-line-gutter', '1');
  lineGutter.setAttribute('aria-hidden', 'true');

  const codeLayerWrap = el('div', 'ide-code-layer');
  const highlightPre = el('pre', 'ide-highlight-pre');
  highlightPre.setAttribute('aria-hidden', 'true');
  const highlightCode = document.createElement('code');
  highlightPre.appendChild(highlightCode);

  const textarea = document.createElement('textarea');
  textarea.id = 's16-code-editor';
  textarea.className = 'ide-textarea';
  textarea.setAttribute('spellcheck', 'false');
  textarea.setAttribute('autocapitalize', 'off');
  textarea.setAttribute('autocomplete', 'off');
  textarea.setAttribute('aria-label', 'Editor kode JavaScript IrrigationController');

  const syncScroll = () => {
    highlightPre.scrollTop = textarea.scrollTop;
    highlightPre.scrollLeft = textarea.scrollLeft;
    lineGutter.scrollTop = textarea.scrollTop;
  };
  textarea.addEventListener('scroll', syncScroll);
  textarea.addEventListener('input', () => {
    renderLineNumbers(lineGutter, textarea.value);
    renderSyntaxHighlightedCode(highlightCode, textarea.value);
    syncScroll();
    onCodeChange(textarea.value);
  });
  textarea.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      textarea.value = `${textarea.value.slice(0, start)}  ${textarea.value.slice(end)}`;
      textarea.selectionStart = textarea.selectionEnd = start + 2;
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });

  codeLayerWrap.append(highlightPre, textarea);
  editorWrap.append(lineGutter, codeLayerWrap);

  // Console & Educational Error Panel
  const consolePanel = el('div', 'ide-console-panel');
  const consoleHead = el('div', 'ide-console-head');
  const consoleTitle = el('strong', '', 'Console Output & Diagnostik Sandbox');
  const consoleMeta = el('span', 'ide-console-meta', 'Belum dijalankan');
  consoleHead.append(consoleTitle, consoleMeta);

  const errorBox = el('div', 'ide-error-box');
  errorBox.id = 's16-error-explainer';
  errorBox.hidden = true;
  errorBox.setAttribute('role', 'alert');

  const hintBox = el('div', 'ide-hint-box');
  hintBox.id = 's16-hint-box';
  hintBox.hidden = true;

  const consoleLines = el('div', 'ide-console-lines');
  consoleLines.id = 's16-console-output';

  consolePanel.append(consoleHead, errorBox, hintBox, consoleLines);
  mainBody.append(editorWrap, consolePanel);
  shell.append(toolbar, mainBody);
  container.appendChild(shell);

  function update({ studentCode, running, lastRun, hintsUnlocked, unlockedHintsList }) {
    if (textarea.value !== studentCode) {
      textarea.value = studentCode;
      renderLineNumbers(lineGutter, studentCode);
      renderSyntaxHighlightedCode(highlightCode, studentCode);
      syncScroll();
    }
    runBtn.disabled = Boolean(running);
    stopBtn.disabled = !running;
    runBtn.textContent = running ? '⏳ Menjalankan di Sandbox…' : '▶ Run & Uji T01–T10';
    hintBtn.textContent = `💡 Petunjuk (${hintsUnlocked}/3)`;

    if (unlockedHintsList && unlockedHintsList.length > 0) {
      hintBox.hidden = false;
      hintBox.replaceChildren();
      for (const h of unlockedHintsList) {
        const row = el('div', 'ide-hint-item');
        row.append(el('strong', '', `${h.title}: `), document.createTextNode(h.text));
        hintBox.appendChild(row);
      }
    } else {
      hintBox.hidden = true;
    }

    if (!lastRun) {
      consoleMeta.textContent = running ? 'Eksekusi sandbox berjalan…' : 'Siap dijalankan';
      errorBox.hidden = true;
      consoleLines.replaceChildren(
        el('div', 'ide-console-muted', 'Tekan "Run & Uji T01–T10" untuk menguji programmu di sandbox terisolasi.')
      );
      return;
    }

    consoleMeta.textContent = `Revisi #${lastRun.revision} • ${lastRun.passedCount}/${lastRun.totalCount} PASS • ${lastRun.elapsedMs} ms`;
    if (lastRun.friendlyError) {
      errorBox.hidden = false;
      errorBox.textContent = lastRun.friendlyError;
    } else {
      errorBox.hidden = true;
    }

    consoleLines.replaceChildren();
    if (lastRun.logs && lastRun.logs.length > 0) {
      for (const entry of lastRun.logs) {
        consoleLines.appendChild(el('div', `ide-log-line is-${entry.level}`, `[${entry.level}] ${entry.text}`));
      }
      if (lastRun.logsTruncated) {
        consoleLines.appendChild(el('div', 'ide-console-muted', '… output console dipotong pada batas kuota aman (64 baris).'));
      }
    } else {
      consoleLines.appendChild(
        el(
          'div',
          'ide-console-muted',
          lastRun.allPassed
            ? '✓ Semua 10/10 uji T01–T10 lulus tanpa error! Lanjut ke S17 untuk mengaktifkan Mode AUTO.'
            : 'Tidak ada output console.log. Lihat detail hasil Test Runner T01–T10 di panel kanan.'
        )
      );
    }
  }

  return { update };
}

/**
 * Renders the T01–T10 Test Runner checklist in the right panel of S16.
 */
export function renderS16TestRunnerList(container, lastRun) {
  container.replaceChildren();
  const tests = lastRun?.tests && lastRun.tests.length === TEST_DEFINITIONS.length
    ? lastRun.tests
    : TEST_DEFINITIONS.map((d) => ({ id: d.id, title: d.title, passed: null, detail: 'Belum dijalankan' }));

  for (const t of tests) {
    const row = el(
      'div',
      `test-runner-row ${t.passed === true ? 'is-pass' : t.passed === false ? 'is-fail' : 'is-idle'}`
    );
    const badge = el('span', 'test-id-badge', `${t.passed === true ? '✓' : t.passed === false ? '✕' : '•'} ${t.id}`);
    const info = el('div', 'test-info-col');
    info.append(el('strong', 'test-title', t.title), el('small', 'test-detail', t.detail));
    row.append(badge, info);
    container.appendChild(row);
  }
}
