/**
 * CP06 — S14 Algorithm Design: Interactive Flowchart Builder & Evaluator (6 Poin).
 *
 * Canonical Hysteresis Boundary Contract (CP06_SPECIFICATION.md §1 & MAT-13):
 * - sensorValid === false or non-finite moisture -> OFF (false) [Fail-safe]
 * - moisture < lowThreshold  (strictly <)        -> ON  (true)
 * - moisture > highThreshold (strictly >)        -> OFF (false)
 * - lowThreshold <= moisture <= highThreshold    -> HOLD previous pump state (prevPumpOn)
 *
 * Anti-fake-pass: Student flowchart choices are ACTUALLY executed against all boundary & state
 * vectors; wrong operators, swapped actions, or missing hysteresis HOLD MUST fail deterministically.
 */

export const FLOWCHART_SLOTS = Object.freeze([
  {
    id: 'validityAction',
    stepLabel: '1. Cek Validitas Sensor (Jika sensor TIDAK valid)',
    expectedOptionId: 'pump_off',
    options: [
      { id: 'pump_off', label: 'Matikan Pompa (OFF — Fail-Safe)' },
      { id: 'pump_on', label: 'Nyalakan Pompa (ON — Anggap 0%)' },
      { id: 'hold', label: 'Pertahankan Status Sebelumnya' },
    ],
  },
  {
    id: 'lowOperator',
    stepLabel: '2. Kondisi Ambang Bawah (35%)',
    expectedOptionId: 'lt',
    options: [
      { id: 'lt', label: 'kelembapan < 35 (Kurang dari batas bawah)' },
      { id: 'gt', label: 'kelembapan > 35 (Lebih dari batas bawah)' },
      { id: 'eq', label: 'kelembapan == 35 (Tepat sama dengan 35)' },
    ],
  },
  {
    id: 'lowAction',
    stepLabel: '3. Aksi Cabang Ambang Bawah',
    expectedOptionId: 'pump_on',
    options: [
      { id: 'pump_on', label: 'Nyalakan Pompa (ON)' },
      { id: 'pump_off', label: 'Matikan Pompa (OFF)' },
      { id: 'hold', label: 'Pertahankan Status (HOLD)' },
    ],
  },
  {
    id: 'highOperator',
    stepLabel: '4. Kondisi Ambang Atas (45%)',
    expectedOptionId: 'gt',
    options: [
      { id: 'gt', label: 'kelembapan > 45 (Melebihi batas atas)' },
      { id: 'lt', label: 'kelembapan < 45 (Kurang dari batas atas)' },
      { id: 'gte', label: 'kelembapan >= 45 (Sama atau melebihi 45)' },
    ],
  },
  {
    id: 'highAction',
    stepLabel: '5. Aksi Cabang Ambang Atas',
    expectedOptionId: 'pump_off',
    options: [
      { id: 'pump_off', label: 'Matikan Pompa (OFF)' },
      { id: 'pump_on', label: 'Nyalakan Pompa (ON)' },
      { id: 'hold', label: 'Pertahankan Status (HOLD)' },
    ],
  },
  {
    id: 'deadbandAction',
    stepLabel: '6. Aksi Zona Tengah / Pita Histeresis (35% s.d. 45% inklusif)',
    expectedOptionId: 'hold',
    options: [
      { id: 'hold', label: 'Pertahankan Status Pompa Sebelumnya (HOLD)' },
      { id: 'pump_off', label: 'Selalu Matikan Pompa (OFF)' },
      { id: 'pump_on', label: 'Selalu Nyalakan Pompa (ON)' },
    ],
  },
]);

export const FLOWCHART_SLOT_IDS = Object.freeze(FLOWCHART_SLOTS.map((s) => s.id));

const VALID_OPTION_BY_SLOT = new Map(
  FLOWCHART_SLOTS.map((s) => [s.id, new Set(s.options.map((o) => o.id))])
);

export function createEmptyFlowchartSlots() {
  return {
    validityAction: null,
    lowOperator: null,
    lowAction: null,
    highOperator: null,
    highAction: null,
    deadbandAction: null,
  };
}

export function isValidFlowchartOption(slotId, optionId) {
  if (optionId === null) return true;
  const set = VALID_OPTION_BY_SLOT.get(slotId);
  return Boolean(set && set.has(optionId));
}

function applyAction(actionId, prevPumpOn) {
  if (actionId === 'pump_on') return true;
  if (actionId === 'pump_off') return false;
  if (actionId === 'hold') return Boolean(prevPumpOn);
  return null;
}

function evalComparison(opId, value, threshold) {
  if (opId === 'lt') return value < threshold;
  if (opId === 'gt') return value > threshold;
  if (opId === 'eq') return value === threshold;
  if (opId === 'gte') return value >= threshold;
  return false;
}

/**
 * Executes the student's actual flowchart slots for a given input vector.
 */
export function evaluateStudentFlowchart(
  slots,
  { moisture, sensorValid = true, prevPumpOn = false, lowThreshold = 35, highThreshold = 45 }
) {
  const s = slots || {};
  const complete = FLOWCHART_SLOT_IDS.every((id) => typeof s[id] === 'string' && isValidFlowchartOption(id, s[id]));
  if (!complete) {
    return {
      complete: false,
      nextPumpOn: Boolean(prevPumpOn),
      branch: 'INCOMPLETE',
      explanation: 'Lengkapi seluruh 6 blok flowchart sebelum menguji alur keputusan.',
    };
  }

  const valid = Boolean(sensorValid) && typeof moisture === 'number' && Number.isFinite(moisture);
  if (!valid) {
    const nextPumpOn = applyAction(s.validityAction, prevPumpOn);
    return {
      complete: true,
      nextPumpOn,
      branch: 'INVALID_SENSOR',
      explanation: `Sensor tidak valid → cabang validitas menghasilkan Pompa ${nextPumpOn ? 'ON' : 'OFF'}.`,
    };
  }

  if (evalComparison(s.lowOperator, moisture, lowThreshold)) {
    const nextPumpOn = applyAction(s.lowAction, prevPumpOn);
    return {
      complete: true,
      nextPumpOn,
      branch: 'LOW_THRESHOLD',
      explanation: `Kelembapan ${moisture}% memenuhi cabang batas bawah (${lowThreshold}%) → Pompa ${nextPumpOn ? 'ON' : 'OFF'}.`,
    };
  }

  if (evalComparison(s.highOperator, moisture, highThreshold)) {
    const nextPumpOn = applyAction(s.highAction, prevPumpOn);
    return {
      complete: true,
      nextPumpOn,
      branch: 'HIGH_THRESHOLD',
      explanation: `Kelembapan ${moisture}% memenuhi cabang batas atas (${highThreshold}%) → Pompa ${nextPumpOn ? 'ON' : 'OFF'}.`,
    };
  }

  const nextPumpOn = applyAction(s.deadbandAction, prevPumpOn);
  return {
    complete: true,
    nextPumpOn,
    branch: 'DEADBAND_HOLD',
    explanation: `Kelembapan ${moisture}% berada di zona tengah [${lowThreshold}%..${highThreshold}%] (awal ${prevPumpOn ? 'ON' : 'OFF'}) → Pompa ${nextPumpOn ? 'ON' : 'OFF'}.`,
  };
}

export const FLOWCHART_TEST_VECTORS = Object.freeze([
  { id: 'FC-01', label: 'Sensor invalid (null) saat pompa ON', input: { moisture: null, sensorValid: false, prevPumpOn: true }, expected: false },
  { id: 'FC-02', label: 'Kering 30% (< 35%) dari OFF', input: { moisture: 30, sensorValid: true, prevPumpOn: false }, expected: true },
  { id: 'FC-03', label: 'Tepat batas bawah 35% dari OFF (HOLD)', input: { moisture: 35, sensorValid: true, prevPumpOn: false }, expected: false },
  { id: 'FC-04', label: 'Tepat batas bawah 35% dari ON (HOLD)', input: { moisture: 35, sensorValid: true, prevPumpOn: true }, expected: true },
  { id: 'FC-05', label: 'Zona tengah 40% dari OFF (HOLD)', input: { moisture: 40, sensorValid: true, prevPumpOn: false }, expected: false },
  { id: 'FC-06', label: 'Zona tengah 40% dari ON (HOLD)', input: { moisture: 40, sensorValid: true, prevPumpOn: true }, expected: true },
  { id: 'FC-07', label: 'Tepat batas atas 45% dari ON (HOLD inklusif)', input: { moisture: 45, sensorValid: true, prevPumpOn: true }, expected: true },
  { id: 'FC-08', label: 'Tepat batas atas 45% dari OFF (HOLD inklusif)', input: { moisture: 45, sensorValid: true, prevPumpOn: false }, expected: false },
  { id: 'FC-09', label: 'Lembap 50% (> 45%) dari ON', input: { moisture: 50, sensorValid: true, prevPumpOn: true }, expected: false },
  { id: 'FC-10', label: 'Lembap 50% (> 45%) dari OFF', input: { moisture: 50, sensorValid: true, prevPumpOn: false }, expected: false },
]);

/**
 * Validates the student's flowchart by executing EVERY test vector against their configured nodes.
 */
export function validateStudentFlowchart(slots) {
  const s = slots || {};
  const missing = FLOWCHART_SLOTS.filter((slot) => !s[slot.id]);
  if (missing.length > 0) {
    return {
      valid: false,
      passedCount: 0,
      totalCount: FLOWCHART_TEST_VECTORS.length,
      results: [],
      message: `Masih ada ${missing.length} blok flowchart yang belum dipilih. Lengkapi semua blok terlebih dahulu.`,
    };
  }

  const results = FLOWCHART_TEST_VECTORS.map((vec) => {
    const out = evaluateStudentFlowchart(s, vec.input);
    const passed = out.complete && out.nextPumpOn === vec.expected;
    return {
      id: vec.id,
      label: vec.label,
      expected: vec.expected,
      actual: out.nextPumpOn,
      branch: out.branch,
      passed,
    };
  });

  const passedCount = results.filter((r) => r.passed).length;
  const failed = results.find((r) => !r.passed);
  const valid = passedCount === results.length;

  return {
    valid,
    passedCount,
    totalCount: results.length,
    results,
    message: valid
      ? `Flowchart terverifikasi penuh (${passedCount}/${results.length} uji batas & histeresis lulus). Siap lanjut ke S15 OOP Learning!`
      : `Flowchart gagal pada ${failed.id} (${failed.label}): diharapkan Pompa ${failed.expected ? 'ON' : 'OFF'}, tetapi alurmu menghasilkan ${failed.actual ? 'ON' : 'OFF'}. Periksa kembali operator batas dan aksi histeresis.`,
  };
}
