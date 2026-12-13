/**
 * CP06 — Host-Owned Test Runner T01–T10 & S17 Student-Code Tick Evaluator (Layer 5 Oracle).
 *
 * Security Invariant (RUNTIME_THREAT_MODEL.md Lapis 5):
 * - All expected outputs, hidden thresholds ((28, 42), (40, 58), (22, 34), (52, 68)),
 *   and PASS/FAIL grades are computed EXCLUSIVELY on the HOST from raw execution traces.
 * - The sandbox NEVER receives expected answers and NEVER decides PASS/FAIL.
 * - T01–T10 validate real runtime execution, NOT string/regex matching of student code.
 */

import { DEFAULT_SUITE_TIMEOUT_MS, DEFAULT_TICK_TIMEOUT_MS } from './studentSandbox.js';

export const TEST_DEFINITIONS = Object.freeze([
  { id: 'T01', title: 'Validitas sintaks & pemuatan modul' },
  { id: 'T02', title: 'Instansiasi 3 Class OOP (SoilSensor, WaterPump, IrrigationController)' },
  { id: 'T03', title: 'Pembacaan sensor valid & fail-safe saat sensor invalid/null' },
  { id: 'T04', title: 'Pengendalian aktuator WaterPump (turnOn/turnOff/getState/cycles)' },
  { id: 'T05', title: 'Ambang bawah (< lowThreshold) menyalakan pompa ON' },
  { id: 'T06', title: 'Ambang atas (> highThreshold) mematikan pompa OFF' },
  { id: 'T07', title: 'Pita histeresis inklusif [35, 45] mempertahankan status awal' },
  { id: 'T08', title: 'Variasi ambang tersembunyi (28/42 & 40/58 — non-materi)' },
  { id: 'T09', title: 'Ketahanan runtime terhadap input ekstrem & proteksi sandbox' },
  { id: 'T10', title: 'Anti-hardcoding & independensi 2 instance simultan (Bed A & Bed B)' },
]);

// Host-only scenarios: ONLY raw inputs are sent to the sandbox; `expected` stays strictly on the host!
const HOST_SCENARIOS = Object.freeze([
  // T03 fail-safe invalid sensor
  { id: 's_inv_null_on', group: 'T03', low: 35, high: 45, moisture: null, sensorValid: false, prevPumpOn: true, expected: false },
  { id: 's_inv_false_on', group: 'T03', low: 35, high: 45, moisture: 10, sensorValid: false, prevPumpOn: true, expected: false },
  { id: 's_inv_null_off', group: 'T03', low: 35, high: 45, moisture: null, sensorValid: false, prevPumpOn: false, expected: false },
  // T05 below lowThreshold
  { id: 's_low_30_off', group: 'T05', low: 35, high: 45, moisture: 30, sensorValid: true, prevPumpOn: false, expected: true },
  { id: 's_low_18_off', group: 'T05', low: 35, high: 45, moisture: 18, sensorValid: true, prevPumpOn: false, expected: true },
  { id: 's_low_34_on', group: 'T05', low: 35, high: 45, moisture: 34.9, sensorValid: true, prevPumpOn: true, expected: true },
  // T06 above highThreshold
  { id: 's_high_50_on', group: 'T06', low: 35, high: 45, moisture: 50, sensorValid: true, prevPumpOn: true, expected: false },
  { id: 's_high_451_on', group: 'T06', low: 35, high: 45, moisture: 45.1, sensorValid: true, prevPumpOn: true, expected: false },
  { id: 's_high_72_off', group: 'T06', low: 35, high: 45, moisture: 72, sensorValid: true, prevPumpOn: false, expected: false },
  // T07 inclusive hysteresis band [35, 45] from BOTH initial states
  { id: 's_hyst_35_off', group: 'T07', low: 35, high: 45, moisture: 35, sensorValid: true, prevPumpOn: false, expected: false },
  { id: 's_hyst_35_on', group: 'T07', low: 35, high: 45, moisture: 35, sensorValid: true, prevPumpOn: true, expected: true },
  { id: 's_hyst_40_off', group: 'T07', low: 35, high: 45, moisture: 40, sensorValid: true, prevPumpOn: false, expected: false },
  { id: 's_hyst_40_on', group: 'T07', low: 35, high: 45, moisture: 40, sensorValid: true, prevPumpOn: true, expected: true },
  { id: 's_hyst_45_off', group: 'T07', low: 35, high: 45, moisture: 45, sensorValid: true, prevPumpOn: false, expected: false },
  { id: 's_hyst_45_on', group: 'T07', low: 35, high: 45, moisture: 45, sensorValid: true, prevPumpOn: true, expected: true },
  // T08 hidden threshold configurations (28, 42) and (40, 58) — defeats hardcoded 35/45!
  { id: 's_hid1_27_off', group: 'T08', low: 28, high: 42, moisture: 27, sensorValid: true, prevPumpOn: false, expected: true },
  { id: 's_hid1_30_off', group: 'T08', low: 28, high: 42, moisture: 30, sensorValid: true, prevPumpOn: false, expected: false },
  { id: 's_hid1_42_on', group: 'T08', low: 28, high: 42, moisture: 42, sensorValid: true, prevPumpOn: true, expected: true },
  { id: 's_hid1_43_on', group: 'T08', low: 28, high: 42, moisture: 43, sensorValid: true, prevPumpOn: true, expected: false },
  { id: 's_hid2_39_off', group: 'T08', low: 40, high: 58, moisture: 39, sensorValid: true, prevPumpOn: false, expected: true },
  { id: 's_hid2_50_on', group: 'T08', low: 40, high: 58, moisture: 50, sensorValid: true, prevPumpOn: true, expected: true },
  { id: 's_hid2_59_on', group: 'T08', low: 40, high: 58, moisture: 59, sensorValid: true, prevPumpOn: true, expected: false },
  // T09 boundary & extreme invalid robustness (NaN / Infinity / 0% / 100%)
  { id: 's_ext_nan_on', group: 'T09', low: 35, high: 45, moisture: null, sensorValid: true, prevPumpOn: true, expected: false },
  { id: 's_ext_zero_valid', group: 'T09', low: 35, high: 45, moisture: 0, sensorValid: true, prevPumpOn: false, expected: true },
  { id: 's_ext_100_valid', group: 'T09', low: 35, high: 45, moisture: 100, sensorValid: true, prevPumpOn: true, expected: false },
]);

// T10: Simultaneous independent 2-bed instances with non-default thresholds (22, 34) and (52, 68)
const MULTI_INSTANCE_CONFIG = Object.freeze({ aLow: 22, aHigh: 34, bLow: 52, bHigh: 68 });
const MULTI_INSTANCE_STEPS = Object.freeze([
  { step: 'm1', aMoisture: 25, aValid: true, bMoisture: 50, bValid: true, expectedA: false, expectedB: true },
  { step: 'm2', aMoisture: 20, aValid: true, bMoisture: 60, bValid: true, expectedA: true, expectedB: true },
  { step: 'm3', aMoisture: 34, aValid: true, bMoisture: 69, bValid: true, expectedA: true, expectedB: false },
  { step: 'm4', aMoisture: 35, aValid: true, bMoisture: 55, bValid: true, expectedA: false, expectedB: false },
  { step: 'm5', aMoisture: 21, aValid: true, bMoisture: null, bValid: false, expectedA: true, expectedB: false },
]);

function stripExpected(scenarios) {
  return scenarios.map(({ id, low, high, moisture, sensorValid, prevPumpOn }) => ({
    id,
    low,
    high,
    moisture,
    sensorValid,
    prevPumpOn,
  }));
}

function stripMultiExpected(steps) {
  return steps.map(({ step, aMoisture, aValid, bMoisture, bValid }) => ({
    step,
    aMoisture,
    aValid,
    bMoisture,
    bValid,
  }));
}

function makeFailAll(reason) {
  return TEST_DEFINITIONS.map((def) => ({
    id: def.id,
    title: def.title,
    passed: false,
    detail: reason,
  }));
}

/**
 * Runs student code in the isolated sandbox and grades T01–T10 strictly on the HOST.
 */
export async function runStudentTestSuite(sandboxRunner, studentCode, { timeoutMs = DEFAULT_SUITE_TIMEOUT_MS } = {}) {
  const scenarioPayload = {
    mode: 'suite',
    scenarios: stripExpected(HOST_SCENARIOS),
    multiInstanceConfig: MULTI_INSTANCE_CONFIG,
    multiInstanceSteps: stripMultiExpected(MULTI_INSTANCE_STEPS),
  };

  const res = await sandboxRunner.execute(studentCode, scenarioPayload, { timeoutMs });

  if (!res.ok || !res.trace) {
    const tests = makeFailAll(res.friendlyError || res.errorMessage || 'Eksekusi gagal.');
    // Note: if sandbox cleanly terminated an infinite loop (T09 guard), still mark suite FAILED
    // because student code timed out, while flagging sandboxGuardActive = true.
    return {
      ok: false,
      allPassed: false,
      passedCount: 0,
      totalCount: TEST_DEFINITIONS.length,
      tests,
      logs: res.logs || [],
      logsTruncated: Boolean(res.logsTruncated),
      timedOut: Boolean(res.timedOut),
      stoppedByUser: Boolean(res.stoppedByUser),
      errorType: res.errorType,
      errorMessage: res.errorMessage,
      friendlyError: res.friendlyError,
      line: res.line,
      elapsedMs: res.elapsedMs || 0,
      defaultThresholds: null,
    };
  }

  const trace = res.trace;
  const cc = trace.classChecks;
  const byId = new Map((trace.scenarios || []).map((s) => [s.id, s]));
  const evalGroup = (groupName) => {
    const groupCases = HOST_SCENARIOS.filter((s) => s.group === groupName);
    const failures = [];
    for (const sc of groupCases) {
      const actual = byId.get(sc.id);
      if (!actual || actual.pumpOn !== sc.expected) {
        failures.push(
          `${sc.id} (low=${sc.low}, high=${sc.high}, m=${sc.moisture}, valid=${sc.sensorValid}, prev=${sc.prevPumpOn ? 'ON' : 'OFF'} → harap ${sc.expected ? 'ON' : 'OFF'}, dapat ${actual ? (actual.pumpOn ? 'ON' : 'OFF') : 'N/A'})`
        );
      }
    }
    return { passed: failures.length === 0, failures };
  };

  const t01Pass = true;
  const t02Pass = Boolean(
    trace.hasSoilSensor &&
      trace.hasWaterPump &&
      trace.hasController &&
      cc &&
      cc.sensorId === 'sensor-test' &&
      cc.sensorZone === 'Bed A' &&
      cc.sensorHasMethods &&
      cc.pumpId === 'pump-test' &&
      cc.pumpHasMethods &&
      cc.controllerHasEvaluate &&
      cc.controllerLow === 35 &&
      cc.controllerHigh === 45
  );

  const gT03 = evalGroup('T03');
  const t03Pass = Boolean(
    t02Pass &&
      cc.validRead === 42 &&
      cc.validFlag === true &&
      cc.invalidRead === null &&
      cc.invalidFlag === false &&
      gT03.passed
  );

  const t04Pass = Boolean(
    t02Pass &&
      cc.pStart === false &&
      cc.pAfterOn === true &&
      cc.pCyclesAfterOn === 1 &&
      cc.pAfterOff === false
  );

  const gT05 = evalGroup('T05');
  const gT06 = evalGroup('T06');
  const gT07 = evalGroup('T07');
  const gT08 = evalGroup('T08');
  const gT09 = evalGroup('T09');

  const multiMap = new Map((trace.multiInstance || []).map((r) => [r.step, r]));
  const multiFailures = [];
  for (const st of MULTI_INSTANCE_STEPS) {
    const actual = multiMap.get(st.step);
    if (!actual || actual.aOn !== st.expectedA || actual.bOn !== st.expectedB) {
      multiFailures.push(
        `${st.step} (harap A=${st.expectedA ? 'ON' : 'OFF'}, B=${st.expectedB ? 'ON' : 'OFF'}; dapat A=${actual?.aOn ? 'ON' : 'OFF'}, B=${actual?.bOn ? 'ON' : 'OFF'})`
      );
    }
  }
  const t10Pass = t02Pass && multiFailures.length === 0;

  const tests = [
    { id: 'T01', title: TEST_DEFINITIONS[0].title, passed: t01Pass, detail: 'Sintaks valid dan modul berhasil dimuat di sandbox.' },
    {
      id: 'T02',
      title: TEST_DEFINITIONS[1].title,
      passed: t02Pass,
      detail: t02Pass
        ? 'Ketiga class (SoilSensor, WaterPump, IrrigationController) terinstansiasi sesuai kontrak.'
        : 'Pastikan class SoilSensor, WaterPump, dan IrrigationController memiliki constructor & method sesuai spesifikasi.',
    },
    {
      id: 'T03',
      title: TEST_DEFINITIONS[2].title,
      passed: t03Pass,
      detail: t03Pass
        ? 'Pembacaan sensor sah dan sensor invalid/null tidak menyalakan pompa (fail-safe OFF).'
        : `Sensor invalid harus mengembalikan null/valid=false dan mematikan pompa. Gagal: ${gT03.failures[0] || 'kontrak sensor'}.`,
    },
    {
      id: 'T04',
      title: TEST_DEFINITIONS[3].title,
      passed: t04Pass,
      detail: t04Pass
        ? 'WaterPump.turnOn(), turnOff(), getState(), dan penghitung cycles bekerja akurat.'
        : 'Periksa implementasi WaterPump (turnOn, turnOff, getState, cycles).',
    },
    {
      id: 'T05',
      title: TEST_DEFINITIONS[4].title,
      passed: t02Pass && gT05.passed,
      detail: t02Pass && gT05.passed
        ? 'Kelembapan di bawah ambang bawah menyalakan pompa (ON).'
        : `Gagal menyalakan pompa di bawah ambang bawah: ${gT05.failures[0] || 'class belum lengkap'}.`,
    },
    {
      id: 'T06',
      title: TEST_DEFINITIONS[5].title,
      passed: t02Pass && gT06.passed,
      detail: t02Pass && gT06.passed
        ? 'Kelembapan di atas ambang atas mematikan pompa (OFF).'
        : `Gagal mematikan pompa di atas ambang atas: ${gT06.failures[0] || 'class belum lengkap'}.`,
    },
    {
      id: 'T07',
      title: TEST_DEFINITIONS[6].title,
      passed: t02Pass && gT05.passed && gT06.passed && gT07.passed,
      detail:
        t02Pass && gT05.passed && gT06.passed && gT07.passed
          ? 'Pita histeresis [35, 45] inklusif mempertahankan status pompa sebelumnya dari ON maupun OFF.'
          : !gT05.passed || !gT06.passed
            ? 'Histeresis baru valid setelah logika ambang bawah (T05) dan ambang atas (T06) bekerja aktif (bukan fungsi diam).'
            : `Gagal pada pita histeresis [35, 45]: ${gT07.failures[0] || 'class belum lengkap'}.`,
    },
    {
      id: 'T08',
      title: TEST_DEFINITIONS[7].title,
      passed: t02Pass && gT08.passed,
      detail: t02Pass && gT08.passed
        ? 'Berhasil pada variasi ambang tersembunyi (28/42 & 40/58).'
        : `Gagal pada ambang tersembunyi (hindari hardcode 35/45): ${gT08.failures[0] || 'class belum lengkap'}.`,
    },
    {
      id: 'T09',
      title: TEST_DEFINITIONS[8].title,
      passed: t02Pass && gT09.passed && !res.timedOut,
      detail: t02Pass && gT09.passed && !res.timedOut
        ? 'Eksekusi selesai dalam batas waktu aman dan menangani nilai ekstrem (null, 0%, 100%).'
        : `Gagal penanganan nilai ekstrem/runtime: ${gT09.failures[0] || 'timeout/error'}.`,
    },
    {
      id: 'T10',
      title: TEST_DEFINITIONS[9].title,
      passed: t10Pass,
      detail: t10Pass
        ? 'Dua instance independen (Bed A 22/34 & Bed B 52/68) berjalan tanpa bentrok state global.'
        : `Gagal uji anti-hardcoding / 2 instance simultan: ${multiFailures[0] || 'class belum lengkap'}.`,
    },
  ];

  const passedCount = tests.filter((t) => t.passed).length;
  const allPassed = passedCount === tests.length;

  return {
    ok: true,
    allPassed,
    passedCount,
    totalCount: tests.length,
    tests,
    logs: res.logs || [],
    logsTruncated: Boolean(res.logsTruncated),
    timedOut: false,
    stoppedByUser: false,
    errorType: null,
    errorMessage: null,
    friendlyError: null,
    line: null,
    elapsedMs: res.elapsedMs || 0,
    defaultThresholds: cc
      ? { low: cc.defaultLow, high: cc.defaultHigh }
      : null,
  };
}

/**
 * Evaluates a single live AUTO control cycle in S17 by ACTUALLY executing the student's active code
 * inside the isolated sandbox against Bed A's real calibrated sensor reading.
 */
export async function evaluateStudentCodeTick(
  sandboxRunner,
  studentCode,
  { moisture, sensorValid, prevPumpOn, lowThreshold = null, highThreshold = null },
  { timeoutMs = DEFAULT_TICK_TIMEOUT_MS } = {}
) {
  const payload = {
    mode: 'tick',
    tick: {
      moisture: sensorValid && typeof moisture === 'number' && Number.isFinite(moisture) ? moisture : null,
      sensorValid: Boolean(sensorValid),
      prevPumpOn: Boolean(prevPumpOn),
      ...(typeof lowThreshold === 'number' && typeof highThreshold === 'number'
        ? { lowThreshold, highThreshold }
        : {}),
    },
  };

  const res = await sandboxRunner.execute(studentCode, payload, { timeoutMs });
  if (!res.ok || !res.trace || !res.trace.tickResult) {
    return {
      ok: false,
      desiredPumpOn: false,
      timedOut: Boolean(res.timedOut),
      error: res.friendlyError || res.errorMessage || 'Program gagal dijalankan pada siklus AUTO.',
      elapsedMs: res.elapsedMs || 0,
      effectiveLow: null,
      effectiveHigh: null,
    };
  }

  return {
    ok: true,
    desiredPumpOn: Boolean(res.trace.tickResult.pumpOn),
    timedOut: false,
    error: null,
    elapsedMs: res.elapsedMs || 0,
    effectiveLow: res.trace.tickResult.effectiveLow,
    effectiveHigh: res.trace.tickResult.effectiveHigh,
  };
}
