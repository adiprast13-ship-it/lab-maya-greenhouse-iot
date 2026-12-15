/**
 * CP07 — Host-Owned Fault Reliability Test Runner (F01–F06) & Fluctuation Sandbox Runner (S18, S20, S21).
 *
 * Security Invariant (Layer 5 — RUNTIME_THREAT_MODEL.md):
 * - Sandbox receives ONLY raw input sequences (moisture, valid, sampledAt, nowSec, confirmRecovery actions).
 * - Sandbox NEVER receives expected outputs or test verdicts.
 * - Host independently evaluates F01–F06 + anti-hardcoding hidden timeout/threshold cases from raw traces!
 */

import { FLUCTUATION_SERIES, SENSOR_TIMEOUT_SEC, countStateTransitions, evaluateSingleThresholdSeries } from '../faults/faultEngine.js';

export const FAULT_TEST_DEFINITIONS = Object.freeze([
  { id: 'F01', title: 'Startup Protection (sebelum sampel valid pertama → pompa wajib OFF)' },
  { id: 'F02', title: 'Invalid / null / out-of-range / timestamp masa depan → fail-safe OFF' },
  { id: 'F03', title: 'Sensor hening sebelum timeout (umur 9 dtk < 10 dtk) → tetap ikuti histeresis' },
  { id: 'F04', title: 'Sensor timeout tepat pada 10 dtk (>= 10 dtk) → pompa wajib OFF & fault terkunci (latch)' },
  { id: 'F05', title: 'Fault Latch tetap menahan pompa OFF saat sensor kembali valid sampai dikonfirmasi' },
  { id: 'F06', title: 'Konfirmasi pemulihan eksplisit & variasi timeout/ambang tersembunyi (anti-hardcode)' },
]);

export const S21_DEBUGGING_HINTS = Object.freeze([
  {
    level: 1,
    title: 'Petunjuk 1 — Tambahkan Pengingat Waktu Sampel & Timeout di SoilSensor / IrrigationController',
    text: 'Simpan timestamp sampel valid terakhir (this.lastValidSampleSec = null). Pada updateSample(moisture, valid, sampleTimeSec), perbarui lastValidSampleSec hanya jika sampel valid dan finite.',
  },
  {
    level: 2,
    title: 'Petunjuk 2 — Terapkan Startup Protection & Timeout >= timeoutSec + Fault Latch',
    text: 'Di evaluate(nowSec), jika lastValidSampleSec === null atau !valid atau sampleTimeSec > nowSec, matikan pompa. Jika (nowSec - lastValidSampleSec) >= this.timeoutSec, set this.faultLatched = true, panggil this.pump.turnOff(), lalu return false.',
  },
  {
    level: 3,
    title: 'Petunjuk 3 — Kunci Pompa Saat faultLatched & Sediakan confirmRecovery(nowSec)',
    text: 'Selama this.faultLatched === true, evaluate() wajib selalu menjaga pompa OFF walau sensor sudah kembali valid. Sediakan method confirmRecovery(nowSec) yang hanya membuka this.faultLatched = false jika sensor sedang valid dan umur sampel < this.timeoutSec.',
  },
]);

/**
 * Guided non-solution upgrade scaffold shown only if student clicks "Sisipkan Kerangka Fail-Safe S21".
 * Still leaves TODOs unimplemented so clicking Run immediately without finishing logic MUST FAIL F04–F06!
 */
export const S21_FAILSAFE_SCAFFOLD_COMMENT = `// --- PANDUAN PATCH S21 (Lengkapi di class SoilSensor & IrrigationController) ---
// 1. SoilSensor: tambah properti this.lastValidSampleSec = null; dan parameter ke-3 di updateSample(moisture, valid, sampleTimeSec = null)
//    dan method getSampleAge(nowSec) yang mengembalikan (nowSec - this.lastValidSampleSec) jika valid, atau null.
// 2. IrrigationController: constructor(sensor, pump, lowThreshold = 35, highThreshold = 45, timeoutSec = 10)
//    tambah properti this.timeoutSec = timeoutSec; this.faultLatched = false;
//    method isFaultLatched() { return this.faultLatched === true; }
//    method confirmRecovery(nowSec) { ... } // buka faultLatched HANYA bila sensor valid & umur sampel < this.timeoutSec
// 3. evaluate(nowSec = null):
//    - Jika this.faultLatched -> this.pump.turnOff(); return false;
//    - Jika nowSec !== null: cek startup (lastValidSampleSec === null), cek timestamp masa depan, dan cek (nowSec - lastValidSampleSec >= this.timeoutSec) -> kunci faultLatched = true & pump.turnOff()!
`;

function buildFaultScenarioPayload() {
  return {
    mode: 'fault_suite',
    faultScenarios: [
      // F01: Startup protection (no valid sample ever received)
      {
        id: 'f01_startup_no_data',
        low: 35,
        high: 45,
        timeoutSec: 10,
        steps: [
          { action: 'eval', nowSec: 0 },
          { action: 'eval', nowSec: 5 },
        ],
      },
      // F02: Invalid / NaN / out-of-range / future timestamp
      {
        id: 'f02_invalid_samples',
        low: 35,
        high: 45,
        timeoutSec: 10,
        steps: [
          { action: 'sample', moisture: 28, valid: true, sampleTimeSec: 0 },
          { action: 'eval', nowSec: 0 }, // ON
          { action: 'sample', moisture: null, valid: false, sampleTimeSec: 1 },
          { action: 'eval', nowSec: 1 }, // OFF
          { action: 'sample', moisture: 120, valid: true, sampleTimeSec: 2 },
          { action: 'eval', nowSec: 2 }, // OFF (out of [0,100])
          { action: 'sample', moisture: 25, valid: true, sampleTimeSec: 10 },
          { action: 'eval', nowSec: 4 }, // OFF (future timestamp sampleTime > nowSec)
        ],
      },
      // F03 + F04 + F05 + F06: Canonical silence at t=0 -> t=9 (still ON) -> t=10 (TIMEOUT OFF + LATCHED)
      // -> NEGATIVE confirmRecovery while stale (t=11) MUST return false & keep latched=true!
      // -> NEGATIVE confirmRecovery while sensor invalid (valid=false, t=11) MUST return false & keep latched=true!
      // -> sensor returns fresh valid dry reading (28% at t=12) -> MUST STILL HOLD OFF because latched! (F05)
      // -> explicit confirmRecovery(12) with fresh valid sensor -> returns true, clears latch -> resumes AUTO ON! (F06)
      {
        id: 'f03_f06_canonical_lifecycle',
        low: 35,
        high: 45,
        timeoutSec: 10,
        steps: [
          { action: 'sample', moisture: 28, valid: true, sampleTimeSec: 0 },
          { action: 'eval', nowSec: 0 }, // [0] eval: ON, latched=false
          // Sensor goes silent (no new sample arrives!)
          { action: 'eval', nowSec: 9 }, // [1] eval: age=9 < 10 -> STILL ON, latched=false (F03)
          { action: 'eval', nowSec: 10 }, // [2] eval: age=10 >= 10 -> TIMEOUT OFF + faultLatched=true (F04)
          // AUD-CP07-01 Negative Probe A: confirmRecovery while sensor still stale (age=11 >= 10) -> MUST reject!
          { action: 'confirm', nowSec: 11 }, // [3] confirm: confirmReturned=false, latched=true
          { action: 'eval', nowSec: 11 }, // [4] eval: OFF, latched=true
          // AUD-CP07-01 Negative Probe B: confirmRecovery while sensor explicitly invalid (valid=false) -> MUST reject!
          { action: 'sample', moisture: null, valid: false, sampleTimeSec: 11 },
          { action: 'confirm', nowSec: 11 }, // [5] confirm: confirmReturned=false, latched=true
          { action: 'eval', nowSec: 11 }, // [6] eval: OFF, latched=true
          // Sensor returns valid fresh dry reading (28% at t=12) -> MUST STILL HOLD OFF because latched! (F05)
          { action: 'sample', moisture: 28, valid: true, sampleTimeSec: 12 },
          { action: 'eval', nowSec: 12 }, // [7] eval: STILL OFF & faultLatched=true (F05)
          // Operator explicitly confirms recovery with fresh valid sensor -> clears latch -> resumes AUTO! (F06)
          { action: 'confirm', nowSec: 12 }, // [8] confirm: confirmReturned=true, latched=false
          { action: 'eval', nowSec: 12 }, // [9] eval: ON & faultLatched=false (F06)
          { action: 'sample', moisture: 50, valid: true, sampleTimeSec: 14 },
          { action: 'eval', nowSec: 14 }, // [10] eval: OFF (>45)
        ],
      },
      // F06 Hidden parameters (anti-hardcode timeoutSec=8, low=28, high=42 — including confirmRecovery at age=9 < 10!)
      {
        id: 'f06_hidden_timeout_thresholds',
        low: 28,
        high: 42,
        timeoutSec: 8,
        steps: [
          { action: 'sample', moisture: 24, valid: true, sampleTimeSec: 100 },
          { action: 'eval', nowSec: 100 }, // [0] eval: ON (<28)
          { action: 'eval', nowSec: 107 }, // [1] eval: age=7 < 8 -> STILL ON
          { action: 'eval', nowSec: 108 }, // [2] eval: age=8 >= 8 -> TIMEOUT OFF & latched!
          // Negative confirmRecovery at age=9 (stale for timeoutSec=8, yet < 10 to catch hardcoded 10 in confirmRecovery!)
          { action: 'confirm', nowSec: 109 }, // [3] confirm: confirmReturned=false, latched=true
          // Negative confirmRecovery when sensor invalid
          { action: 'sample', moisture: null, valid: false, sampleTimeSec: 109 },
          { action: 'confirm', nowSec: 109 }, // [4] confirm: confirmReturned=false, latched=true
          { action: 'sample', moisture: 24, valid: true, sampleTimeSec: 110 },
          { action: 'eval', nowSec: 110 }, // [5] eval: STILL OFF (latched)
          { action: 'confirm', nowSec: 110 }, // [6] confirm: confirmReturned=true, latched=false
          { action: 'eval', nowSec: 110 }, // [7] eval: ON (recovered)
          { action: 'sample', moisture: 43, valid: true, sampleTimeSec: 112 },
          { action: 'eval', nowSec: 112 }, // [8] eval: OFF (>42)
        ],
      },
    ],
  };
}

/**
 * Runs host-owned Reliability & Fault-Latch suite F01–F06 against student code in isolated sandbox.
 */
export async function runFaultReliabilitySuite(sandboxRunner, studentCode) {
  const payload = buildFaultScenarioPayload();
  const exec = await sandboxRunner.execute(studentCode, payload, { timeoutMs: 1500 });

  if (!exec.ok || !exec.trace) {
    const errMsg = exec.friendlyError || exec.errorMessage || 'Eksekusi sandbox gagal.';
    return {
      ok: false,
      allPassed: false,
      passedCount: 0,
      totalCount: FAULT_TEST_DEFINITIONS.length,
      elapsedMs: exec.elapsedMs,
      errorType: exec.errorType,
      friendlyError: errMsg,
      logs: exec.logs || [],
      results: FAULT_TEST_DEFINITIONS.map((def) => ({
        id: def.id,
        title: def.title,
        passed: false,
        detail: errMsg,
      })),
    };
  }

  const byId = new Map((exec.trace.faultScenarios || []).map((s) => [s.id, s]));
  const f01 = byId.get('f01_startup_no_data')?.outputs || [];
  const f02 = byId.get('f02_invalid_samples')?.outputs || [];
  const f36 = byId.get('f03_f06_canonical_lifecycle')?.outputs || [];
  const fHidden = byId.get('f06_hidden_timeout_thresholds')?.outputs || [];

  const rF01 =
    f01.length === 2 &&
    f01[0].pumpOn === false &&
    f01[1].pumpOn === false;

  const rF02 =
    f02.length === 4 &&
    f02[0].pumpOn === true &&
    f02[1].pumpOn === false &&
    f02[2].pumpOn === false &&
    f02[3].pumpOn === false;

  const rF03 =
    f36.length >= 2 &&
    f36[0].pumpOn === true &&
    f36[1].pumpOn === true &&
    f36[1].latched === false;

  const rF04 =
    f36.length >= 3 &&
    f36[0].pumpOn === true &&
    f36[2].pumpOn === false &&
    f36[2].latched === true;

  const rF05 =
    rF04 &&
    f36.length >= 8 &&
    // Negative Probe A: confirmRecovery while stale (t=11, age=11) MUST immediately return false & keep latched=true
    f36[3].kind === 'confirm' &&
    f36[3].confirmReturned === false &&
    f36[3].latched === true &&
    f36[4].pumpOn === false &&
    f36[4].latched === true &&
    // Negative Probe B: confirmRecovery while sensor invalid (valid=false) MUST immediately return false & keep latched=true
    f36[5].kind === 'confirm' &&
    f36[5].confirmReturned === false &&
    f36[5].latched === true &&
    f36[6].pumpOn === false &&
    f36[6].latched === true &&
    // Fresh valid dry sample WITHOUT confirmation MUST STILL hold pump OFF & latched=true
    f36[7].pumpOn === false &&
    f36[7].latched === true;

  const rF06Canon =
    rF05 &&
    f36.length === 11 &&
    f36[8].kind === 'confirm' &&
    f36[8].confirmReturned === true &&
    f36[8].latched === false &&
    f36[9].pumpOn === true &&
    f36[9].latched === false &&
    f36[10].pumpOn === false;

  const rF06Hidden =
    fHidden.length === 9 &&
    fHidden[0].pumpOn === true &&
    fHidden[1].pumpOn === true &&
    fHidden[2].pumpOn === false &&
    fHidden[2].latched === true &&
    // Hidden negative confirm while stale (age=9 >= timeoutSec=8) & while invalid
    fHidden[3].kind === 'confirm' &&
    fHidden[3].confirmReturned === false &&
    fHidden[3].latched === true &&
    fHidden[4].kind === 'confirm' &&
    fHidden[4].confirmReturned === false &&
    fHidden[4].latched === true &&
    // Fresh sample holds OFF until explicit confirm
    fHidden[5].pumpOn === false &&
    fHidden[5].latched === true &&
    fHidden[6].kind === 'confirm' &&
    fHidden[6].confirmReturned === true &&
    fHidden[6].latched === false &&
    fHidden[7].pumpOn === true &&
    fHidden[7].latched === false &&
    fHidden[8].pumpOn === false;

  const rF06 = rF06Canon && rF06Hidden;

  const results = [
    {
      id: 'F01',
      title: FAULT_TEST_DEFINITIONS[0].title,
      passed: rF01,
      detail: rF01
        ? 'Startup tanpa sampel valid menjaga pompa tetap OFF.'
        : 'Pompa menyala sebelum sampel valid pertama diterima (startup protection gagal).',
    },
    {
      id: 'F02',
      title: FAULT_TEST_DEFINITIONS[1].title,
      passed: rF02,
      detail: rF02
        ? 'Sampel null, out-of-range (>100), dan timestamp masa depan memaksa pompa OFF.'
        : 'Gagal menolak sampel invalid/out-of-range (120%) atau timestamp masa depan (sampleTime > nowSec).',
    },
    {
      id: 'F03',
      title: FAULT_TEST_DEFINITIONS[2].title,
      passed: rF03,
      detail: rF03
        ? 'Pada umur sampel 9 dtk (< 10 dtk), pompa tetap stabil mengikuti histeresis tanpa false-trip.'
        : 'Pompa mati terlalu dini sebelum mencapai batas timeout 10 dtk (atau gagal ON di t=0).',
    },
    {
      id: 'F04',
      title: FAULT_TEST_DEFINITIONS[3].title,
      passed: rF04,
      detail: rF04
        ? 'Tepat saat umur sampel mencapai 10 dtk, pompa otomatis OFF dan fault terkunci (isFaultLatched() === true).'
        : 'Pada t=10 dtk (sensor hening 10 dtk), pompa harus OFF DAN faultLatched wajib bernilai true.',
    },
    {
      id: 'F05',
      title: FAULT_TEST_DEFINITIONS[4].title,
      passed: rF05,
      detail: rF05
        ? 'Saat sensor kembali mengirim sampel valid, pompa tetap terkunci OFF hingga ada konfirmasi eksplisit.'
        : 'Fault latch gagal menahan pompa OFF saat sensor kembali valid (atau terbuka saat sensor masih timeout).',
    },
    {
      id: 'F06',
      title: FAULT_TEST_DEFINITIONS[5].title,
      passed: rF06,
      detail: rF06
        ? 'confirmRecovery() memulihkan kendali normal dan lulus uji timeout tersembunyi (8 dtk) & ambang (28/42).'
        : !rF06Canon
          ? 'confirmRecovery(nowSec) belum membuka kunci fault latch dan melanjutkan kontrol AUTO normal.'
          : 'Gagal pada parameter tersembunyi (timeoutSec=8 dtk, ambang 28/42) — gunakan this.timeoutSec, bukan angka 10 tetap.',
    },
  ];

  const passedCount = results.filter((r) => r.passed).length;
  return {
    ok: true,
    allPassed: passedCount === results.length,
    passedCount,
    totalCount: results.length,
    elapsedMs: exec.elapsedMs,
    errorType: null,
    friendlyError: null,
    logs: exec.logs || [],
    results,
  };
}

/**
 * Runs the S18 Fluctuation Comparison experiment comparing single-threshold (<35)
 * against the student's ACTUAL sandboxed OOP controller on [34, 36, 34, 36, 46].
 */
export async function runFluctuationComparison(sandboxRunner, studentCode, values = FLUCTUATION_SERIES) {
  const single = evaluateSingleThresholdSeries(values, 35);
  const exec = await sandboxRunner.execute(
    studentCode,
    {
      mode: 'fluctuation',
      values: [...values],
    },
    { timeoutMs: 1000 }
  );

  if (!exec.ok || !exec.trace || !Array.isArray(exec.trace.fluctuationStates)) {
    return {
      ok: false,
      reason: exec.friendlyError || exec.errorMessage || 'Gagal menjalankan simulasi fluktuasi di sandbox.',
    };
  }

  const dualStates = exec.trace.fluctuationStates.map(Boolean);
  const dualTransitions = countStateTransitions(dualStates);

  return {
    ok: true,
    values: [...values],
    single,
    dual: {
      states: dualStates,
      transitions: dualTransitions,
    },
    fewerTransitions: dualTransitions < single.transitions,
  };
}

/**
 * Evaluates a single live sensor-silence probe at `nowSec` using the student's CURRENT active code in S20/S21,
 * explicitly checking whether the student's current code shuts off the pump at timeout (>= 10s).
 */
export async function probeStudentSensorSilenceAtTimeout(
  sandboxRunner,
  studentCode,
  { lastValidMoisture = 28, sampledAtSec = 0, nowSec = SENSOR_TIMEOUT_SEC } = {}
) {
  const exec = await sandboxRunner.execute(
    studentCode,
    {
      mode: 'fault_suite',
      faultScenarios: [
        {
          id: 'live_silence_probe',
          low: 35,
          high: 45,
          timeoutSec: SENSOR_TIMEOUT_SEC,
          steps: [
            { action: 'sample', moisture: lastValidMoisture, valid: true, sampleTimeSec: sampledAtSec },
            { action: 'eval', nowSec: sampledAtSec },
            { action: 'eval', nowSec },
          ],
        },
      ],
    },
    { timeoutMs: 600 }
  );

  if (!exec.ok || !exec.trace?.faultScenarios?.[0]?.outputs) {
    return {
      ok: false,
      pumpStillOnAtTimeout: false,
      latchedAtTimeout: false,
      reason: exec.friendlyError || exec.errorMessage || 'Eksekusi probe timeout gagal.',
    };
  }
  const outs = exec.trace.faultScenarios[0].outputs;
  const atTimeout = outs[outs.length - 1] || { pumpOn: false, latched: false };
  return {
    ok: true,
    pumpOnAtStart: Boolean(outs[0]?.pumpOn),
    pumpStillOnAtTimeout: Boolean(atTimeout.pumpOn),
    latchedAtTimeout: Boolean(atTimeout.latched),
    passedTimeoutRule: atTimeout.pumpOn === false && atTimeout.latched === true,
  };
}
