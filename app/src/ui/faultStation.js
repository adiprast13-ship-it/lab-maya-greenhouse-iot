/**
 * CP07 — Safe-DOM Stage Renderers for Misi 5: Fault, Debugging & Commissioning (S18–S22).
 *
 * Security & UX invariants:
 * - ZERO `.innerHTML` — all DOM nodes built via createElement / textContent.
 * - S19 Dashboard column renders EXCLUSIVELY from `state.dashboard.lastMessage` (MQTT broker provenance).
 * - S21 Debugging IDE mounts once so cursor/typing focus is preserved across renders.
 * - Zero outer vertical page scroll on desktop 16:9 viewports (1366x768, 1280x720, 1920x1080).
 */

import {
  DASHBOARD_STALE_AFTER_SEC,
  SENSOR_TIMEOUT_SEC,
  computeDashboardStaleness,
  evaluateFinalCommissioningChecklist,
} from '../core/faults/faultEngine.js';
import {
  FAULT_TEST_DEFINITIONS,
  S21_DEBUGGING_HINTS,
} from '../core/coding/faultTestRunner.js';
import {
  renderLineNumbers,
  renderSyntaxHighlightedCode,
} from './codingStation.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = String(text);
  return node;
}

function makeBadge(text, tone = 'neutral') {
  return el('span', `cp07-badge cp07-badge-${tone}`, text);
}

/**
 * S18 — Normal Operation Baseline & Fluctuation Stability Comparison Stage.
 */
export function renderS18FaultStage(container, state, sensorReading) {
  container.replaceChildren();
  const m5 = state.missions.M5;
  const baseline = state.faults.normalBaseline;
  const fluc = m5.fluctuationResult;

  const wrap = el('div', 'cp07-stage-shell');

  const head = el('div', 'cp07-stage-head');
  const titleWrap = el('div', '');
  titleWrap.append(
    el('span', 'eyebrow', 'MISI 5 • S18 NORMAL OPERATION & STABILITAS FLUKTUASI'),
    el('h4', 'cp07-stage-title', 'Rekam Baseline Otomatis & Bandingkan Kendali 1 Ambang vs Histeresis')
  );
  head.append(
    titleWrap,
    makeBadge(
      `World State ${state.worldState} • ${state.controller.mode === 'STUDENT_OOP_AUTO' ? 'AUTO AKTIF' : 'MANUAL'}`,
      'ok'
    )
  );
  wrap.appendChild(head);

  // Top live metrics strip
  const metrics = el('div', 'cp07-metric-strip');
  const mItems = [
    ['Kelembapan Bed A', sensorReading?.calibratedPct !== null && sensorReading?.calibratedPct !== undefined ? `${sensorReading.calibratedPct}%` : '—'],
    ['Status Pompa', state.bedA.pump.on ? '▶ ON (AUTO)' : '⏹ OFF'],
    ['Tangki Air', `${Math.round(state.tank.levelPct)}%`],
    ['Telemetri MQTT', state.broker.connected ? `Online (seq #${state.telemetry.sequence})` : 'Offline'],
  ];
  mItems.forEach(([lbl, val]) => {
    const tile = el('div', 'cp07-metric-tile');
    tile.append(el('span', 'cp07-metric-lbl', lbl), el('strong', 'cp07-metric-val', val));
    metrics.appendChild(tile);
  });
  wrap.appendChild(metrics);

  // Fluctuation comparison cards (1-threshold vs student dual-threshold hysteresis)
  const compGrid = el('div', 'cp07-compare-grid');
  const seriesValues = fluc?.values || [34, 36, 34, 36, 46];

  const buildTraceCard = ({ title, subtitle, states, transitions, tone, note }) => {
    const card = el('div', `cp07-compare-card is-${tone}`);
    const cardHead = el('div', 'cp07-compare-head');
    cardHead.append(
      el('strong', '', title),
      makeBadge(transitions !== null ? `${transitions} Transisi Pompa` : 'Belum diuji', tone)
    );
    card.append(cardHead, el('p', 'cp07-subcopy', subtitle));

    const seqRow = el('div', 'cp07-seq-row');
    seriesValues.forEach((val, idx) => {
      const st = states ? (states[idx] ? 'ON' : 'OFF') : '—';
      const pill = el('div', `cp07-seq-step${states ? (states[idx] ? ' is-on' : ' is-off') : ''}`);
      pill.append(el('span', 'cp07-seq-m', `${val}%`), el('strong', 'cp07-seq-p', st));
      seqRow.appendChild(pill);
    });
    card.append(seqRow, el('p', 'cp07-footnote', note));
    return card;
  };

  compGrid.append(
    buildTraceCard({
      title: 'Baseline: Kendali 1 Ambang (<35% ON, ≥35% OFF)',
      subtitle: 'Tanpa pita histeresis, nilai 34% ↔ 36% membuat pompa menyala-mati berulang kali.',
      states: fluc ? fluc.singleStates : null,
      transitions: fluc ? fluc.singleTransitions : null,
      tone: fluc ? 'warn' : 'neutral',
      note: fluc
        ? `Chatter terdeteksi: ${fluc.singleTransitions} perubahan status hanya dalam 5 pembacaan!`
        : 'Tekan "Jalankan Uji Fluktuasi" di panel kanan untuk melihat simulasi aktual.',
    }),
    buildTraceCard({
      title: 'Program Siswamu: Histeresis (Sandbox Aktual)',
      subtitle: 'Pita [35%–45%] menahan status pompa agar tidak goyah oleh fluktuasi kecil.',
      states: fluc ? fluc.dualStates : null,
      transitions: fluc ? fluc.dualTransitions : null,
      tone: fluc ? (fluc.fewerTransitions ? 'ok' : 'danger') : 'neutral',
      note: fluc
        ? fluc.fewerTransitions
          ? `Stabil: hanya ${fluc.dualTransitions} transisi (${fluc.singleTransitions - fluc.dualTransitions}× lebih sedikit daripada 1 ambang).`
          : 'Transisi belum lebih sedikit daripada 1 ambang — periksa logika histeresis.'
        : 'Program OOP milikmu akan dieksekusi langsung di sandbox terhadap seri [34, 36, 34, 36, 46].',
    })
  );
  wrap.appendChild(compGrid);

  // Baseline record card
  const baseCard = el('div', `cp07-baseline-card${baseline ? ' is-recorded' : ''}`);
  if (baseline) {
    baseCard.append(
      el('strong', '', '✓ Baseline Operasi Normal Tercatat'),
      el(
        'span',
        '',
        `t=${baseline.capturedAtSec}s • Kelembapan ${baseline.moisturePct}% • Pompa ${baseline.pumpOn ? 'ON' : 'OFF'} • Tangki ${baseline.tankLevelPct}% • Air ${baseline.waterUsedLiters} L • MQTT seq #${baseline.telemetrySequence}`
      )
    );
  } else {
    baseCard.append(
      el('strong', '', 'Baseline Operasi Normal Belum Dicatat'),
      el('span', '', 'Tekan "Rekam Baseline Operasi Normal" di panel kanan sebelum memulai uji gangguan.')
    );
  }
  wrap.appendChild(baseCard);

  container.appendChild(wrap);
}

/**
 * S19 — Network Failure Dual-Panel Monitor: Local AUTO Controller vs MQTT Dashboard (Stale > 6s).
 */
export function renderS19FaultStage(container, state, sensorReading) {
  container.replaceChildren();
  const flt = state.faults;
  const dash = state.dashboard;
  const lastMsg = dash.lastMessage;
  const staleInfo = computeDashboardStaleness({
    nowSec: state.clock.nowSec,
    lastMessagePublishSec: lastMsg?.publish_time_s ?? null,
    brokerConnected: state.broker.connected,
  });

  const wrap = el('div', 'cp07-stage-shell');
  const head = el('div', 'cp07-stage-head');
  const titleWrap = el('div', '');
  titleWrap.append(
    el('span', 'eyebrow', 'MISI 5 • S19 NETWORK FAILURE (KONTROL LOKAL VS DASHBOARD MQTT)'),
    el('h4', 'cp07-stage-title', 'Jaringan Putus: Kontrol Lokal Tetap Jalan, Dashboard Wajib Menandai STALE (> 6 dtk)')
  );
  head.append(
    titleWrap,
    makeBadge(
      flt.networkFaultActive ? '🔴 JARINGAN MQTT TERPUTUS' : '🟢 JARINGAN MQTT ONLINE',
      flt.networkFaultActive ? 'danger' : 'ok'
    )
  );
  wrap.appendChild(head);

  const split = el('div', 'cp07-split-grid');

  // LEFT: Local ESP32 Edge Controller (REAL live engine state)
  const localCard = el('div', 'cp07-panel-card is-local');
  const localHead = el('div', 'cp07-compare-head');
  localHead.append(
    el('strong', '', '1. ESP32 Lokal — Bed A (Edge Control)'),
    makeBadge('🟢 LOKAL AKTIF', 'ok')
  );
  localCard.appendChild(localHead);
  localCard.appendChild(
    el(
      'p',
      'cp07-subcopy',
      'Mikrokontroler membaca sensor langsung lewat pin GPIO34 dan menjalankan program OOP tanpa bergantung pada broker jaringan.'
    )
  );
  const localStats = el('div', 'cp07-kv-grid');
  [
    ['Kelembapan Aktual Bed A', sensorReading?.calibratedPct !== null && sensorReading?.calibratedPct !== undefined ? `${sensorReading.calibratedPct}%` : '—'],
    ['Status Pompa Lokal', state.bedA.pump.on ? '▶ ON (Aktif)' : '⏹ OFF'],
    ['Aliran Air Bed A', state.bedA.irrigation.isFlowing ? '💧 Air Mengalir' : `⏹ Berhenti (${state.bedA.irrigation.flowReason})`],
    ['Tangki Air', `${Math.round(state.tank.levelPct)}%`],
    ['Keputusan Kode Terakhir', state.coding.lastAutoDecision ? `M=${state.coding.lastAutoDecision.moisturePct}% → ${state.coding.lastAutoDecision.desiredPumpOn ? 'ON' : 'OFF'}` : 'Belum dijalankan saat offline'],
    ['Jam Simulasi Virtual', `t = ${state.clock.nowSec} dtk${state.clock.paused ? ' (JEDA)' : ''}`],
  ].forEach(([k, v]) => {
    const row = el('div', 'cp07-kv-tile');
    row.append(el('span', 'cp07-kv-k', k), el('strong', 'cp07-kv-v', v));
    localStats.appendChild(row);
  });
  localCard.appendChild(localStats);

  // RIGHT: Remote MQTT Dashboard (STRICT BROKER PROVENANCE ONLY!)
  const dashTone = staleInfo.isStale ? 'danger' : flt.networkFaultActive ? 'warn' : 'ok';
  const dashCard = el('div', `cp07-panel-card is-dash is-${dashTone}`);
  const dashHead = el('div', 'cp07-compare-head');
  dashHead.append(
    el('strong', '', '2. Dashboard Monitoring MQTT (Remote)'),
    makeBadge(staleInfo.statusLabel, dashTone)
  );
  dashCard.appendChild(dashHead);

  const banner = el('div', `cp07-stale-banner is-${dashTone}`);
  banner.textContent = staleInfo.isStale
    ? `⚠ PERINGATAN DATA LAMA (STALE): Paket terakhir diterima ${staleInfo.ageSec} detik lalu (> batas ${DASHBOARD_STALE_AFTER_SEC} detik). Nilai di bawah BUKAN kondisi aktual!`
    : flt.networkFaultActive
      ? `⏳ Koneksi terputus — paket terakhir berumur ${staleInfo.ageSec ?? 0} detik. Setelah > ${DASHBOARD_STALE_AFTER_SEC} detik dashboard wajib menandai STALE.`
      : `✓ Broker mqtt://lab-broker terhubung. Data dashboard segar (umur ${staleInfo.ageSec ?? 0} detik, interval 2 detik).`;
  dashCard.appendChild(banner);

  const dashStats = el('div', 'cp07-kv-grid');
  [
    ['Kelembapan (Paket MQTT)', lastMsg && lastMsg.moisture_index !== null ? `${lastMsg.moisture_index}%${staleInfo.isStale ? ' (LAMA)' : ''}` : '—'],
    ['Pompa (Paket MQTT)', lastMsg ? `${lastMsg.pump}${staleInfo.isStale ? ' (LAMA)' : ''}` : '—'],
    ['Broker & Topik', `${state.broker.connected ? 'Terhubung' : 'TERPUTUS'} • ${dash.subscribedTopic || '—'}`],
    ['Sequence Terakhir', lastMsg ? `#${lastMsg.sequence} (publish t=${lastMsg.publish_time_s}s)` : '—'],
    ['Umur Paket Dashboard', staleInfo.ageSec !== null ? `${staleInfo.ageSec} detik (batas > ${DASHBOARD_STALE_AFTER_SEC} dtk)` : '—'],
    ['Total Paket Diterima', `${dash.receivedCount} paket`],
  ].forEach(([k, v]) => {
    const row = el('div', 'cp07-kv-tile');
    row.append(el('span', 'cp07-kv-k', k), el('strong', 'cp07-kv-v', v));
    dashStats.appendChild(row);
  });
  dashCard.appendChild(dashStats);

  split.append(localCard, dashCard);
  wrap.appendChild(split);
  container.appendChild(wrap);
}

/**
 * S20 — Sensor Failure Monitor: Startup Protection & 10-Second SENSOR_TIMEOUT Watchdog.
 */
export function renderS20FaultStage(container, state, sensorReading) {
  container.replaceChildren();
  const flt = state.faults;
  const m5 = state.missions.M5;
  const age = flt.sensorFaultActive ? flt.sensorAgeSec : 0;
  const pct = Math.min(100, Math.round((age / SENSOR_TIMEOUT_SEC) * 100));
  const tone = flt.sensorTimeoutTriggered ? 'danger' : flt.sensorFaultActive ? 'warn' : 'ok';

  const wrap = el('div', 'cp07-stage-shell');
  const head = el('div', 'cp07-stage-head');
  const titleWrap = el('div', '');
  titleWrap.append(
    el('span', 'eyebrow', 'MISI 5 • S20 SENSOR FAILURE & WATCHDOG 10 DETIK'),
    el('h4', 'cp07-stage-title', 'Proteksi Startup (Tanpa Sampel = OFF) & Batas Timeout Sensor 10 Detik')
  );
  head.append(
    titleWrap,
    makeBadge(
      flt.sensorTimeoutTriggered
        ? '⛔ SENSOR_TIMEOUT • FAULT LATCH'
        : flt.sensorFaultActive
          ? `⏳ SINYAL TERPUTUS (${age}/${SENSOR_TIMEOUT_SEC} dtk)`
          : '🟢 SENSOR VALID',
      tone
    )
  );
  wrap.appendChild(head);

  // Top 2 status cards: Startup protection + Sensor signal
  const topRow = el('div', 'cp07-split-grid');

  const startupCard = el('div', `cp07-panel-card ${m5.startupProtectionObserved ? 'is-ok' : ''}`);
  startupCard.append(
    el('div', 'cp07-compare-head', undefined),
  );
  startupCard.firstChild.append(
    el('strong', '', 'A. Startup Protection (sampledAt === null)'),
    makeBadge(m5.startupProtectionObserved ? '✓ LULUS (F01)' : 'Belum Diuji', m5.startupProtectionObserved ? 'ok' : 'neutral')
  );
  startupCard.appendChild(
    el(
      'p',
      'cp07-subcopy',
      'Saat mikrokontroler baru menyala sebelum menerima sampel valid pertama, kelembapan kosong/invalid TIDAK BOLEH dianggap 0% dan pompa wajib tetap OFF.'
    )
  );

  const signalCard = el('div', `cp07-panel-card is-${tone}`);
  const sigHead = el('div', 'cp07-compare-head');
  sigHead.append(
    el('strong', '', 'B. Sinyal Sensor Kelembapan Bed A'),
    makeBadge(sensorReading?.signalValid ? `VALID (${sensorReading.calibratedPct}%)` : 'INVALID (BUKAN 0%)', sensorReading?.signalValid ? 'ok' : 'danger')
  );
  signalCard.append(
    sigHead,
    el(
      'p',
      'cp07-subcopy',
      sensorReading?.signalValid
        ? `Pembacaan aktif: ${sensorReading.calibratedPct}% (ADC ${sensorReading.rawAdc}) • Sampel valid terakhir t=${flt.lastValidSampleSec ?? state.clock.nowSec}s.`
        : `Kabel/sampel sensor terputus! Pembacaan = null (TIDAK dijadikan 0%). Sampel valid terakhir: ${flt.lastValidMoisturePct ?? '—'}% pada t=${flt.lastValidSampleSec ?? '—'}s.`
    )
  );
  topRow.append(startupCard, signalCard);
  wrap.appendChild(topRow);

  // Center Countdown Watchdog Bar
  const watchCard = el('div', `cp07-watchdog-card is-${tone}`);
  const wHead = el('div', 'cp07-compare-head');
  wHead.append(
    el('strong', '', 'Watchdog Umur Sampel Sensor (Virtual Clock)'),
    el('strong', 'cp07-countdown-num', `${age} / ${SENSOR_TIMEOUT_SEC} detik`)
  );
  const track = el('div', 'cp07-bar-track');
  const fill = el('div', `cp07-bar-fill is-${tone}`);
  fill.style.width = `${pct}%`;
  track.appendChild(fill);

  const wGrid = el('div', 'cp07-metric-strip');
  [
    ['Status Pompa Bed A', state.bedA.pump.on ? '▶ ON (Waspada!)' : '⏹ OFF (Aman)'],
    ['Status Fault Latch', flt.faultLatched ? '🔒 TERKUNCI (SENSOR_TIMEOUT)' : 'Terbuka'],
    ['Jam Simulasi Virtual', `t = ${state.clock.nowSec} dtk${state.clock.paused ? ' (JEDA)' : ''}`],
    ['Waktu Trigger Timeout', flt.sensorTimeoutAtSec !== null ? `t = ${flt.sensorTimeoutAtSec} dtk` : 'Belum terpicu'],
  ].forEach(([k, v]) => {
    const t = el('div', 'cp07-metric-tile');
    t.append(el('span', 'cp07-metric-lbl', k), el('strong', 'cp07-metric-val', v));
    wGrid.appendChild(t);
  });
  watchCard.append(wHead, track, wGrid);
  wrap.appendChild(watchCard);

  // Bottom v1 Probe Diagnostic Card
  const probeBox = el('div', `cp07-baseline-card${m5.sensorTimeoutObserved ? ' is-recorded' : ''}`);
  if (m5.sensorTimeoutObserved) {
    probeBox.append(
      el(
        'strong',
        '',
        m5.sensorBaselineFailedObserved
          ? '⚠ Temuan Kegagalan Program v1 Tercatat (FAILED → Siap Diagnosis di S21)'
          : '✓ Analisis Timeout Tercatat (Perbandingan Baseline Tanpa Timeout Selesai)'
      ),
      el(
        'span',
        '',
        m5.sensorBaselineFailedObserved
          ? 'Pada t ≥ 10 detik tanpa sampel baru, program S16 (v1) masih menyalakan pompa karena belum menghitung umur sampel & fault latch. Lanjut ke S21 Debugging Station untuk memperbaikinya!'
          : 'Engine mencatat bukti timeout 10 detik serta perilaku baseline tanpa timeout. Lanjut ke S21 Debugging Station untuk verifikasi F01–F06 & fault latch.'
      )
    );
  } else {
    probeBox.append(
      el('strong', '', 'Langkah Observasi S20'),
      el('span', '', '1) Uji Startup Protection → 2) Putuskan Sensor saat pompa ON → 3) Majukan waktu hingga ≥ 10 detik → 4) Evaluasi respon program v1.')
    );
  }
  wrap.appendChild(probeBox);

  container.appendChild(wrap);
}

/**
 * S21 — Debugging Station IDE Controller (mounted once so editing never loses focus!).
 */
export function createS21DebuggingStageController(container, callbacks) {
  container.replaceChildren();

  const shell = el('div', 'ide-stage-shell');

  // 5-Step Debugging Chain Bar: FAILED -> DIAGNOSIS -> REVISION -> RETEST -> PASSED
  const chainBar = el('div', 'cp07-chain-bar');
  const chainSteps = [
    ['failed', '1. FAILED'],
    ['diagnosis', '2. DIAGNOSIS'],
    ['revision', '3. REVISION'],
    ['retest', '4. RETEST'],
    ['passed', '5. PASSED'],
  ];
  const chainNodes = {};
  chainSteps.forEach(([key, label]) => {
    const chip = el('span', 'cp07-chain-step', label);
    chainNodes[key] = chip;
    chainBar.appendChild(chip);
  });
  shell.appendChild(chainBar);

  // Toolbar (identical layout to S16 IDE)
  const toolbar = el('div', 'ide-toolbar');
  const leftMeta = el('div', 'ide-title-group');
  const diffBadge = el('span', 'cp07-diff-pill', 'v1 → siap diperbaiki');
  leftMeta.append(
    el('span', 'eyebrow', 'S21 • DEBUGGING STATION (PATCH FAIL-SAFE & FAULT LATCH)'),
    diffBadge
  );

  const btnGroup = el('div', 'ide-btn-group');
  const runBtn = el('button', 'btn-primary ide-btn', '▶ Simpan & Uji F01–F06 + T01–T10');
  runBtn.type = 'button';
  runBtn.id = 's21-run-btn';
  const stopBtn = el('button', 'btn-danger ide-btn', '■ Stop');
  stopBtn.type = 'button';
  stopBtn.id = 's21-stop-btn';
  stopBtn.disabled = true;
  const scaffoldBtn = el('button', 'btn-secondary ide-btn', '+ Panduan');
  scaffoldBtn.type = 'button';
  scaffoldBtn.id = 's21-scaffold-btn';
  const hintBtn = el('button', 'btn-secondary ide-btn', '💡 Petunjuk (0/3)');
  hintBtn.type = 'button';
  hintBtn.id = 's21-hint-btn';
  btnGroup.append(runBtn, stopBtn, scaffoldBtn, hintBtn);
  toolbar.append(leftMeta, btnGroup);
  shell.appendChild(toolbar);

  // Main body: Code Editor + Console (100% consistent with S16 IDE styling!)
  const mainBody = el('div', 'ide-main-body');
  const editorWrap = el('div', 'ide-editor-wrap');
  const gutter = el('pre', 'ide-line-gutter', '1');
  gutter.setAttribute('aria-hidden', 'true');
  const codeStack = el('div', 'ide-code-layer');
  const highlightPre = el('pre', 'ide-highlight-pre');
  highlightPre.setAttribute('aria-hidden', 'true');
  const highlightCode = document.createElement('code');
  highlightPre.appendChild(highlightCode);
  const textarea = document.createElement('textarea');
  textarea.id = 's21-code-editor';
  textarea.className = 'ide-textarea';
  textarea.setAttribute('aria-label', 'Editor patch kode fail-safe S21');
  textarea.setAttribute('spellcheck', 'false');
  textarea.setAttribute('autocomplete', 'off');
  textarea.setAttribute('autocapitalize', 'off');
  codeStack.append(highlightPre, textarea);
  editorWrap.append(gutter, codeStack);

  // Console / Error / Hint drawer
  const consolePanel = el('div', 'ide-console-panel');
  const consoleHead = el('div', 'ide-console-head');
  const consoleStatus = el('span', 'ide-console-meta', 'Siap diagnosis & patch');
  consoleHead.append(el('strong', '', 'Console Debugging & Ringkasan Diff'), consoleStatus);
  const errorBox = el('div', 'ide-error-box');
  errorBox.id = 's21-error-explainer';
  errorBox.hidden = true;
  errorBox.setAttribute('role', 'alert');
  const hintBox = el('div', 'ide-hint-box');
  hintBox.hidden = true;
  const consoleBody = el('div', 'ide-console-lines');
  consolePanel.append(consoleHead, errorBox, hintBox, consoleBody);
  mainBody.append(editorWrap, consolePanel);
  shell.appendChild(mainBody);

  container.appendChild(shell);

  let currentCode = '';
  const syncScroll = () => {
    highlightPre.scrollTop = textarea.scrollTop;
    highlightPre.scrollLeft = textarea.scrollLeft;
    gutter.scrollTop = textarea.scrollTop;
  };
  textarea.addEventListener('scroll', syncScroll);
  textarea.addEventListener('input', () => {
    currentCode = textarea.value;
    renderSyntaxHighlightedCode(highlightCode, currentCode);
    renderLineNumbers(gutter, currentCode);
    syncScroll();
    callbacks.onCodeChange(currentCode);
  });
  textarea.addEventListener('keydown', (ev) => {
    if (ev.key === 'Tab') {
      ev.preventDefault();
      const s = textarea.selectionStart;
      const e = textarea.selectionEnd;
      textarea.value = `${textarea.value.slice(0, s)}  ${textarea.value.slice(e)}`;
      textarea.selectionStart = textarea.selectionEnd = s + 2;
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });

  runBtn.addEventListener('click', () => callbacks.onRun());
  stopBtn.addEventListener('click', () => callbacks.onStop());
  scaffoldBtn.addEventListener('click', () => callbacks.onInsertScaffold());
  hintBtn.addEventListener('click', () => callbacks.onHint());

  return {
    update({ studentCode, running, diagnosisValid, lastRun, diffSummary, m5, hintsUnlocked }) {
      if (studentCode !== currentCode && document.activeElement !== textarea) {
        currentCode = studentCode;
        textarea.value = currentCode;
        renderSyntaxHighlightedCode(highlightCode, currentCode);
        renderLineNumbers(gutter, currentCode);
        syncScroll();
      } else if (textarea.value === '' && studentCode) {
        currentCode = studentCode;
        textarea.value = currentCode;
        renderSyntaxHighlightedCode(highlightCode, currentCode);
        renderLineNumbers(gutter, currentCode);
        syncScroll();
      }

      // Chain state highlights
      chainNodes.failed.className = `cp07-chain-step ${m5.sensorTimeoutObserved ? 'is-done' : ''}`;
      chainNodes.diagnosis.className = `cp07-chain-step ${m5.diagnosisValid ? 'is-done' : 'is-active'}`;
      chainNodes.revision.className = `cp07-chain-step ${m5.codeRevisionRecorded ? 'is-done' : m5.diagnosisValid ? 'is-active' : ''}`;
      chainNodes.retest.className = `cp07-chain-step ${lastRun ? (m5.faultTestsPassed ? 'is-done' : 'is-active') : ''}`;
      chainNodes.passed.className = `cp07-chain-step ${m5.faultTestsPassed ? 'is-done' : ''}`;

      runBtn.disabled = running || !diagnosisValid;
      runBtn.textContent = running
        ? '⏳ Menjalankan F01–F06…'
        : !diagnosisValid
          ? '🔒 Selesaikan Diagnosis Dulu'
          : '▶ Simpan & Uji F01–F06 + T01–T10';
      stopBtn.disabled = !running;
      hintBtn.textContent = `💡 Petunjuk (${hintsUnlocked}/${S21_DEBUGGING_HINTS.length})`;

      if (diffSummary) {
        diffBadge.textContent = diffSummary.changed
          ? `Diff v1→v${lastRun?.revision || 2}: +${diffSummary.addedCount} / -${diffSummary.removedCount} baris`
          : `v${lastRun?.revision || 1}: tanpa selisih baris`;
      } else {
        diffBadge.textContent = 'v1 → siap diperbaiki';
      }

      if (hintsUnlocked > 0) {
        hintBox.hidden = false;
        hintBox.replaceChildren();
        S21_DEBUGGING_HINTS.slice(0, hintsUnlocked).forEach((h) => {
          const row = el('div', 'ide-hint-item');
          row.append(el('strong', '', `${h.title}: `), document.createTextNode(h.body));
          hintBox.appendChild(row);
        });
      } else {
        hintBox.hidden = true;
      }

      consoleBody.replaceChildren();
      if (lastRun) {
        consoleStatus.textContent = lastRun.allPassed && lastRun.tSuiteAllPassed
          ? `✓ LULUS: 6/6 F01–F06 & 10/10 T01–T10 (${lastRun.elapsedMs} ms)`
          : `F01–F06: ${lastRun.passedCount}/${lastRun.totalCount} • T01–T10: ${lastRun.tSuiteAllPassed ? 'LULUS' : 'GAGAL'}`;
        const firstFail = (lastRun.results || []).find((r) => !r.passed);
        if (lastRun.friendlyError || firstFail) {
          errorBox.hidden = false;
          errorBox.textContent = lastRun.friendlyError || `${firstFail.id} (${firstFail.title}): ${firstFail.detail}`;
        } else {
          errorBox.hidden = true;
        }
        if (diffSummary?.changed) {
          consoleBody.appendChild(
            el(
              'div',
              'ide-log-line is-log',
              `[Diff v1→Revisi #${lastRun.revision}] +${diffSummary.addedCount} baris ditambah, -${diffSummary.removedCount} baris diubah/dihapus.`
            )
          );
        }
        if (lastRun.allPassed && lastRun.tSuiteAllPassed) {
          consoleBody.appendChild(
            el('div', 'ide-console-muted', '✓ Seluruh uji keandalan F01–F06 & regresi T01–T10 lulus! Lanjut ke tab "3. Fault Latch".')
          );
        }
      } else {
        errorBox.hidden = true;
        consoleStatus.textContent = diagnosisValid ? 'Siap retest' : 'Menunggu diagnosis';
        consoleBody.appendChild(
          el(
            'div',
            'ide-console-muted',
            diagnosisValid
              ? 'Edit kode di atas untuk menambahkan umur sampel, timeoutSec, & faultLatched, lalu klik Simpan & Uji.'
              : 'Lengkapi 3 item Diagnosis di panel kanan untuk membuka tombol Simpan & Uji Ulang.'
          )
        );
      }
    },
  };
}

/**
 * S21 Right-Panel F01–F06 Test Result List Renderer (identical crisp styling to S16 T01–T10).
 */
export function renderS21FaultTestList(container, faultLastRun) {
  container.replaceChildren();
  const map = new Map((faultLastRun?.results || []).map((r) => [r.id, r]));
  FAULT_TEST_DEFINITIONS.forEach((def) => {
    const res = map.get(def.id);
    const cls = !res ? 'is-idle' : res.passed ? 'is-pass' : 'is-fail';
    const row = el('div', `test-runner-row ${cls}`);
    row.dataset.faultTestId = def.id;
    const badge = el('span', 'test-id-badge', `${res ? (res.passed ? '✓' : '✕') : '•'} ${def.id}`);
    const info = el('div', 'test-info-col');
    info.append(el('strong', 'test-title', def.title), el('small', 'test-detail', res ? res.detail : def.desc));
    row.append(badge, info);
    container.appendChild(row);
  });
}

/**
 * S22 — Final Commissioning 12-Item Live Matrix & Internal Commissioning Certificate.
 */
export function renderS22CommissioningStage(container, state) {
  container.replaceChildren();
  const check = evaluateFinalCommissioningChecklist(state);
  const m5 = state.missions.M5;

  const wrap = el('div', 'cp07-stage-shell');
  const head = el('div', 'cp07-stage-head');
  const titleWrap = el('div', '');
  titleWrap.append(
    el('span', 'eyebrow', 'MISI 5 • S22 FINAL COMMISSIONING (WORLD STATE 4 — RELIABLE SMART)'),
    el('h4', 'cp07-stage-title', 'Matriks 12 Indikator Keandalan Sistem Aktual Bed A')
  );
  head.append(
    titleWrap,
    makeBadge(
      `${check.passedCount}/${check.totalCount} Indikator Lulus`,
      check.allPassed ? 'ok' : 'warn'
    )
  );
  wrap.appendChild(head);

  const grid = el('div', 'cp07-comm-grid');
  check.items.forEach((item, idx) => {
    const row = el('div', `cp07-comm-item ${item.ok ? 'is-pass' : 'is-fail'}`);
    row.dataset.commId = item.id;
    const top = el('div', 'cp07-comm-top');
    top.append(
      el('strong', '', `${item.ok ? '✓' : '✗'} ${idx + 1}. ${item.label}`),
      el('span', 'cp07-comm-tag', item.ok ? 'TERVERIFIKASI' : 'BELUM')
    );
    row.appendChild(top);
    grid.appendChild(row);
  });
  wrap.appendChild(grid);

  const certData = state.journal.commissioningCertificate;
  const dbgData = state.journal.debuggingReport;
  if (m5.commissioningPassed && certData) {
    const cert = el('div', 'cp07-cert-banner');
    cert.append(
      el('strong', 'cp07-cert-title', `🏆 Sertifikat Commissioning Internal (Simulasi) — ${certData.worldStateLabel}`),
      el(
        'p',
        'cp07-cert-meta',
        `Peserta: ${certData.studentIdentity} • Checklist: ${certData.checklistSummary} • Skor M5: ${dbgData?.autoScoreM5 || '20/20'} • Total M1–M5: ${certData.totalScoreM1ToM5} • Kode Revisi #${dbgData?.sensorFaultProof?.codeRevision || state.coding.codeRevision}`
      ),
      el('small', 'cp07-cert-notice', certData.disclaimer)
    );
    wrap.appendChild(cert);
  }

  container.appendChild(wrap);
}
