/**
 * CP07 — Deterministic Fault, Stale-Detection, Sensor-Timeout, & Fault-Latch Engine (Misi 5: S18–S22).
 *
 * Non-negotiable contracts (Blueprint v1.0 Bab VI & GHS-SUP-005 §30–§36 & qa/fixtures.json):
 * - Single time source: VirtualClock.nowSec (NEVER wall-clock Date.now() / setTimeout).
 * - Telemetry interval: 2 virtual seconds.
 * - Dashboard stale boundary: ageSec > 6 virtual seconds (strictly greater than 6s without fresh broker msg).
 * - Sensor timeout boundary: ageSec >= 10 virtual seconds since lastValidSampleSec (or null on startup).
 * - Startup protection: before first valid sample arrives (lastValidSampleSec === null), pump MUST stay OFF.
 * - Fault latch policy: once SENSOR_TIMEOUT triggers, faultLatched = true keeps pump OFF even after sensor
 *   resumes sending valid samples, until operator/student explicitly confirms recovery!
 * - Zero fake failures: if student already wrote fail-safe logic, compare against an explicit unpatched baseline.
 */

export const TELEMETRY_INTERVAL_SEC = 2;
export const DASHBOARD_STALE_AFTER_SEC = 6;
export const SENSOR_TIMEOUT_SEC = 10;

export const FLUCTUATION_SERIES = Object.freeze([34, 36, 34, 36, 46]);

export const FLUCTUATION_ANALYSIS_OPTIONS = Object.freeze([
  {
    id: 'fluc_hysteresis_reduces_chatter',
    label: 'Pita histeresis menahan status pompa di antara ambang bawah dan atas sehingga mencegah pompa ON/OFF berulang (chatter) saat nilai berfluktuasi.',
    accurate: true,
  },
  {
    id: 'fluc_single_threshold_chatters',
    label: 'Kendali satu ambang (<35% ON, >=35% OFF) memicu perubahan status pompa jauh lebih sering saat nilai naik-turun di sekitar 35%.',
    accurate: true,
  },
  {
    id: 'fluc_single_is_better',
    label: 'Kendali satu ambang selalu lebih awet karena pompa menyala dan mati setiap satu detik.',
    accurate: false,
  },
  {
    id: 'fluc_ignore_sensor',
    label: 'Fluktuasi sensor diatasi dengan mematikan sensor dan menyalakan pompa terus-menerus.',
    accurate: false,
  },
]);

export const DEBUGGING_DIAGNOSIS_ITEMS = Object.freeze([
  {
    id: 'diag_timeout_cause',
    prompt: '1. Mengapa pompa tetap berbahaya menyala (ON) saat sensor berhenti mengirim sampel baru selama >= 10 detik?',
    expected: 'missing_sample_age_timeout',
    options: [
      {
        id: 'missing_sample_age_timeout',
        label: 'Program lama hanya memakai nilai terakhir tanpa menghitung umur sampel (nowSec - lastSampleSec >= 10 detik).',
      },
      {
        id: 'broker_port_wrong',
        label: 'Karena alamat broker MQTT berubah otomatis menjadi offline.',
      },
      {
        id: 'tank_too_large',
        label: 'Karena kapasitas tangki air melebihi 100%.',
      },
    ],
  },
  {
    id: 'diag_startup_policy',
    prompt: '2. Apa perilaku aman wajib apabila mikrokontroler baru menyala dan belum pernah menerima satu pun sampel valid (sampledAt === null)?',
    expected: 'keep_pump_off_no_zero',
    options: [
      {
        id: 'keep_pump_off_no_zero',
        label: 'Pompa wajib tetap OFF dan data kosong/invalid tidak pernah dianggap 0%.',
      },
      {
        id: 'treat_null_as_zero',
        label: 'Anggap kelembapan 0% lalu segera nyalakan pompa agar tanaman tidak kering.',
      },
      {
        id: 'random_guess',
        label: 'Gunakan angka acak antara 35% dan 45%.',
      },
    ],
  },
  {
    id: 'diag_latch_policy',
    prompt: '3. Setelah SENSOR_TIMEOUT terjadi lalu kabel sensor disambungkan kembali, bagaimana kebijakan pemulihan (fault latch) yang aman?',
    expected: 'hold_off_until_confirmed',
    options: [
      {
        id: 'hold_off_until_confirmed',
        label: 'Pompa tetap terkunci OFF walau sensor kembali valid, sampai operator/siswa mengonfirmasi pemulihan secara eksplisit.',
      },
      {
        id: 'auto_restart_immediately',
        label: 'Pompa langsung menyala otomatis tanpa memberi tahu operator bahwa pernah terjadi timeout.',
      },
      {
        id: 'disable_timeout_forever',
        label: 'Matikan fitur timeout selamanya setelah gangguan pertama selesai.',
      },
    ],
  },
]);

export const DEBUGGING_DIAGNOSIS_IDS = Object.freeze(DEBUGGING_DIAGNOSIS_ITEMS.map((d) => d.id));

export function createInitialFaultState() {
  return {
    networkFaultActive: false,
    networkFaultStartedAtSec: null,
    networkRecoveredAtSec: null,
    dashboardStale: false,
    dashboardAgeSec: 0,
    dashboardStaleAtSec: null,
    sensorFaultActive: false,
    sensorFaultStartedAtSec: null,
    lastValidSampleSec: null,
    lastValidMoisturePct: null,
    sensorAgeSec: 0,
    sensorTimeoutTriggered: false,
    sensorTimeoutAtSec: null,
    faultLatched: false,
    faultLatchReason: null,
    sensorRestoredAtSec: null,
    latchConfirmedAtSec: null,
    // Deterministic baseline reference captured in S18
    normalBaseline: null,
  };
}

/**
 * Pure deterministic computation of dashboard staleness strictly from virtual clock seconds.
 * Contract (GHS-SUP-005 §32 & §36): telemetry cadence 2s, dashboard stale strictly when age > 6s.
 */
export function computeDashboardStaleness({ nowSec, lastMessagePublishSec, brokerConnected }) {
  if (typeof lastMessagePublishSec !== 'number' || !Number.isFinite(lastMessagePublishSec)) {
    return { ageSec: 0, isStale: false };
  }
  const ageSec = Math.max(0, Math.floor(nowSec - lastMessagePublishSec));
  const isStale = ageSec > DASHBOARD_STALE_AFTER_SEC;
  return {
    ageSec,
    isStale,
    statusLabel: isStale
      ? `OFFLINE • DATA LAMA (STALE ${ageSec} dtk > ${DASHBOARD_STALE_AFTER_SEC} dtk)`
      : brokerConnected
        ? `TERHUBUNG • SEGAR (${ageSec} dtk)`
        : `TERPUTUS • MENUNGGU (${ageSec} dtk)`,
  };
}

/**
 * Pure deterministic computation of sensor sample freshness & timeout strictly from virtual clock seconds.
 * Contract (Blueprint v1.0 §Skenario B & qa/fixtures.json):
 * - If lastValidSampleSec === null -> startup no_data (pump MUST stay OFF).
 * - If nowSec - lastValidSampleSec >= 10 -> SENSOR_TIMEOUT (pump MUST turn OFF & latch fault).
 */
export function computeSensorTimeoutStatus({ nowSec, lastValidSampleSec, sensorFaultActive }) {
  if (lastValidSampleSec === null || lastValidSampleSec === undefined) {
    return {
      hasEverReceivedValidSample: false,
      ageSec: null,
      timedOut: false,
      reason: 'no_data',
    };
  }
  const ageSec = Math.max(0, Math.floor(nowSec - lastValidSampleSec));
  const timedOut = Boolean(sensorFaultActive) && ageSec >= SENSOR_TIMEOUT_SEC;
  return {
    hasEverReceivedValidSample: true,
    ageSec,
    timedOut,
    reason: timedOut ? 'SENSOR_TIMEOUT' : sensorFaultActive ? 'SILENT_COUNTING' : 'FRESH',
  };
}

/**
 * Reference single-threshold comparator (< lowThreshold ON, >= lowThreshold OFF)
 * for authentic S18 fluctuation comparison against student's dual-threshold hysteresis controller.
 */
export function evaluateSingleThresholdSeries(values = FLUCTUATION_SERIES, threshold = 35) {
  let prev = false;
  let transitions = 0;
  const states = [];
  for (const v of values) {
    const next = v < threshold;
    if (next !== prev) transitions += 1;
    states.push(next);
    prev = next;
  }
  return { values: [...values], threshold, states, transitions };
}

export function countStateTransitions(states = []) {
  let prev = false;
  let transitions = 0;
  for (const s of states) {
    const cur = Boolean(s);
    if (cur !== prev) transitions += 1;
    prev = cur;
  }
  return transitions;
}

export function validateFluctuationAnalysis(selectedIds) {
  if (!Array.isArray(selectedIds)) return { valid: false, reason: 'Pilihan analisis fluktuasi harus berupa daftar.' };
  const unique = [...new Set(selectedIds)];
  const accurateIds = FLUCTUATION_ANALYSIS_OPTIONS.filter((o) => o.accurate).map((o) => o.id);
  const wrongSelected = unique.filter((id) => {
    const opt = FLUCTUATION_ANALYSIS_OPTIONS.find((o) => o.id === id);
    return !opt || !opt.accurate;
  });
  const missingAccurate = accurateIds.filter((id) => !unique.includes(id));
  if (wrongSelected.length > 0) {
    return { valid: false, reason: 'Ada pilihan analisis fluktuasi yang keliru. Periksa kembali perbandingan jumlah transisi pompa.' };
  }
  if (missingAccurate.length > 0) {
    return { valid: false, reason: 'Pilih kedua pernyataan akurat mengenai kendali 1 ambang vs pita histeresis.' };
  }
  return { valid: true, reason: 'Analisis kestabilan fluktuasi akurat!' };
}

export function createEmptyDiagnosisAnswers() {
  return {
    diag_timeout_cause: null,
    diag_startup_policy: null,
    diag_latch_policy: null,
  };
}

export function validateDebuggingDiagnosis(answers) {
  if (!answers || typeof answers !== 'object') {
    return { valid: false, correctCount: 0, totalCount: DEBUGGING_DIAGNOSIS_ITEMS.length, issues: ['Jawaban diagnosis belum diisi.'] };
  }
  const issues = [];
  let correctCount = 0;
  for (const item of DEBUGGING_DIAGNOSIS_ITEMS) {
    const chosen = answers[item.id];
    if (!chosen) {
      issues.push(`Butir ${item.id}: belum dipilih.`);
    } else if (chosen !== item.expected) {
      issues.push(`Diagnosis "${item.prompt.slice(0, 48)}…" belum tepat — periksa log error & kontrak fail-safe.`);
    } else {
      correctCount += 1;
    }
  }
  return {
    valid: issues.length === 0,
    correctCount,
    totalCount: DEBUGGING_DIAGNOSIS_ITEMS.length,
    issues,
  };
}

/**
 * Computes a clean, deterministic line-level revision diff summary between S16 code (v1) and S21 patched code (v2).
 */
export function computeCodeRevisionDiff(beforeCode, afterCode) {
  const beforeLines = String(beforeCode || '').split('\n');
  const afterLines = String(afterCode || '').split('\n');
  const beforeSet = new Set(beforeLines.map((l) => l.trim()).filter(Boolean));
  const afterSet = new Set(afterLines.map((l) => l.trim()).filter(Boolean));

  const addedLines = afterLines.filter((l) => l.trim() && !beforeSet.has(l.trim())).slice(0, 40);
  const removedLines = beforeLines.filter((l) => l.trim() && !afterSet.has(l.trim())).slice(0, 40);

  return {
    changed: String(beforeCode || '').trim() !== String(afterCode || '').trim(),
    beforeLineCount: beforeLines.length,
    afterLineCount: afterLines.length,
    addedCount: addedLines.length,
    removedCount: removedLines.length,
    addedPreview: addedLines.slice(0, 8),
    removedPreview: removedLines.slice(0, 6),
  };
}

/**
 * Computes the 12-item live Final Commissioning Checklist strictly from actual verified store state (GHS-SUP-005 §35).
 * NEVER allows manual checking — every single check reflects real verified evidence!
 */
export function evaluateFinalCommissioningChecklist(state) {
  const m2 = state.missions?.M2 || {};
  const m3 = state.missions?.M3 || {};
  const m4 = state.missions?.M4 || {};
  const m5 = state.missions?.M5 || {};
  const f = state.faults || {};

  const items = [
    { id: 'C01', label: 'Hardware & Arsitektur IPO (Misi 2)', ok: Boolean(m2.architectureValid && m2.inventoryValid) },
    { id: 'C02', label: 'Instalasi 6 Zona & Selang Bed A', ok: Boolean(m2.installationValid && state.hardware?.installed) },
    { id: 'C03', label: 'Wiring 10 Jalur ESP32 + MOSFET Valid', ok: Boolean(m2.wiringValid && state.wiring?.valid && !state.wiring?.hardwareFault) },
    { id: 'C04', label: 'Sensor Kapasitif Terkalibrasi Sah', ok: Boolean(m2.calibrationValid && state.calibration?.valid) },
    { id: 'C05', label: 'Pompa Aktuator & Isolasi Bed B', ok: Boolean(m2.actuatorTestPassed && m2.status === 'PASSED') },
    { id: 'C06', label: 'Jaringan Virtual & Broker MQTT 2 dtk', ok: Boolean(m3.networkConfigValid && m3.publishVerified && state.network?.connected && state.broker?.connected) },
    { id: 'C07', label: 'Dashboard Broker-Only & Recovery Salah Topik', ok: Boolean(m3.wrongTopicRecovered && m3.dashboardBuiltValid && m3.subscribeVerified && !f.dashboardStale) },
    { id: 'C08', label: 'Flowchart, OOP & Test Runner T01–T10', ok: Boolean(m4.flowchartValid && m4.oopMappingValid && m4.allTestsPassed && m4.autoControlVerified) },
    { id: 'C09', label: 'Baseline Operasi Normal & Uji Fluktuasi (S18)', ok: Boolean(m5.normalBaselineRecorded && m5.fluctuationCompared && m5.fluctuationAnalysisValid) },
    { id: 'C10', label: 'Uji Gangguan Jaringan: Lokal Aktif, Stale >6s & Pulih (S19)', ok: Boolean(m5.networkFaultTested && m5.localControlDuringNetFault && m5.dashboardStaleObserved && m5.networkRecovered) },
    { id: 'C11', label: 'Uji Sensor Failure, Timeout 10s & Patch F01–F06 (S20–S21)', ok: Boolean(m5.startupProtectionObserved && m5.sensorTimeoutObserved && m5.diagnosisValid && m5.codeRevisionRecorded && m5.faultTestsPassed) },
    { id: 'C12', label: 'Pemulihan Fault Latch Terkunci & Konfirmasi Operator (S21)', ok: Boolean(m5.faultLatchHoldObserved && m5.faultRecoveryConfirmed && !f.faultLatched && !f.sensorFaultActive && !f.networkFaultActive) },
  ];

  const passedCount = items.filter((i) => i.ok).length;
  return {
    items,
    passedCount,
    totalCount: items.length,
    allPassed: passedCount === items.length,
  };
}
