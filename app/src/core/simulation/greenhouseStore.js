import { createVirtualClock } from '../clock/virtualClock.js';
import { deriveWaterFlowState } from './flowModel.js';
import {
  DEFAULT_MOISTURE_PARAMS,
  classifySoilVisual,
  stepMoisture,
} from './moistureModel.js';
import {
  EXPECTED_PLACEMENTS,
  INSTALLATION_ZONES,
  IPO_CARDS,
  IPO_SLOTS,
  REQUIRED_COMPONENT_IDS,
  VALID_INVENTORY_IDS,
  VALID_ZONE_IDS,
  WORKSHOP_INVENTORY,
  validateHardwareInstallation,
  validateInventorySelection,
  validateIpoArchitecture,
} from '../hardware/hardwareCatalog.js';
import {
  CANONICAL_WIRING_PAIRS,
  TERMINAL_MAP,
  VALID_TERMINAL_IDS,
  WIRING_TERMINALS,
  evaluateWiringGraph,
  normalizeWireEdge,
} from '../hardware/wiringGraph.js';
import {
  MIN_CALIBRATION_SPAN,
  SENSOR_ADC_MAX,
  readVirtualSoilSensor,
  validateCalibration,
} from '../hardware/sensorModel.js';
import {
  CANONICAL_DEVICE_ID,
  CANONICAL_TELEMETRY_TOPIC,
  REQUIRED_TELEMETRY_INTERVAL_SEC,
  VALID_BROKER_URL,
  VALID_VIRTUAL_NETWORK,
  VIRTUAL_NETWORK_OPTIONS,
  WRONG_TOPIC_EXAMPLE,
  createVirtualMqttBroker,
  isValidMqttTopicName,
  mqttTopicMatches,
  validateDeviceNetworkConfig,
} from '../iot/virtualMqttBroker.js';
import {
  DASHBOARD_WIDGET_CATALOG,
  REQUIRED_WIDGET_IDS,
  applyBrokerEnvelopeToDashboard,
  createInitialDashboardState,
  validateDashboardCompleteness,
} from '../iot/dashboardModel.js';
import { SNAPSHOT_SCHEMA_VERSION } from '../storage/localSession.js';
import { MATERI_PAGE_COUNT } from '../learning/materiCatalog.js';
import { computeEntryFrame } from '../../state/pilotState.js';
import {
  FLOWCHART_SLOTS,
  FLOWCHART_SLOT_IDS,
  FLOWCHART_TEST_VECTORS,
  createEmptyFlowchartSlots,
  evaluateStudentFlowchart,
  isValidFlowchartOption,
  validateStudentFlowchart,
} from '../coding/flowchartModel.js';
import {
  OOP_CLASSES,
  OOP_MAPPING_IDS,
  OOP_MAPPING_ITEMS,
  createEmptyOopAnswers,
  isValidOopOption,
  validateOopMapping,
} from '../coding/oopCatalog.js';
import {
  CODING_HINTS,
  MAX_STUDENT_CODE_CHARS,
  STARTER_CODE,
} from '../coding/studentSandbox.js';
import { TEST_DEFINITIONS } from '../coding/testRunner.js';
import {
  DASHBOARD_STALE_AFTER_SEC,
  DEBUGGING_DIAGNOSIS_IDS,
  DEBUGGING_DIAGNOSIS_ITEMS,
  FLUCTUATION_ANALYSIS_OPTIONS,
  FLUCTUATION_SERIES,
  SENSOR_TIMEOUT_SEC,
  computeCodeRevisionDiff,
  computeDashboardStaleness,
  computeSensorTimeoutStatus,
  createEmptyDiagnosisAnswers,
  createInitialFaultState,
  evaluateFinalCommissioningChecklist,
  evaluateSingleThresholdSeries,
  validateDebuggingDiagnosis,
  validateFluctuationAnalysis,
} from '../faults/faultEngine.js';
import {
  FAULT_TEST_DEFINITIONS,
  S21_DEBUGGING_HINTS,
  S21_FAILSAFE_SCAFFOLD_COMMENT,
} from '../coding/faultTestRunner.js';

export {
  CANONICAL_DEVICE_ID,
  CANONICAL_TELEMETRY_TOPIC,
  CANONICAL_WIRING_PAIRS,
  CODING_HINTS,
  DASHBOARD_STALE_AFTER_SEC,
  DASHBOARD_WIDGET_CATALOG,
  DEBUGGING_DIAGNOSIS_IDS,
  DEBUGGING_DIAGNOSIS_ITEMS,
  EXPECTED_PLACEMENTS,
  FAULT_TEST_DEFINITIONS,
  FLOWCHART_SLOTS,
  FLOWCHART_TEST_VECTORS,
  FLUCTUATION_ANALYSIS_OPTIONS,
  FLUCTUATION_SERIES,
  INSTALLATION_ZONES,
  IPO_CARDS,
  IPO_SLOTS,
  MATERI_PAGE_COUNT,
  MIN_CALIBRATION_SPAN,
  S21_DEBUGGING_HINTS,
  S21_FAILSAFE_SCAFFOLD_COMMENT,
  SENSOR_TIMEOUT_SEC,
  computeCodeRevisionDiff,
  computeDashboardStaleness,
  computeSensorTimeoutStatus,
  evaluateFinalCommissioningChecklist,
  validateDebuggingDiagnosis,
  validateFluctuationAnalysis,
  OOP_CLASSES,
  OOP_MAPPING_ITEMS,
  REQUIRED_COMPONENT_IDS,
  REQUIRED_TELEMETRY_INTERVAL_SEC,
  REQUIRED_WIDGET_IDS,
  STARTER_CODE,
  TERMINAL_MAP,
  TEST_DEFINITIONS,
  VALID_BROKER_URL,
  VALID_VIRTUAL_NETWORK,
  VIRTUAL_NETWORK_OPTIONS,
  WIRING_TERMINALS,
  WORKSHOP_INVENTORY,
  WRONG_TOPIC_EXAMPLE,
  computeEntryFrame,
  createVirtualMqttBroker,
  deriveWaterFlowState,
  evaluateStudentFlowchart,
  evaluateWiringGraph,
  mqttTopicMatches,
  readVirtualSoilSensor,
  validateCalibration,
  validateDashboardCompleteness,
  validateDeviceNetworkConfig,
  validateHardwareInstallation,
  validateInventorySelection,
  validateIpoArchitecture,
  validateOopMapping,
  validateStudentFlowchart,
};

export const SCENES = Object.freeze({
  S00: 'S00', // Cover
  S01: 'S01', // Player Identity
  S02: 'S02', // Project Briefing (18 visual Materi slides)
  S03: 'S03', // Enter Greenhouse (Lobby -> Door-Open Warp -> Explore State 0)
  S04: 'S04', // Manual Irrigation
  S05: 'S05', // Problem Identification (Zero-Essay Structured Selection, Owner Approved)
  S06: 'S06', // Misi 2: Design Solution (IPO Architecture)
  S07: 'S07', // Misi 2: Engineering Workshop (Component Inventory)
  S08: 'S08', // Misi 2: Installation (Drag/Drop + Snap Zones -> World State 1)
  S09: 'S09', // Misi 2: Wiring Station (Virtual Terminal Wiring Graph)
  S10: 'S10', // Misi 2: Hardware Testing (Sensor Calibration & Driver Actuator Test)
  S11: 'S11', // Misi 3: Network Configuration (Device ID, Virtual Network, Broker, 2s Interval)
  S12: 'S12', // Misi 3: MQTT Communication (2s Publish/Subscribe, Log, Wrong-Topic Recovery)
  S13: 'S13', // Misi 3: Dashboard Builder (4 Widgets, Broker Subscribe Provenance, IoT Report)
  S14: 'S14', // Misi 4 (CP06): Algorithm Design (Interactive Flowchart Builder & Hysteresis Test)
  S15: 'S15', // Misi 4 (CP06): OOP Learning (SoilSensor, WaterPump, IrrigationController)
  S16: 'S16', // Misi 4 (CP06): Coding Station (Isolated Sandbox Editor & Test Runner T01-T10)
  S17: 'S17', // Misi 4 (CP06): System Integration (Live Student OOP Mode AUTO -> World State 3)
  S18: 'S18', // Misi 5 (CP07): Normal Operation Baseline & Fluctuation Stability Comparison
  S19: 'S19', // Misi 5 (CP07): Network Failure (Local AUTO survives, Dashboard Stale >6s, Reconnect)
  S20: 'S20', // Misi 5 (CP07): Sensor Failure (Startup Protection & 10s SENSOR_TIMEOUT)
  S21: 'S21', // Misi 5 (CP07): Debugging Station (FAILED->DIAGNOSIS->REVISION->RETEST->PASSED + Fault Latch)
  S22: 'S22', // Misi 5 (CP07): Final Commissioning (12 Live Checks -> World State 4 Reliable Smart)
});

export const S03_PHASES = Object.freeze({
  LOBBY_LOADING: 'LOBBY_LOADING',
  LOBBY_READY: 'LOBBY_READY',
  ENTERING: 'ENTERING',
  EXPLORE: 'EXPLORE',
});

export const ACTORS = Object.freeze({
  STUDENT: 'STUDENT',
  SIMULATOR_SCENARIO: 'SIMULATOR_SCENARIO',
  SYSTEM: 'SYSTEM',
});

export const MANUAL_OBSERVATION_OPTIONS = Object.freeze([
  {
    id: 'obs_manual_flow',
    label: 'Menyalakan sakelar manual mengalirkan air ke Bed A dan menurunkan level air tangki',
    accurate: true,
  },
  {
    id: 'obs_away_dry',
    label: 'Saat petugas pergi 4 jam, media tanam Bed A mengering karena pompa tetap mati',
    accurate: true,
  },
  {
    id: 'obs_forgot_wet',
    label: 'Saat pompa lupa dimatikan 45 menit, media menjadi jenuh/terlalu basah dan tangki terkuras',
    accurate: true,
  },
  {
    id: 'obs_auto_stop',
    label: 'Pompa berhenti sendiri secara otomatis begitu media tanam Bed A sudah lembap',
    accurate: false,
  },
  {
    id: 'obs_digital_pct',
    label: 'Angka kelembapan tanah dalam persen tampil langsung pada panel sakelar manual',
    accurate: false,
  },
]);

export const AUTOMATION_PROPOSAL_OPTIONS = Object.freeze([
  {
    id: 'prop_sensor',
    label: 'Memasang sensor kelembapan media untuk membaca kondisi tanah secara kontinu',
    accurate: true,
  },
  {
    id: 'prop_controller',
    label: 'Menggunakan pengendali/mikrokontroler otomatis yang membandingkan data sensor dengan ambang batas',
    accurate: true,
  },
  {
    id: 'prop_driver_pump',
    label: 'Mengendalikan pompa melalui rangkaian driver elektronik agar menyala dan mati otomatis',
    accurate: true,
  },
  {
    id: 'prop_shift_24h',
    label: 'Menambah jadwal piket petugas berjaga 24 jam penuh di dekat sakelar manual',
    accurate: false,
  },
  {
    id: 'prop_always_on',
    label: 'Membiarkan pompa manual menyala terus-menerus tanpa pernah dimatikan',
    accurate: false,
  },
]);

export const MANUAL_WEAKNESS_OPTIONS = Object.freeze([
  {
    id: 'w_dependent_human',
    label: 'Penyiraman sangat bergantung pada kehadiran petugas di lokasi',
  },
  {
    id: 'w_no_continuous_monitor',
    label: 'Kondisi media tanam tidak terpantau terus-menerus (hanya tebakan visual)',
  },
  {
    id: 'w_late_turn_on',
    label: 'Pompa bisa terlambat dinyalakan sehingga media terlalu kering',
  },
  {
    id: 'w_forgot_turn_off',
    label: 'Pompa bisa lupa dimatikan sehingga media terlalu basah / boros air',
  },
  {
    id: 'w_no_history_log',
    label: 'Tidak ada catatan otomatis riwayat kondisi media dan waktu penyiraman',
  },
  {
    id: 'w_hard_to_scale',
    label: 'Sulit dikembangkan serempak untuk beberapa bedeng/zona tanam',
  },
]);

const VALID_SCENES = new Set(Object.values(SCENES));
const STATE0_ONLY_SCENES = new Set([SCENES.S00, SCENES.S01, SCENES.S02, SCENES.S03, SCENES.S04, SCENES.S05, SCENES.S06, SCENES.S07]);
const PRE_DASHBOARD_SCENES = new Set([
  SCENES.S00,
  SCENES.S01,
  SCENES.S02,
  SCENES.S03,
  SCENES.S04,
  SCENES.S05,
  SCENES.S06,
  SCENES.S07,
  SCENES.S08,
  SCENES.S09,
  SCENES.S10,
  SCENES.S11,
  SCENES.S12,
]);
const PRE_IOT_SCENES = new Set([
  SCENES.S00,
  SCENES.S01,
  SCENES.S02,
  SCENES.S03,
  SCENES.S04,
  SCENES.S05,
  SCENES.S06,
  SCENES.S07,
  SCENES.S08,
  SCENES.S09,
  SCENES.S10,
]);
const VALID_PHASES = new Set(Object.values(S03_PHASES));
const VALID_ACTORS = new Set(Object.values(ACTORS));
const VALID_WEAKNESS_IDS = new Set(MANUAL_WEAKNESS_OPTIONS.map((o) => o.id));
const VALID_OBSERVATION_IDS = new Set(MANUAL_OBSERVATION_OPTIONS.map((o) => o.id));
const ACCURATE_OBSERVATION_IDS = MANUAL_OBSERVATION_OPTIONS.filter((o) => o.accurate).map((o) => o.id);
const VALID_PROPOSAL_IDS = new Set(AUTOMATION_PROPOSAL_OPTIONS.map((o) => o.id));
const ACCURATE_PROPOSAL_IDS = AUTOMATION_PROPOSAL_OPTIONS.filter((o) => o.accurate).map((o) => o.id);
const BROKER_MAX_LOG_ENTRIES = 200;
const CANONICAL_TELEMETRY_KEYS = Object.freeze([
  'device_id',
  'moisture_index',
  'pump',
  'sensor_valid',
  'sample_time_s',
  'publish_time_s',
  'sequence',
]);
const VALID_M1_STATUSES = new Set(['AVAILABLE', 'IN_PROGRESS', 'PASSED']);
const VALID_M2_STATUSES = new Set(['LOCKED', 'AVAILABLE', 'IN_PROGRESS', 'PASSED']);
const VALID_M3_STATUSES = new Set(['LOCKED', 'AVAILABLE', 'IN_PROGRESS', 'PASSED']);
const VALID_M4_STATUSES = new Set(['LOCKED', 'AVAILABLE', 'IN_PROGRESS', 'PASSED']);
const VALID_M5_STATUSES = new Set(['LOCKED', 'AVAILABLE', 'IN_PROGRESS', 'PASSED']);
const VALID_CONTROLLER_MODES = new Set(['NONE', 'STUDENT_OOP_AUTO']);
const M4_SCENES = new Set([SCENES.S14, SCENES.S15, SCENES.S16, SCENES.S17]);
const M5_SCENES = new Set([SCENES.S18, SCENES.S19, SCENES.S20, SCENES.S21, SCENES.S22]);
const VALID_FLUCTUATION_IDS = new Set(FLUCTUATION_ANALYSIS_OPTIONS.map((o) => o.id));
const VALID_DIAGNOSIS_OPT_MAP = new Map(
  DEBUGGING_DIAGNOSIS_ITEMS.map((item) => [item.id, new Set(item.options.map((o) => o.id))])
);
const VALID_WIDGET_SET = new Set(REQUIRED_WIDGET_IDS);
const VALID_IPO_CARD_IDS = new Set(IPO_CARDS.map((c) => c.id));
const VALID_INVENTORY_SET = new Set(VALID_INVENTORY_IDS);
const VALID_ZONE_SET = new Set(VALID_ZONE_IDS);
const VALID_TERMINAL_SET = new Set(VALID_TERMINAL_IDS);
const VALID_PUMP_MODES = new Set(['MANUAL', 'VIRTUAL_DRIVER']);

const isStrictBool = (v) => typeof v === 'boolean';
const isStrictNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isStrictInt = (v) => isStrictNum(v) && Number.isInteger(v);
const isStrictStr = (v) => typeof v === 'string';

function computeM1ValidationFromRecord(m) {
  const mediaInspectedOk = Boolean(m.studentMediaInspectedS04);
  const pumpCycleOk = Boolean(m.studentManualPumpOnDone && m.studentManualPumpOffAfterOnDone);
  const manualControlOk = Boolean(mediaInspectedOk && pumpCycleOk);
  const mediaChangedOk = Boolean(m.studentManualWateringChangedMedia);
  const noAttendantOk = Boolean(m.noAttendantScenarioDone);
  const forgotPumpOffOk = Boolean(m.forgotPumpOffScenarioDone);
  return {
    mediaInspectedOk,
    pumpCycleOk,
    manualControlOk,
    mediaChangedOk,
    noAttendantOk,
    forgotPumpOffOk,
    readyForS05: Boolean(manualControlOk && mediaChangedOk && noAttendantOk && forgotPumpOffOk),
  };
}

export function validateS05Observations(selectedIds) {
  const unique = Array.isArray(selectedIds)
    ? Array.from(new Set(selectedIds.filter((id) => VALID_OBSERVATION_IDS.has(id))))
    : [];
  const hasAllAccurate = ACCURATE_OBSERVATION_IDS.every((id) => unique.includes(id));
  const wrongCount = unique.filter((id) => !ACCURATE_OBSERVATION_IDS.includes(id)).length;
  return {
    valid: hasAllAccurate && wrongCount === 0,
    selected: unique,
    wrongCount,
  };
}

export function validateS05Proposals(selectedIds) {
  const unique = Array.isArray(selectedIds)
    ? Array.from(new Set(selectedIds.filter((id) => VALID_PROPOSAL_IDS.has(id))))
    : [];
  const hasAllAccurate = ACCURATE_PROPOSAL_IDS.every((id) => unique.includes(id));
  const wrongCount = unique.filter((id) => !ACCURATE_PROPOSAL_IDS.includes(id)).length;
  return {
    valid: hasAllAccurate && wrongCount === 0,
    selected: unique,
    wrongCount,
  };
}

function computeM1AutoScoreFromValidation(v) {
  let score = 0;
  if (v.manualControlOk) score += 1;
  if (v.mediaChangedOk) score += 1;
  if (v.noAttendantOk) score += 1;
  if (v.forgotPumpOffOk) score += 1;
  return score;
}

/**
 * Owner-Approved Zero-Essay Misi 1 Rubric = 10 points total (auto-verified):
 * - Praktik manual + 2 skenario S04 (4 poin)
 * - Pilihan hasil observasi tervalidasi S05 (3 poin)
 * - Pilihan kelemahan & kebutuhan otomatisasi tervalidasi S05 (3 poin)
 */
function computeM1TotalAutoScore(m1, v) {
  let score = computeM1AutoScoreFromValidation(v);
  if (m1.reportSubmitted) {
    if (validateS05Observations(m1.selectedObservations).valid) score += 3;
    const weaknesses = new Set(Array.isArray(m1.selectedWeaknesses) ? m1.selectedWeaknesses : []);
    if (weaknesses.size >= 2 && validateS05Proposals(m1.selectedProposals).valid) score += 3;
  }
  return score;
}

/**
 * Blueprint v1.0 Bab VII Misi 4 Rubric = 30 points total (auto-verified):
 * - Flowchart S14: 6
 * - Implementasi OOP (S15 pemetaan: 4 + T01-T04 instansiasi/sensor/pompa: 4) = 8
 * - Logika pengendali (T05-T06 ambang: 4 + S17 kontrol pompa nyata mode AUTO: 4) = 8
 * - Histeresis & pengujian (T07: 2, T08: 2, T09: 2, T10: 2) = 8
 */
function computeM4AutoScoreFromRecord(m4) {
  let score = 0;
  if (m4.flowchartValid) score += 6;
  if (m4.oopMappingValid) score += 4;
  if (m4.t01To04Passed) score += 4;
  if (m4.t05To06Passed) score += 4;
  if (m4.autoControlVerified) score += 4;
  if (m4.t07Passed) score += 2;
  if (m4.t08Passed) score += 2;
  if (m4.t09Passed) score += 2;
  if (m4.t10Passed) score += 2;
  return score;
}

/**
 * Blueprint v1.0 Bab VII Misi 5 Rubric = 20 points total (auto-verified from deterministic fault engine + sandbox):
 * - Gangguan jaringan S19 (local AUTO + dashboard stale >6s + reconnect): 5
 * - Penanganan timeout sensor S20-S21 (startup 2 + timeout 10s 2 + F01-F04 patched 3): 7
 * - Debugging & retest S21 (diagnosis 1 + revision diff 1 + F01-F06 & T01-T10 pass 3): 5
 * - Pemulihan sistem terkunci & commissioning S18/S21/S22 (fluktuasi + fault latch hold + recovery confirm + 12 checks): 3
 */
function computeM5AutoScoreFromRecord(m5) {
  let score = 0;
  if (m5.networkFaultTested && m5.localControlDuringNetFault && m5.dashboardStaleObserved && m5.networkRecovered) {
    score += 5;
  }
  if (m5.startupProtectionObserved) score += 2;
  if (m5.sensorTimeoutObserved) score += 2;
  if (m5.faultTestsF01ToF04Passed) score += 3;
  if (m5.diagnosisValid) score += 1;
  if (m5.codeRevisionRecorded) score += 1;
  if (m5.faultTestsPassed) score += 3;
  if (m5.fluctuationAnalysisValid && m5.faultLatchHoldObserved && m5.faultRecoveryConfirmed && m5.commissioningPassed) {
    score += 3;
  }
  return score;
}

/**
 * Blueprint v1.0 Bab VII Misi 2 Rubric = 20 points total:
 * - Arsitektur (S06): 4
 * - Pemilihan (S07: 2) & Pemasangan (S08: 3) = 5
 * - Wiring (S09): 5
 * - Kalibrasi sensor (S10): 3
 * - Pengujian perangkat (S10): 3
 */
function computeM2AutoScoreFromRecord(m2) {
  let score = 0;
  if (m2.architectureValid) score += 4;
  if (m2.inventoryValid) score += 2;
  if (m2.installationValid) score += 3;
  if (m2.wiringValid) score += 5;
  if (m2.calibrationValid) score += 3;
  if (m2.actuatorTestPassed) score += 3;
  return score;
}

/**
 * Blueprint v1.0 Bab VII Misi 3 Rubric = 15 points total:
 * - Konfigurasi jaringan (S11): 4
 * - MQTT publish (S12: 3) & subscribe (S13: 2) = 5
 * - Perbaikan konfigurasi salah topik (S12/S13): 3
 * - Dashboard Builder (S13): 3
 */
function computeM3AutoScoreFromRecord(m3) {
  let score = 0;
  if (m3.networkConfigValid) score += 4;
  if (m3.publishVerified) score += 3;
  if (m3.subscribeVerified) score += 2;
  if (m3.wrongTopicRecovered) score += 3;
  if (m3.dashboardBuiltValid) score += 3;
  return score;
}

/**
 * Pure strict validator for serialized localStorage snapshots (CP03-R1 GHS-SUP-003 + CP04 v4 + CP05 v5).
 * - Rejects non-strict types (never coerces "false" -> true!).
 * - Enforces State 0 / State 1 / State 2 invariants, range bounds, evidence sequencing, progression gates,
 *   dashboard provenance, and M1 + M2 + M3 score/report consistency.
 */
function validateMqttEnvelopeList(
  messages,
  {
    maxPublishTimeSec,
    expectedLastSequence = null,
    requireCanonicalTopic = false,
    allowedTopics = null,
    label = 'broker.messages',
  }
) {
  if (!Array.isArray(messages)) {
    return { ok: false, reason: `${label} harus berupa array.` };
  }
  let prevEnvId = 0;
  let prevSeq = 0;
  let prevPubTime = null;
  for (const msg of messages) {
    if (
      !msg ||
      typeof msg !== 'object' ||
      !isStrictInt(msg.envelopeId) ||
      msg.envelopeId <= prevEnvId ||
      msg.publisherId !== 'esp32-bed-a' ||
      !isStrictStr(msg.topic) ||
      !isValidMqttTopicName(msg.topic) ||
      (requireCanonicalTopic && msg.topic !== CANONICAL_TELEMETRY_TOPIC) ||
      (allowedTopics && !allowedTopics.has(msg.topic)) ||
      !isStrictInt(msg.publishTimeSec) ||
      msg.publishTimeSec < 0 ||
      msg.publishTimeSec > maxPublishTimeSec ||
      !isStrictInt(msg.deliveredCount) ||
      msg.deliveredCount < 0 ||
      !Array.isArray(msg.deliveredTo) ||
      msg.deliveredTo.length !== msg.deliveredCount ||
      new Set(msg.deliveredTo).size !== msg.deliveredTo.length ||
      !msg.deliveredTo.every((id) => id === 's12-monitor' || id === 'dashboard-monitor') ||
      !msg.payload ||
      typeof msg.payload !== 'object'
    ) {
      return { ok: false, reason: `Entri ${label} tidak memenuhi schema ketat.` };
    }
    const p = msg.payload;
    const pKeys = Object.keys(p);
    if (
      pKeys.length !== CANONICAL_TELEMETRY_KEYS.length ||
      !CANONICAL_TELEMETRY_KEYS.every((k) => Object.prototype.hasOwnProperty.call(p, k))
    ) {
      return { ok: false, reason: `Payload ${label} tidak memiliki tepat 7 field kanonis.` };
    }
    if (
      p.device_id !== CANONICAL_DEVICE_ID ||
      !(p.moisture_index === null || (isStrictNum(p.moisture_index) && p.moisture_index >= 0 && p.moisture_index <= 100)) ||
      (p.pump !== 'ON' && p.pump !== 'OFF') ||
      !isStrictBool(p.sensor_valid) ||
      !isStrictInt(p.sample_time_s) ||
      p.sample_time_s < 0 ||
      !isStrictInt(p.publish_time_s) ||
      p.publish_time_s !== msg.publishTimeSec ||
      p.sample_time_s > p.publish_time_s ||
      !isStrictInt(p.sequence) ||
      p.sequence < 1 ||
      msg.envelopeId < p.sequence
    ) {
      return { ok: false, reason: `Nilai field payload ${label} tidak valid.` };
    }
    if (prevSeq > 0 && p.sequence !== prevSeq + 1) {
      return { ok: false, reason: `Urutan sequence ${label} tidak monotonik (+1).` };
    }
    if (prevPubTime !== null && msg.publishTimeSec - prevPubTime < REQUIRED_TELEMETRY_INTERVAL_SEC) {
      return { ok: false, reason: `Interval publish ${label} melanggar cadence minimal 2 detik.` };
    }
    prevEnvId = msg.envelopeId;
    prevSeq = p.sequence;
    prevPubTime = msg.publishTimeSec;
  }
  if (expectedLastSequence !== null && messages.length > 0 && messages[messages.length - 1].payload.sequence !== expectedLastSequence) {
    return { ok: false, reason: `Sequence terakhir ${label} tidak cocok dengan sequence target.` };
  }
  return { ok: true };
}

function mqttEnvelopesEqual(a, b) {
  if (!a || !b || !a.payload || !b.payload) return false;
  if (
    a.envelopeId !== b.envelopeId ||
    a.publisherId !== b.publisherId ||
    a.topic !== b.topic ||
    a.publishTimeSec !== b.publishTimeSec ||
    a.deliveredCount !== b.deliveredCount ||
    !Array.isArray(a.deliveredTo) ||
    !Array.isArray(b.deliveredTo) ||
    a.deliveredTo.length !== b.deliveredTo.length ||
    !a.deliveredTo.every((v, i) => v === b.deliveredTo[i])
  ) {
    return false;
  }
  return CANONICAL_TELEMETRY_KEYS.every((k) => a.payload[k] === b.payload[k]);
}

export function validateSnapshotSchema(snap) {
  if (!snap || typeof snap !== 'object' || Array.isArray(snap)) {
    return { ok: false, reason: 'Snapshot bukan objek valid.' };
  }
  if (snap.schemaVersion !== SNAPSHOT_SCHEMA_VERSION) {
    return { ok: false, reason: `Schema version tidak didukung (diharapkan v${SNAPSHOT_SCHEMA_VERSION}).` };
  }
  if (!VALID_SCENES.has(snap.sceneId)) {
    return { ok: false, reason: 'sceneId tidak valid.' };
  }
  if (
    snap.worldState !== 0 &&
    snap.worldState !== 1 &&
    snap.worldState !== 2 &&
    snap.worldState !== 3 &&
    snap.worldState !== 4
  ) {
    return { ok: false, reason: 'worldState tidak valid untuk ruang lingkup CP07 (harus 0, 1, 2, 3, atau 4).' };
  }
  if (STATE0_ONLY_SCENES.has(snap.sceneId) && snap.worldState !== 0) {
    return { ok: false, reason: 'Invarian State 0 dilanggar (worldState != 0 pada scene S00–S07).' };
  }
  if (PRE_IOT_SCENES.has(snap.sceneId) && snap.worldState > 1) {
    return { ok: false, reason: 'Invarian CP05 dilanggar (worldState > 1 sebelum Misi 3).' };
  }
  if (!M4_SCENES.has(snap.sceneId) && !M5_SCENES.has(snap.sceneId) && snap.worldState > 2) {
    return { ok: false, reason: 'Invarian CP06/CP07 dilanggar (worldState >= 3 hanya boleh aktif pada Misi 4/5).' };
  }
  if (snap.worldState === 4 && snap.sceneId !== SCENES.S22) {
    return { ok: false, reason: 'Invarian CP07 dilanggar (World State 4 Reliable hanya sah pada S22 setelah Final Commissioning).' };
  }
  if (!VALID_PHASES.has(snap.s03Phase)) {
    return { ok: false, reason: 's03Phase tidak valid.' };
  }
  if (snap.renderMode !== '3d' && snap.renderMode !== '2d') {
    return { ok: false, reason: 'renderMode tidak valid.' };
  }
  if (!isStrictBool(snap.reducedMotion) || !isStrictBool(snap.muted)) {
    return { ok: false, reason: 'Tipe boolean preferensi UI tidak valid.' };
  }
  if (!isStrictInt(snap.entryCount) || snap.entryCount < 0 || snap.entryCount > 1000) {
    return { ok: false, reason: 'entryCount tidak valid.' };
  }

  // CP05-R1 Learning Deck & Subtitle State (Materi sebelum Praktik, GHS-SUP-005 §6-§7)
  const learn = snap.learning;
  if (
    !learn ||
    typeof learn !== 'object' ||
    Array.isArray(learn) ||
    !isStrictInt(learn.materiPage) ||
    learn.materiPage < 1 ||
    learn.materiPage > MATERI_PAGE_COUNT ||
    !Array.isArray(learn.materiVisited) ||
    learn.materiVisited.length < 1 ||
    learn.materiVisited.length > MATERI_PAGE_COUNT ||
    !isStrictBool(learn.materiCompleted) ||
    !isStrictBool(learn.subtitleVisible)
  ) {
    return { ok: false, reason: 'Struktur learning (Materi Pengantar) tidak valid.' };
  }
  const visitedSet = new Set();
  for (const p of learn.materiVisited) {
    if (!isStrictInt(p) || p < 1 || p > MATERI_PAGE_COUNT || visitedSet.has(p)) {
      return { ok: false, reason: 'Daftar learning.materiVisited mengandung halaman tidak valid atau duplikat.' };
    }
    visitedSet.add(p);
  }
  if (!visitedSet.has(learn.materiPage)) {
    return { ok: false, reason: 'learning.materiPage aktif harus tercatat pada learning.materiVisited.' };
  }
  const allMateriVisited = visitedSet.size === MATERI_PAGE_COUNT;
  if (learn.materiCompleted && !allMateriVisited) {
    return {
      ok: false,
      reason: `Status learning.materiCompleted palsu sebelum seluruh ${MATERI_PAGE_COUNT} halaman Materi (MAT-01..MAT-18) dikunjungi.`,
    };
  }
  if (
    snap.sceneId !== SCENES.S00 &&
    snap.sceneId !== SCENES.S01 &&
    snap.sceneId !== SCENES.S02 &&
    !learn.materiCompleted
  ) {
    return {
      ok: false,
      reason: `Progres scene ilegal: masuk praktik S03+ sebelum Materi Pengantar MAT-01..MAT-18 (S02-M1..S02-M${MATERI_PAGE_COUNT}) selesai.`,
    };
  }

  // Clock
  if (!snap.clock || typeof snap.clock !== 'object') {
    return { ok: false, reason: 'Objek clock hilang.' };
  }
  if (!isStrictInt(snap.clock.nowSec) || snap.clock.nowSec < 0 || snap.clock.nowSec > 86400 * 365) {
    return { ok: false, reason: 'clock.nowSec tidak valid.' };
  }
  if (!isStrictBool(snap.clock.paused)) {
    return { ok: false, reason: 'clock.paused harus bertipe boolean murni.' };
  }

  // Tank & Beds
  if (!snap.tank || !isStrictNum(snap.tank.levelPct) || snap.tank.levelPct < 0 || snap.tank.levelPct > 100) {
    return { ok: false, reason: 'tank.levelPct di luar rentang [0, 100] atau bukan angka.' };
  }
  if (!snap.bedA || typeof snap.bedA !== 'object' || !snap.bedA.pump || !snap.bedA.irrigation || !snap.bedA.sensor || !snap.bedA.driver) {
    return { ok: false, reason: 'Struktur bedA tidak lengkap.' };
  }
  if (!isStrictNum(snap.bedA.moistureIndex) || snap.bedA.moistureIndex < 0 || snap.bedA.moistureIndex > 100) {
    return { ok: false, reason: 'bedA.moistureIndex tidak valid.' };
  }
  if (
    !isStrictBool(snap.bedA.soilInspected) ||
    !isStrictBool(snap.bedA.pump.on) ||
    !VALID_PUMP_MODES.has(snap.bedA.pump.mode) ||
    !isStrictBool(snap.bedA.irrigation.hoseConnected) ||
    !isStrictBool(snap.bedA.irrigation.isFlowing) ||
    !isStrictBool(snap.bedA.sensor.installed) ||
    !isStrictBool(snap.bedA.driver.installed)
  ) {
    return { ok: false, reason: 'Tipe field pada bedA tidak valid.' };
  }
  if (snap.bedA.pump.source !== undefined && snap.bedA.pump.source !== null && !VALID_ACTORS.has(snap.bedA.pump.source)) {
    return { ok: false, reason: 'bedA.pump.source tidak valid.' };
  }
  if (
    !isStrictNum(snap.bedA.irrigation.totalWaterLiters) ||
    snap.bedA.irrigation.totalWaterLiters < 0 ||
    !isStrictInt(snap.bedA.irrigation.pumpCycles) ||
    snap.bedA.irrigation.pumpCycles < 0
  ) {
    return { ok: false, reason: 'Metrik irigasi bedA tidak valid.' };
  }
  if (!snap.bedB || !isStrictNum(snap.bedB.moistureIndex) || snap.bedB.moistureIndex < 0 || snap.bedB.moistureIndex > 100) {
    return { ok: false, reason: 'bedB.moistureIndex tidak valid.' };
  }

  // CP05 scope invariants:
  // - On S00..S10: network, broker, dashboard MUST remain inactive!
  // - On S00..S12: dashboard MUST remain inactive (only built by student in S13)!
  // - Controller OOP mode MUST remain 'NONE' until CP06!
  if (
    PRE_IOT_SCENES.has(snap.sceneId) &&
    (snap.dashboard?.active !== false || snap.network?.connected !== false || snap.broker?.connected !== false)
  ) {
    return { ok: false, reason: 'Invarian pra-IoT dilanggar: network/broker/dashboard harus nonaktif pada S00–S10.' };
  }
  if (PRE_DASHBOARD_SCENES.has(snap.sceneId) && snap.dashboard?.active !== false) {
    return { ok: false, reason: 'Invarian QA04 dilanggar: dashboard tidak boleh aktif sebelum siswa membangunnya di S13.' };
  }
  if (
    !snap.controller ||
    typeof snap.controller !== 'object' ||
    !isStrictBool(snap.controller.installed) ||
    !VALID_CONTROLLER_MODES.has(snap.controller.mode)
  ) {
    return { ok: false, reason: 'Struktur controller OOP tidak valid.' };
  }
  if (!M4_SCENES.has(snap.sceneId) && !M5_SCENES.has(snap.sceneId) && (snap.controller.mode !== 'NONE' || snap.controller.installed !== false)) {
    return { ok: false, reason: 'Invarian CP06/CP07 dilanggar: OOP controller hanya boleh aktif pada Misi 4 (S17) dan Misi 5 (S18–S22).' };
  }
  if (snap.controller.mode === 'STUDENT_OOP_AUTO' && !snap.controller.installed) {
    return { ok: false, reason: 'Invarian controller dilanggar: mode STUDENT_OOP_AUTO tanpa controller.installed=true.' };
  }
  if (
    STATE0_ONLY_SCENES.has(snap.sceneId) &&
    (snap.bedA.sensor.installed !== false || snap.hardware?.installed !== false || snap.wiring?.valid !== false)
  ) {
    return { ok: false, reason: 'Invarian perangkat IoT State 0 dilanggar pada S00–S07.' };
  }

  // CP05 Network, Broker, Telemetry, Dashboard strict schema checks
  const net = snap.network;
  const brk = snap.broker;
  const tel = snap.telemetry;
  const dash = snap.dashboard;
  if (
    !net ||
    typeof net !== 'object' ||
    !isStrictBool(net.configured) ||
    !isStrictBool(net.connected) ||
    !isStrictStr(net.deviceId) ||
    !isStrictStr(net.networkName) ||
    !isStrictStr(net.brokerUrl) ||
    !isStrictInt(net.intervalSec) ||
    net.intervalSec < 0 ||
    net.intervalSec > 3600
  ) {
    return { ok: false, reason: 'Struktur network tidak valid.' };
  }
  if (!brk || typeof brk !== 'object' || !isStrictBool(brk.connected) || !Array.isArray(brk.messages) || brk.messages.length > BROKER_MAX_LOG_ENTRIES) {
    return { ok: false, reason: 'Struktur broker tidak valid.' };
  }
  if (
    !tel ||
    typeof tel !== 'object' ||
    !isStrictBool(tel.active) ||
    !isStrictStr(tel.publishTopic) ||
    !isStrictStr(tel.monitorSubTopic) ||
    !isStrictInt(tel.sequence) ||
    tel.sequence < 0 ||
    !isStrictInt(tel.publishedCount) ||
    tel.publishedCount < 0
  ) {
    return { ok: false, reason: 'Struktur telemetry tidak valid.' };
  }
  if (
    !dash ||
    typeof dash !== 'object' ||
    !isStrictBool(dash.active) ||
    !isStrictBool(dash.connected) ||
    !isStrictStr(dash.brokerUrl) ||
    !isStrictStr(dash.subscribedTopic) ||
    !Array.isArray(dash.widgets) ||
    !dash.widgets.every((id) => isStrictStr(id) && VALID_WIDGET_SET.has(id)) ||
    !isStrictInt(dash.receivedCount) ||
    dash.receivedCount < 0
  ) {
    return { ok: false, reason: 'Struktur dashboard tidak valid.' };
  }
  if (dash.active && (!dash.connected || dash.widgets.length === 0)) {
    return { ok: false, reason: 'Status dashboard.active palsu tanpa widget & koneksi broker.' };
  }

  // CP04 Design, Hardware, Wiring, Calibration strict schema checks
  const design = snap.design;
  const hw = snap.hardware;
  const wiring = snap.wiring;
  const cal = snap.calibration;
  if (!design || typeof design !== 'object' || !design.ipoSlots || typeof design.ipoSlots !== 'object') {
    return { ok: false, reason: 'Struktur design tidak lengkap.' };
  }
  for (const slot of IPO_SLOTS) {
    const val = design.ipoSlots[slot];
    if (val !== null && (!isStrictStr(val) || !VALID_IPO_CARD_IDS.has(val))) {
      return { ok: false, reason: `Slot IPO ${slot} berisi nilai tidak valid.` };
    }
  }
  if (
    !hw ||
    typeof hw !== 'object' ||
    !isStrictBool(hw.installed) ||
    !Array.isArray(hw.selectedComponents) ||
    !hw.placements ||
    typeof hw.placements !== 'object'
  ) {
    return { ok: false, reason: 'Struktur hardware tidak lengkap.' };
  }
  if (!hw.selectedComponents.every((id) => isStrictStr(id) && VALID_INVENTORY_SET.has(id))) {
    return { ok: false, reason: 'Daftar selectedComponents mengandung ID tidak valid.' };
  }
  for (const [compId, zoneId] of Object.entries(hw.placements)) {
    if (!REQUIRED_COMPONENT_IDS.includes(compId)) {
      return { ok: false, reason: `Komponen placement tidak valid: ${compId}` };
    }
    if (zoneId !== null && (!isStrictStr(zoneId) || !VALID_ZONE_SET.has(zoneId))) {
      return { ok: false, reason: `Zona placement tidak valid untuk ${compId}.` };
    }
  }
  if (!wiring || typeof wiring !== 'object' || !isStrictBool(wiring.valid) || !Array.isArray(wiring.connections) || wiring.connections.length > 40) {
    return { ok: false, reason: 'Struktur wiring tidak valid.' };
  }
  for (const w of wiring.connections) {
    if (!w || typeof w !== 'object' || !VALID_TERMINAL_SET.has(w.from) || !VALID_TERMINAL_SET.has(w.to) || w.from === w.to) {
      return { ok: false, reason: 'Koneksi kabel wiring tidak valid.' };
    }
  }
  if (!cal || typeof cal !== 'object' || !isStrictBool(cal.valid)) {
    return { ok: false, reason: 'Struktur kalibrasi tidak valid.' };
  }
  if (cal.dryAdc !== null && (!isStrictInt(cal.dryAdc) || cal.dryAdc < 0 || cal.dryAdc > SENSOR_ADC_MAX)) {
    return { ok: false, reason: 'calibration.dryAdc di luar rentang 0–4095.' };
  }
  if (cal.wetAdc !== null && (!isStrictInt(cal.wetAdc) || cal.wetAdc < 0 || cal.wetAdc > SENSOR_ADC_MAX)) {
    return { ok: false, reason: 'calibration.wetAdc di luar rentang 0–4095.' };
  }
  const calCheck = validateCalibration(cal.dryAdc, cal.wetAdc);
  if (cal.valid && !calCheck.valid) {
    return { ok: false, reason: 'Status calibration.valid palsu: referensi ADC tidak memenuhi syarat kalibrasi.' };
  }

  // Missions M1 / M2 / M3 / M4
  const m1 = snap.missions?.M1;
  const m2 = snap.missions?.M2;
  const m3 = snap.missions?.M3;
  const m4 = snap.missions?.M4;
  if (!m1 || typeof m1 !== 'object' || !m1.inspectedZones || typeof m1.inspectedZones !== 'object' || !m2 || !m3 || !m4) {
    return { ok: false, reason: 'Struktur missions tidak lengkap.' };
  }
  if (
    !VALID_M1_STATUSES.has(m1.status) ||
    !VALID_M2_STATUSES.has(m2.status) ||
    !VALID_M3_STATUSES.has(m3.status) ||
    !VALID_M4_STATUSES.has(m4.status)
  ) {
    return { ok: false, reason: 'Status misi tidak valid.' };
  }
  if (!isStrictInt(m1.attemptId) || m1.attemptId < 1 || m1.attemptId > 10000) {
    return { ok: false, reason: 'attemptId tidak valid.' };
  }
  const m1BoolFields = [
    m1.inspectedZones.bedA,
    m1.inspectedZones.tank,
    m1.inspectedZones.pumpStation,
    m1.studentMediaInspectedS04,
    m1.studentManualPumpOnDone,
    m1.studentManualPumpOffAfterOnDone,
    m1.studentManualWateringChangedMedia,
    m1.noAttendantScenarioDone,
    m1.forgotPumpOffScenarioDone,
    m1.reportSubmitted,
  ];
  if (!m1BoolFields.every(isStrictBool)) {
    return { ok: false, reason: 'Seluruh field evidence M1 harus bertipe boolean murni.' };
  }
  const m2BoolFields = [
    m2.architectureValid,
    m2.inventoryValid,
    m2.installationValid,
    m2.wiringValid,
    m2.calibrationValid,
    m2.actuatorTestPassed,
    m2.reportGenerated,
  ];
  if (!m2BoolFields.every(isStrictBool)) {
    return { ok: false, reason: 'Seluruh field evidence M2 harus bertipe boolean murni.' };
  }
  const m3BoolFields = [
    m3.networkConfigValid,
    m3.publishVerified,
    m3.subscribeVerified,
    m3.wrongTopicActive,
    m3.wrongTopicObservedZeroDelivery,
    m3.wrongTopicRecovered,
    m3.dashboardBuiltValid,
    m3.reportGenerated,
  ];
  if (!m3BoolFields.every(isStrictBool)) {
    return { ok: false, reason: 'Seluruh field evidence M3 harus bertipe boolean murni.' };
  }
  if (!isStrictNum(m2.driverWateringDelta) || m2.driverWateringDelta < 0 || !isStrictNum(m2.bedBBaselineMoisture) || m2.bedBBaselineMoisture < 0 || m2.bedBBaselineMoisture > 100) {
    return { ok: false, reason: 'Metrik pengujian aktuator M2 tidak valid.' };
  }
  if (
    !Array.isArray(m1.selectedObservations) ||
    !Array.isArray(m1.selectedWeaknesses) ||
    !Array.isArray(m1.selectedProposals)
  ) {
    return { ok: false, reason: 'Field pilihan laporan M1 (observasi/kelemahan/usulan) harus berupa array valid.' };
  }
  if (!m1.selectedObservations.every((id) => isStrictStr(id) && VALID_OBSERVATION_IDS.has(id))) {
    return { ok: false, reason: 'ID observasi M1 tidak valid.' };
  }
  if (!m1.selectedWeaknesses.every((id) => isStrictStr(id) && VALID_WEAKNESS_IDS.has(id))) {
    return { ok: false, reason: 'ID kelemahan tidak valid.' };
  }
  if (!m1.selectedProposals.every((id) => isStrictStr(id) && VALID_PROPOSAL_IDS.has(id))) {
    return { ok: false, reason: 'ID usulan otomatisasi M1 tidak valid.' };
  }

  // CP06 M4 & CP07 M5 state validation (strictly locks M6 / CP08-CP15!)
  const m5 = snap.missions?.M5;
  const m6 = snap.missions?.M6;
  if (!m5 || typeof m5 !== 'object' || !m6 || m6.status !== 'LOCKED') {
    return { ok: false, reason: 'Invarian CP07 dilanggar: M6 (CP11-CP15) wajib tetap LOCKED.' };
  }
  if (!VALID_M5_STATUSES.has(m5.status)) {
    return { ok: false, reason: 'Status M5 tidak valid.' };
  }
  const m5BoolFields = [
    m5.normalBaselineRecorded,
    m5.fluctuationCompared,
    m5.fluctuationAnalysisValid,
    m5.networkFaultTested,
    m5.localControlDuringNetFault,
    m5.dashboardStaleObserved,
    m5.networkRecovered,
    m5.startupProtectionObserved,
    m5.sensorTimeoutObserved,
    m5.diagnosisValid,
    m5.codeRevisionRecorded,
    m5.faultTestsF01ToF04Passed,
    m5.faultTestsPassed,
    m5.faultLatchHoldObserved,
    m5.faultRecoveryConfirmed,
    m5.commissioningPassed,
    m5.reportGenerated,
  ];
  if (!m5BoolFields.every(isStrictBool)) {
    return { ok: false, reason: 'Seluruh field evidence M5 harus bertipe boolean murni.' };
  }
  if (
    !Array.isArray(m5.selectedFluctuationIds) ||
    !m5.selectedFluctuationIds.every((id) => isStrictStr(id) && VALID_FLUCTUATION_IDS.has(id))
  ) {
    return { ok: false, reason: 'Field selectedFluctuationIds M5 tidak valid.' };
  }
  if (!m5.diagnosisAnswers || typeof m5.diagnosisAnswers !== 'object') {
    return { ok: false, reason: 'Field diagnosisAnswers M5 tidak lengkap.' };
  }
  for (const diagId of DEBUGGING_DIAGNOSIS_IDS) {
    const valDiag = m5.diagnosisAnswers[diagId];
    if (valDiag !== null && (!isStrictStr(valDiag) || !VALID_DIAGNOSIS_OPT_MAP.get(diagId).has(valDiag))) {
      return { ok: false, reason: `Pilihan diagnosis S21 tidak valid pada ${diagId}.` };
    }
  }
  const flt = snap.faults;
  if (
    !flt ||
    typeof flt !== 'object' ||
    !isStrictBool(flt.networkFaultActive) ||
    !isStrictBool(flt.dashboardStale) ||
    !isStrictInt(flt.dashboardAgeSec) ||
    flt.dashboardAgeSec < 0 ||
    !isStrictBool(flt.sensorFaultActive) ||
    !isStrictInt(flt.sensorAgeSec) ||
    flt.sensorAgeSec < 0 ||
    !isStrictBool(flt.sensorTimeoutTriggered) ||
    !isStrictBool(flt.faultLatched)
  ) {
    return { ok: false, reason: 'Struktur state fault engine CP07 tidak valid.' };
  }
  const nullableTimeFields = [
    flt.networkFaultStartedAtSec,
    flt.networkRecoveredAtSec,
    flt.dashboardStaleAtSec,
    flt.sensorFaultStartedAtSec,
    flt.lastValidSampleSec,
    flt.sensorTimeoutAtSec,
    flt.sensorRestoredAtSec,
    flt.latchConfirmedAtSec,
  ];
  if (!nullableTimeFields.every((t) => t === null || (isStrictInt(t) && t >= 0 && t <= snap.clock.nowSec))) {
    return { ok: false, reason: 'Timestamp fault engine di luar rentang jam virtual yang sah.' };
  }
  if (flt.faultLatched && snap.bedA.pump.on) {
    return { ok: false, reason: 'Invarian fail-safe dilanggar: pompa tidak boleh ON saat faultLatched=true.' };
  }
  if (m5.fluctuationAnalysisValid && !validateFluctuationAnalysis(m5.selectedFluctuationIds).valid) {
    return { ok: false, reason: 'Evidence M5 palsu: fluctuationAnalysisValid=true padahal pilihan analisis belum akurat.' };
  }
  // AUD-CP07-02: Strict structural & provenance validation of missions.M5.fluctuationResult
  const canonicalSingleFluc = evaluateSingleThresholdSeries(FLUCTUATION_SERIES);
  const validateFluctuationObj = (obj) => {
    if (!obj || typeof obj !== 'object') return false;
    if (!Array.isArray(obj.values) || obj.values.length !== FLUCTUATION_SERIES.length) return false;
    for (let i = 0; i < FLUCTUATION_SERIES.length; i += 1) {
      if (obj.values[i] !== FLUCTUATION_SERIES[i]) return false;
    }
    if (!Array.isArray(obj.singleStates) || obj.singleStates.length !== canonicalSingleFluc.states.length) return false;
    for (let i = 0; i < canonicalSingleFluc.states.length; i += 1) {
      if (!isStrictBool(obj.singleStates[i]) || obj.singleStates[i] !== canonicalSingleFluc.states[i]) return false;
    }
    if (!isStrictInt(obj.singleTransitions) || obj.singleTransitions !== canonicalSingleFluc.transitions) return false;
    if (!Array.isArray(obj.dualStates) || obj.dualStates.length !== FLUCTUATION_SERIES.length) return false;
    if (!obj.dualStates.every(isStrictBool)) return false;
    let countedDualTrans = 0;
    let prev = false;
    for (const st of obj.dualStates) {
      if (st !== prev) countedDualTrans += 1;
      prev = st;
    }
    if (!isStrictInt(obj.dualTransitions) || obj.dualTransitions !== countedDualTrans) return false;
    if (!isStrictBool(obj.fewerTransitions) || obj.fewerTransitions !== (countedDualTrans < canonicalSingleFluc.transitions)) {
      return false;
    }
    return true;
  };
  if (m5.fluctuationResult !== null && m5.fluctuationResult !== undefined) {
    if (!validateFluctuationObj(m5.fluctuationResult)) {
      return { ok: false, reason: 'Evidence M5 palsu: struktur atau hasil fluctuationResult tidak konsisten.' };
    }
  }
  if (m5.fluctuationCompared) {
    if (!m5.fluctuationResult || !validateFluctuationObj(m5.fluctuationResult) || !m5.fluctuationResult.fewerTransitions) {
      return { ok: false, reason: 'Evidence M5 palsu: fluctuationCompared=true tanpa hasil perbandingan histeresis yang sah.' };
    }
  }
  if (m5.diagnosisValid && !validateDebuggingDiagnosis(m5.diagnosisAnswers).valid) {
    return { ok: false, reason: 'Evidence M5 palsu: diagnosisValid=true padahal 3 jawaban diagnosis S21 belum benar.' };
  }
  if (m5.faultTestsPassed && (!m5.faultTestsF01ToF04Passed || !m5.diagnosisValid || !m5.codeRevisionRecorded)) {
    return { ok: false, reason: 'Evidence M5 palsu: faultTestsPassed=true tanpa diagnosis & revisi kode S21.' };
  }
  if (m5.faultRecoveryConfirmed && (!m5.faultLatchHoldObserved || !m5.faultTestsPassed)) {
    return { ok: false, reason: 'Evidence M5 palsu: faultRecoveryConfirmed=true tanpa observasi fault latch & retest lulus.' };
  }
  const m4BoolFields = [
    m4.flowchartValid,
    m4.oopMappingValid,
    m4.t01To04Passed,
    m4.t05To06Passed,
    m4.t07Passed,
    m4.t08Passed,
    m4.t09Passed,
    m4.t10Passed,
    m4.allTestsPassed,
    m4.autoModeActivated,
    m4.autoControlVerified,
    m4.reportGenerated,
  ];
  if (!m4BoolFields.every(isStrictBool)) {
    return { ok: false, reason: 'Seluruh field evidence M4 harus bertipe boolean murni.' };
  }
  const coding = snap.coding;
  if (
    !coding ||
    typeof coding !== 'object' ||
    !coding.flowchartSlots ||
    typeof coding.flowchartSlots !== 'object' ||
    !coding.oopAnswers ||
    typeof coding.oopAnswers !== 'object' ||
    !isStrictStr(coding.studentCode) ||
    coding.studentCode.length > MAX_STUDENT_CODE_CHARS ||
    !isStrictInt(coding.codeRevision) ||
    coding.codeRevision < 0 ||
    !isStrictInt(coding.hintsUnlocked) ||
    coding.hintsUnlocked < 0 ||
    coding.hintsUnlocked > CODING_HINTS.length ||
    !isStrictInt(coding.autoEvaluationsCount) ||
    coding.autoEvaluationsCount < 0 ||
    !isStrictBool(coding.autoObservedPumpOn) ||
    !isStrictBool(coding.autoObservedPumpOffAfterOn) ||
    !isStrictBool(coding.autoObservedBandHold)
  ) {
    return { ok: false, reason: 'Struktur coding CP06 tidak valid.' };
  }
  for (const slotId of FLOWCHART_SLOT_IDS) {
    const valSlot = coding.flowchartSlots[slotId];
    if (valSlot !== null && (!isStrictStr(valSlot) || !isValidFlowchartOption(slotId, valSlot))) {
      return { ok: false, reason: `Pilihan flowchart tidak valid pada slot ${slotId}.` };
    }
  }
  for (const mapId of OOP_MAPPING_IDS) {
    const valMap = coding.oopAnswers[mapId];
    if (valMap !== null && (!isStrictStr(valMap) || !isValidOopOption(mapId, valMap))) {
      return { ok: false, reason: `Pilihan pemetaan OOP tidak valid pada item ${mapId}.` };
    }
  }
  if (m4.flowchartValid && !validateStudentFlowchart(coding.flowchartSlots).valid) {
    return { ok: false, reason: 'Evidence M4 palsu: flowchartValid=true padahal konfigurasi flowchart gagal uji batas.' };
  }
  if (m4.oopMappingValid && !validateOopMapping(coding.oopAnswers).valid) {
    return { ok: false, reason: 'Evidence M4 palsu: oopMappingValid=true padahal pemetaan OOP belum tepat.' };
  }
  const allTestFlagsTrue =
    m4.t01To04Passed && m4.t05To06Passed && m4.t07Passed && m4.t08Passed && m4.t09Passed && m4.t10Passed;
  if (m4.allTestsPassed && !allTestFlagsTrue) {
    return { ok: false, reason: 'Evidence M4 palsu: allTestsPassed=true tanpa seluruh grup T01-T10 lulus.' };
  }
  if ((m4.autoModeActivated || snap.controller.mode === 'STUDENT_OOP_AUTO') && (!m4.allTestsPassed || !m4.flowchartValid || !m4.oopMappingValid)) {
    return { ok: false, reason: 'Invarian CP06 dilanggar: mode AUTO diaktifkan sebelum S14, S15, dan T01-T10 lulus penuh.' };
  }
  if (snap.worldState === 3 && (snap.controller.mode !== 'STUDENT_OOP_AUTO' || !m4.autoModeActivated)) {
    return { ok: false, reason: 'Invarian World State 3 dilanggar: Automated membutuhkan mode STUDENT_OOP_AUTO aktif.' };
  }
  if (snap.worldState === 4 && (!m5.commissioningPassed || !m5.reportGenerated || snap.controller.mode !== 'STUDENT_OOP_AUTO')) {
    return { ok: false, reason: 'Invarian World State 4 dilanggar: Reliable membutuhkan Final Commissioning S22 lulus.' };
  }
  if (m4.autoControlVerified && (!m4.autoModeActivated || !coding.autoObservedPumpOn || !coding.autoObservedPumpOffAfterOn || coding.autoEvaluationsCount < 2)) {
    return { ok: false, reason: 'Evidence M4 palsu: autoControlVerified=true tanpa bukti siklus ON dan OFF aktual dari program siswa.' };
  }

  // Logical sequence & provenance consistency checks (reject forged evidence!)
  if (m1.studentManualPumpOffAfterOnDone && !m1.studentManualPumpOnDone) {
    return { ok: false, reason: 'Evidence inkonsisten: praktik OFF tercatat tanpa ON manual.' };
  }
  if (m1.studentManualWateringChangedMedia && !m1.studentManualPumpOnDone) {
    return { ok: false, reason: 'Evidence inkonsisten: perubahan media manual tercatat tanpa ON manual.' };
  }

  // Re-verify M2 structural claims directly from underlying design/inventory/placements/wiring/calibration
  const ipoCheck = validateIpoArchitecture(design.ipoSlots);
  const invCheck = validateInventorySelection(hw.selectedComponents);
  const instCheck = validateHardwareInstallation(hw.placements);
  const wireCheck = evaluateWiringGraph(wiring.connections, hw.placements);
  if (m2.architectureValid && !ipoCheck.valid) {
    return { ok: false, reason: 'Evidence M2 palsu: architectureValid=true namun slot IPO tidak valid.' };
  }
  if (m2.inventoryValid && !invCheck.valid) {
    return { ok: false, reason: 'Evidence M2 palsu: inventoryValid=true namun pilihan komponen tidak valid.' };
  }
  if (m2.installationValid && !instCheck.valid) {
    return { ok: false, reason: 'Evidence M2 palsu: installationValid=true namun posisi perangkat tidak valid.' };
  }
  if ((m2.wiringValid || wiring.valid) && !wireCheck.wiringValid) {
    return { ok: false, reason: 'Evidence M2 palsu: wiringValid=true namun graf kabel tidak memenuhi topologi sah.' };
  }
  if (m2.calibrationValid && !cal.valid) {
    return { ok: false, reason: 'Evidence M2 palsu: calibrationValid=true namun kalibrasi belum sah.' };
  }
  if (m2.actuatorTestPassed && (!wireCheck.wiringValid || !instCheck.valid || m2.driverWateringDelta < 12)) {
    return { ok: false, reason: 'Evidence M2 palsu: actuatorTestPassed=true tanpa uji penyiraman driver valid.' };
  }

  // Re-verify M3 structural claims directly against network/telemetry/dashboard state (preliminary checks; broker-log proof follows journal validation)
  const netCheck = validateDeviceNetworkConfig({
    deviceId: net.deviceId,
    network: net.networkName,
    brokerUrl: net.brokerUrl,
    intervalSec: net.intervalSec,
  });
  if (m3.networkConfigValid && !netCheck.valid) {
    return { ok: false, reason: 'Evidence M3 palsu: networkConfigValid=true namun konfigurasi jaringan tidak valid.' };
  }
  if (dash.lastMessage !== null) {
    const lm = dash.lastMessage;
    if (
      typeof lm !== 'object' ||
      lm.provenance !== 'VIRTUAL_MQTT_BROKER' ||
      !isStrictInt(lm.envelopeId) ||
      lm.envelopeId < 1 ||
      !isStrictStr(lm.topic) ||
      !isValidMqttTopicName(lm.topic) ||
      !isStrictStr(lm.device_id) ||
      !(lm.moisture_index === null || isStrictNum(lm.moisture_index)) ||
      (lm.pump !== 'ON' && lm.pump !== 'OFF') ||
      !isStrictBool(lm.sensor_valid) ||
      !isStrictInt(lm.sequence) ||
      lm.sequence < 1
    ) {
      return { ok: false, reason: 'Payload dashboard.lastMessage tidak memenuhi schema provenance broker.' };
    }
  }

  // Journal & Identity
  if (!snap.journal || typeof snap.journal !== 'object' || !isStrictStr(snap.journal.studentIdentity) || !Array.isArray(snap.journal.entries)) {
    return { ok: false, reason: 'Struktur journal tidak valid.' };
  }
  if (snap.journal.studentIdentity.length > 120 || snap.journal.entries.length > 200) {
    return { ok: false, reason: 'Batas ukuran identitas/journal terlampaui.' };
  }
  for (const e of snap.journal.entries) {
    if (
      !e ||
      typeof e !== 'object' ||
      !isStrictInt(e.timeSec) ||
      e.timeSec < 0 ||
      !isStrictStr(e.clockLabel) ||
      !VALID_SCENES.has(e.sceneId) ||
      !isStrictStr(e.eventType) ||
      !VALID_ACTORS.has(e.actor) ||
      !isStrictInt(e.attemptId) ||
      e.attemptId < 1 ||
      !isStrictBool(e.archived) ||
      !isStrictStr(e.detail) ||
      e.detail.length > 500
    ) {
      return { ok: false, reason: 'Entri journal tidak memenuhi schema ketat.' };
    }
  }

  // AUD-CP05-01: Strict M3 prerequisite chain + full broker.messages schema/cadence/delivery/journal proof!
  const hasAnyM3Activity =
    m3.networkConfigValid ||
    m3.publishVerified ||
    m3.wrongTopicObservedZeroDelivery ||
    m3.wrongTopicRecovered ||
    m3.dashboardBuiltValid ||
    m3.subscribeVerified ||
    m3.reportGenerated ||
    m3.status !== 'LOCKED' ||
    net.configured ||
    net.connected ||
    brk.connected ||
    brk.messages.length > 0 ||
    tel.publishedCount > 0 ||
    tel.sequence > 0 ||
    dash.receivedCount > 0 ||
    dash.active ||
    dash.connected ||
    dash.lastMessage !== null;
  if (hasAnyM3Activity && m2.status !== 'PASSED') {
    return { ok: false, reason: 'Evidence/aktivitas M3 ilegal sebelum Misi 2 PASSED.' };
  }

  const hasAnyMqttEvidence =
    m3.publishVerified ||
    m3.wrongTopicObservedZeroDelivery ||
    m3.wrongTopicRecovered ||
    m3.dashboardBuiltValid ||
    m3.subscribeVerified ||
    tel.publishedCount > 0 ||
    tel.sequence > 0 ||
    brk.messages.length > 0;
  if (hasAnyMqttEvidence && (!m3.networkConfigValid || !netCheck.valid || snap.worldState < 2)) {
    return { ok: false, reason: 'Evidence MQTT M3 palsu sebelum konfigurasi jaringan S11 sah & World State 2.' };
  }

  const hasAnyDashboardActivity =
    m3.dashboardBuiltValid ||
    m3.subscribeVerified ||
    dash.active ||
    dash.connected ||
    dash.receivedCount > 0 ||
    dash.lastMessage !== null;
  if (hasAnyDashboardActivity && (!m3.publishVerified || !m3.wrongTopicRecovered)) {
    return { ok: false, reason: 'Aktivitas dashboard S13 ilegal sebelum publish 2s & wrong-topic recovery S12 sah.' };
  }

  // Validate EVERY broker log envelope strictly (schema, 7 canonical payload fields, monotonic seq, >=2s cadence)
  if (tel.sequence !== tel.publishedCount) {
    return { ok: false, reason: 'Inkonsistensi telemetry: sequence tidak cocok dengan publishedCount.' };
  }
  const expectedLogLen = Math.min(tel.publishedCount, BROKER_MAX_LOG_ENTRIES);
  if (brk.messages.length !== expectedLogLen) {
    return { ok: false, reason: 'Evidence broker.messages tidak konsisten dengan telemetry.publishedCount.' };
  }
  const allowedLiveTopics = new Set([CANONICAL_TELEMETRY_TOPIC]);
  for (const e of snap.journal.entries) {
    if (e.actor === ACTORS.STUDENT && e.eventType === 'MQTT_PUBLISH_TOPIC_SET') {
      const mTopic = e.detail.match(/publish topic perangkat:\s*(\S+)/);
      if (mTopic && isValidMqttTopicName(mTopic[1])) allowedLiveTopics.add(mTopic[1]);
    }
  }
  const liveBrokerCheck = validateMqttEnvelopeList(brk.messages, {
    maxPublishTimeSec: snap.clock.nowSec,
    expectedLastSequence: tel.sequence,
    requireCanonicalTopic: false,
    allowedTopics: allowedLiveTopics,
    label: 'broker.messages',
  });
  if (!liveBrokerCheck.ok) {
    return liveBrokerCheck;
  }

  // Strictly validate archived M3 iotReport.mqttLogSample whenever M3 report exists (AUD-CP06-01):
  // enforces CANONICAL_TELEMETRY_TOPIC on every archived envelope, 7-field payload, monotonic sequence (+1),
  // >=2s cadence, delivery targets, completion-time binding to IOT_REPORT_GENERATED journal, 1:1 lastBrokerMessage
  // binding inside mqttLogSample, and overlap consistency with live broker.messages!
  const iotReport = snap.journal.iotReport;
  let validatedArchivedSample = [];
  let iotReportCompletedAtSec = null;
  if (m3.reportGenerated || iotReport !== null) {
    if (!iotReport || typeof iotReport !== 'object') {
      return { ok: false, reason: 'Evidence M3 palsu: journal.iotReport wajib tersedia dan valid.' };
    }
    if (!isStrictInt(iotReport.completedAtSec) || iotReport.completedAtSec < 0 || iotReport.completedAtSec > snap.clock.nowSec) {
      return { ok: false, reason: 'Evidence M3 palsu: iotReport.completedAtSec tidak valid atau melampaui jam simulasi.' };
    }
    const iotReportJournal = snap.journal.entries.find(
      (e) => e.actor === ACTORS.STUDENT && e.eventType === 'IOT_REPORT_GENERATED'
    );
    if (!iotReportJournal || iotReportJournal.timeSec !== iotReport.completedAtSec) {
      return { ok: false, reason: 'Evidence M3 palsu: iotReport.completedAtSec tidak cocok dengan jurnal IOT_REPORT_GENERATED.' };
    }
    const reportPubCount = iotReport.mqttTopics?.publishedCount;
    if (
      !isStrictInt(reportPubCount) ||
      reportPubCount < 2 ||
      reportPubCount > tel.publishedCount ||
      iotReport.mqttTopics?.publishTopic !== CANONICAL_TELEMETRY_TOPIC ||
      iotReport.mqttTopics?.subscribeTopic !== CANONICAL_TELEMETRY_TOPIC ||
      iotReport.mqttTopics?.wrongTopicRecovered !== true
    ) {
      return { ok: false, reason: 'Evidence M3 palsu: metadata mqttTopics pada iotReport tidak valid.' };
    }
    if (
      !Array.isArray(iotReport.mqttLogSample) ||
      iotReport.mqttLogSample.length < 2 ||
      iotReport.mqttLogSample.length > Math.min(BROKER_MAX_LOG_ENTRIES, reportPubCount)
    ) {
      return { ok: false, reason: 'Evidence M3 palsu: iotReport.mqttLogSample wajib berisi arsip envelope sah.' };
    }
    const archivedCheck = validateMqttEnvelopeList(iotReport.mqttLogSample, {
      maxPublishTimeSec: iotReport.completedAtSec,
      expectedLastSequence: reportPubCount,
      requireCanonicalTopic: true,
      label: 'iotReport.mqttLogSample',
    });
    if (!archivedCheck.ok) {
      return archivedCheck;
    }
    // Bind iotReport.lastBrokerMessage 1:1 to a dashboard-monitor delivered envelope inside mqttLogSample
    const repLm = iotReport.lastBrokerMessage;
    if (
      !repLm ||
      typeof repLm !== 'object' ||
      repLm.provenance !== 'VIRTUAL_MQTT_BROKER' ||
      repLm.topic !== CANONICAL_TELEMETRY_TOPIC
    ) {
      return { ok: false, reason: 'Evidence M3 palsu: iotReport.lastBrokerMessage tidak valid.' };
    }
    const matchedRepLm = iotReport.mqttLogSample.find(
      (m) =>
        m.envelopeId === repLm.envelopeId &&
        m.topic === CANONICAL_TELEMETRY_TOPIC &&
        m.deliveredTo.includes('dashboard-monitor') &&
        m.payload.device_id === repLm.device_id &&
        m.payload.sequence === repLm.sequence &&
        m.payload.pump === repLm.pump &&
        m.payload.moisture_index === repLm.moisture_index &&
        m.payload.sensor_valid === repLm.sensor_valid &&
        m.payload.sample_time_s === repLm.sample_time_s &&
        m.payload.publish_time_s === repLm.publish_time_s
    );
    if (!matchedRepLm) {
      return { ok: false, reason: 'Evidence M3 palsu: iotReport.lastBrokerMessage tidak cocok 1:1 dengan iotReport.mqttLogSample.' };
    }
    // Bind any overlapping sequence numbers between archived sample and live broker ring buffer 1:1
    const liveBySeq = new Map(brk.messages.map((m) => [m.payload.sequence, m]));
    for (const archivedMsg of iotReport.mqttLogSample) {
      const liveMatch = liveBySeq.get(archivedMsg.payload.sequence);
      if (liveMatch && !mqttEnvelopesEqual(archivedMsg, liveMatch)) {
        return { ok: false, reason: 'Evidence M3 palsu: entri iotReport.mqttLogSample bertentangan dengan broker.messages.' };
      }
    }
    if (brk.messages.length > 0) {
      const lastArchived = iotReport.mqttLogSample[iotReport.mqttLogSample.length - 1];
      const firstLive = brk.messages[0];
      if (
        lastArchived.payload.sequence < firstLive.payload.sequence &&
        (lastArchived.envelopeId >= firstLive.envelopeId || lastArchived.publishTimeSec > firstLive.publishTimeSec)
      ) {
        return { ok: false, reason: 'Evidence M3 palsu: urutan waktu/envelopeId arsip rollover tidak konsisten dengan broker.messages.' };
      }
    }
    validatedArchivedSample = iotReport.mqttLogSample;
    iotReportCompletedAtSec = iotReport.completedAtSec;
  }

  // Re-verify publishVerified directly from validated canonical broker envelopes (including archived M3 sample during sensor fault)
  const canonicalBrokerMsgs = brk.messages.filter(
    (m) => m.topic === CANONICAL_TELEMETRY_TOPIC && m.payload.device_id === CANONICAL_DEVICE_ID && m.payload.sensor_valid === true
  );
  const canonicalArchivedMsgs = validatedArchivedSample.filter(
    (m) => m.topic === CANONICAL_TELEMETRY_TOPIC && m.payload.device_id === CANONICAL_DEVICE_ID && m.payload.sensor_valid === true
  );
  if (
    m3.publishVerified &&
    (tel.publishTopic !== CANONICAL_TELEMETRY_TOPIC ||
      tel.publishedCount < 2 ||
      (canonicalBrokerMsgs.length < 2 && canonicalArchivedMsgs.length < 2))
  ) {
    return { ok: false, reason: 'Evidence M3 palsu: publishVerified=true tanpa >=2 paket kanonis sah di broker.messages.' };
  }

  // Re-verify wrongTopicObservedZeroDelivery & wrongTopicRecovered from journal + STRICTLY validated envelopes.
  // When live M4 AUTO telemetry rolls broker.messages past BROKER_MAX_LOG_ENTRIES (200), verify ONLY against
  // the strictly validated & completion-time-bound iotReport.mqttLogSample (AUD-CP05-01 + AUD-CP06-01).
  const wrongTopicJournal = snap.journal.entries.find(
    (e) =>
      e.actor === ACTORS.STUDENT &&
      (e.eventType === 'MQTT_WRONG_TOPIC_SUBSCRIBED' ||
        (e.eventType === 'DASHBOARD_SUBSCRIBED' && e.detail.includes('topik tidak cocok')))
  );
  const rolledOver = tel.publishedCount > BROKER_MAX_LOG_ENTRIES;
  if (rolledOver && (m3.wrongTopicObservedZeroDelivery || m3.wrongTopicRecovered)) {
    if (!m3.reportGenerated || validatedArchivedSample.length === 0 || !wrongTopicJournal || wrongTopicJournal.timeSec > iotReportCompletedAtSec) {
      return { ok: false, reason: 'Evidence M3 rollover palsu: arsip iotReport.mqttLogSample & waktu jurnal salah-topik tidak sah.' };
    }
  }
  const checkLogPool = rolledOver && validatedArchivedSample.length > 0 ? validatedArchivedSample : brk.messages;
  const zeroDelivIdx = wrongTopicJournal
    ? checkLogPool.findIndex(
        (m) => m && m.topic === CANONICAL_TELEMETRY_TOPIC && m.deliveredCount === 0 && m.publishTimeSec >= wrongTopicJournal.timeSec
      )
    : -1;
  if (m3.wrongTopicObservedZeroDelivery && zeroDelivIdx < 0) {
    return { ok: false, reason: 'Evidence M3 palsu: wrongTopicObservedZeroDelivery=true tanpa riwayat salah topik & paket 0-delivery di broker.messages.' };
  }
  const recoveredMsgIdx =
    zeroDelivIdx >= 0
      ? checkLogPool.findIndex(
          (m, idx) =>
            idx > zeroDelivIdx &&
            m &&
            m.topic === CANONICAL_TELEMETRY_TOPIC &&
            m.deliveredCount >= 1 &&
            m.payload &&
            m.payload.sequence > checkLogPool[zeroDelivIdx].payload.sequence &&
            m.publishTimeSec >= checkLogPool[zeroDelivIdx].publishTimeSec + REQUIRED_TELEMETRY_INTERVAL_SEC
        )
      : -1;
  if (m3.wrongTopicRecovered && (!m3.wrongTopicObservedZeroDelivery || zeroDelivIdx < 0 || recoveredMsgIdx < 0)) {
    return { ok: false, reason: 'Evidence M3 palsu: wrongTopicRecovered=true tanpa bukti 0-delivery lalu delivery pulih pada broker.messages.' };
  }

  // Re-verify dashboard delivery & lastMessage directly against broker.messages envelopes delivered to dashboard-monitor
  const dashDeliveredMsgs = brk.messages.filter((m) => m.deliveredTo.includes('dashboard-monitor'));
  const dashCanonicalMsgs = dashDeliveredMsgs.filter((m) => m.topic === CANONICAL_TELEMETRY_TOPIC);
  if (dash.receivedCount > 0 && dashDeliveredMsgs.length < Math.min(dash.receivedCount, BROKER_MAX_LOG_ENTRIES)) {
    return { ok: false, reason: 'Evidence dashboard palsu: receivedCount melebihi paket yang diterima dashboard-monitor di broker.messages.' };
  }
  if (dash.lastMessage !== null) {
    const lm = dash.lastMessage;
    const matchedEnv = brk.messages.find(
      (m) =>
        m.envelopeId === lm.envelopeId &&
        m.topic === lm.topic &&
        m.deliveredTo.includes('dashboard-monitor') &&
        m.payload.device_id === lm.device_id &&
        m.payload.sequence === lm.sequence &&
        m.payload.pump === lm.pump &&
        m.payload.moisture_index === lm.moisture_index &&
        m.payload.sensor_valid === lm.sensor_valid &&
        m.payload.sample_time_s === lm.sample_time_s &&
        m.payload.publish_time_s === lm.publish_time_s
    );
    if (!matchedEnv) {
      return { ok: false, reason: 'Evidence dashboard palsu: lastMessage tidak cocok dengan envelope dashboard-monitor di broker.messages.' };
    }
  }
  if (m3.dashboardBuiltValid) {
    const dashCheck = validateDashboardCompleteness(dash);
    if (!dashCheck.valid || dash.subscribedTopic !== CANONICAL_TELEMETRY_TOPIC || dashCanonicalMsgs.length < 2) {
      return { ok: false, reason: 'Evidence M3 palsu: dashboardBuiltValid=true tanpa 4 widget & >=2 paket kanonis di broker.messages.' };
    }
  }
  if (
    m3.subscribeVerified &&
    (dash.receivedCount < 2 ||
      dash.subscribedTopic !== CANONICAL_TELEMETRY_TOPIC ||
      dashCanonicalMsgs.length < 2 ||
      !dash.lastMessage ||
      dash.lastMessage.provenance !== 'VIRTUAL_MQTT_BROKER')
  ) {
    return { ok: false, reason: 'Evidence M3 palsu: subscribeVerified=true tanpa penerimaan broker kanonis sah di broker.messages.' };
  }

  // Progression gates consistency (reject forged scene jumps across S00..S17!)
  const identityClean = snap.journal.studentIdentity.trim();
  const allZonesOk = m1.inspectedZones.bedA && m1.inspectedZones.tank && m1.inspectedZones.pumpStation;
  const val = computeM1ValidationFromRecord(m1);
  const expectedScoreM1 = computeM1TotalAutoScore(m1, val);
  const expectedScoreM2 = computeM2AutoScoreFromRecord(m2);
  const expectedScoreM3 = computeM3AutoScoreFromRecord(m3);
  const expectedScoreM4 = computeM4AutoScoreFromRecord(m4);
  const expectedScoreM5 = computeM5AutoScoreFromRecord(m5);

  if (snap.sceneId !== SCENES.S00 && snap.sceneId !== SCENES.S01 && identityClean.length < 2) {
    return { ok: false, reason: 'Progres scene ilegal: identitas siswa belum valid.' };
  }
  if (snap.sceneId === SCENES.S04 && !allZonesOk) {
    return { ok: false, reason: 'Progres scene ilegal: masuk S04 sebelum 3 zona S03 diamati.' };
  }
  if (snap.sceneId === SCENES.S05 && (!allZonesOk || !val.readyForS05)) {
    return { ok: false, reason: 'Progres scene ilegal: masuk S05 sebelum seluruh evidence M1 lengkap.' };
  }

  // Report & Score consistency checks (reject forged report/score!)
  const obsOk = validateS05Observations(m1.selectedObservations).valid;
  const proposalOk = validateS05Proposals(m1.selectedProposals).valid;
  const uniqueWeaknesses = new Set(m1.selectedWeaknesses);
  const reportRequirementsMet = val.readyForS05 && obsOk && proposalOk && uniqueWeaknesses.size >= 2;

  if (m1.reportSubmitted && !reportRequirementsMet) {
    return { ok: false, reason: 'Status reportSubmitted palsu: syarat laporan S05 belum terpenuhi.' };
  }
  if (m1.status === 'PASSED' && !m1.reportSubmitted) {
    return { ok: false, reason: 'Status M1 PASSED palsu tanpa laporan sah.' };
  }
  if (m2.status !== 'LOCKED' && !m1.reportSubmitted) {
    return { ok: false, reason: 'Status M2 terbuka palsu sebelum M1 selesai.' };
  }
  if (
    (snap.sceneId === SCENES.S06 ||
      snap.sceneId === SCENES.S07 ||
      snap.sceneId === SCENES.S08 ||
      snap.sceneId === SCENES.S09 ||
      snap.sceneId === SCENES.S10) &&
    !m1.reportSubmitted
  ) {
    return { ok: false, reason: 'Progres scene ilegal: masuk Misi 2 sebelum laporan M1 selesai.' };
  }
  if (
    (snap.sceneId === SCENES.S07 || snap.sceneId === SCENES.S08 || snap.sceneId === SCENES.S09 || snap.sceneId === SCENES.S10) &&
    !m2.architectureValid
  ) {
    return { ok: false, reason: 'Progres scene ilegal: melompati validasi arsitektur IPO S06.' };
  }
  if ((snap.sceneId === SCENES.S08 || snap.sceneId === SCENES.S09 || snap.sceneId === SCENES.S10) && !m2.inventoryValid) {
    return { ok: false, reason: 'Progres scene ilegal: melompati pemilihan komponen S07.' };
  }
  if ((snap.sceneId === SCENES.S09 || snap.sceneId === SCENES.S10) && !m2.installationValid) {
    return { ok: false, reason: 'Progres scene ilegal: melompati instalasi perangkat S08.' };
  }
  if (snap.sceneId === SCENES.S10 && !m2.wiringValid) {
    return { ok: false, reason: 'Progres scene ilegal: melompati validasi wiring S09.' };
  }
  if (m2.reportGenerated && expectedScoreM2 !== 20) {
    return { ok: false, reason: 'Laporan M2 palsu: syarat 20/20 Misi 2 belum lengkap.' };
  }
  if (m2.status === 'PASSED' && !m2.reportGenerated) {
    return { ok: false, reason: 'Status M2 PASSED palsu tanpa Hardware Installation Report.' };
  }
  if (m3.status !== 'LOCKED' && m2.status !== 'PASSED') {
    return { ok: false, reason: 'Status M3 terbuka palsu sebelum M2 PASSED.' };
  }
  if ((snap.sceneId === SCENES.S11 || snap.sceneId === SCENES.S12 || snap.sceneId === SCENES.S13) && m2.status !== 'PASSED') {
    return { ok: false, reason: 'Progres scene ilegal: masuk Misi 3 sebelum Misi 2 PASSED.' };
  }
  if ((snap.sceneId === SCENES.S12 || snap.sceneId === SCENES.S13) && !m3.networkConfigValid) {
    return { ok: false, reason: 'Progres scene ilegal: melompati konfigurasi jaringan S11.' };
  }
  if (snap.sceneId === SCENES.S13 && (!m3.publishVerified || !m3.wrongTopicRecovered)) {
    return { ok: false, reason: 'Progres scene ilegal: masuk S13 sebelum publish 2s dan perbaikan salah topik S12 tuntas.' };
  }
  if (m3.reportGenerated && expectedScoreM3 !== 15) {
    return { ok: false, reason: 'Laporan M3 palsu: syarat 15/15 Misi 3 belum lengkap.' };
  }
  if (m3.status === 'PASSED' && !m3.reportGenerated) {
    return { ok: false, reason: 'Status M3 PASSED palsu tanpa IoT Configuration Report.' };
  }
  if (m4.status !== 'LOCKED' && m3.status !== 'PASSED') {
    return { ok: false, reason: 'Status M4 terbuka palsu sebelum M3 PASSED.' };
  }
  if (M4_SCENES.has(snap.sceneId) && m3.status !== 'PASSED') {
    return { ok: false, reason: 'Progres scene ilegal: masuk Misi 4 sebelum Misi 3 PASSED.' };
  }
  if ((snap.sceneId === SCENES.S15 || snap.sceneId === SCENES.S16 || snap.sceneId === SCENES.S17) && !m4.flowchartValid) {
    return { ok: false, reason: 'Progres scene ilegal: melompati Flowchart Builder S14.' };
  }
  if ((snap.sceneId === SCENES.S16 || snap.sceneId === SCENES.S17) && !m4.oopMappingValid) {
    return { ok: false, reason: 'Progres scene ilegal: melompati OOP Learning S15.' };
  }
  if (snap.sceneId === SCENES.S17 && !m4.allTestsPassed) {
    return { ok: false, reason: 'Progres scene ilegal: masuk S17 sebelum 10/10 uji T01-T10 lulus di S16.' };
  }
  if (m4.reportGenerated && expectedScoreM4 !== 30) {
    return { ok: false, reason: 'Laporan M4 palsu: syarat 30/30 Misi 4 belum lengkap.' };
  }
  if (m4.status === 'PASSED' && !m4.reportGenerated) {
    return { ok: false, reason: 'Status M4 PASSED palsu tanpa Automation Report.' };
  }
  if (m5.status !== 'LOCKED' && m4.status !== 'PASSED') {
    return { ok: false, reason: 'Status M5 terbuka palsu sebelum M4 PASSED.' };
  }
  if (M5_SCENES.has(snap.sceneId) && m4.status !== 'PASSED') {
    return { ok: false, reason: 'Progres scene ilegal: masuk Misi 5 sebelum Misi 4 PASSED.' };
  }
  if (
    (snap.sceneId === SCENES.S19 || snap.sceneId === SCENES.S20 || snap.sceneId === SCENES.S21 || snap.sceneId === SCENES.S22) &&
    (!m5.normalBaselineRecorded || !m5.fluctuationCompared || !m5.fluctuationAnalysisValid)
  ) {
    return { ok: false, reason: 'Progres scene ilegal: melompati baseline & uji fluktuasi S18.' };
  }
  if (
    (snap.sceneId === SCENES.S20 || snap.sceneId === SCENES.S21 || snap.sceneId === SCENES.S22) &&
    (!m5.networkFaultTested || !m5.localControlDuringNetFault || !m5.dashboardStaleObserved || !m5.networkRecovered)
  ) {
    return { ok: false, reason: 'Progres scene ilegal: melompati uji gangguan jaringan S19.' };
  }
  if (
    (snap.sceneId === SCENES.S21 || snap.sceneId === SCENES.S22) &&
    (!m5.startupProtectionObserved || !m5.sensorTimeoutObserved)
  ) {
    return { ok: false, reason: 'Progres scene ilegal: melompati uji startup & timeout sensor 10 detik S20.' };
  }
  if (
    snap.sceneId === SCENES.S22 &&
    (!m5.diagnosisValid || !m5.codeRevisionRecorded || !m5.faultTestsPassed || !m5.faultLatchHoldObserved || !m5.faultRecoveryConfirmed)
  ) {
    return { ok: false, reason: 'Progres scene ilegal: masuk Final Commissioning S22 sebelum debugging & pemulihan fault latch S21 lulus.' };
  }
  // Verify Debugging Journal audit chain FAILED -> DIAGNOSIS -> REVISION -> RETEST -> PASSED (GHS-SUP-005 §34)
  if (m5.faultTestsPassed) {
    const hasFailedEvt = snap.journal.entries.some((e) => e.eventType === 'SENSOR_TIMEOUT' || e.eventType === 'S20_TIMEOUT_FAILED');
    const hasDiagEvt = snap.journal.entries.some((e) => e.eventType === 'S21_DIAGNOSIS_VERIFIED' && e.actor === ACTORS.STUDENT);
    const hasRevEvt = snap.journal.entries.some((e) => e.eventType === 'S21_CODE_REVISION_SAVED' && e.actor === ACTORS.STUDENT);
    const hasPassEvt = snap.journal.entries.some((e) => e.eventType === 'S21_RETEST_PASSED' && e.actor === ACTORS.STUDENT);
    if (!hasFailedEvt || !hasDiagEvt || !hasRevEvt || !hasPassEvt) {
      return { ok: false, reason: 'Evidence debugging palsu: rantai jurnal FAILED->DIAGNOSIS->REVISION->RETEST->PASSED tidak lengkap.' };
    }
  }
  if (m5.commissioningPassed) {
    const commCheck = evaluateFinalCommissioningChecklist(snap);
    if (!commCheck.allPassed) {
      return { ok: false, reason: 'Evidence M5 palsu: commissioningPassed=true padahal checklist 12 syarat aktual belum lengkap.' };
    }
  }
  if (m5.reportGenerated && expectedScoreM5 !== 20) {
    return { ok: false, reason: 'Laporan M5 palsu: syarat 20/20 Misi 5 belum lengkap.' };
  }
  if (m5.status === 'PASSED' && (!m5.reportGenerated || !m5.commissioningPassed)) {
    return { ok: false, reason: 'Status M5 PASSED palsu tanpa Final Commissioning & Debugging Report sah.' };
  }

  // AUD-CP07-02: Strict schema & provenance validation of journal.debuggingReport & journal.commissioningCertificate
  const dbgRep = snap.journal.debuggingReport ?? null;
  const commCert = snap.journal.commissioningCertificate ?? null;
  const expectM5Reports = Boolean(m5.commissioningPassed || m5.reportGenerated || m5.status === 'PASSED' || snap.worldState === 4);
  if (!expectM5Reports) {
    if (dbgRep !== null || commCert !== null) {
      return { ok: false, reason: 'Laporan M5 palsu: debuggingReport atau commissioningCertificate tidak boleh ada sebelum commissioning lulus.' };
    }
  } else {
    if (!dbgRep || typeof dbgRep !== 'object' || !commCert || typeof commCert !== 'object') {
      return { ok: false, reason: 'Laporan M5 tidak lengkap: debuggingReport & commissioningCertificate wajib ada saat commissioning lulus.' };
    }
    const expectedTotalM1ToM5 = expectedScoreM1 + expectedScoreM2 + expectedScoreM3 + expectedScoreM4 + expectedScoreM5;
    const hasCommEvt = snap.journal.entries.some(
      (e) => e.eventType === 'FINAL_COMMISSIONING_PASSED' && e.actor === ACTORS.STUDENT && e.timeSec === dbgRep.completedAtSec
    );
    const nf = dbgRep.networkFaultProof;
    const sf = dbgRep.sensorFaultProof;
    if (
      dbgRep.studentIdentity !== snap.journal.studentIdentity ||
      !isStrictInt(dbgRep.completedAtSec) ||
      dbgRep.completedAtSec < 0 ||
      dbgRep.completedAtSec > snap.clock.nowSec ||
      !hasCommEvt ||
      dbgRep.autoScoreM5 !== `${expectedScoreM5}/20` ||
      !validateFluctuationObj(dbgRep.fluctuationComparison) ||
      JSON.stringify(dbgRep.fluctuationComparison) !== JSON.stringify(m5.fluctuationResult) ||
      !nf ||
      typeof nf !== 'object' ||
      nf.localAutoSurvived !== true ||
      nf.dashboardStaleThresholdSec !== DASHBOARD_STALE_AFTER_SEC ||
      nf.dashboardStaleObserved !== true ||
      nf.recovered !== true ||
      !sf ||
      typeof sf !== 'object' ||
      sf.startupProtectionVerified !== true ||
      sf.timeoutThresholdSec !== SENSOR_TIMEOUT_SEC ||
      sf.codeRevision !== snap.coding.codeRevision ||
      sf.faultSuitePassed !== `${FAULT_TEST_DEFINITIONS.length}/${FAULT_TEST_DEFINITIONS.length}` ||
      sf.faultLatchHeldAndConfirmed !== true
    ) {
      return { ok: false, reason: 'Laporan M5 palsu: isi atau provenance journal.debuggingReport tidak cocok dengan evidence aktual.' };
    }
    if (
      commCert.certificateType !== 'INTERNAL_SIMULATION_ONLY' ||
      commCert.studentIdentity !== snap.journal.studentIdentity ||
      commCert.issuedAtSec !== dbgRep.completedAtSec ||
      commCert.worldState !== 4 ||
      commCert.worldStateLabel !== 'State 4 — Reliable Smart Greenhouse' ||
      commCert.checklistSummary !== '12/12 Lulus' ||
      commCert.totalScoreM1ToM5 !== `${expectedTotalM1ToM5}/95` ||
      !isStrictStr(commCert.disclaimer) ||
      commCert.disclaimer.trim().length < 20
    ) {
      return { ok: false, reason: 'Sertifikat M5 palsu: isi atau provenance journal.commissioningCertificate tidak sah.' };
    }
  }
  if (
    !snap.assessment ||
    !isStrictInt(snap.assessment.autoScoreM1) ||
    snap.assessment.autoScoreM1 !== expectedScoreM1 ||
    !isStrictInt(snap.assessment.autoScoreM2) ||
    snap.assessment.autoScoreM2 !== expectedScoreM2 ||
    !isStrictInt(snap.assessment.autoScoreM3) ||
    snap.assessment.autoScoreM3 !== expectedScoreM3 ||
    !isStrictInt(snap.assessment.autoScoreM4) ||
    snap.assessment.autoScoreM4 !== expectedScoreM4 ||
    !isStrictInt(snap.assessment.autoScoreM5) ||
    snap.assessment.autoScoreM5 !== expectedScoreM5
  ) {
    return { ok: false, reason: 'Skor otomatis M1/M2/M3/M4/M5 tidak konsisten dengan evidence aktif.' };
  }

  return {
    ok: true,
    validation: val,
    expectedScore: expectedScoreM1,
    expectedScoreM2,
    expectedScoreM3,
    expectedScoreM4,
    expectedScoreM5,
  };
}

/**
 * Single Source of Truth store (Blueprint v1.0 Bab VI §6.1-6.4 + CP03-R1 Hardening).
 * World starts strictly at State 0 (Conventional Greenhouse):
 * - No pre-installed IoT hardware
 * - No active dashboard
 * - No digital moisture numbers exposed to student before sensor installation
 * - Strict provenance separation between STUDENT manual actions and SIMULATOR_SCENARIO actions
 */
export function createGreenhouseStore({
  reducedMotion = false,
  renderMode = '3d',
  muted = true,
  params = DEFAULT_MOISTURE_PARAMS,
} = {}) {
  const clock = createVirtualClock(0);
  const broker = createVirtualMqttBroker({ maxLogEntries: BROKER_MAX_LOG_ENTRIES });
  let activeManualStartMoisture = params.initialMoistureBedA;
  let activeManualStartBand = classifySoilVisual(params.initialMoistureBedA, params).band;

  function buildInitialState() {
    const bedAMoist = params.initialMoistureBedA;
    const bedBMoist = params.initialMoistureBedB;
    return {
      schemaVersion: SNAPSHOT_SCHEMA_VERSION,
      worldState: 0, // State 0 — Conventional Greenhouse
      sceneId: SCENES.S00,
      s03Phase: S03_PHASES.LOBBY_LOADING,
      renderMode,
      reducedMotion,
      muted,
      entryCount: 0,
      entryElapsedMs: 0,
      actualEntryMs: 0,
      learning: {
        materiPage: 1,
        materiVisited: [1],
        materiCompleted: false,
        subtitleVisible: true,
      },
      clock: {
        nowSec: 0,
        paused: false,
        ...clock.getClockDisplay(),
      },
      weather: {
        phase: 'Pagi',
        sunlightFactor: 1.0,
      },
      tank: {
        levelPct: params.initialTankLevelPct,
      },
      bedA: {
        moistureIndex: bedAMoist,
        visual: classifySoilVisual(bedAMoist, params),
        soilInspected: false,
        pump: { on: false, mode: 'MANUAL', source: null },
        driver: { installed: false },
        sensor: { installed: false },
        irrigation: {
          hoseConnected: true,
          isFlowing: false,
          flowReason: 'PUMP_OFF',
          totalWaterLiters: 0,
          pumpCycles: 0,
        },
      },
      bedB: {
        moistureIndex: bedBMoist,
        visual: classifySoilVisual(bedBMoist, params),
        pump: { on: false, mode: 'MANUAL', source: null },
        sensor: { installed: false },
        irrigation: {
          hoseConnected: false,
          isFlowing: false,
          flowReason: 'PUMP_OFF',
          totalWaterLiters: 0,
        },
      },
      // State 0: all IoT subsystems strictly inactive/uninstalled (QA03, QA04)
      design: {
        ipoSlots: { input: null, process: null, output: null },
      },
      hardware: {
        installed: false,
        selectedComponents: [],
        placements: {
          sensor: null,
          esp32: null,
          mosfet: null,
          psu: null,
          pump: null,
          hose: null,
        },
      },
      wiring: {
        valid: false,
        driverAvailable: false,
        hardwareFault: null,
        esp32Powered: false,
        connections: [],
      },
      calibration: {
        dryAdc: null,
        wetAdc: null,
        valid: false,
      },
      network: {
        configured: false,
        connected: false,
        deviceId: '',
        networkName: '',
        brokerUrl: '',
        intervalSec: 0,
      },
      broker: {
        connected: false,
        brokerUrl: VALID_BROKER_URL,
        messages: [],
      },
      telemetry: {
        active: false,
        publishTopic: '',
        monitorSubTopic: '',
        monitorReceivedCount: 0,
        monitorLastMessage: null,
        sequence: 0,
        publishedCount: 0,
        lastPublishTimeSec: null,
        lastSampleTimeSec: null,
        lastPayload: null,
      },
      dashboard: createInitialDashboardState(),
      controller: { installed: false, mode: 'NONE' },
      coding: {
        flowchartSlots: createEmptyFlowchartSlots(),
        flowchartLastResult: null,
        oopAnswers: createEmptyOopAnswers(),
        oopLastResult: null,
        studentCode: STARTER_CODE,
        codeRevision: 0,
        hintsUnlocked: 0,
        lastRun: null,
        revisionHistory: [],
        autoEvaluationsCount: 0,
        autoObservedPumpOn: false,
        autoObservedPumpOffAfterOn: false,
        autoObservedBandHold: false,
        lastAutoDecision: null,
      },
      missions: {
        M1: {
          status: 'AVAILABLE',
          attemptId: 1,
          inspectedZones: { bedA: false, tank: false, pumpStation: false },
          // Student manual practice evidence (credited ONLY by actor === 'STUDENT')
          studentMediaInspectedS04: false,
          studentManualPumpOnDone: false,
          studentManualPumpOffAfterOnDone: false,
          studentManualWateringChangedMedia: false,
          // Automated failure scenario evidence (credited ONLY by actor === 'SIMULATOR_SCENARIO')
          noAttendantScenarioDone: false,
          forgotPumpOffScenarioDone: false,
          // S05 structured interactive report (Zero-Essay, Owner Approved 2026-12-13)
          selectedObservations: [],
          selectedWeaknesses: [],
          selectedProposals: [],
          reportSubmitted: false,
        },
        M2: {
          status: 'LOCKED',
          architectureValid: false,
          inventoryValid: false,
          installationValid: false,
          wiringValid: false,
          calibrationValid: false,
          actuatorTestPassed: false,
          driverWateringDelta: 0,
          bedBBaselineMoisture: bedBMoist,
          reportGenerated: false,
        },
        M3: {
          status: 'LOCKED',
          networkConfigValid: false,
          publishVerified: false,
          subscribeVerified: false,
          wrongTopicActive: false,
          wrongTopicStartPubCount: 0,
          wrongTopicObservedZeroDelivery: false,
          wrongTopicRecovered: false,
          dashboardBuiltValid: false,
          reportGenerated: false,
        },
        M4: {
          status: 'LOCKED',
          flowchartValid: false,
          oopMappingValid: false,
          t01To04Passed: false,
          t05To06Passed: false,
          t07Passed: false,
          t08Passed: false,
          t09Passed: false,
          t10Passed: false,
          allTestsPassed: false,
          autoModeActivated: false,
          autoControlVerified: false,
          reportGenerated: false,
        },
        M5: {
          status: 'LOCKED',
          normalBaselineRecorded: false,
          fluctuationCompared: false,
          fluctuationResult: null,
          selectedFluctuationIds: [],
          fluctuationAnalysisValid: false,
          networkFaultTested: false,
          localControlDuringNetFault: false,
          dashboardStaleObserved: false,
          networkRecovered: false,
          startupProtectionObserved: false,
          sensorTimeoutObserved: false,
          sensorBaselineFailedObserved: false,
          diagnosisAnswers: createEmptyDiagnosisAnswers(),
          diagnosisValid: false,
          codeRevisionRecorded: false,
          codeBeforePatchS16: null,
          codeDiffSummary: null,
          faultTestsF01ToF04Passed: false,
          faultTestsPassed: false,
          faultLastRun: null,
          faultLatchHoldObserved: false,
          faultRecoveryConfirmed: false,
          commissioningPassed: false,
          reportGenerated: false,
        },
        M6: { status: 'LOCKED' },
      },
      faults: createInitialFaultState(),
      tests: { records: [] },
      assessment: {
        autoScoreM1: 0,
        autoMaxM1: 10,
        reviewRequiredMaxM1: 0,
        autoScoreM2: 0,
        autoMaxM2: 20,
        autoScoreM3: 0,
        autoMaxM3: 15,
        autoScoreM4: 0,
        autoMaxM4: 30,
        autoScoreM5: 0,
        autoMaxM5: 20,
        reviewStatus: 'AUTO_GRADED_M1_M5',
      },
      journal: {
        studentIdentity: '',
        entries: [],
        problemReport: null,
        hardwareReport: null,
        iotReport: null,
        automationReport: null,
        debuggingReport: null,
        commissioningCertificate: null,
      },
    };
  }

  const state = buildInitialState();

  function addJournal(eventType, detail, actor = ACTORS.SYSTEM) {
    state.journal.entries.push({
      timeSec: clock.getNowSec(),
      clockLabel: clock.getClockDisplay().label,
      sceneId: state.sceneId,
      eventType,
      actor,
      attemptId: state.missions.M1.attemptId,
      archived: false,
      detail,
    });
    // Bound journal size per Bab XVII §17.2
    if (state.journal.entries.length > 200) {
      state.journal.entries.shift();
    }
  }

  function syncDerivedFlowState() {
    const isDriverMode = state.bedA.pump.mode === 'VIRTUAL_DRIVER';
    const hoseToBedB = isDriverMode && state.hardware.placements.hose === 'hose-target-bed-b';
    const effectiveHoseBedA = isDriverMode
      ? state.hardware.placements.hose === 'hose-target-bed-a' && state.bedA.irrigation.hoseConnected
      : state.bedA.irrigation.hoseConnected;

    const derived = deriveWaterFlowState({
      paused: clock.isPaused(),
      pumpOn: state.bedA.pump.on,
      hoseConnected: effectiveHoseBedA,
      tankLevelPct: state.tank.levelPct,
      controlMode: state.bedA.pump.mode,
      wiringValid: state.wiring.valid,
      driverAvailable: state.wiring.driverAvailable && state.bedA.driver.installed,
      hardwareFault: Boolean(state.wiring.hardwareFault),
    });
    state.bedA.irrigation.isFlowing = derived.isFlowing;
    state.bedA.irrigation.flowReason = derived.reason;

    if (hoseToBedB) {
      const derivedB = deriveWaterFlowState({
        paused: clock.isPaused(),
        pumpOn: state.bedA.pump.on,
        hoseConnected: true,
        tankLevelPct: state.tank.levelPct,
        controlMode: 'VIRTUAL_DRIVER',
        wiringValid: state.wiring.valid,
        driverAvailable: state.wiring.driverAvailable && state.bedA.driver.installed,
        hardwareFault: Boolean(state.wiring.hardwareFault),
      });
      state.bedB.irrigation.hoseConnected = true;
      state.bedB.irrigation.isFlowing = derivedB.isFlowing;
      state.bedB.irrigation.flowReason = derivedB.reason;
    } else {
      state.bedB.irrigation.hoseConnected = false;
      state.bedB.irrigation.isFlowing = false;
      state.bedB.irrigation.flowReason = 'PUMP_OFF';
    }
    return derived;
  }

  function recomputeM2AutoScore() {
    state.assessment.autoScoreM2 = computeM2AutoScoreFromRecord(state.missions.M2);
  }

  function recomputeM3AutoScore() {
    state.assessment.autoScoreM3 = computeM3AutoScoreFromRecord(state.missions.M3);
  }

  function recomputeM4AutoScore() {
    state.assessment.autoScoreM4 = computeM4AutoScoreFromRecord(state.missions.M4);
  }

  function recomputeM5AutoScore() {
    state.assessment.autoScoreM5 = computeM5AutoScoreFromRecord(state.missions.M5);
  }

  /**
   * CP07 Deterministic Per-Virtual-Second Fault Engine Tick (GHS-SUP-005 §32, §33, §36):
   * - Strictly driven by VirtualClock.nowSec (never wall-clock Date.now()).
   * - Tracks fresh sensor timestamp vs sensor silence (>= 10s -> SENSOR_TIMEOUT + faultLatched).
   * - Tracks dashboard staleness (> 6s -> STALE DATA LAMA).
   * - Never skips boundary transitions on accelerated virtual time.
   */
  function evaluateFaultTick(nowSec) {
    const flt = state.faults;
    const m5 = state.missions.M5;

    // 1. Sensor freshness & 10-second SENSOR_TIMEOUT boundary
    if (!flt.sensorFaultActive) {
      if (state.bedA.sensor.installed && state.calibration.valid && state.wiring.valid) {
        const reading = getVirtualSensorReading();
        if (reading.powered && reading.signalValid && reading.inRootZone && reading.calibratedPct !== null) {
          flt.lastValidSampleSec = nowSec;
          flt.lastValidMoisturePct = reading.calibratedPct;
          flt.sensorAgeSec = 0;
        }
      }
    } else {
      const st = computeSensorTimeoutStatus({
        nowSec,
        lastValidSampleSec: flt.lastValidSampleSec,
        sensorFaultActive: true,
      });
      flt.sensorAgeSec = st.ageSec ?? 0;
      if (st.timedOut && !flt.sensorTimeoutTriggered) {
        flt.sensorTimeoutTriggered = true;
        flt.sensorTimeoutAtSec = nowSec;
        flt.faultLatched = true;
        flt.faultLatchReason = 'SENSOR_TIMEOUT';
        // Separate physical safety layer cuts pump OFF at 10s timeout & locks fault latch
        state.bedA.pump.on = false;
        syncDerivedFlowState();
        if (state.sceneId === SCENES.S20 || state.sceneId === SCENES.S21) {
          m5.sensorTimeoutObserved = true;
        }
        addJournal(
          'SENSOR_TIMEOUT',
          `SENSOR_TIMEOUT terpicu tepat pada umur sampel ${flt.sensorAgeSec} detik (>= ${SENSOR_TIMEOUT_SEC} detik): pompa diputus aman (OFF) & fault latch terkunci sampai perbaikan & konfirmasi siswa.`,
          ACTORS.SYSTEM
        );
      }
    }

    // Enforce fault latch invariant at all times: pump MUST stay OFF while latched
    if (flt.faultLatched && state.bedA.pump.on) {
      state.bedA.pump.on = false;
      syncDerivedFlowState();
    }

    // 2. Dashboard staleness (> 6 virtual seconds without fresh broker message)
    const lastRxSec = state.dashboard.lastMessage?.publish_time_s ?? null;
    if (state.dashboard.active && lastRxSec !== null) {
      const stale = computeDashboardStaleness({
        nowSec,
        lastMessagePublishSec: lastRxSec,
        brokerConnected: state.broker.connected,
      });
      const wasStale = flt.dashboardStale;
      flt.dashboardAgeSec = stale.ageSec;
      flt.dashboardStale = stale.isStale;
      if (!wasStale && stale.isStale) {
        flt.dashboardStaleAtSec = nowSec;
        if (flt.networkFaultActive) {
          m5.dashboardStaleObserved = true;
          addJournal(
            'DASHBOARD_STALE_DETECTED',
            `Dashboard menandai DATA LAMA (STALE ${stale.ageSec} dtk > ${DASHBOARD_STALE_AFTER_SEC} dtk) karena jaringan MQTT terputus.`,
            ACTORS.SYSTEM
          );
        }
      }
    }
    recomputeM5AutoScore();
  }

  function onMonitorBrokerMessage(envelope) {
    state.telemetry.monitorReceivedCount += 1;
    state.telemetry.monitorLastMessage = envelope;
    if (
      state.missions.M3.wrongTopicObservedZeroDelivery &&
      state.telemetry.publishTopic === CANONICAL_TELEMETRY_TOPIC &&
      state.telemetry.monitorSubTopic === CANONICAL_TELEMETRY_TOPIC
    ) {
      state.missions.M3.wrongTopicActive = false;
      state.missions.M3.wrongTopicRecovered = true;
      recomputeM3AutoScore();
    }
  }

  function onDashboardBrokerMessage(envelope) {
    // STRICT QA19 PROVENANCE: Dashboard state updates EXCLUSIVELY from broker-delivered envelopes while connected!
    if (!state.dashboard.connected) return;
    if (applyBrokerEnvelopeToDashboard(state.dashboard, envelope)) {
      const dashCheck = validateDashboardCompleteness(state.dashboard);
      if (dashCheck.valid && state.dashboard.subscribedTopic === CANONICAL_TELEMETRY_TOPIC) {
        state.missions.M3.dashboardBuiltValid = true;
        state.missions.M3.subscribeVerified = true;
      }
      if (
        state.missions.M3.wrongTopicObservedZeroDelivery &&
        state.telemetry.publishTopic === CANONICAL_TELEMETRY_TOPIC &&
        state.dashboard.subscribedTopic === CANONICAL_TELEMETRY_TOPIC
      ) {
        state.missions.M3.wrongTopicActive = false;
        state.missions.M3.wrongTopicRecovered = true;
      }
      // CP07 S19 Network Failure Recovery: fresh broker envelope clears STALE status!
      state.faults.dashboardStale = false;
      state.faults.dashboardAgeSec = 0;
      if (
        !state.faults.networkFaultActive &&
        state.faults.networkRecoveredAtSec !== null &&
        envelope.publishTimeSec >= state.faults.networkRecoveredAtSec &&
        state.missions.M5.networkFaultTested &&
        state.missions.M5.dashboardStaleObserved &&
        state.missions.M5.localControlDuringNetFault &&
        !state.missions.M5.networkRecovered
      ) {
        state.missions.M5.networkRecovered = true;
        addJournal(
          'NETWORK_FAULT_RECOVERED',
          `Koneksi MQTT pulih & dashboard menerima telemetri segar (seq #${envelope.payload.sequence}) — status STALE dibersihkan.`,
          ACTORS.STUDENT
        );
        recomputeM5AutoScore();
      }
      recomputeM3AutoScore();
    }
  }

  function publishTelemetryIfDue(nowSec) {
    if (
      !state.network.connected ||
      !state.broker.connected ||
      !state.telemetry.active ||
      !state.telemetry.publishTopic ||
      state.network.intervalSec < 1
    ) {
      return null;
    }

    const reading = getVirtualSensorReading();
    state.telemetry.lastSampleTimeSec = nowSec;

    const lastPub = state.telemetry.lastPublishTimeSec;
    if (lastPub !== null && nowSec - lastPub < state.network.intervalSec) {
      return null;
    }

    const sensorValid = Boolean(reading.powered && reading.signalValid && reading.inRootZone && state.calibration.valid);
    const moistureVal = sensorValid && reading.calibratedPct !== null ? reading.calibratedPct : null;
    const sampleTime = nowSec > 0 ? Math.max(0, nowSec - 1) : 0;

    const nextSeq = state.telemetry.sequence + 1;
    const payload = {
      device_id: state.network.deviceId,
      moisture_index: moistureVal,
      pump: state.bedA.pump.on ? 'ON' : 'OFF',
      sensor_valid: sensorValid,
      sample_time_s: sampleTime,
      publish_time_s: nowSec,
      sequence: nextSeq,
    };

    const res = broker.publish('esp32-bed-a', state.telemetry.publishTopic, payload, nowSec);
    if (!res.ok) return null;

    state.telemetry.sequence = nextSeq;
    state.telemetry.lastPublishTimeSec = nowSec;
    state.telemetry.lastPayload = res.envelope.payload;
    state.telemetry.publishedCount += 1;
    state.broker.messages = broker.getMessageLog();

    const canonicalPubCount = state.broker.messages.filter((m) => m.topic === CANONICAL_TELEMETRY_TOPIC).length;
    if (
      state.telemetry.publishTopic === CANONICAL_TELEMETRY_TOPIC &&
      state.network.intervalSec === REQUIRED_TELEMETRY_INTERVAL_SEC &&
      canonicalPubCount >= 2
    ) {
      state.missions.M3.publishVerified = true;
    }

    // Track wrong-topic observation: broker IS connected & publishing, yet subscriber received 0 delivery on mismatched topic!
    if (
      state.missions.M3.wrongTopicActive &&
      res.deliveredCount === 0 &&
      state.telemetry.publishedCount > state.missions.M3.wrongTopicStartPubCount
    ) {
      state.missions.M3.wrongTopicObservedZeroDelivery = true;
    }

    recomputeM3AutoScore();
    return res;
  }

  function syncHardwareAndWiringDerived() {
    const inst = validateHardwareInstallation(state.hardware.placements);
    const wireDiag = evaluateWiringGraph(state.wiring.connections, state.hardware.placements);
    state.hardware.installed = inst.allPlaced;
    state.bedA.driver.installed = state.hardware.placements.mosfet === 'control-box-driver';
    state.bedA.sensor.installed = Boolean(state.hardware.placements.sensor);
    state.wiring.valid = wireDiag.wiringValid;
    state.wiring.driverAvailable = wireDiag.driverAvailable;
    state.wiring.hardwareFault = wireDiag.hardwareFault;
    state.wiring.esp32Powered = wireDiag.esp32Powered;
    if (state.sceneId === SCENES.S08 || state.sceneId === SCENES.S09 || state.sceneId === SCENES.S10) {
      state.worldState = state.hardware.installed || Object.values(state.hardware.placements).some(Boolean) ? 1 : 0;
    }
    if (state.bedA.pump.mode === 'VIRTUAL_DRIVER' && (!wireDiag.driverAvailable || wireDiag.hardwareFault)) {
      state.bedA.pump.on = false;
    }
    syncDerivedFlowState();
    return { inst, wireDiag };
  }

  function syncClockSnapshot() {
    const disp = clock.getClockDisplay();
    state.clock = {
      nowSec: clock.getNowSec(),
      paused: clock.isPaused(),
      ...disp,
    };
    state.weather = {
      phase: disp.phase,
      sunlightFactor: disp.sunlightFactor,
    };
  }

  function getM1PracticeValidation() {
    return computeM1ValidationFromRecord(state.missions.M1);
  }

  function recomputeM1AutoScore() {
    const v = getM1PracticeValidation();
    state.assessment.autoScoreM1 = computeM1TotalAutoScore(state.missions.M1, v);
  }

  function startFromCover() {
    if (state.sceneId !== SCENES.S00) return false;
    state.sceneId = SCENES.S01;
    addJournal('SESSION_START', 'Siswa membuka Lab Maya dari halaman sampul.', ACTORS.STUDENT);
    return true;
  }

  function submitIdentity(name) {
    const cleaned = String(name || '').trim();
    if (cleaned.length < 2) return false;
    state.journal.studentIdentity = cleaned.slice(0, 120);
    state.sceneId = SCENES.S02;
    state.learning.materiPage = 1;
    if (!state.learning.materiVisited.includes(1)) {
      state.learning.materiVisited = [1, ...state.learning.materiVisited].sort((a, b) => a - b);
    }
    addJournal('IDENTITY_SAVED', `Identitas sesi lokal dicatat: ${state.journal.studentIdentity}`, ACTORS.STUDENT);
    return true;
  }

  function setMateriPage(pageNum) {
    if (!isStrictInt(pageNum) || pageNum < 1 || pageNum > MATERI_PAGE_COUNT) return false;
    state.learning.materiPage = pageNum;
    if (!state.learning.materiVisited.includes(pageNum)) {
      state.learning.materiVisited = [...state.learning.materiVisited, pageNum].sort((a, b) => a - b);
    }
    if (!state.learning.materiCompleted && state.learning.materiVisited.length === MATERI_PAGE_COUNT) {
      state.learning.materiCompleted = true;
      addJournal(
        'MATERI_COMPLETED',
        `Siswa menyelesaikan seluruh ${MATERI_PAGE_COUNT} modul Materi Pengantar Smart Greenhouse IoT (MAT-01..MAT-18).`,
        ACTORS.STUDENT
      );
    }
    return true;
  }

  function nextMateriPage() {
    if (state.learning.materiPage >= MATERI_PAGE_COUNT) return false;
    return setMateriPage(state.learning.materiPage + 1);
  }

  function prevMateriPage() {
    if (state.learning.materiPage <= 1) return false;
    return setMateriPage(state.learning.materiPage - 1);
  }

  function toggleSubtitleVisible() {
    state.learning.subtitleVisible = !state.learning.subtitleVisible;
    return state.learning.subtitleVisible;
  }

  function acceptBriefing() {
    if (state.sceneId !== SCENES.S02) return false;
    if (!state.learning.materiCompleted) return false;
    state.sceneId = SCENES.S03;
    state.s03Phase = state.renderMode === '2d' ? S03_PHASES.LOBBY_READY : S03_PHASES.LOBBY_LOADING;
    state.missions.M1.status = 'IN_PROGRESS';
    addJournal('BRIEFING_ACCEPTED', 'Siswa menuntaskan Materi Pengantar dan menerima peran Junior IoT Engineer untuk Misi 1.', ACTORS.STUDENT);
    return true;
  }

  function markLobbyReady() {
    if (state.sceneId === SCENES.S03 && state.s03Phase === S03_PHASES.LOBBY_LOADING) {
      state.s03Phase = S03_PHASES.LOBBY_READY;
      return true;
    }
    return false;
  }

  function force2DMode() {
    state.renderMode = '2d';
    if (state.sceneId === SCENES.S03 && state.s03Phase === S03_PHASES.LOBBY_LOADING) {
      state.s03Phase = S03_PHASES.LOBBY_READY;
    }
    if (state.sceneId === SCENES.S03 && state.s03Phase === S03_PHASES.ENTERING) {
      finishDoorEntry();
    }
    return true;
  }

  function startDoorEntry() {
    if (state.sceneId !== SCENES.S03 || state.s03Phase !== S03_PHASES.LOBBY_READY) return false;
    state.entryCount += 1;
    state.entryElapsedMs = 0;
    state.s03Phase = S03_PHASES.ENTERING;
    return true;
  }

  function finishDoorEntry() {
    if (state.sceneId !== SCENES.S03 || state.s03Phase !== S03_PHASES.ENTERING) return false;
    state.entryElapsedMs = 2400;
    state.s03Phase = S03_PHASES.EXPLORE;
    addJournal('ENTER_GREENHOUSE', 'Pintu greenhouse dibuka; siswa masuk ke State 0 Konvensional.', ACTORS.STUDENT);
    return true;
  }

  function inspectZoneS03(zoneId) {
    if (state.sceneId !== SCENES.S03 || state.s03Phase !== S03_PHASES.EXPLORE) return false;
    if (!Object.prototype.hasOwnProperty.call(state.missions.M1.inspectedZones, zoneId)) return false;
    state.missions.M1.inspectedZones[zoneId] = true;
    if (zoneId === 'bedA') state.bedA.soilInspected = true;
    addJournal('INSPECT_STATE0', `Siswa mengamati zona konvensional: ${zoneId}`, ACTORS.STUDENT);
    return true;
  }

  function allS03ZonesInspected() {
    return Object.values(state.missions.M1.inspectedZones).every(Boolean);
  }

  function proceedToS04() {
    if (state.sceneId !== SCENES.S03 || !allS03ZonesInspected()) return false;
    state.sceneId = SCENES.S04;
    addJournal('START_MANUAL_IRRIGATION', 'Masuk S04: Praktik penyiraman manual.', ACTORS.STUDENT);
    return true;
  }

  function inspectBedAMedia() {
    state.bedA.soilInspected = true;
    if (state.sceneId === SCENES.S04) {
      state.missions.M1.studentMediaInspectedS04 = true;
    }
    addJournal('INSPECT_MEDIA_VISUAL', `Inspeksi visual Bed A oleh siswa: ${state.bedA.visual.label}`, ACTORS.STUDENT);
    recomputeM1AutoScore();
    return state.bedA.visual;
  }

  /**
   * Student manual switch toggle (actor === 'STUDENT' ONLY).
   * - ON credits studentManualPumpOnDone and snapshots baseline moisture/band for real change tracking.
   * - OFF credits studentManualPumpOffAfterOnDone ONLY if closing a valid student ON cycle.
   */
  function setManualPump(on) {
    const next = Boolean(on);
    if (state.bedA.pump.on === next) return false;
    const prevSource = state.bedA.pump.source;
    state.bedA.pump.on = next;

    if (next) {
      state.bedA.pump.source = ACTORS.STUDENT;
      state.missions.M1.studentManualPumpOnDone = true;
      state.bedA.irrigation.pumpCycles += 1;
      activeManualStartMoisture = state.bedA.moistureIndex;
      activeManualStartBand = state.bedA.visual.band;
      addJournal('MANUAL_PUMP_ON', 'Siswa menyalakan sakelar pompa manual (ON).', ACTORS.STUDENT);
    } else {
      // Credit OFF practice ONLY if student previously ran a legitimate manual ON cycle (not shutting down a scenario pump)
      if (state.missions.M1.studentManualPumpOnDone && prevSource === ACTORS.STUDENT) {
        state.missions.M1.studentManualPumpOffAfterOnDone = true;
      }
      state.bedA.pump.source = ACTORS.STUDENT;
      addJournal('MANUAL_PUMP_OFF', 'Siswa mematikan sakelar pompa manual (OFF).', ACTORS.STUDENT);
    }
    syncDerivedFlowState();
    recomputeM1AutoScore();
    return true;
  }

  function setBedAHoseConnected(connected) {
    state.bedA.irrigation.hoseConnected = Boolean(connected);
    syncDerivedFlowState();
    return state.bedA.irrigation.hoseConnected;
  }

  function refillTank() {
    state.tank.levelPct = 100;
    syncDerivedFlowState();
    addJournal('TANK_REFILLED', 'Siswa mengisi ulang tangki air ke 100%.', ACTORS.STUDENT);
    return true;
  }

  function setPaused(paused) {
    clock.setPaused(paused);
    syncClockSnapshot();
    syncDerivedFlowState();
    return clock.isPaused();
  }

  function stepLogicalTick(dtSec, tickActor = ACTORS.STUDENT) {
    const prevBand = state.bedA.visual.band;
    const prevMoisture = state.bedA.moistureIndex;
    const disp = clock.getClockDisplay();
    const isDriverMode = state.bedA.pump.mode === 'VIRTUAL_DRIVER';
    const hoseToBedB = isDriverMode && state.hardware.placements.hose === 'hose-target-bed-b';
    const effectiveHoseBedA = isDriverMode
      ? state.hardware.placements.hose === 'hose-target-bed-a' && state.bedA.irrigation.hoseConnected
      : state.bedA.irrigation.hoseConnected;

    const res = stepMoisture(
      {
        moistureIndex: state.bedA.moistureIndex,
        tankLevelPct: state.tank.levelPct,
        pumpOn: state.bedA.pump.on,
        hoseConnected: effectiveHoseBedA,
        paused: clock.isPaused(),
        sunlightFactor: disp.sunlightFactor,
        controlMode: state.bedA.pump.mode,
        wiringValid: state.wiring.valid,
        driverAvailable: state.wiring.driverAvailable && state.bedA.driver.installed,
        hardwareFault: Boolean(state.wiring.hardwareFault),
      },
      dtSec,
      params
    );
    state.bedA.moistureIndex = res.moistureIndex;
    state.bedA.visual = res.visual;
    state.tank.levelPct = res.tankLevelPct;
    state.bedA.irrigation.isFlowing = res.isFlowing;
    state.bedA.irrigation.flowReason = res.flowReason;
    state.bedA.irrigation.totalWaterLiters += res.waterUsedLiters;

    // Functional consequence of misrouting hose to Bed B in S10: Bed B receives the water instead of Bed A!
    if (hoseToBedB && state.bedA.pump.on) {
      const resB = stepMoisture(
        {
          moistureIndex: state.bedB.moistureIndex,
          tankLevelPct: state.tank.levelPct,
          pumpOn: state.bedA.pump.on,
          hoseConnected: true,
          paused: clock.isPaused(),
          sunlightFactor: disp.sunlightFactor,
          controlMode: 'VIRTUAL_DRIVER',
          wiringValid: state.wiring.valid,
          driverAvailable: state.wiring.driverAvailable && state.bedA.driver.installed,
          hardwareFault: Boolean(state.wiring.hardwareFault),
        },
        dtSec,
        params
      );
      state.bedB.moistureIndex = resB.moistureIndex;
      state.bedB.visual = resB.visual;
      state.tank.levelPct = resB.tankLevelPct;
      state.bedB.irrigation.isFlowing = resB.isFlowing;
      state.bedB.irrigation.flowReason = resB.flowReason;
      state.bedB.irrigation.totalWaterLiters += resB.waterUsedLiters;
    }

    // GHS-SUP-001: Credit manual media change ONLY when STUDENT is actively watering via student-operated pump in S04!
    if (
      state.sceneId === SCENES.S04 &&
      tickActor === ACTORS.STUDENT &&
      state.bedA.pump.on &&
      state.bedA.pump.source === ACTORS.STUDENT &&
      res.moistureIndex > prevMoisture
    ) {
      if (
        res.visual.band !== prevBand ||
        res.visual.band !== activeManualStartBand ||
        res.moistureIndex - activeManualStartMoisture >= 12
      ) {
        state.missions.M1.studentManualWateringChangedMedia = true;
      }
    }

    // CP04 S10: Credit virtual driver actuator verification ONLY when Bed A genuinely receives water via valid wiring + driver + Bed B stays strictly isolated!
    if (
      state.sceneId === SCENES.S10 &&
      isDriverMode &&
      state.bedA.pump.on &&
      res.moistureIndex > prevMoisture &&
      state.wiring.valid &&
      state.wiring.driverAvailable &&
      !state.wiring.hardwareFault &&
      state.hardware.placements.hose === 'hose-target-bed-a' &&
      state.hardware.placements.sensor === 'root-zone-bed-a'
    ) {
      state.missions.M2.driverWateringDelta += res.moistureIndex - prevMoisture;
      const bedBIsolated = Math.abs(state.bedB.moistureIndex - state.missions.M2.bedBBaselineMoisture) < 0.001;
      if (state.missions.M2.driverWateringDelta >= 12 && bedBIsolated) {
        state.missions.M2.actuatorTestPassed = true;
      }
    }

    // CP05: Execute virtual ESP32 2s MQTT telemetry publish over internal broker (QA15, QA18, QA19)
    publishTelemetryIfDue(clock.getNowSec());
    // CP07: Deterministic per-virtual-second fault evaluation (dashboard stale >6s, sensor timeout >=10s, fault latch)
    evaluateFaultTick(clock.getNowSec());
  }

  function advanceVirtualSeconds(seconds, tickActor = ACTORS.STUDENT) {
    if (clock.isPaused()) {
      syncDerivedFlowState();
      return 0;
    }
    const ticks = clock.advanceSeconds(seconds, (dt) => {
      stepLogicalTick(dt, tickActor);
    });
    syncClockSnapshot();
    syncDerivedFlowState();
    recomputeM1AutoScore();
    recomputeM2AutoScore();
    recomputeM3AutoScore();
    recomputeM4AutoScore();
    recomputeM5AutoScore();
    return ticks;
  }

  /**
   * Automated failure scenario 1: Attendant leaves for 4 hours (pump OFF -> DRY).
   * - Respects pause state (refuses to mutate state while paused).
   * - Provenance: ACTORS.SIMULATOR_SCENARIO (NEVER credits student manual ON/OFF or manual watering!).
   */
  function runScenarioNoAttendant() {
    if (clock.isPaused()) {
      syncDerivedFlowState();
      return {
        ok: false,
        reason: 'CLOCK_PAUSED',
        message: 'Simulasi sedang dijeda. Tekan Lanjut terlebih dahulu untuk menjalankan skenario.',
        visual: state.bedA.visual,
      };
    }

    state.bedA.pump.on = false;
    state.bedA.pump.source = ACTORS.SIMULATOR_SCENARIO;
    syncDerivedFlowState();

    // Normalize to normal moist baseline (50) if already bone-dry or waterlogged so the 4h unattended scenario always demonstrates drying from normal -> DRY
    if (state.bedA.moistureIndex < 45 || state.bedA.moistureIndex > 60) {
      state.bedA.moistureIndex = 50;
      state.bedA.visual = classifySoilVisual(50, params);
    }

    clock.advanceHours(4, (dt) => stepLogicalTick(dt, ACTORS.SIMULATOR_SCENARIO));
    syncClockSnapshot();
    syncDerivedFlowState();

    if (state.bedA.visual.band === 'DRY') {
      state.missions.M1.noAttendantScenarioDone = true;
    }
    addJournal(
      'SCENARIO_NO_ATTENDANT',
      `[Skenario Simulator] Petugas meninggalkan greenhouse 4 jam (pompa OFF) → kondisi media menjadi: ${state.bedA.visual.label}.`,
      ACTORS.SIMULATOR_SCENARIO
    );
    recomputeM1AutoScore();
    return { ok: true, visual: state.bedA.visual };
  }

  /**
   * Automated failure scenario 2: Pump forgotten ON for 45 minutes (-> WET).
   * - Respects pause state (refuses to mutate state while paused).
   * - Provenance: ACTORS.SIMULATOR_SCENARIO (NEVER credits student manual ON/OFF or manual watering!).
   */
  function runScenarioForgotPumpOff() {
    if (clock.isPaused()) {
      syncDerivedFlowState();
      return {
        ok: false,
        reason: 'CLOCK_PAUSED',
        message: 'Simulasi sedang dijeda. Tekan Lanjut terlebih dahulu untuk menjalankan skenario.',
        visual: state.bedA.visual,
      };
    }

    if (state.tank.levelPct < 40) state.tank.levelPct = 100;
    state.bedA.pump.on = true;
    state.bedA.pump.source = ACTORS.SIMULATOR_SCENARIO;
    syncDerivedFlowState();

    clock.advanceMinutes(45, (dt) => stepLogicalTick(dt, ACTORS.SIMULATOR_SCENARIO));
    syncClockSnapshot();
    syncDerivedFlowState();

    if (state.bedA.visual.band === 'WET') {
      state.missions.M1.forgotPumpOffScenarioDone = true;
    }
    addJournal(
      'SCENARIO_FORGOT_PUMP_OFF',
      `[Skenario Simulator] Pompa lupa dimatikan 45 menit (pompa ON otomatis) → kondisi media menjadi: ${state.bedA.visual.label}.`,
      ACTORS.SIMULATOR_SCENARIO
    );
    recomputeM1AutoScore();
    return { ok: true, visual: state.bedA.visual };
  }

  /**
   * Deterministic S04 practice reset with attempt archiving (GHS-REV-004 + GHS-DELTA-001):
   * - Resets physical conditions, clock, Bed A/B, tank, counters, ALL active M1 practice & scenario evidence, and score.
   * - Marks previous S04/S05 attempt journal entries as archived (`archived: true`) and increments `attemptId`.
   * - Explicitly records that prior audit trail history is preserved and NOT re-counted.
   */
  function resetManualSimulation() {
    const prevAttemptId = state.missions.M1.attemptId;
    state.journal.entries.forEach((entry) => {
      if (entry.attemptId <= prevAttemptId && (entry.sceneId === SCENES.S04 || entry.sceneId === SCENES.S05)) {
        entry.archived = true;
      }
    });

    clock.reset(0);
    activeManualStartMoisture = params.initialMoistureBedA;
    activeManualStartBand = classifySoilVisual(params.initialMoistureBedA, params).band;

    state.bedA.moistureIndex = params.initialMoistureBedA;
    state.bedA.visual = classifySoilVisual(params.initialMoistureBedA, params);
    state.bedA.soilInspected = false;
    state.bedA.pump.on = false;
    state.bedA.pump.source = null;
    state.bedA.irrigation.hoseConnected = true;
    state.bedA.irrigation.totalWaterLiters = 0;
    state.bedA.irrigation.pumpCycles = 0;

    state.bedB.moistureIndex = params.initialMoistureBedB;
    state.bedB.visual = classifySoilVisual(params.initialMoistureBedB, params);
    state.tank.levelPct = params.initialTankLevelPct;

    const m = state.missions.M1;
    m.status = 'IN_PROGRESS';
    m.attemptId = prevAttemptId + 1;
    m.studentMediaInspectedS04 = false;
    m.studentManualPumpOnDone = false;
    m.studentManualPumpOffAfterOnDone = false;
    m.studentManualWateringChangedMedia = false;
    m.noAttendantScenarioDone = false;
    m.forgotPumpOffScenarioDone = false;
    m.selectedObservations = [];
    m.selectedWeaknesses = [];
    m.selectedProposals = [];
    m.reportSubmitted = false;

    state.missions.M2.status = 'LOCKED';
    state.assessment.autoScoreM1 = 0;
    state.assessment.reviewStatus = 'AUTO_GRADED_M1_M5';
    state.journal.problemReport = null;

    if (state.sceneId === SCENES.S05) {
      state.sceneId = SCENES.S04;
    }

    syncClockSnapshot();
    syncDerivedFlowState();
    addJournal(
      'SIM_RESET',
      `Simulasi & progres praktik S04 direset ke Percobaan #${m.attemptId} (evidence aktif & skor dibersihkan; riwayat Percobaan #${prevAttemptId} tetap disimpan sebagai arsip audit dan tidak dihitung ulang).`,
      ACTORS.SYSTEM
    );
    return true;
  }

  function proceedToS05() {
    const v = getM1PracticeValidation();
    if (state.sceneId !== SCENES.S04 || !v.readyForS05) return false;
    state.bedA.pump.on = false;
    state.bedA.pump.source = ACTORS.SYSTEM;
    syncDerivedFlowState();
    state.sceneId = SCENES.S05;
    addJournal('ENTER_S05_PROBLEM_ID', 'Seluruh praktik manual & skenario S04 tuntas; masuk S05 Identifikasi Masalah.', ACTORS.STUDENT);
    return true;
  }

  function submitProblemReport({ selectedObservations, selectedWeaknesses, selectedProposals }) {
    const obsCheck = validateS05Observations(selectedObservations);
    const propCheck = validateS05Proposals(selectedProposals);
    const weaknesses = Array.isArray(selectedWeaknesses)
      ? Array.from(new Set(selectedWeaknesses.filter((id) => VALID_WEAKNESS_IDS.has(id))))
      : [];
    const practice = getM1PracticeValidation();

    if (!practice.readyForS05) {
      return {
        ok: false,
        reason: 'Selesaikan seluruh praktik manual dan kedua skenario di S04 sebelum menyimpan laporan.',
      };
    }
    if (!obsCheck.valid) {
      return {
        ok: false,
        reason:
          obsCheck.wrongCount > 0
            ? 'Pada bagian 1 (Hasil Observasi), masih ada pernyataan yang tidak sesuai hasil praktik State 0. Lepas pilihan yang keliru dan pilih 3 temuan yang benar-benar terjadi.'
            : 'Pada bagian 1 (Hasil Observasi), pilih lengkap 3 temuan nyata dari praktik manual dan kedua skenario S04.',
      };
    }
    if (weaknesses.length < 2) {
      return {
        ok: false,
        reason: 'Pada bagian 2 (Kelemahan Sistem Manual), pilih minimal 2 kelemahan pengairan manual.',
      };
    }
    if (!propCheck.valid) {
      return {
        ok: false,
        reason:
          propCheck.wrongCount > 0
            ? 'Pada bagian 3 (Kebutuhan Otomatisasi), masih ada pilihan yang tidak mengatasi ketergantungan manual secara otomatis. Pilih tepat 3 kebutuhan teknis otomatisasi.'
            : 'Pada bagian 3 (Kebutuhan Otomatisasi), pilih lengkap 3 komponen/mekanisme utama otomatisasi irigasi.',
      };
    }

    const m = state.missions.M1;
    m.selectedObservations = obsCheck.selected;
    m.selectedWeaknesses = weaknesses;
    m.selectedProposals = propCheck.selected;
    m.reportSubmitted = true;
    m.status = 'PASSED';
    if (state.missions.M2.status === 'LOCKED') state.missions.M2.status = 'AVAILABLE';
    state.assessment.reviewStatus = 'AUTO_GRADED_M1_M5';
    recomputeM1AutoScore();

    state.journal.problemReport = {
      studentIdentity: state.journal.studentIdentity,
      attemptId: m.attemptId,
      submittedAtSec: clock.getNowSec(),
      autoScoreM1: `${state.assessment.autoScoreM1}/${state.assessment.autoMaxM1}`,
      selectedObservations: m.selectedObservations.map(
        (id) => MANUAL_OBSERVATION_OPTIONS.find((o) => o.id === id)?.label || id
      ),
      selectedWeaknesses: weaknesses.map(
        (id) => MANUAL_WEAKNESS_OPTIONS.find((o) => o.id === id)?.label || id
      ),
      selectedProposals: m.selectedProposals.map(
        (id) => AUTOMATION_PROPOSAL_OPTIONS.find((o) => o.id === id)?.label || id
      ),
      simulationBoundaryNotice:
        'Catatan: Pengujian ini membuktikan keterbatasan pengendalian manual dalam simulasi, bukan hasil budidaya tanaman nyata.',
    };
    addJournal(
      'PROBLEM_REPORT_SUBMITTED',
      `Problem Identification Report Misi 1 lulus verifikasi otomatis (${state.assessment.autoScoreM1}/${state.assessment.autoMaxM1}).`,
      ACTORS.STUDENT
    );
    return { ok: true, report: state.journal.problemReport };
  }

  // ===========================================================================
  // CP04 — MISI 2: DESIGN & BUILD VIRTUAL HARDWARE (S06 - S10, 20 Poin Otomatis)
  // ===========================================================================

  function proceedToS06() {
    if (!state.missions.M1.reportSubmitted) return false;
    state.bedA.pump.on = false;
    state.bedA.pump.source = ACTORS.SYSTEM;
    state.sceneId = SCENES.S06;
    if (state.missions.M2.status === 'AVAILABLE') {
      state.missions.M2.status = 'IN_PROGRESS';
    }
    syncDerivedFlowState();
    addJournal('ENTER_S06_DESIGN', 'Masuk Misi 2 (S06): Merancang arsitektur Input-Process-Output.', ACTORS.STUDENT);
    return true;
  }

  function setIpoSlot(slot, cardId) {
    if (!IPO_SLOTS.includes(slot)) return { ok: false, reason: 'Slot IPO tidak dikenal.' };
    if (cardId !== null && !VALID_IPO_CARD_IDS.has(cardId)) return { ok: false, reason: 'Kartu IPO tidak dikenal.' };
    state.design.ipoSlots[slot] = cardId;
    const res = validateIpoArchitecture(state.design.ipoSlots);
    state.missions.M2.architectureValid = res.valid;
    recomputeM2AutoScore();
    if (cardId) {
      const card = IPO_CARDS.find((c) => c.id === cardId);
      addJournal('IPO_SLOT_ASSIGNED', `Slot ${slot.toUpperCase()} diisi: ${card?.label || cardId}.`, ACTORS.STUDENT);
    }
    return { ok: true, validation: res };
  }

  function validateS06Architecture() {
    const res = validateIpoArchitecture(state.design.ipoSlots);
    state.missions.M2.architectureValid = res.valid;
    recomputeM2AutoScore();
    addJournal(
      res.valid ? 'IPO_VALIDATED' : 'IPO_VALIDATION_FAILED',
      res.valid ? 'Arsitektur IPO valid (Sensor -> ESP32 -> Driver MOSFET + Pompa).' : `Arsitektur IPO ditolak: ${res.issues[0]}`,
      ACTORS.STUDENT
    );
    return res;
  }

  function proceedToS07() {
    const res = validateIpoArchitecture(state.design.ipoSlots);
    state.missions.M2.architectureValid = res.valid;
    recomputeM2AutoScore();
    if (!res.valid) return { ok: false, issues: res.issues };
    state.sceneId = SCENES.S07;
    addJournal('ENTER_S07_WORKSHOP', 'Masuk S07 Engineering Workshop: Memilih komponen perangkat virtual.', ACTORS.STUDENT);
    return { ok: true };
  }

  function toggleInventoryComponent(componentId) {
    if (!VALID_INVENTORY_SET.has(componentId)) return { ok: false, reason: 'Komponen tidak dikenal.' };
    const idx = state.hardware.selectedComponents.indexOf(componentId);
    if (idx >= 0) {
      state.hardware.selectedComponents.splice(idx, 1);
    } else {
      state.hardware.selectedComponents.push(componentId);
    }
    const res = validateInventorySelection(state.hardware.selectedComponents);
    state.missions.M2.inventoryValid = res.valid;
    recomputeM2AutoScore();
    return { ok: true, selected: [...state.hardware.selectedComponents], validation: res };
  }

  function validateS07Inventory() {
    const res = validateInventorySelection(state.hardware.selectedComponents);
    state.missions.M2.inventoryValid = res.valid;
    recomputeM2AutoScore();
    addJournal(
      res.valid ? 'INVENTORY_VALIDATED' : 'INVENTORY_VALIDATION_FAILED',
      res.valid
        ? 'Seluruh 6 komponen wajib (termasuk Driver MOSFET) terpilih di Engineering Workshop.'
        : `Pemilihan komponen belum sah: ${res.issues[0]}`,
      ACTORS.STUDENT
    );
    return res;
  }

  function proceedToS08() {
    const res = validateInventorySelection(state.hardware.selectedComponents);
    state.missions.M2.inventoryValid = res.valid;
    recomputeM2AutoScore();
    if (!res.valid) return { ok: false, issues: res.issues };
    state.sceneId = SCENES.S08;
    addJournal('ENTER_S08_INSTALLATION', 'Masuk S08 Installation: Memasang komponen ke zona snap greenhouse.', ACTORS.STUDENT);
    return { ok: true };
  }

  function placeHardwareComponent(componentId, zoneId) {
    if (!REQUIRED_COMPONENT_IDS.includes(componentId)) {
      return { ok: false, reason: 'Komponen instalasi tidak valid.' };
    }
    const zone = INSTALLATION_ZONES.find((z) => z.id === zoneId);
    if (!zone) {
      return { ok: false, reason: 'Zona snap tidak ditemukan.' };
    }
    if (!zone.accepts.includes(componentId)) {
      return {
        ok: false,
        reason: `Zona "${zone.label}" tidak cocok untuk slot fisik komponen ini.`,
      };
    }
    state.hardware.placements[componentId] = zoneId;
    const { inst } = syncHardwareAndWiringDerived();
    state.missions.M2.installationValid = inst.valid;
    // Reset downstream actuator/calibration flags if sensor or hose moved
    if (componentId === 'sensor' && zoneId !== 'root-zone-bed-a') {
      state.calibration.valid = false;
      state.missions.M2.calibrationValid = false;
      state.missions.M2.actuatorTestPassed = false;
    }
    if (componentId === 'hose' && zoneId !== 'hose-target-bed-a') {
      state.missions.M2.actuatorTestPassed = false;
    }
    recomputeM2AutoScore();
    addJournal(
      zone.isTrapZone ? 'HARDWARE_MISPLACED' : 'HARDWARE_PLACED',
      `Siswa memasang ${componentId} pada zona ${zone.label}${zone.isTrapZone ? ' (posisi salah — menimbulkan konsekuensi fungsional)' : ''}.`,
      ACTORS.STUDENT
    );
    return { ok: true, validation: inst };
  }

  function removeHardwareComponent(componentId) {
    if (!REQUIRED_COMPONENT_IDS.includes(componentId)) return false;
    state.hardware.placements[componentId] = null;
    const { inst } = syncHardwareAndWiringDerived();
    state.missions.M2.installationValid = inst.valid;
    recomputeM2AutoScore();
    return true;
  }

  function validateS08Installation() {
    const { inst } = syncHardwareAndWiringDerived();
    state.missions.M2.installationValid = inst.valid;
    recomputeM2AutoScore();
    addJournal(
      inst.valid ? 'INSTALLATION_VALIDATED' : 'INSTALLATION_VALIDATION_FAILED',
      inst.valid
        ? 'Seluruh 6 perangkat virtual terpasang pada posisi valid (World State 1).'
        : `Instalasi gagal: ${inst.issues[0]}`,
      ACTORS.STUDENT
    );
    return inst;
  }

  function proceedToS09() {
    const inst = validateS08Installation();
    if (!inst.valid) return { ok: false, issues: inst.issues };
    state.worldState = 1;
    state.sceneId = SCENES.S09;
    addJournal('ENTER_S09_WIRING', 'Masuk S09 Wiring Station: Merangkai kabel terminal ESP32, Sensor, MOSFET, PSU, & Pompa.', ACTORS.STUDENT);
    return { ok: true };
  }

  function connectWire(fromTerminal, toTerminal) {
    const edge = normalizeWireEdge(fromTerminal, toTerminal);
    if (!edge) return { ok: false, reason: 'Pasangan terminal tidak valid atau sama.' };
    if (state.wiring.connections.some((w) => w.id === edge.id)) {
      return { ok: false, reason: 'Kabel antara kedua terminal tersebut sudah terhubung.' };
    }
    if (state.wiring.connections.length >= 40) {
      return { ok: false, reason: 'Batas maksimum kabel (40) tercapai.' };
    }
    state.wiring.connections.push(edge);
    const { wireDiag } = syncHardwareAndWiringDerived();
    state.missions.M2.wiringValid = wireDiag.wiringValid;
    recomputeM2AutoScore();
    addJournal(
      wireDiag.hardwareFault ? 'WIRING_FAULT_DETECTED' : 'WIRE_CONNECTED',
      `Kabel tersambung: ${edge.from} ↔ ${edge.to}${wireDiag.hardwareFault ? ` [FAULT: ${wireDiag.hardwareFault}]` : ''}.`,
      ACTORS.STUDENT
    );
    return { ok: true, edge, diag: wireDiag };
  }

  function disconnectWire(wireId) {
    const idx = state.wiring.connections.findIndex((w) => w.id === wireId);
    if (idx < 0) return false;
    const [removed] = state.wiring.connections.splice(idx, 1);
    const { wireDiag } = syncHardwareAndWiringDerived();
    state.missions.M2.wiringValid = wireDiag.wiringValid;
    recomputeM2AutoScore();
    addJournal('WIRE_DISCONNECTED', `Kabel dilepas: ${removed.from} ↔ ${removed.to}.`, ACTORS.STUDENT);
    return true;
  }

  function clearAllWires() {
    state.wiring.connections = [];
    const { wireDiag } = syncHardwareAndWiringDerived();
    state.missions.M2.wiringValid = wireDiag.wiringValid;
    recomputeM2AutoScore();
    addJournal('WIRES_CLEARED', 'Seluruh kabel wiring dibersihkan oleh siswa.', ACTORS.STUDENT);
    return wireDiag;
  }

  function getWiringDiagnostics() {
    return evaluateWiringGraph(state.wiring.connections, state.hardware.placements);
  }

  function validateS09Wiring() {
    const { wireDiag } = syncHardwareAndWiringDerived();
    state.missions.M2.wiringValid = wireDiag.wiringValid;
    recomputeM2AutoScore();
    addJournal(
      wireDiag.wiringValid ? 'WIRING_VALIDATED' : 'WIRING_VALIDATION_FAILED',
      wireDiag.wiringValid
        ? `Topologi rangkaian valid (${state.wiring.connections.length} kabel; GPIO34 ADC, GPIO26→MOSFET, Common GND).`
        : `Validasi wiring gagal: ${wireDiag.issues[0]}`,
      ACTORS.STUDENT
    );
    return wireDiag;
  }

  function proceedToS10() {
    const wireDiag = validateS09Wiring();
    if (!wireDiag.wiringValid) return { ok: false, issues: wireDiag.issues };
    state.sceneId = SCENES.S10;
    state.worldState = 1;
    state.bedA.pump.mode = 'VIRTUAL_DRIVER';
    state.bedA.pump.on = false;
    state.bedA.pump.source = ACTORS.SYSTEM;
    // Start S10 with a clean dry Bed A baseline (~24%) & full tank so student measures real DRY -> pump -> WET calibration!
    state.bedA.moistureIndex = 24;
    state.bedA.visual = classifySoilVisual(24, params);
    state.tank.levelPct = 100;
    state.missions.M2.bedBBaselineMoisture = state.bedB.moistureIndex;
    state.missions.M2.driverWateringDelta = 0;
    syncDerivedFlowState();
    addJournal('ENTER_S10_HARDWARE_TEST', 'Masuk S10 Hardware Testing: Kalibrasi sensor kapasitif & uji pompa via Driver MOSFET.', ACTORS.STUDENT);
    return { ok: true };
  }

  function getVirtualSensorReading() {
    const wireDiag = evaluateWiringGraph(state.wiring.connections, state.hardware.placements);
    const base = readVirtualSoilSensor({
      bedAMoistureIndex: state.bedA.moistureIndex,
      sensorPlacement: state.hardware.placements.sensor,
      wiringDiag: wireDiag,
      calibration: state.calibration,
    });
    if (state.faults.sensorFaultActive) {
      return {
        ...base,
        signalValid: false,
        rawAdc: null,
        calibratedPct: null,
        statusText: `FAULT: Sensor terputus / hening (${state.faults.sensorAgeSec} dtk tanpa sampel valid baru)`,
      };
    }
    return base;
  }

  function prepareDryMediaSampleS10() {
    if (state.sceneId !== SCENES.S10) return false;
    state.bedA.pump.on = false;
    state.bedA.pump.source = ACTORS.STUDENT;
    state.bedA.moistureIndex = 20;
    state.bedA.visual = classifySoilVisual(20, params);
    syncDerivedFlowState();
    addJournal('PREPARE_DRY_SAMPLE', 'Siswa menyiapkan kondisi media kering Bed A untuk referensi kalibrasi kering.', ACTORS.STUDENT);
    return true;
  }

  function captureDryCalibrationReference() {
    const reading = getVirtualSensorReading();
    if (!reading.powered || !reading.signalValid || reading.rawAdc === null) {
      return { ok: false, reason: reading.statusText, reading };
    }
    if (!reading.inRootZone) {
      return { ok: false, reason: reading.statusText, reading };
    }
    state.calibration.dryAdc = reading.rawAdc;
    addJournal('CALIBRATION_DRY_CAPTURED', `Referensi ADC Kering diambil: ${reading.rawAdc}.`, ACTORS.STUDENT);
    return { ok: true, dryAdc: reading.rawAdc, reading };
  }

  function captureWetCalibrationReference() {
    const reading = getVirtualSensorReading();
    if (!reading.powered || !reading.signalValid || reading.rawAdc === null) {
      return { ok: false, reason: reading.statusText, reading };
    }
    if (!reading.inRootZone) {
      return { ok: false, reason: reading.statusText, reading };
    }
    state.calibration.wetAdc = reading.rawAdc;
    addJournal('CALIBRATION_WET_CAPTURED', `Referensi ADC Basah diambil: ${reading.rawAdc}.`, ACTORS.STUDENT);
    return { ok: true, wetAdc: reading.rawAdc, reading };
  }

  function applySensorCalibration() {
    const reading = getVirtualSensorReading();
    if (!reading.powered || !reading.signalValid || !reading.inRootZone) {
      state.calibration.valid = false;
      state.missions.M2.calibrationValid = false;
      recomputeM2AutoScore();
      return { ok: false, reason: reading.statusText };
    }
    const check = validateCalibration(state.calibration.dryAdc, state.calibration.wetAdc);
    state.calibration.valid = check.valid;
    state.missions.M2.calibrationValid = check.valid;
    recomputeM2AutoScore();
    addJournal(
      check.valid ? 'CALIBRATION_APPLIED' : 'CALIBRATION_REJECTED',
      check.reason,
      ACTORS.STUDENT
    );
    return { ok: check.valid, ...check };
  }

  /**
   * Virtual driver actuator command (S10, QA11, QA13):
   * Routes strictly through `evaluateWiringGraph()` and `deriveWaterFlowState()`.
   * Refuses activation if MOSFET driver is unavailable, wiring is invalid, or hardware fault is active!
   */
  function setVirtualDriverPump(on) {
    const next = Boolean(on);
    const { wireDiag } = syncHardwareAndWiringDerived();
    if (next && (!wireDiag.wiringValid || !wireDiag.driverAvailable || wireDiag.hardwareFault)) {
      state.bedA.pump.on = false;
      syncDerivedFlowState();
      const faultReason = wireDiag.hardwareFault || 'DRIVER_UNAVAILABLE';
      addJournal(
        'DRIVER_PUMP_BLOCKED',
        `Perintah pompa via GPIO26 ditolak (${faultReason}): ${wireDiag.issues[0] || 'Driver MOSFET tidak siap.'}`,
        ACTORS.SYSTEM
      );
      return {
        ok: false,
        reason: faultReason,
        message: wireDiag.issues[0] || 'Pompa tidak dapat dinyalakan karena topologi driver MOSFET tidak valid.',
      };
    }

    state.bedA.pump.mode = 'VIRTUAL_DRIVER';
    state.bedA.pump.on = next;
    state.bedA.pump.source = ACTORS.STUDENT;
    const flow = syncDerivedFlowState();
    addJournal(
      next ? 'VIRTUAL_DRIVER_PUMP_ON' : 'VIRTUAL_DRIVER_PUMP_OFF',
      next
        ? `Siswa mengirim sinyal HIGH ke GPIO26 → Driver MOSFET aktif (aliran: ${flow.reason}).`
        : 'Siswa mengirim sinyal LOW ke GPIO26 → Driver MOSFET memutus pompa.',
      ACTORS.STUDENT
    );
    return { ok: true, flow };
  }

  function completeMission2HardwareReport() {
    const ipo = validateIpoArchitecture(state.design.ipoSlots);
    const inv = validateInventorySelection(state.hardware.selectedComponents);
    const inst = validateHardwareInstallation(state.hardware.placements);
    const wire = evaluateWiringGraph(state.wiring.connections, state.hardware.placements);
    const cal = validateCalibration(state.calibration.dryAdc, state.calibration.wetAdc);
    const bedBIsolated = Math.abs(state.bedB.moistureIndex - state.missions.M2.bedBBaselineMoisture) < 0.001;

    state.missions.M2.architectureValid = ipo.valid;
    state.missions.M2.inventoryValid = inv.valid;
    state.missions.M2.installationValid = inst.valid;
    state.missions.M2.wiringValid = wire.wiringValid;
    state.missions.M2.calibrationValid = cal.valid && state.calibration.valid;
    recomputeM2AutoScore();

    if (
      !ipo.valid ||
      !inv.valid ||
      !inst.valid ||
      !wire.wiringValid ||
      !state.missions.M2.calibrationValid ||
      !state.missions.M2.actuatorTestPassed ||
      !bedBIsolated
    ) {
      const reasons = [
        ...ipo.issues,
        ...inv.issues,
        ...inst.issues,
        ...wire.issues,
        ...(!state.missions.M2.calibrationValid ? ['Kalibrasi sensor belum valid.'] : []),
        ...(!state.missions.M2.actuatorTestPassed
          ? ['Jalankan uji pompa melalui Driver MOSFET hingga air masuk ke Bed A dan sensor merespons.']
          : []),
        ...(!bedBIsolated ? ['Bed B ikut berubah! Pastikan selang diarahkan khusus ke Bed A.'] : []),
      ];
      return { ok: false, reason: reasons[0] || 'Syarat kelulusan Misi 2 belum lengkap.', reasons };
    }

    state.bedA.pump.on = false;
    state.bedA.pump.source = ACTORS.SYSTEM;
    syncDerivedFlowState();

    state.missions.M2.reportGenerated = true;
    state.missions.M2.status = 'PASSED';
    state.missions.M3.status = 'AVAILABLE';
    recomputeM2AutoScore();

    state.journal.hardwareReport = {
      studentIdentity: state.journal.studentIdentity,
      completedAtSec: clock.getNowSec(),
      autoScoreM2: `${state.assessment.autoScoreM2}/${state.assessment.autoMaxM2}`,
      architectureIPO: { ...state.design.ipoSlots },
      selectedComponents: [...state.hardware.selectedComponents],
      installationMap: { ...state.hardware.placements },
      wiringDiagram: state.wiring.connections.map((w) => `${w.from} <-> ${w.to}`),
      calibration: {
        dryAdc: state.calibration.dryAdc,
        wetAdc: state.calibration.wetAdc,
        span: state.calibration.dryAdc - state.calibration.wetAdc,
      },
      actuatorVerification: {
        driverControlled: true,
        bedADelta: Number(state.missions.M2.driverWateringDelta.toFixed(1)),
        bedBIsolated: true,
        controlModeAtMissionEnd: 'MANUAL_VIA_VIRTUAL_DRIVER',
      },
      educationalDisclaimer:
        'Rangkaian ini adalah simulasi edukasi, bukan petunjuk siap pakai untuk instalasi listrik nyata. Verifikasi spesifikasi fisik pada datasheet perangkat.',
    };

    addJournal(
      'HARDWARE_REPORT_GENERATED',
      `Hardware Installation Report & Wiring Diagram Misi 2 selesai (${state.assessment.autoScoreM2}/${state.assessment.autoMaxM2}). Misi 3 (CP05) siap dibuka pada tahap berikutnya.`,
      ACTORS.STUDENT
    );
    return { ok: true, report: state.journal.hardwareReport };
  }

  // ===========================================================================
  // CP05 — MISI 3: IoT, VIRTUAL MQTT BROKER & DASHBOARD BUILDER (S11 - S13, 15 Poin)
  // ===========================================================================

  function proceedToS11() {
    if (state.missions.M2.status !== 'PASSED') return false;
    state.bedA.pump.on = false;
    state.bedA.pump.source = ACTORS.SYSTEM;
    state.sceneId = SCENES.S11;
    state.worldState = 1;
    if (state.missions.M3.status === 'AVAILABLE') {
      state.missions.M3.status = 'IN_PROGRESS';
    }
    syncDerivedFlowState();
    addJournal('ENTER_S11_NETWORK', 'Masuk Misi 3 (S11): Konfigurasi perangkat ESP32, jaringan virtual, dan broker MQTT.', ACTORS.STUDENT);
    return true;
  }

  function configureAndConnectDeviceNetwork({ deviceId, network, brokerUrl, intervalSec }) {
    const check = validateDeviceNetworkConfig({ deviceId, network, brokerUrl, intervalSec });
    state.network.deviceId = check.normalized.deviceId;
    state.network.networkName = check.normalized.network;
    state.network.brokerUrl = check.normalized.brokerUrl;
    state.network.intervalSec = check.normalized.intervalSec;

    if (!check.valid) {
      broker.disconnect('esp32-bed-a');
      state.network.configured = false;
      state.network.connected = false;
      state.broker.connected = false;
      state.missions.M3.networkConfigValid = false;
      recomputeM3AutoScore();
      addJournal('NETWORK_CONFIG_FAILED', `Koneksi gagal: ${check.issues[0]}`, ACTORS.STUDENT);
      return { ok: false, issues: check.issues, faultCodes: check.faultCodes };
    }

    const conn = broker.connect('esp32-bed-a', {
      network: check.normalized.network,
      brokerUrl: check.normalized.brokerUrl,
    });
    if (!conn.ok) {
      state.network.configured = false;
      state.network.connected = false;
      state.broker.connected = false;
      state.missions.M3.networkConfigValid = false;
      recomputeM3AutoScore();
      return { ok: false, issues: [conn.message], faultCodes: [conn.reason] };
    }

    state.network.configured = true;
    state.network.connected = true;
    state.broker.connected = true;
    state.broker.brokerUrl = check.normalized.brokerUrl;
    state.missions.M3.networkConfigValid = true;
    recomputeM3AutoScore();
    addJournal(
      'DEVICE_BROKER_CONNECTED',
      `Perangkat "${state.network.deviceId}" terhubung ke jaringan ${state.network.networkName} dan broker virtual ${state.network.brokerUrl} (interval ${state.network.intervalSec}s).`,
      ACTORS.STUDENT
    );
    return { ok: true, config: { ...state.network } };
  }

  function disconnectDeviceBroker() {
    broker.disconnect('esp32-bed-a');
    state.network.connected = false;
    state.broker.connected = false;
    addJournal('DEVICE_BROKER_DISCONNECTED', 'Koneksi perangkat ESP32 ke broker virtual diputus.', ACTORS.STUDENT);
    return true;
  }

  function reconnectDeviceBroker() {
    const res = broker.reconnect('esp32-bed-a');
    if (!res.ok) return { ok: false, message: res.message };
    state.network.connected = true;
    state.broker.connected = true;
    addJournal('DEVICE_BROKER_RECONNECTED', 'Perangkat ESP32 terhubung kembali ke broker virtual.', ACTORS.STUDENT);
    return { ok: true };
  }

  function proceedToS12() {
    if (!state.missions.M3.networkConfigValid || !state.network.connected) {
      return { ok: false, reason: 'Hubungkan perangkat ke broker virtual dengan konfigurasi S11 yang valid terlebih dahulu.' };
    }
    state.sceneId = SCENES.S12;
    state.worldState = 2; // State 2 — Connected (MQTT virtual aktif, pompa belum otomatis)
    // Connect internal S12 monitor subscriber to virtual broker (initially unsubscribed until topic configured)
    broker.connect('s12-monitor', { network: state.network.networkName, brokerUrl: state.network.brokerUrl });
    addJournal('ENTER_S12_MQTT', 'Masuk S12 MQTT Communication (World State 2): Atur publish/subscribe topic & uji skenario salah topik.', ACTORS.STUDENT);
    return { ok: true };
  }

  function setDevicePublishTopic(topic) {
    const clean = String(topic || '').trim();
    if (!isValidMqttTopicName(clean)) {
      return { ok: false, reason: 'Topik publish tidak valid (gunakan format seperti greenhouse/bed-a/telemetry tanpa spasi/#/+).' };
    }
    state.telemetry.publishTopic = clean;
    state.telemetry.active = true;
    // Align initial 2s telemetry cadence cleanly to current virtual clock second (first publish at T+2s, T+4s, T+6s...)
    if (state.telemetry.lastPublishTimeSec === null) {
      state.telemetry.lastPublishTimeSec = clock.getNowSec();
    }
    addJournal('MQTT_PUBLISH_TOPIC_SET', `Siswa mengatur publish topic perangkat: ${clean}`, ACTORS.STUDENT);
    // Sync wrong-topic tracking if monitor sub topic currently mismatches publish topic
    if (state.telemetry.monitorSubTopic && !mqttTopicMatches(clean, state.telemetry.monitorSubTopic)) {
      state.missions.M3.wrongTopicActive = true;
      state.missions.M3.wrongTopicStartPubCount = state.telemetry.publishedCount;
      addJournal(
        'MQTT_WRONG_TOPIC_SUBSCRIBED',
        `Topik publish (${clean}) tidak cocok dengan subscriber monitor (${state.telemetry.monitorSubTopic}) — broker terhubung namun pesan tidak akan diterima.`,
        ACTORS.STUDENT
      );
    }
    recomputeM3AutoScore();
    return { ok: true, topic: clean };
  }

  function setMonitorSubscribeTopic(topic) {
    const clean = String(topic || '').trim();
    if (!clean || /\s/.test(clean)) {
      return { ok: false, reason: 'Topik subscribe monitor tidak boleh kosong atau mengandung spasi.' };
    }
    broker.connect('s12-monitor', { network: state.network.networkName || VALID_VIRTUAL_NETWORK, brokerUrl: state.network.brokerUrl || VALID_BROKER_URL });
    broker.unsubscribe('s12-monitor');
    const sub = broker.subscribe('s12-monitor', clean, onMonitorBrokerMessage);
    if (!sub.ok) return { ok: false, reason: sub.message };

    state.telemetry.monitorSubTopic = clean;
    const isMismatch = state.telemetry.publishTopic && !mqttTopicMatches(state.telemetry.publishTopic, clean);
    if (isMismatch) {
      state.missions.M3.wrongTopicActive = true;
      state.missions.M3.wrongTopicStartPubCount = state.telemetry.publishedCount;
      addJournal(
        'MQTT_WRONG_TOPIC_SUBSCRIBED',
        `Subscriber monitor berlangganan topik salah (${clean} ≠ ${state.telemetry.publishTopic}) — broker terhubung namun pesan tidak akan diterima.`,
        ACTORS.STUDENT
      );
    } else {
      addJournal('MQTT_MONITOR_SUBSCRIBED', `Subscriber monitor berlangganan topik: ${clean}`, ACTORS.STUDENT);
    }
    return { ok: true, topic: clean, mismatch: Boolean(isMismatch) };
  }

  function startWrongTopicGuidedTest() {
    if (!state.telemetry.publishTopic) {
      return { ok: false, reason: 'Atur publish topic terlebih dahulu sebelum menjalankan uji salah topik.' };
    }
    const wrongSub =
      state.telemetry.publishTopic === WRONG_TOPIC_EXAMPLE
        ? CANONICAL_TELEMETRY_TOPIC
        : WRONG_TOPIC_EXAMPLE;
    return setMonitorSubscribeTopic(wrongSub);
  }

  function proceedToS13() {
    if (!state.missions.M3.publishVerified || !state.missions.M3.wrongTopicRecovered) {
      const reasons = [];
      if (!state.missions.M3.publishVerified) {
        reasons.push('Aktifkan publish topic greenhouse/bed-a/telemetry dan amati minimal 2 paket interval 2 detik.');
      }
      if (!state.missions.M3.wrongTopicRecovered) {
        reasons.push('Jalankan skenario salah topik (amati 0 pesan masuk meski broker terhubung), lalu perbaiki topiknya hingga data masuk kembali.');
      }
      return { ok: false, reason: reasons[0], reasons };
    }
    // Unsubscribe S12 monitor so S13 Dashboard Builder starts strictly clean & empty!
    broker.unsubscribe('s12-monitor');
    state.sceneId = SCENES.S13;
    state.worldState = 2;
    addJournal('ENTER_S13_DASHBOARD', 'Masuk S13 Dashboard Builder: Susun 4 widget pada dashboard kosong & hubungkan melalui subscribe MQTT.', ACTORS.STUDENT);
    return { ok: true };
  }

  function toggleDashboardWidget(widgetId) {
    if (!VALID_WIDGET_SET.has(widgetId)) return { ok: false, reason: 'Widget tidak dikenal.' };
    const idx = state.dashboard.widgets.indexOf(widgetId);
    if (idx >= 0) {
      state.dashboard.widgets.splice(idx, 1);
    } else {
      state.dashboard.widgets.push(widgetId);
    }
    state.dashboard.active = state.dashboard.connected && state.dashboard.widgets.length > 0;
    const dashCheck = validateDashboardCompleteness(state.dashboard);
    state.missions.M3.dashboardBuiltValid = dashCheck.valid && state.dashboard.subscribedTopic === CANONICAL_TELEMETRY_TOPIC;
    recomputeM3AutoScore();
    addJournal(
      idx >= 0 ? 'DASHBOARD_WIDGET_REMOVED' : 'DASHBOARD_WIDGET_ADDED',
      `Widget dashboard ${widgetId} ${idx >= 0 ? 'dihapus' : 'ditambahkan'} (total ${state.dashboard.widgets.length}/4).`,
      ACTORS.STUDENT
    );
    return { ok: true, widgets: [...state.dashboard.widgets] };
  }

  function connectDashboardToBroker({ brokerUrl, subscribeTopic }) {
    const cleanBroker = String(brokerUrl || '').trim();
    const cleanTopic = String(subscribeTopic || '').trim();
    if (!cleanTopic || /\s/.test(cleanTopic)) {
      return { ok: false, reason: 'Subscribe topic dashboard tidak boleh kosong atau mengandung spasi.' };
    }

    const conn = broker.connect('dashboard-monitor', {
      network: state.network.networkName || VALID_VIRTUAL_NETWORK,
      brokerUrl: cleanBroker,
    });
    if (!conn.ok) {
      broker.disconnect('dashboard-monitor');
      state.dashboard.connected = false;
      state.dashboard.active = false;
      state.dashboard.brokerUrl = cleanBroker;
      state.dashboard.receivedCount = 0;
      state.dashboard.lastMessage = null;
      state.dashboard.lastEnvelopeId = null;
      state.dashboard.lastReceivedTopic = null;
      state.dashboard.lastReceivedAtSec = null;
      state.missions.M3.dashboardBuiltValid = false;
      state.missions.M3.subscribeVerified = false;
      recomputeM3AutoScore();
      return { ok: false, reason: conn.message };
    }

    broker.unsubscribe('dashboard-monitor');
    const sub = broker.subscribe('dashboard-monitor', cleanTopic, onDashboardBrokerMessage);
    if (!sub.ok) {
      return { ok: false, reason: sub.message };
    }

    state.dashboard.connected = true;
    state.dashboard.brokerUrl = cleanBroker;
    state.dashboard.subscribedTopic = cleanTopic;
    state.dashboard.active = state.dashboard.widgets.length > 0;
    // Reset received count when changing topic so student genuinely observes messages on the new topic!
    state.dashboard.receivedCount = 0;
    state.dashboard.lastMessage = null;
    state.dashboard.lastEnvelopeId = null;
    state.dashboard.lastReceivedTopic = null;
    state.dashboard.lastReceivedAtSec = null;
    state.dashboard.observedPumpStates = [];
    state.dashboard.observedMoistureValues = [];

    const mismatch = state.telemetry.publishTopic && !mqttTopicMatches(state.telemetry.publishTopic, cleanTopic);
    if (mismatch) {
      state.missions.M3.wrongTopicActive = true;
      state.missions.M3.wrongTopicStartPubCount = state.telemetry.publishedCount;
      state.missions.M3.subscribeVerified = false;
      state.missions.M3.dashboardBuiltValid = false;
    }
    recomputeM3AutoScore();
    addJournal(
      'DASHBOARD_SUBSCRIBED',
      `Dashboard terhubung ke ${cleanBroker} dan subscribe ke topik: ${cleanTopic}${mismatch ? ' (topik tidak cocok dengan publish topic!)' : ''}.`,
      ACTORS.STUDENT
    );
    return { ok: true, mismatch: Boolean(mismatch), topic: cleanTopic };
  }

  function disconnectDashboardFromBroker() {
    broker.disconnect('dashboard-monitor');
    state.dashboard.connected = false;
    state.dashboard.active = false;
    addJournal('DASHBOARD_DISCONNECTED', 'Koneksi dashboard ke broker virtual diputus.', ACTORS.STUDENT);
    return true;
  }

  function completeMission3IoTReport() {
    const dashCheck = validateDashboardCompleteness(state.dashboard);
    const m3 = state.missions.M3;
    const hasBrokerData = Boolean(
      state.dashboard.lastMessage && state.dashboard.lastMessage.provenance === 'VIRTUAL_MQTT_BROKER'
    );
    const ready =
      m3.networkConfigValid &&
      state.network.connected &&
      state.broker.connected &&
      m3.publishVerified &&
      m3.wrongTopicRecovered &&
      dashCheck.valid &&
      hasBrokerData &&
      state.dashboard.subscribedTopic === CANONICAL_TELEMETRY_TOPIC &&
      state.telemetry.publishTopic === CANONICAL_TELEMETRY_TOPIC;

    if (!ready) {
      const reasons = [
        ...(!m3.networkConfigValid || !state.network.connected || !state.broker.connected
          ? ['Perangkat ESP32 harus tetap terhubung ke broker virtual dengan konfigurasi S11 yang valid.']
          : []),
        ...(!m3.publishVerified ? ['Publish telemetry interval 2 detik belum terverifikasi.'] : []),
        ...(!m3.wrongTopicRecovered ? ['Perbaikan skenario salah topik belum tuntas.'] : []),
        ...dashCheck.issues,
        ...(state.dashboard.subscribedTopic !== CANONICAL_TELEMETRY_TOPIC
          ? [`Topik subscribe dashboard harus ${CANONICAL_TELEMETRY_TOPIC}.`]
          : []),
      ];
      return { ok: false, reason: reasons[0] || 'Syarat kelulusan Misi 3 belum lengkap.', reasons };
    }

    m3.subscribeVerified = true;
    m3.dashboardBuiltValid = true;
    m3.reportGenerated = true;
    m3.status = 'PASSED';
    state.missions.M4.status = 'AVAILABLE';
    recomputeM3AutoScore();

    const wrongTopicEvt = state.journal.entries.find(
      (e) =>
        e.actor === ACTORS.STUDENT &&
        (e.eventType === 'MQTT_WRONG_TOPIC_SUBSCRIBED' ||
          (e.eventType === 'DASHBOARD_SUBSCRIBED' && e.detail.includes('topik tidak cocok')))
    );
    const zeroIdxForArchive = wrongTopicEvt
      ? state.broker.messages.findIndex(
          (m) => m.topic === CANONICAL_TELEMETRY_TOPIC && m.deliveredCount === 0 && m.publishTimeSec >= wrongTopicEvt.timeSec
        )
      : -1;
    const defaultStart = Math.max(0, state.broker.messages.length - 24);
    // Find contiguous canonical suffix so archived evidence strictly contains CANONICAL_TELEMETRY_TOPIC envelopes
    let canonicalSuffixStart = state.broker.messages.length;
    for (let i = state.broker.messages.length - 1; i >= 0; i -= 1) {
      if (state.broker.messages[i].topic === CANONICAL_TELEMETRY_TOPIC) {
        canonicalSuffixStart = i;
      } else {
        break;
      }
    }
    const desiredStart = zeroIdxForArchive >= 0 ? Math.min(defaultStart, zeroIdxForArchive) : defaultStart;
    const archiveStart = Math.max(canonicalSuffixStart, desiredStart);
    const archivedMqttSample = JSON.parse(JSON.stringify(state.broker.messages.slice(archiveStart)));

    state.journal.iotReport = {
      studentIdentity: state.journal.studentIdentity,
      completedAtSec: clock.getNowSec(),
      autoScoreM3: `${state.assessment.autoScoreM3}/${state.assessment.autoMaxM3}`,
      networkProfile: {
        deviceId: state.network.deviceId,
        virtualNetwork: state.network.networkName,
        brokerUrl: state.network.brokerUrl,
        intervalSec: state.network.intervalSec,
      },
      mqttTopics: {
        publishTopic: state.telemetry.publishTopic,
        subscribeTopic: state.dashboard.subscribedTopic,
        publishedCount: state.telemetry.publishedCount,
        dashboardReceivedCount: state.dashboard.receivedCount,
        wrongTopicRecovered: true,
      },
      dashboardWidgets: [...state.dashboard.widgets],
      lastBrokerMessage: state.dashboard.lastMessage ? { ...state.dashboard.lastMessage } : null,
      mqttLogSample: archivedMqttSample,
      simulationBoundaryNotice:
        'Catatan: Broker mqtt://lab-broker adalah simulasi pola komunikasi MQTT offline internal, bukan broker produksi atau server eksternal.',
    };

    addJournal(
      'IOT_REPORT_GENERATED',
      `IoT Configuration Report & MQTT Communication Log Misi 3 selesai (${state.assessment.autoScoreM3}/${state.assessment.autoMaxM3}). Misi 4 (CP06 — Algorithm & OOP Runtime) kini terbuka.`,
      ACTORS.STUDENT
    );
    return { ok: true, report: state.journal.iotReport };
  }

  // ===========================================================================
  // CP06 — MISI 4: ALGORITHM, OOP & CODING RUNTIME (S14 - S17, 30 Poin Otomatis)
  // ===========================================================================

  function invalidateCodeTestsOnEdit() {
    const m4 = state.missions.M4;
    m4.t01To04Passed = false;
    m4.t05To06Passed = false;
    m4.t07Passed = false;
    m4.t08Passed = false;
    m4.t09Passed = false;
    m4.t10Passed = false;
    m4.allTestsPassed = false;
    m4.autoModeActivated = false;
    m4.autoControlVerified = false;
    m4.reportGenerated = false;
    if (m4.status === 'PASSED') m4.status = 'IN_PROGRESS';
    state.controller.installed = false;
    state.controller.mode = 'NONE';
    if (state.worldState === 3) state.worldState = 2;
    state.bedA.pump.on = false;
    state.coding.autoEvaluationsCount = 0;
    state.coding.autoObservedPumpOn = false;
    state.coding.autoObservedPumpOffAfterOn = false;
    state.coding.autoObservedBandHold = false;
    state.coding.lastAutoDecision = null;
    state.journal.automationReport = null;
    syncDerivedFlowState();
    recomputeM4AutoScore();
  }

  function proceedToS14() {
    if (state.missions.M3.status !== 'PASSED') return false;
    state.sceneId = SCENES.S14;
    if (state.missions.M4.status === 'AVAILABLE' || state.missions.M4.status === 'LOCKED') {
      state.missions.M4.status = 'IN_PROGRESS';
    }
    syncDerivedFlowState();
    addJournal('ENTER_S14_ALGORITHM', 'Masuk Misi 4 (S14): Menyusun Flowchart Algoritma Histeresis.', ACTORS.STUDENT);
    return true;
  }

  function setFlowchartSlot(slotId, optionId) {
    if (state.missions.M3.status !== 'PASSED') return { ok: false, reason: 'Selesaikan Misi 3 (S13) terlebih dahulu.' };
    if (!FLOWCHART_SLOT_IDS.includes(slotId)) return { ok: false, reason: 'Slot flowchart tidak dikenal.' };
    if (!isValidFlowchartOption(slotId, optionId)) return { ok: false, reason: 'Opsi flowchart tidak dikenal.' };
    state.coding.flowchartSlots[slotId] = optionId;
    state.coding.flowchartLastResult = null;
    state.missions.M4.flowchartValid = false;
    recomputeM4AutoScore();
    return { ok: true };
  }

  function runFlowchartTestSuite() {
    if (state.missions.M3.status !== 'PASSED') {
      return { valid: false, message: 'Selesaikan Misi 3 (S13) terlebih dahulu.', passedCount: 0, totalCount: 0 };
    }
    const res = validateStudentFlowchart(state.coding.flowchartSlots);
    state.coding.flowchartLastResult = res;
    state.missions.M4.flowchartValid = res.valid;
    recomputeM4AutoScore();
    addJournal(
      res.valid ? 'FLOWCHART_VALIDATED' : 'FLOWCHART_FAILED',
      res.message,
      ACTORS.STUDENT
    );
    return res;
  }

  function proceedToS15() {
    if (state.missions.M3.status !== 'PASSED' || !state.missions.M4.flowchartValid) return false;
    state.sceneId = SCENES.S15;
    addJournal('ENTER_S15_OOP', 'Flowchart S14 lulus; masuk S15 OOP Learning (3 Class Perangkat).', ACTORS.STUDENT);
    return true;
  }

  function setOopMapping(itemId, optionId) {
    if (state.missions.M3.status !== 'PASSED' || !state.missions.M4.flowchartValid) {
      return { ok: false, reason: 'Selesaikan S14 terlebih dahulu.' };
    }
    if (!OOP_MAPPING_IDS.includes(itemId)) return { ok: false, reason: 'Item pemetaan OOP tidak dikenal.' };
    if (!isValidOopOption(itemId, optionId)) return { ok: false, reason: 'Opsi pemetaan OOP tidak dikenal.' };
    state.coding.oopAnswers[itemId] = optionId;
    state.coding.oopLastResult = null;
    state.missions.M4.oopMappingValid = false;
    recomputeM4AutoScore();
    return { ok: true };
  }

  function validateOopStation() {
    if (state.missions.M3.status !== 'PASSED' || !state.missions.M4.flowchartValid) {
      return { valid: false, message: 'Selesaikan S14 terlebih dahulu.', passedCount: 0, totalCount: 0 };
    }
    const res = validateOopMapping(state.coding.oopAnswers);
    state.coding.oopLastResult = res;
    state.missions.M4.oopMappingValid = res.valid;
    recomputeM4AutoScore();
    addJournal(
      res.valid ? 'OOP_MAPPING_VALIDATED' : 'OOP_MAPPING_FAILED',
      res.message,
      ACTORS.STUDENT
    );
    return res;
  }

  function proceedToS16() {
    if (state.missions.M3.status !== 'PASSED' || !state.missions.M4.flowchartValid || !state.missions.M4.oopMappingValid) {
      return false;
    }
    state.sceneId = SCENES.S16;
    if (state.controller.mode === 'STUDENT_OOP_AUTO') {
      state.bedA.pump.on = false;
      syncDerivedFlowState();
    }
    addJournal('ENTER_S16_CODING', 'Pemetaan OOP S15 lulus; masuk S16 Coding Station (Sandbox Terisolasi).', ACTORS.STUDENT);
    return true;
  }

  function updateStudentCode(code) {
    const clean = String(code ?? '').slice(0, MAX_STUDENT_CODE_CHARS);
    if (clean === state.coding.studentCode) return { ok: true, changed: false };
    state.coding.studentCode = clean;
    invalidateCodeTestsOnEdit();
    return { ok: true, changed: true };
  }

  function resetStudentCode() {
    state.coding.studentCode = STARTER_CODE;
    state.coding.lastRun = null;
    invalidateCodeTestsOnEdit();
    addJournal('CODE_RESET_STARTER', 'Kode di S16 dikembalikan ke starter code awal.', ACTORS.STUDENT);
    return true;
  }

  function requestCodingHint() {
    if (state.coding.hintsUnlocked < CODING_HINTS.length) {
      state.coding.hintsUnlocked += 1;
    }
    const hint = CODING_HINTS[state.coding.hintsUnlocked - 1] || CODING_HINTS[CODING_HINTS.length - 1];
    addJournal('CODING_HINT_REQUESTED', `Siswa membuka ${hint.title}.`, ACTORS.STUDENT);
    return { unlockedCount: state.coding.hintsUnlocked, hint };
  }

  function recordStudentCodeRun(runResult) {
    if (!runResult || typeof runResult !== 'object') return { ok: false, reason: 'Hasil run tidak valid.' };
    state.coding.codeRevision += 1;
    const tests = Array.isArray(runResult.tests) ? runResult.tests : [];
    const passedSet = new Set(tests.filter((t) => t && t.passed === true).map((t) => t.id));

    const m4 = state.missions.M4;
    m4.t01To04Passed = ['T01', 'T02', 'T03', 'T04'].every((id) => passedSet.has(id));
    m4.t05To06Passed = ['T05', 'T06'].every((id) => passedSet.has(id));
    m4.t07Passed = passedSet.has('T07');
    m4.t08Passed = passedSet.has('T08');
    m4.t09Passed = passedSet.has('T09');
    m4.t10Passed = passedSet.has('T10');
    m4.allTestsPassed = Boolean(
      runResult.allPassed === true &&
        m4.t01To04Passed &&
        m4.t05To06Passed &&
        m4.t07Passed &&
        m4.t08Passed &&
        m4.t09Passed &&
        m4.t10Passed
    );

    const summary = {
      revision: state.coding.codeRevision,
      timeSec: clock.getNowSec(),
      passedCount: passedSet.size,
      totalCount: TEST_DEFINITIONS.length,
      allPassed: m4.allTestsPassed,
      passedIds: Array.from(passedSet),
      timedOut: Boolean(runResult.timedOut),
      errorType: runResult.errorType || null,
      friendlyError: runResult.friendlyError || null,
      elapsedMs: Number(runResult.elapsedMs || 0),
      defaultThresholds: runResult.defaultThresholds || null,
      logs: Array.isArray(runResult.logs) ? runResult.logs.slice(0, 64) : [],
      logsTruncated: Boolean(runResult.logsTruncated),
      tests: tests.map((t) => ({ id: t.id, title: t.title, passed: Boolean(t.passed), detail: String(t.detail || '') })),
    };

    state.coding.lastRun = summary;
    state.coding.revisionHistory.push({
      revision: summary.revision,
      timeSec: summary.timeSec,
      passedCount: summary.passedCount,
      totalCount: summary.totalCount,
      allPassed: summary.allPassed,
      errorType: summary.errorType,
      timedOut: summary.timedOut,
      elapsedMs: summary.elapsedMs,
    });
    if (state.coding.revisionHistory.length > 20) state.coding.revisionHistory.shift();

    state.tests.records.push({
      revision: summary.revision,
      passedCount: summary.passedCount,
      totalCount: summary.totalCount,
      allPassed: summary.allPassed,
      errorType: summary.errorType,
    });
    if (state.tests.records.length > 20) state.tests.records.shift();

    recomputeM4AutoScore();
    addJournal(
      summary.allPassed ? 'CODE_TESTS_PASSED' : summary.timedOut ? 'CODE_RUN_TIMEOUT' : 'CODE_TESTS_FAILED',
      summary.allPassed
        ? `Revisi #${summary.revision}: Seluruh 10/10 uji T01–T10 LULUS (${summary.elapsedMs} ms). Mode AUTO S17 kini terbuka!`
        : `Revisi #${summary.revision}: ${summary.passedCount}/10 uji lulus${summary.errorType ? ` (${summary.errorType})` : ''}.`,
      ACTORS.STUDENT
    );
    return { ok: true, summary };
  }

  function proceedToS17() {
    if (
      state.missions.M3.status !== 'PASSED' ||
      !state.missions.M4.allTestsPassed ||
      !state.missions.M4.flowchartValid ||
      !state.missions.M4.oopMappingValid
    ) {
      return false;
    }
    state.sceneId = SCENES.S17;
    state.bedA.pump.mode = 'VIRTUAL_DRIVER';
    syncDerivedFlowState();
    addJournal('ENTER_S17_INTEGRATION', '10/10 uji T01–T10 lulus; masuk S17 System Integration (Mode AUTO).', ACTORS.STUDENT);
    return true;
  }

  function activateAutoMode() {
    const m4 = state.missions.M4;
    if (
      state.sceneId !== SCENES.S17 ||
      !m4.allTestsPassed ||
      !m4.flowchartValid ||
      !m4.oopMappingValid ||
      !state.wiring.valid ||
      !state.calibration.valid
    ) {
      return {
        ok: false,
        reason: 'Mode AUTO hanya dapat diaktifkan di S17 setelah S14, S15, 10/10 uji T01–T10, wiring, dan kalibrasi sah.',
      };
    }
    state.controller.installed = true;
    state.controller.mode = 'STUDENT_OOP_AUTO';
    state.bedA.pump.mode = 'VIRTUAL_DRIVER';
    state.worldState = 3; // World State 3 — Automated
    m4.autoModeActivated = true;
    syncDerivedFlowState();
    addJournal(
      'AUTO_MODE_ACTIVATED',
      'Mode AUTO (Program OOP Siswa) aktif pada ESP32 virtual Bed A — World State meningkat ke State 3 (Automated).',
      ACTORS.STUDENT
    );
    return { ok: true, worldState: state.worldState };
  }

  function deactivateAutoMode() {
    state.controller.mode = 'NONE';
    state.controller.installed = false;
    state.bedA.pump.on = false;
    state.bedA.pump.source = ACTORS.STUDENT;
    if (state.worldState === 3) state.worldState = 2;
    syncDerivedFlowState();
    addJournal('AUTO_MODE_DEACTIVATED', 'Mode AUTO dinonaktifkan oleh siswa; pompa dimatikan.', ACTORS.STUDENT);
    return true;
  }

  function prepareDryConditionS17() {
    if (state.sceneId !== SCENES.S17) return false;
    state.bedA.pump.on = false;
    state.bedA.moistureIndex = 26;
    state.bedA.visual = classifySoilVisual(26, params);
    if (state.tank.levelPct < 60) state.tank.levelPct = 90;
    syncDerivedFlowState();
    addJournal(
      'S17_PREPARE_DRY_MEDIA',
      'Kondisi Bed A disiapkan kering (26%) untuk menguji respons otomatis program siswa.',
      ACTORS.STUDENT
    );
    return true;
  }

  /**
   * Applies the ACTUAL pump command returned by the student's isolated OOP code in S17.
   * Engine safety layer (tank empty / wiring fault / paused clock) remains strictly separate
   * in `deriveWaterFlowState()` — NEVER silently overrides student logic to fake success!
   */
  function applyStudentAutoDecision({
    ok = true,
    desiredPumpOn = false,
    moisturePct = null,
    sensorValid = true,
    effectiveLow = null,
    effectiveHigh = null,
    elapsedMs = 0,
    timedOut = false,
    error = null,
  }) {
    if (state.controller.mode !== 'STUDENT_OOP_AUTO' || (state.sceneId !== SCENES.S17 && !M5_SCENES.has(state.sceneId))) {
      return { ok: false, reason: 'Mode AUTO belum aktif di S17–S22.' };
    }
    const prevPumpOn = state.bedA.pump.on;
    let appliedPumpOn = ok && !timedOut && !error ? Boolean(desiredPumpOn) : false;

    // CP07 Fault Latch hard safety gate: while faultLatched === true, pump MUST stay OFF even if sensor is restored!
    if (state.faults.faultLatched) {
      appliedPumpOn = false;
      if (state.sceneId === SCENES.S21 && !state.faults.sensorFaultActive && state.faults.sensorRestoredAtSec !== null) {
        state.missions.M5.faultLatchHoldObserved = true;
      }
    }

    if (appliedPumpOn && !prevPumpOn) {
      state.bedA.irrigation.pumpCycles += 1;
    }
    state.bedA.pump.on = appliedPumpOn;
    state.bedA.pump.mode = 'VIRTUAL_DRIVER';
    state.bedA.pump.source = ACTORS.STUDENT;
    const flow = syncDerivedFlowState();

    // CP07 S19: Credit local AUTO survival during active MQTT network outage!
    if (state.sceneId === SCENES.S19 && state.faults.networkFaultActive && ok && !timedOut && !error) {
      state.missions.M5.localControlDuringNetFault = true;
      addJournal(
        'LOCAL_AUTO_DURING_NET_FAULT',
        `Kontrol lokal tetap berjalan saat MQTT offline: kelembapan ${moisturePct ?? '-'}% → Pompa ${appliedPumpOn ? 'ON' : 'OFF'}.`,
        ACTORS.STUDENT
      );
      recomputeM5AutoScore();
    }

    state.coding.autoEvaluationsCount += 1;
    if (ok && !timedOut && !error) {
      if (appliedPumpOn) {
        state.coding.autoObservedPumpOn = true;
      }
      if (
        typeof effectiveLow === 'number' &&
        typeof effectiveHigh === 'number' &&
        typeof moisturePct === 'number' &&
        moisturePct >= effectiveLow &&
        moisturePct <= effectiveHigh &&
        appliedPumpOn === prevPumpOn
      ) {
        state.coding.autoObservedBandHold = true;
      }
      if (state.coding.autoObservedPumpOn && !appliedPumpOn) {
        state.coding.autoObservedPumpOffAfterOn = true;
      }
    }

    state.coding.lastAutoDecision = {
      timeSec: clock.getNowSec(),
      moisturePct: typeof moisturePct === 'number' ? Number(moisturePct.toFixed(1)) : null,
      sensorValid: Boolean(sensorValid),
      prevPumpOn,
      desiredPumpOn: appliedPumpOn,
      flowReason: flow.reason,
      effectiveLow: typeof effectiveLow === 'number' ? effectiveLow : null,
      effectiveHigh: typeof effectiveHigh === 'number' ? effectiveHigh : null,
      elapsedMs: Number(elapsedMs || 0),
      error: error || (timedOut ? 'Timeout sandbox pada siklus AUTO.' : null),
    };

    if (
      state.coding.autoObservedPumpOn &&
      state.coding.autoObservedPumpOffAfterOn &&
      state.coding.autoEvaluationsCount >= 2
    ) {
      state.missions.M4.autoControlVerified = true;
    }
    recomputeM4AutoScore();

    if (appliedPumpOn !== prevPumpOn || error || timedOut) {
      addJournal(
        error || timedOut ? 'AUTO_TICK_ERROR' : appliedPumpOn ? 'AUTO_PUMP_ON' : 'AUTO_PUMP_OFF',
        error || timedOut
          ? `[AUTO Sandbox Error] ${error || 'Timeout'} → fail-safe Pompa OFF.`
          : `[Program Siswa AUTO] Kelembapan ${moisturePct ?? '-'}% (batas ${effectiveLow ?? '?'}–${effectiveHigh ?? '?'}%) → Pompa ${appliedPumpOn ? 'ON' : 'OFF'} (flow: ${flow.reason}).`,
        ACTORS.STUDENT
      );
    }

    return { ok: true, appliedPumpOn, flow, decision: state.coding.lastAutoDecision };
  }

  function completeMission4AutomationReport() {
    const m4 = state.missions.M4;
    const ready =
      m4.flowchartValid &&
      m4.oopMappingValid &&
      m4.allTestsPassed &&
      m4.autoModeActivated &&
      m4.autoControlVerified &&
      state.controller.mode === 'STUDENT_OOP_AUTO' &&
      state.worldState === 3;

    if (!ready) {
      const reasons = [
        ...(!m4.autoModeActivated || state.controller.mode !== 'STUDENT_OOP_AUTO'
          ? ['Aktifkan Mode AUTO terlebih dahulu pada S17.']
          : []),
        ...(!state.coding.autoObservedPumpOn
          ? ['Program siswa belum terbukti menyalakan pompa (ON) saat media kering. Coba siapkan media kering lalu jalankan siklus AUTO.']
          : []),
        ...(!state.coding.autoObservedPumpOffAfterOn
          ? ['Program siswa belum terbukti mematikan pompa (OFF) setelah kelembapan melampaui ambang atas. Majukan waktu simulasi agar air menyiram hingga pompa mati otomatis.']
          : []),
      ];
      return { ok: false, reason: reasons[0] || 'Syarat kelulusan Misi 4 belum lengkap.', reasons };
    }

    m4.reportGenerated = true;
    m4.status = 'PASSED';
    // CP07 Misi 5 now unlocked (Owner approved 2026-12-14); M6 (CP11-CP15) remains strictly LOCKED!
    if (state.missions.M5.status === 'LOCKED') {
      state.missions.M5.status = 'AVAILABLE';
    }
    state.missions.M6.status = 'LOCKED';
    recomputeM4AutoScore();

    state.journal.automationReport = {
      studentIdentity: state.journal.studentIdentity,
      completedAtSec: clock.getNowSec(),
      autoScoreM4: `${state.assessment.autoScoreM4}/${state.assessment.autoMaxM4}`,
      worldState: state.worldState,
      controllerMode: state.controller.mode,
      codeRevision: state.coding.codeRevision,
      testsPassed: `${state.coding.lastRun?.passedCount || 10}/${TEST_DEFINITIONS.length}`,
      effectiveThresholds: state.coding.lastAutoDecision
        ? {
            low: state.coding.lastAutoDecision.effectiveLow,
            high: state.coding.lastAutoDecision.effectiveHigh,
          }
        : state.coding.lastRun?.defaultThresholds || null,
      autoEvaluationsCount: state.coding.autoEvaluationsCount,
      autoObservedPumpOn: state.coding.autoObservedPumpOn,
      autoObservedPumpOffAfterOn: state.coding.autoObservedPumpOffAfterOn,
      autoObservedBandHold: state.coding.autoObservedBandHold,
      simulationBoundaryNotice:
        'Catatan: Pengendali otomatis dijalankan oleh kode OOP siswa di sandbox terisolasi; batas keamanan fisik tangki/wiring tetap terpisah di engine.',
    };

    addJournal(
      'AUTOMATION_REPORT_GENERATED',
      `Automation & OOP Report Misi 4 selesai (${state.assessment.autoScoreM4}/${state.assessment.autoMaxM4}) — World State 3 (Automated). Misi 5 (Fault & Debugging) kini terbuka.`,
      ACTORS.STUDENT
    );
    return { ok: true, report: state.journal.automationReport };
  }

  // ===========================================================================
  // CP07 — MISI 5: FAULT, DEBUGGING & COMMISSIONING (S18 - S22, 20 Poin, State 4)
  // ===========================================================================

  function proceedToS18() {
    if (state.missions.M4.status !== 'PASSED') return false;
    state.sceneId = SCENES.S18;
    if (state.missions.M5.status === 'LOCKED' || state.missions.M5.status === 'AVAILABLE') {
      state.missions.M5.status = 'IN_PROGRESS';
    }
    if (state.controller.mode !== 'STUDENT_OOP_AUTO') {
      state.controller.installed = true;
      state.controller.mode = 'STUDENT_OOP_AUTO';
    }
    if (state.worldState < 3) state.worldState = 3;
    // Capture fresh valid sample timestamp cleanly on S18 entry
    evaluateFaultTick(clock.getNowSec());
    addJournal('ENTER_S18_NORMAL_OP', 'Masuk S18 Normal Operation: Rekam baseline operasi otomatis & uji kestabilan fluktuasi.', ACTORS.STUDENT);
    return true;
  }

  function recordNormalOperationBaselineS18() {
    if (state.sceneId !== SCENES.S18) return { ok: false, reason: 'Hanya tersedia pada S18.' };
    const reading = getVirtualSensorReading();
    if (!reading.signalValid || reading.calibratedPct === null) {
      return { ok: false, reason: 'Sensor harus valid untuk mencatat baseline operasi normal.' };
    }
    const baseline = {
      capturedAtSec: clock.getNowSec(),
      moisturePct: Number(reading.calibratedPct.toFixed(1)),
      pumpOn: Boolean(state.bedA.pump.on),
      tankLevelPct: Number(state.tank.levelPct.toFixed(1)),
      waterUsedLiters: Number(state.bedA.irrigation.totalWaterLiters.toFixed(2)),
      telemetrySequence: state.telemetry.sequence,
      networkConnected: Boolean(state.network.connected && state.broker.connected),
    };
    state.faults.normalBaseline = baseline;
    state.missions.M5.normalBaselineRecorded = true;
    addJournal(
      'S18_BASELINE_RECORDED',
      `Baseline operasi normal dicatat: kelembapan ${baseline.moisturePct}%, pompa ${baseline.pumpOn ? 'ON' : 'OFF'}, tangki ${baseline.tankLevelPct}%, MQTT seq #${baseline.telemetrySequence}.`,
      ACTORS.STUDENT
    );
    return { ok: true, baseline };
  }

  function recordFluctuationComparisonS18(flucResult) {
    if (state.sceneId !== SCENES.S18) return { ok: false, reason: 'Hanya tersedia pada S18.' };
    if (!flucResult || !flucResult.ok || !flucResult.single || !flucResult.dual) {
      return { ok: false, reason: flucResult?.reason || 'Hasil simulasi fluktuasi tidak valid.' };
    }
    state.missions.M5.fluctuationResult = {
      values: [...flucResult.values],
      singleTransitions: flucResult.single.transitions,
      singleStates: [...flucResult.single.states],
      dualTransitions: flucResult.dual.transitions,
      dualStates: [...flucResult.dual.states],
      fewerTransitions: Boolean(flucResult.fewerTransitions),
    };
    state.missions.M5.fluctuationCompared = Boolean(flucResult.fewerTransitions);
    addJournal(
      'S18_FLUCTUATION_COMPARED',
      `Uji fluktuasi [${flucResult.values.join(', ')}]: 1 ambang = ${flucResult.single.transitions} transisi pompa vs Histeresis program siswa = ${flucResult.dual.transitions} transisi.`,
      ACTORS.STUDENT
    );
    return { ok: state.missions.M5.fluctuationCompared, result: state.missions.M5.fluctuationResult };
  }

  function submitFluctuationAnalysisS18(selectedIds) {
    if (state.sceneId !== SCENES.S18) return { ok: false, reason: 'Hanya tersedia pada S18.' };
    const clean = Array.isArray(selectedIds) ? [...new Set(selectedIds.filter((id) => VALID_FLUCTUATION_IDS.has(id)))] : [];
    state.missions.M5.selectedFluctuationIds = clean;
    const check = validateFluctuationAnalysis(clean);
    state.missions.M5.fluctuationAnalysisValid = check.valid;
    if (check.valid) {
      addJournal('S18_FLUCTUATION_ANALYSIS_PASSED', 'Analisis perbandingan kendali 1 ambang vs histeresis terverifikasi.', ACTORS.STUDENT);
    }
    recomputeM5AutoScore();
    return { ok: check.valid, reason: check.reason };
  }

  function proceedToS19() {
    const m5 = state.missions.M5;
    if (!m5.normalBaselineRecorded || !m5.fluctuationCompared || !m5.fluctuationAnalysisValid) return false;
    state.sceneId = SCENES.S19;
    addJournal('ENTER_S19_NETWORK_FAULT', 'Masuk S19 Network Failure: Uji ketahanan kontrol lokal & deteksi dashboard stale > 6 detik.', ACTORS.STUDENT);
    return true;
  }

  function injectNetworkFaultS19() {
    if (state.sceneId !== SCENES.S19) return { ok: false, reason: 'Hanya tersedia pada S19.' };
    // Ensure fresh packet exists right before outage so stale timer starts cleanly from last broker message
    publishTelemetryIfDue(clock.getNowSec());
    state.faults.networkFaultActive = true;
    state.faults.networkFaultStartedAtSec = clock.getNowSec();
    state.faults.networkRecoveredAtSec = null;
    state.network.connected = false;
    state.broker.connected = false;
    broker.disconnect('esp32-bed-a');
    state.missions.M5.networkFaultTested = true;
    addJournal(
      'FAULT_NETWORK_INJECTED',
      'Gangguan jaringan diinjeksi: koneksi MQTT terputus. Kontrol lokal Bed A tetap aktif; amati dashboard menjadi STALE (> 6 detik).',
      ACTORS.STUDENT
    );
    return { ok: true, startedAtSec: state.faults.networkFaultStartedAtSec };
  }

  function prepareDryMediaS19() {
    if (state.sceneId !== SCENES.S19) return false;
    state.bedA.pump.on = false;
    state.bedA.moistureIndex = 25;
    state.bedA.visual = classifySoilVisual(25, params);
    if (state.tank.levelPct < 55) state.tank.levelPct = 88;
    syncDerivedFlowState();
    return true;
  }

  function recoverNetworkFaultS19() {
    if (state.sceneId !== SCENES.S19) return { ok: false, reason: 'Hanya tersedia pada S19.' };
    if (!state.faults.networkFaultActive) return { ok: false, reason: 'Jaringan sedang tidak dalam kondisi gangguan.' };
    state.faults.networkFaultActive = false;
    state.faults.networkRecoveredAtSec = clock.getNowSec();
    state.network.connected = true;
    state.broker.connected = true;
    broker.connect('esp32-bed-a', {
      network: state.network.networkName || VALID_VIRTUAL_NETWORK,
      brokerUrl: state.network.brokerUrl || VALID_BROKER_URL,
    });
    addJournal(
      'FAULT_NETWORK_RECONNECT_TRIGGERED',
      'Koneksi MQTT dipulihkan — majukan waktu simulasi (>= 2–4 detik) untuk memverifikasi telemetri segar kembali diterima dashboard.',
      ACTORS.STUDENT
    );
    return { ok: true, recoveredAtSec: state.faults.networkRecoveredAtSec };
  }

  function proceedToS20() {
    const m5 = state.missions.M5;
    if (!m5.networkFaultTested || !m5.localControlDuringNetFault || !m5.dashboardStaleObserved || !m5.networkRecovered) {
      return false;
    }
    state.sceneId = SCENES.S20;
    // Snapshot student's S16 code before debugging patches so S21 can compute authentic v1 -> v2 diff
    if (!m5.codeBeforePatchS16) {
      m5.codeBeforePatchS16 = state.coding.studentCode;
    }
    addJournal('ENTER_S20_SENSOR_FAULT', 'Masuk S20 Sensor Failure: Uji startup protection & hentikan sampel sensor saat pompa ON.', ACTORS.STUDENT);
    return true;
  }

  function verifyStartupProtectionS20(f01Passed) {
    if (state.sceneId !== SCENES.S20) return { ok: false, reason: 'Hanya tersedia pada S20.' };
    if (!f01Passed) {
      addJournal('S20_STARTUP_FAILED', 'Uji startup protection gagal: pompa menyala sebelum sampel valid pertama diterima.', ACTORS.STUDENT);
      return { ok: false, reason: 'Program gagal startup protection — pompa harus tetap OFF sebelum sampel valid pertama.' };
    }
    state.missions.M5.startupProtectionObserved = true;
    recomputeM5AutoScore();
    addJournal('S20_STARTUP_PROTECTION_VERIFIED', 'Uji startup protection lulus: sebelum sampel valid pertama (sampledAt === null), pompa tetap OFF.', ACTORS.STUDENT);
    return { ok: true };
  }

  function injectSensorFaultS20() {
    if (state.sceneId !== SCENES.S20) return { ok: false, reason: 'Hanya tersedia pada S20.' };
    // Set Bed A dry with pump ON so timeout hazard is directly observable
    state.bedA.moistureIndex = 26;
    state.bedA.visual = classifySoilVisual(26, params);
    if (state.tank.levelPct < 55) state.tank.levelPct = 88;
    const nowSec = clock.getNowSec();
    const reading = getVirtualSensorReading();
    state.faults.lastValidSampleSec = nowSec;
    state.faults.lastValidMoisturePct = reading.calibratedPct ?? 26;
    state.faults.sensorAgeSec = 0;
    state.faults.sensorTimeoutTriggered = false;
    state.faults.sensorTimeoutAtSec = null;
    state.faults.faultLatched = false;
    state.faults.faultLatchReason = null;
    state.bedA.pump.on = true;
    state.bedA.pump.mode = 'VIRTUAL_DRIVER';
    state.bedA.pump.source = ACTORS.STUDENT;
    state.faults.sensorFaultActive = true;
    state.faults.sensorFaultStartedAtSec = nowSec;
    syncDerivedFlowState();
    addJournal(
      'FAULT_SENSOR_INJECTED',
      `Gangguan sensor diinjeksi saat pompa ON (sampel valid terakhir t=${nowSec}s). Majukan waktu hingga >= ${SENSOR_TIMEOUT_SEC} detik untuk mengamati SENSOR_TIMEOUT.`,
      ACTORS.STUDENT
    );
    return { ok: true, startedAtSec: nowSec };
  }

  function recordSensorTimeoutProbeS20(probeResult) {
    if (state.sceneId !== SCENES.S20) return { ok: false };
    if (!state.faults.sensorTimeoutTriggered) {
      return { ok: false, reason: 'Majukan waktu simulasi hingga umur sampel >= 10 detik terlebih dahulu.' };
    }
    state.missions.M5.sensorTimeoutObserved = true;
    state.missions.M5.sensorBaselineFailedObserved = Boolean(!probeResult?.passedTimeoutRule);
    addJournal(
      'S20_TIMEOUT_FAILED',
      probeResult?.passedTimeoutRule
        ? 'Program siswa sudah memiliki proteksi timeout; dibandingkan dengan baseline tanpa timeout (yang tetap ON pada t=10s) sebelum verifikasi patch S21.'
        : 'FAILED: Program v1 belum menangani timeout sensor 10 detik & fault latch (pada t=10s pompa versi v1 masih ingin ON). Lanjut ke S21 Debugging Station.',
      ACTORS.STUDENT
    );
    recomputeM5AutoScore();
    return { ok: true, passedAlready: Boolean(probeResult?.passedTimeoutRule) };
  }

  function proceedToS21() {
    const m5 = state.missions.M5;
    if (!m5.startupProtectionObserved || !m5.sensorTimeoutObserved) return false;
    state.sceneId = SCENES.S21;
    if (!m5.codeBeforePatchS16) {
      m5.codeBeforePatchS16 = state.coding.studentCode;
    }
    addJournal('ENTER_S21_DEBUGGING', 'Masuk S21 Debugging Station: Lakukan DIAGNOSIS -> REVISION -> RETEST -> PASSED & uji fault latch.', ACTORS.STUDENT);
    return true;
  }

  function setDiagnosisAnswerS21(itemId, optionId) {
    if (state.sceneId !== SCENES.S21 || state.missions.M4.status !== 'PASSED') return false;
    if (!DEBUGGING_DIAGNOSIS_IDS.includes(itemId)) return false;
    if (optionId !== null && !VALID_DIAGNOSIS_OPT_MAP.get(itemId)?.has(optionId)) return false;
    state.missions.M5.diagnosisAnswers[itemId] = optionId;
    state.missions.M5.diagnosisValid = false;
    recomputeM5AutoScore();
    return true;
  }

  function validateDebuggingDiagnosisS21() {
    if (state.sceneId !== SCENES.S21 || state.missions.M4.status !== 'PASSED') {
      return { valid: false, passedCount: 0, totalCount: DEBUGGING_DIAGNOSIS_ITEMS.length, results: [] };
    }
    const check = validateDebuggingDiagnosis(state.missions.M5.diagnosisAnswers);
    state.missions.M5.diagnosisValid = check.valid;
    if (check.valid) {
      addJournal(
        'S21_DIAGNOSIS_VERIFIED',
        `DIAGNOSIS: Seluruh ${check.totalCount}/${check.totalCount} akar masalah (timeout 10 detik, startup protection, & fault latch) teridentifikasi tepat.`,
        ACTORS.STUDENT
      );
    }
    recomputeM5AutoScore();
    return check;
  }

  function savePatchedCodeAndRecordRetestS21({ code, tSuiteResult, fSuiteResult }) {
    if (state.sceneId !== SCENES.S21 || state.missions.M4.status !== 'PASSED') {
      return { ok: false, reason: 'Hanya tersedia pada S21.' };
    }
    const m5 = state.missions.M5;
    if (!m5.diagnosisValid) {
      return { ok: false, reason: 'Selesaikan langkah DIAGNOSIS terlebih dahulu sebelum menyimpan revisi patch S21.' };
    }
    const cleanCode = String(code || '').slice(0, MAX_STUDENT_CODE_CHARS);
    state.coding.studentCode = cleanCode;
    state.coding.codeRevision += 1;

    const beforeCode = m5.codeBeforePatchS16 || STARTER_CODE;
    const diff = computeCodeRevisionDiff(beforeCode, cleanCode);
    m5.codeDiffSummary = diff;

    // Record code revision (allow genuine diff OR pre-patched student code that passes F01-F06)
    const fMap = new Map((fSuiteResult?.results || []).map((r) => [r.id, r.passed]));
    const f01To04Ok = Boolean(fMap.get('F01') && fMap.get('F02') && fMap.get('F03') && fMap.get('F04'));
    const fAllOk = Boolean(fSuiteResult?.allPassed);
    const tAllOk = Boolean(tSuiteResult?.allPassed);

    m5.faultLastRun = {
      revision: state.coding.codeRevision,
      passedCount: fSuiteResult?.passedCount || 0,
      totalCount: fSuiteResult?.totalCount || FAULT_TEST_DEFINITIONS.length,
      allPassed: fAllOk,
      tSuiteAllPassed: tAllOk,
      elapsedMs: Number(fSuiteResult?.elapsedMs || 0),
      friendlyError: fSuiteResult?.friendlyError || tSuiteResult?.friendlyError || null,
      results: (fSuiteResult?.results || []).map((r) => ({ id: r.id, title: r.title, passed: Boolean(r.passed), detail: r.detail })),
    };

    if (diff.changed || fAllOk) {
      m5.codeRevisionRecorded = true;
      addJournal(
        'S21_CODE_REVISION_SAVED',
        `REVISION v${state.coding.codeRevision}: +${diff.addedCount}/-${diff.removedCount} baris perubahan kode disimpan untuk retest.`,
        ACTORS.STUDENT
      );
    }

    if (f01To04Ok) {
      m5.faultTestsF01ToF04Passed = true;
    }

    if (fAllOk && tAllOk) {
      m5.faultTestsPassed = true;
      state.missions.M4.allTestsPassed = true;
      addJournal(
        'S21_RETEST_PASSED',
        `RETEST → PASSED: Kode revisi v${state.coding.codeRevision} lulus 6/6 uji keandalan F01–F06 & 10/10 regresi T01–T10!`,
        ACTORS.STUDENT
      );
    } else {
      m5.faultTestsPassed = false;
      addJournal(
        'S21_RETEST_FAILED',
        `RETEST: F01–F06 ${fSuiteResult?.passedCount || 0}/6, T01–T10 ${tSuiteResult?.passedCount || 0}/10. Perbaiki kode lalu uji ulang.`,
        ACTORS.STUDENT
      );
    }

    state.coding.revisionHistory.push({
      revision: state.coding.codeRevision,
      timeSec: clock.getNowSec(),
      passedCount: tSuiteResult?.passedCount || 0,
      totalCount: TEST_DEFINITIONS.length,
      faultPassedCount: fSuiteResult?.passedCount || 0,
      faultTotalCount: FAULT_TEST_DEFINITIONS.length,
      allPassed: fAllOk && tAllOk,
    });
    if (state.coding.revisionHistory.length > 20) state.coding.revisionHistory.shift();

    recomputeM5AutoScore();
    return { ok: fAllOk && tAllOk, diff, faultLastRun: m5.faultLastRun };
  }

  function restoreSensorS21() {
    if (state.sceneId !== SCENES.S21) return { ok: false, reason: 'Hanya tersedia pada S21.' };
    if (!state.missions.M5.faultTestsPassed) {
      return { ok: false, reason: 'Pastikan patch kode lulus 6/6 F01–F06 dan 10/10 T01–T10 sebelum menyambungkan kembali sensor.' };
    }
    state.faults.sensorFaultActive = false;
    state.faults.sensorRestoredAtSec = clock.getNowSec();
    // Ensure dry media so student clearly sees pump STAYS OFF despite dry valid reading while faultLatched === true!
    state.bedA.moistureIndex = 26;
    state.bedA.visual = classifySoilVisual(26, params);
    const reading = getVirtualSensorReading();
    state.faults.lastValidSampleSec = clock.getNowSec();
    state.faults.lastValidMoisturePct = reading.calibratedPct ?? 26;
    state.faults.sensorAgeSec = 0;
    // CRITICAL POLICY: faultLatched REMAINS true & pump REMAINS OFF until explicit confirmFaultRecoveryS21!
    state.bedA.pump.on = false;
    syncDerivedFlowState();
    state.missions.M5.faultLatchHoldObserved = true;
    addJournal(
      'S21_SENSOR_RESTORED_STILL_LATCHED',
      `Sensor tersambung kembali (sampel valid ${reading.calibratedPct ?? 26}%), namun pompa tetap TERKUNCI OFF (Fault Latch aktif) hingga dikonfirmasi siswa.`,
      ACTORS.STUDENT
    );
    recomputeM5AutoScore();
    return { ok: true, faultLatched: state.faults.faultLatched, pumpOn: state.bedA.pump.on };
  }

  function confirmFaultRecoveryS21() {
    if (state.sceneId !== SCENES.S21) return { ok: false, reason: 'Hanya tersedia pada S21.' };
    if (!state.missions.M5.faultTestsPassed) {
      return { ok: false, reason: 'Patch kode F01–F06 & T01–T10 harus lulus terlebih dahulu.' };
    }
    if (state.faults.sensorFaultActive) {
      return { ok: false, reason: 'Sambungkan kembali sensor terlebih dahulu sebelum mengonfirmasi pemulihan.' };
    }
    const reading = getVirtualSensorReading();
    if (!reading.signalValid || reading.calibratedPct === null) {
      return { ok: false, reason: 'Sensor belum memberikan sampel valid — pemulihan ditolak (fault tetap terkunci).' };
    }
    state.faults.faultLatched = false;
    state.faults.faultLatchReason = null;
    state.faults.sensorTimeoutTriggered = false;
    state.faults.latchConfirmedAtSec = clock.getNowSec();
    state.missions.M5.faultLatchHoldObserved = true;
    state.missions.M5.faultRecoveryConfirmed = true;
    addJournal(
      'S21_FAULT_LATCH_CONFIRMED_RECOVERED',
      'Operator mengonfirmasi pemulihan setelah sensor kembali valid: Fault Latch dibuka dan pengendali otomatis siap beroperasi normal.',
      ACTORS.STUDENT
    );
    recomputeM5AutoScore();
    return { ok: true, faultLatched: false };
  }

  function proceedToS22() {
    const m5 = state.missions.M5;
    if (!m5.diagnosisValid || !m5.codeRevisionRecorded || !m5.faultTestsPassed || !m5.faultLatchHoldObserved || !m5.faultRecoveryConfirmed) {
      return false;
    }
    state.sceneId = SCENES.S22;
    addJournal('ENTER_S22_COMMISSIONING', 'Masuk S22 Final Commissioning: Verifikasi 12 indikator keandalan sistem aktual.', ACTORS.STUDENT);
    return true;
  }

  function getCommissioningChecklistS22() {
    return evaluateFinalCommissioningChecklist(state);
  }

  function completeFinalCommissioningS22() {
    if (state.sceneId !== SCENES.S22) return { ok: false, reason: 'Hanya tersedia pada S22.' };
    const check = evaluateFinalCommissioningChecklist(state);
    if (!check.allPassed) {
      const firstFail = check.items.find((i) => !i.ok);
      return {
        ok: false,
        reason: `Syarat commissioning belum lengkap (${check.passedCount}/${check.totalCount}): ${firstFail?.label || ''}`,
        checklist: check,
      };
    }

    const m5 = state.missions.M5;
    m5.commissioningPassed = true;
    m5.reportGenerated = true;
    m5.status = 'PASSED';
    state.worldState = 4; // World State 4 — Reliable Smart Greenhouse!
    // CP08-CP15 (M6 Evaluation & Expansion) remain strictly LOCKED at Gate CP07!
    state.missions.M6.status = 'LOCKED';
    recomputeM5AutoScore();

    state.journal.debuggingReport = {
      studentIdentity: state.journal.studentIdentity,
      completedAtSec: clock.getNowSec(),
      autoScoreM5: `${state.assessment.autoScoreM5}/${state.assessment.autoMaxM5}`,
      normalBaseline: state.faults.normalBaseline,
      fluctuationComparison: m5.fluctuationResult,
      networkFaultProof: {
        localAutoSurvived: m5.localControlDuringNetFault,
        dashboardStaleThresholdSec: DASHBOARD_STALE_AFTER_SEC,
        dashboardStaleObserved: m5.dashboardStaleObserved,
        recovered: m5.networkRecovered,
      },
      sensorFaultProof: {
        startupProtectionVerified: m5.startupProtectionObserved,
        timeoutThresholdSec: SENSOR_TIMEOUT_SEC,
        timeoutObservedAtSec: state.faults.sensorTimeoutAtSec,
        codeRevision: state.coding.codeRevision,
        codeDiff: m5.codeDiffSummary,
        faultSuitePassed: `${m5.faultLastRun?.passedCount || 6}/${FAULT_TEST_DEFINITIONS.length}`,
        faultLatchHeldAndConfirmed: m5.faultLatchHoldObserved && m5.faultRecoveryConfirmed,
      },
    };

    state.journal.commissioningCertificate = {
      certificateType: 'INTERNAL_SIMULATION_ONLY',
      studentIdentity: state.journal.studentIdentity,
      issuedAtSec: clock.getNowSec(),
      worldState: 4,
      worldStateLabel: 'State 4 — Reliable Smart Greenhouse',
      checklistSummary: `${check.passedCount}/${check.totalCount} Lulus`,
      totalScoreM1ToM5: `${state.assessment.autoScoreM1 + state.assessment.autoScoreM2 + state.assessment.autoScoreM3 + state.assessment.autoScoreM4 + state.assessment.autoScoreM5}/95`,
      disclaimer:
        'Sertifikat internal ini hanya menyatakan sistem simulasi virtual lulus pengujian Lab Maya, bukan sertifikasi kelayakan instalasi listrik atau perangkat IoT fisik.',
    };

    addJournal(
      'FINAL_COMMISSIONING_PASSED',
      `Final Commissioning S22 LULUS (${check.passedCount}/${check.totalCount}, Skor Misi 5: ${state.assessment.autoScoreM5}/20) — World State 4 (Reliable Smart Greenhouse). Misi 6 tetap terkunci menunggu persetujuan tahap evaluasi akhir.`,
      ACTORS.STUDENT
    );

    return {
      ok: true,
      checklist: check,
      debuggingReport: state.journal.debuggingReport,
      certificate: state.journal.commissioningCertificate,
    };
  }

  /**
   * Student-facing media status:
   * - State 0 (S00-S07): strictly hides numeric moistureIndex (`moistureNumber === null`).
   * - State 1+ (S08-S13): exposes raw ADC only when wired & powered, and `moistureNumber` ONLY after valid calibration!
   */
  function getStudentVisibleBedAStatus() {
    const sensorReading = state.bedA.sensor.installed ? getVirtualSensorReading() : null;
    return {
      hasDigitalSensor: Boolean(state.bedA.sensor.installed),
      moistureNumber: sensorReading ? sensorReading.calibratedPct : null,
      sensorReading,
      visual: state.bedA.visual,
      pumpOn: state.bedA.pump.on,
      pumpMode: state.bedA.pump.mode,
      isFlowing: state.bedA.irrigation.isFlowing,
      flowReason: state.bedA.irrigation.flowReason,
      tankLevelPct: Math.round(state.tank.levelPct),
    };
  }

  function exportSnapshot() {
    const copy = JSON.parse(JSON.stringify(state));
    copy.schemaVersion = SNAPSHOT_SCHEMA_VERSION;
    return copy;
  }

  /**
   * Strict allowlisted snapshot restoration (CP03-R1 GHS-SUP-003 + CP04 v4 + CP05 v5).
   * Rejects invalid types, inconsistent evidence, forged progression/scores, or old schema versions
   * WITHOUT mutating live store state.
   */
  function restoreSnapshot(snap) {
    const check = validateSnapshotSchema(snap);
    if (!check.ok) return false;

    const fresh = buildInitialState();
    fresh.worldState = snap.worldState;
    fresh.sceneId = snap.sceneId;
    fresh.s03Phase = snap.s03Phase === S03_PHASES.ENTERING ? S03_PHASES.EXPLORE : snap.s03Phase;
    fresh.renderMode = snap.renderMode;
    fresh.reducedMotion = snap.reducedMotion;
    fresh.muted = snap.muted;
    fresh.entryCount = snap.entryCount;
    fresh.entryElapsedMs = isStrictNum(snap.entryElapsedMs) && snap.entryElapsedMs >= 0 ? snap.entryElapsedMs : 0;
    fresh.actualEntryMs = isStrictNum(snap.actualEntryMs) && snap.actualEntryMs >= 0 ? snap.actualEntryMs : 0;
    fresh.learning = {
      materiPage: snap.learning.materiPage,
      materiVisited: [...snap.learning.materiVisited].sort((a, b) => a - b),
      materiCompleted: snap.learning.materiCompleted,
      subtitleVisible: snap.learning.subtitleVisible,
    };

    fresh.tank.levelPct = snap.tank.levelPct;
    fresh.bedA.moistureIndex = snap.bedA.moistureIndex;
    fresh.bedA.visual = classifySoilVisual(snap.bedA.moistureIndex, params);
    fresh.bedA.soilInspected = snap.bedA.soilInspected;
    fresh.bedA.pump.on = snap.bedA.pump.on;
    fresh.bedA.pump.mode = snap.bedA.pump.mode;
    fresh.bedA.pump.source = snap.bedA.pump.source ?? null;
    fresh.bedA.driver.installed = snap.bedA.driver.installed;
    fresh.bedA.sensor.installed = snap.bedA.sensor.installed;
    fresh.bedA.irrigation.hoseConnected = snap.bedA.irrigation.hoseConnected;
    fresh.bedA.irrigation.totalWaterLiters = snap.bedA.irrigation.totalWaterLiters;
    fresh.bedA.irrigation.pumpCycles = snap.bedA.irrigation.pumpCycles;

    fresh.bedB.moistureIndex = snap.bedB.moistureIndex;
    fresh.bedB.visual = classifySoilVisual(snap.bedB.moistureIndex, params);

    // CP04 Design, Hardware, Wiring, Calibration
    fresh.design.ipoSlots = {
      input: snap.design.ipoSlots.input,
      process: snap.design.ipoSlots.process,
      output: snap.design.ipoSlots.output,
    };
    fresh.hardware.installed = snap.hardware.installed;
    fresh.hardware.selectedComponents = Array.from(new Set(snap.hardware.selectedComponents));
    fresh.hardware.placements = {
      sensor: snap.hardware.placements.sensor ?? null,
      esp32: snap.hardware.placements.esp32 ?? null,
      mosfet: snap.hardware.placements.mosfet ?? null,
      psu: snap.hardware.placements.psu ?? null,
      pump: snap.hardware.placements.pump ?? null,
      hose: snap.hardware.placements.hose ?? null,
    };
    fresh.wiring.connections = snap.wiring.connections
      .map((w) => normalizeWireEdge(w.from, w.to))
      .filter(Boolean);
    fresh.calibration.dryAdc = snap.calibration.dryAdc;
    fresh.calibration.wetAdc = snap.calibration.wetAdc;
    fresh.calibration.valid = snap.calibration.valid;

    // CP05 Network, Broker, Telemetry, Dashboard
    fresh.network = {
      configured: snap.network.configured,
      connected: snap.network.connected,
      deviceId: snap.network.deviceId,
      networkName: snap.network.networkName,
      brokerUrl: snap.network.brokerUrl,
      intervalSec: snap.network.intervalSec,
    };
    fresh.broker = {
      connected: snap.broker.connected,
      brokerUrl: snap.broker.brokerUrl || VALID_BROKER_URL,
      messages: JSON.parse(JSON.stringify(snap.broker.messages || [])),
    };
    fresh.telemetry = {
      active: snap.telemetry.active,
      publishTopic: snap.telemetry.publishTopic,
      monitorSubTopic: snap.telemetry.monitorSubTopic,
      monitorReceivedCount: isStrictInt(snap.telemetry.monitorReceivedCount) ? snap.telemetry.monitorReceivedCount : 0,
      monitorLastMessage: snap.telemetry.monitorLastMessage ? JSON.parse(JSON.stringify(snap.telemetry.monitorLastMessage)) : null,
      sequence: snap.telemetry.sequence,
      publishedCount: snap.telemetry.publishedCount,
      lastPublishTimeSec: isStrictInt(snap.telemetry.lastPublishTimeSec) ? snap.telemetry.lastPublishTimeSec : null,
      lastSampleTimeSec: isStrictInt(snap.telemetry.lastSampleTimeSec) ? snap.telemetry.lastSampleTimeSec : null,
      lastPayload: snap.telemetry.lastPayload ? JSON.parse(JSON.stringify(snap.telemetry.lastPayload)) : null,
    };
    fresh.dashboard = {
      ...createInitialDashboardState(),
      active: snap.dashboard.active,
      connected: snap.dashboard.connected,
      brokerUrl: snap.dashboard.brokerUrl,
      subscribedTopic: snap.dashboard.subscribedTopic,
      widgets: Array.from(new Set(snap.dashboard.widgets)),
      receivedCount: snap.dashboard.receivedCount,
      lastEnvelopeId: isStrictInt(snap.dashboard.lastEnvelopeId) ? snap.dashboard.lastEnvelopeId : null,
      lastReceivedTopic: isStrictStr(snap.dashboard.lastReceivedTopic) ? snap.dashboard.lastReceivedTopic : null,
      lastReceivedAtSec: isStrictInt(snap.dashboard.lastReceivedAtSec) ? snap.dashboard.lastReceivedAtSec : null,
      lastMessage: snap.dashboard.lastMessage ? JSON.parse(JSON.stringify(snap.dashboard.lastMessage)) : null,
      observedPumpStates: Array.isArray(snap.dashboard.observedPumpStates) ? [...snap.dashboard.observedPumpStates] : [],
      observedMoistureValues: Array.isArray(snap.dashboard.observedMoistureValues) ? [...snap.dashboard.observedMoistureValues] : [],
    };

    const rawM1 = snap.missions.M1;
    const m1 = fresh.missions.M1;
    m1.status = rawM1.status;
    m1.attemptId = rawM1.attemptId;
    m1.inspectedZones = {
      bedA: rawM1.inspectedZones.bedA,
      tank: rawM1.inspectedZones.tank,
      pumpStation: rawM1.inspectedZones.pumpStation,
    };
    m1.studentMediaInspectedS04 = rawM1.studentMediaInspectedS04;
    m1.studentManualPumpOnDone = rawM1.studentManualPumpOnDone;
    m1.studentManualPumpOffAfterOnDone = rawM1.studentManualPumpOffAfterOnDone;
    m1.studentManualWateringChangedMedia = rawM1.studentManualWateringChangedMedia;
    m1.noAttendantScenarioDone = rawM1.noAttendantScenarioDone;
    m1.forgotPumpOffScenarioDone = rawM1.forgotPumpOffScenarioDone;
    m1.selectedObservations = Array.from(new Set(rawM1.selectedObservations));
    m1.selectedWeaknesses = Array.from(new Set(rawM1.selectedWeaknesses));
    m1.selectedProposals = Array.from(new Set(rawM1.selectedProposals));
    m1.reportSubmitted = rawM1.reportSubmitted;

    const rawM2 = snap.missions.M2;
    const m2 = fresh.missions.M2;
    m2.status = rawM2.status;
    m2.architectureValid = rawM2.architectureValid;
    m2.inventoryValid = rawM2.inventoryValid;
    m2.installationValid = rawM2.installationValid;
    m2.wiringValid = rawM2.wiringValid;
    m2.calibrationValid = rawM2.calibrationValid;
    m2.actuatorTestPassed = rawM2.actuatorTestPassed;
    m2.driverWateringDelta = rawM2.driverWateringDelta;
    m2.bedBBaselineMoisture = rawM2.bedBBaselineMoisture;
    m2.reportGenerated = rawM2.reportGenerated;

    const rawM3 = snap.missions.M3;
    const m3 = fresh.missions.M3;
    m3.status = rawM3.status;
    m3.networkConfigValid = rawM3.networkConfigValid;
    m3.publishVerified = rawM3.publishVerified;
    m3.subscribeVerified = rawM3.subscribeVerified;
    m3.wrongTopicActive = rawM3.wrongTopicActive;
    m3.wrongTopicStartPubCount = isStrictInt(rawM3.wrongTopicStartPubCount) ? rawM3.wrongTopicStartPubCount : 0;
    m3.wrongTopicObservedZeroDelivery = rawM3.wrongTopicObservedZeroDelivery;
    m3.wrongTopicRecovered = rawM3.wrongTopicRecovered;
    m3.dashboardBuiltValid = rawM3.dashboardBuiltValid;
    m3.reportGenerated = rawM3.reportGenerated;

    fresh.controller = {
      installed: snap.controller.installed,
      mode: snap.controller.mode,
    };
    fresh.coding = {
      flowchartSlots: { ...createEmptyFlowchartSlots(), ...snap.coding.flowchartSlots },
      flowchartLastResult: snap.coding.flowchartLastResult
        ? JSON.parse(JSON.stringify(snap.coding.flowchartLastResult))
        : null,
      oopAnswers: { ...createEmptyOopAnswers(), ...snap.coding.oopAnswers },
      oopLastResult: snap.coding.oopLastResult ? JSON.parse(JSON.stringify(snap.coding.oopLastResult)) : null,
      studentCode: snap.coding.studentCode,
      codeRevision: snap.coding.codeRevision,
      hintsUnlocked: snap.coding.hintsUnlocked,
      lastRun: snap.coding.lastRun ? JSON.parse(JSON.stringify(snap.coding.lastRun)) : null,
      revisionHistory: Array.isArray(snap.coding.revisionHistory)
        ? JSON.parse(JSON.stringify(snap.coding.revisionHistory.slice(-20)))
        : [],
      autoEvaluationsCount: snap.coding.autoEvaluationsCount,
      autoObservedPumpOn: snap.coding.autoObservedPumpOn,
      autoObservedPumpOffAfterOn: snap.coding.autoObservedPumpOffAfterOn,
      autoObservedBandHold: snap.coding.autoObservedBandHold,
      lastAutoDecision: snap.coding.lastAutoDecision
        ? JSON.parse(JSON.stringify(snap.coding.lastAutoDecision))
        : null,
    };

    const rawM4 = snap.missions.M4;
    const m4 = fresh.missions.M4;
    m4.status = rawM4.status;
    m4.flowchartValid = rawM4.flowchartValid;
    m4.oopMappingValid = rawM4.oopMappingValid;
    m4.t01To04Passed = rawM4.t01To04Passed;
    m4.t05To06Passed = rawM4.t05To06Passed;
    m4.t07Passed = rawM4.t07Passed;
    m4.t08Passed = rawM4.t08Passed;
    m4.t09Passed = rawM4.t09Passed;
    m4.t10Passed = rawM4.t10Passed;
    m4.allTestsPassed = rawM4.allTestsPassed;
    m4.autoModeActivated = rawM4.autoModeActivated;
    m4.autoControlVerified = rawM4.autoControlVerified;
    m4.reportGenerated = rawM4.reportGenerated;

    // CP07 M5 & Faults restoration
    const rawM5 = snap.missions.M5;
    const m5 = fresh.missions.M5;
    m5.status = rawM5.status;
    m5.normalBaselineRecorded = rawM5.normalBaselineRecorded;
    m5.fluctuationCompared = rawM5.fluctuationCompared;
    m5.fluctuationResult = rawM5.fluctuationResult ? JSON.parse(JSON.stringify(rawM5.fluctuationResult)) : null;
    m5.selectedFluctuationIds = [...rawM5.selectedFluctuationIds];
    m5.fluctuationAnalysisValid = rawM5.fluctuationAnalysisValid;
    m5.networkFaultTested = rawM5.networkFaultTested;
    m5.localControlDuringNetFault = rawM5.localControlDuringNetFault;
    m5.dashboardStaleObserved = rawM5.dashboardStaleObserved;
    m5.networkRecovered = rawM5.networkRecovered;
    m5.startupProtectionObserved = rawM5.startupProtectionObserved;
    m5.sensorTimeoutObserved = rawM5.sensorTimeoutObserved;
    m5.sensorBaselineFailedObserved = Boolean(rawM5.sensorBaselineFailedObserved);
    m5.diagnosisAnswers = { ...createEmptyDiagnosisAnswers(), ...rawM5.diagnosisAnswers };
    m5.diagnosisValid = rawM5.diagnosisValid;
    m5.codeRevisionRecorded = rawM5.codeRevisionRecorded;
    m5.codeBeforePatchS16 = typeof rawM5.codeBeforePatchS16 === 'string' ? rawM5.codeBeforePatchS16 : null;
    m5.codeDiffSummary = rawM5.codeDiffSummary ? JSON.parse(JSON.stringify(rawM5.codeDiffSummary)) : null;
    m5.faultTestsF01ToF04Passed = rawM5.faultTestsF01ToF04Passed;
    m5.faultTestsPassed = rawM5.faultTestsPassed;
    m5.faultLastRun = rawM5.faultLastRun ? JSON.parse(JSON.stringify(rawM5.faultLastRun)) : null;
    m5.faultLatchHoldObserved = rawM5.faultLatchHoldObserved;
    m5.faultRecoveryConfirmed = rawM5.faultRecoveryConfirmed;
    m5.commissioningPassed = rawM5.commissioningPassed;
    m5.reportGenerated = rawM5.reportGenerated;

    fresh.faults = {
      ...createInitialFaultState(),
      networkFaultActive: snap.faults.networkFaultActive,
      networkFaultStartedAtSec: snap.faults.networkFaultStartedAtSec,
      networkRecoveredAtSec: snap.faults.networkRecoveredAtSec,
      dashboardStale: snap.faults.dashboardStale,
      dashboardAgeSec: snap.faults.dashboardAgeSec,
      dashboardStaleAtSec: snap.faults.dashboardStaleAtSec,
      sensorFaultActive: snap.faults.sensorFaultActive,
      sensorFaultStartedAtSec: snap.faults.sensorFaultStartedAtSec,
      lastValidSampleSec: snap.faults.lastValidSampleSec,
      lastValidMoisturePct: isStrictNum(snap.faults.lastValidMoisturePct) ? snap.faults.lastValidMoisturePct : null,
      sensorAgeSec: snap.faults.sensorAgeSec,
      sensorTimeoutTriggered: snap.faults.sensorTimeoutTriggered,
      sensorTimeoutAtSec: snap.faults.sensorTimeoutAtSec,
      faultLatched: snap.faults.faultLatched,
      faultLatchReason: typeof snap.faults.faultLatchReason === 'string' ? snap.faults.faultLatchReason : null,
      sensorRestoredAtSec: snap.faults.sensorRestoredAtSec,
      latchConfirmedAtSec: snap.faults.latchConfirmedAtSec,
      normalBaseline: snap.faults.normalBaseline ? JSON.parse(JSON.stringify(snap.faults.normalBaseline)) : null,
    };

    fresh.journal.studentIdentity = snap.journal.studentIdentity.trim();
    fresh.journal.entries = snap.journal.entries.map((e) => ({
      timeSec: e.timeSec,
      clockLabel: e.clockLabel,
      sceneId: e.sceneId,
      eventType: e.eventType,
      actor: e.actor,
      attemptId: e.attemptId,
      archived: e.archived,
      detail: e.detail,
    }));

    // Commit validated state atomically
    Object.keys(state).forEach((k) => delete state[k]);
    Object.assign(state, fresh);

    // Re-hydrate live internal MQTT broker clients & subscriptions cleanly
    broker.reset();
    broker.hydrateLog(state.broker.messages);
    if (state.network.connected && state.broker.connected) {
      broker.connect('esp32-bed-a', { network: state.network.networkName, brokerUrl: state.network.brokerUrl });
    }
    if (state.sceneId === SCENES.S12 && state.telemetry.monitorSubTopic) {
      broker.connect('s12-monitor', { network: state.network.networkName || VALID_VIRTUAL_NETWORK, brokerUrl: state.network.brokerUrl || VALID_BROKER_URL });
      broker.subscribe('s12-monitor', state.telemetry.monitorSubTopic, onMonitorBrokerMessage);
    }
    if (state.dashboard.connected && state.dashboard.subscribedTopic) {
      broker.connect('dashboard-monitor', { network: state.network.networkName || VALID_VIRTUAL_NETWORK, brokerUrl: state.dashboard.brokerUrl || VALID_BROKER_URL });
      broker.subscribe('dashboard-monitor', state.dashboard.subscribedTopic, onDashboardBrokerMessage);
    }

    clock.reset(snap.clock.nowSec);
    clock.setPaused(snap.clock.paused);
    syncClockSnapshot();
    syncHardwareAndWiringDerived();
    recomputeM1AutoScore();
    recomputeM2AutoScore();
    recomputeM3AutoScore();
    recomputeM4AutoScore();
    recomputeM5AutoScore();

    if (state.missions.M1.reportSubmitted) {
      state.missions.M1.status = 'PASSED';
      if (state.missions.M2.status === 'LOCKED') state.missions.M2.status = 'AVAILABLE';
      state.assessment.reviewStatus = 'AUTO_GRADED_M1_M5';
      state.journal.problemReport = {
        studentIdentity: state.journal.studentIdentity,
        attemptId: state.missions.M1.attemptId,
        submittedAtSec: isStrictInt(snap.journal.problemReport?.submittedAtSec)
          ? snap.journal.problemReport.submittedAtSec
          : snap.clock.nowSec,
        autoScoreM1: `${state.assessment.autoScoreM1}/${state.assessment.autoMaxM1}`,
        selectedObservations: state.missions.M1.selectedObservations.map(
          (id) => MANUAL_OBSERVATION_OPTIONS.find((o) => o.id === id)?.label || id
        ),
        selectedWeaknesses: state.missions.M1.selectedWeaknesses.map(
          (id) => MANUAL_WEAKNESS_OPTIONS.find((o) => o.id === id)?.label || id
        ),
        selectedProposals: state.missions.M1.selectedProposals.map(
          (id) => AUTOMATION_PROPOSAL_OPTIONS.find((o) => o.id === id)?.label || id
        ),
        simulationBoundaryNotice:
          'Catatan: Pengujian ini membuktikan keterbatasan pengendalian manual dalam simulasi, bukan hasil budidaya tanaman nyata.',
      };
    }

    if (state.missions.M2.reportGenerated) {
      state.journal.hardwareReport = {
        studentIdentity: state.journal.studentIdentity,
        completedAtSec: isStrictInt(snap.journal.hardwareReport?.completedAtSec)
          ? snap.journal.hardwareReport.completedAtSec
          : snap.clock.nowSec,
        autoScoreM2: `${state.assessment.autoScoreM2}/${state.assessment.autoMaxM2}`,
        architectureIPO: { ...state.design.ipoSlots },
        selectedComponents: [...state.hardware.selectedComponents],
        installationMap: { ...state.hardware.placements },
        wiringDiagram: state.wiring.connections.map((w) => `${w.from} <-> ${w.to}`),
        calibration: {
          dryAdc: state.calibration.dryAdc,
          wetAdc: state.calibration.wetAdc,
          span: state.calibration.dryAdc - state.calibration.wetAdc,
        },
        actuatorVerification: {
          driverControlled: true,
          bedADelta: Number(state.missions.M2.driverWateringDelta.toFixed(1)),
          bedBIsolated: true,
          controlModeAtMissionEnd: 'MANUAL_VIA_VIRTUAL_DRIVER',
        },
        educationalDisclaimer:
          'Rangkaian ini adalah simulasi edukasi, bukan petunjuk siap pakai untuk instalasi listrik nyata. Verifikasi spesifikasi fisik pada datasheet perangkat.',
      };
    }

    if (state.missions.M3.reportGenerated) {
      state.journal.iotReport = {
        studentIdentity: state.journal.studentIdentity,
        completedAtSec: isStrictInt(snap.journal.iotReport?.completedAtSec)
          ? snap.journal.iotReport.completedAtSec
          : snap.clock.nowSec,
        autoScoreM3: `${state.assessment.autoScoreM3}/${state.assessment.autoMaxM3}`,
        networkProfile: {
          deviceId: state.network.deviceId,
          virtualNetwork: state.network.networkName,
          brokerUrl: state.network.brokerUrl,
          intervalSec: state.network.intervalSec,
        },
        mqttTopics: {
          publishTopic: state.telemetry.publishTopic,
          subscribeTopic: state.dashboard.subscribedTopic,
          publishedCount: isStrictInt(snap.journal.iotReport?.mqttTopics?.publishedCount)
            ? snap.journal.iotReport.mqttTopics.publishedCount
            : state.telemetry.publishedCount,
          dashboardReceivedCount: isStrictInt(snap.journal.iotReport?.mqttTopics?.dashboardReceivedCount)
            ? snap.journal.iotReport.mqttTopics.dashboardReceivedCount
            : state.dashboard.receivedCount,
          wrongTopicRecovered: true,
        },
        dashboardWidgets: [...state.dashboard.widgets],
        lastBrokerMessage: snap.journal.iotReport?.lastBrokerMessage
          ? { ...snap.journal.iotReport.lastBrokerMessage }
          : state.dashboard.lastMessage
            ? { ...state.dashboard.lastMessage }
            : null,
        mqttLogSample: Array.isArray(snap.journal.iotReport?.mqttLogSample)
          ? JSON.parse(JSON.stringify(snap.journal.iotReport.mqttLogSample))
          : state.broker.messages.slice(-24),
        simulationBoundaryNotice:
          'Catatan: Broker mqtt://lab-broker adalah simulasi pola komunikasi MQTT offline internal, bukan broker produksi atau server eksternal.',
      };
    }

    if (state.missions.M4.reportGenerated) {
      state.journal.automationReport = {
        studentIdentity: state.journal.studentIdentity,
        completedAtSec: isStrictInt(snap.journal.automationReport?.completedAtSec)
          ? snap.journal.automationReport.completedAtSec
          : snap.clock.nowSec,
        autoScoreM4: `${state.assessment.autoScoreM4}/${state.assessment.autoMaxM4}`,
        worldState: state.worldState,
        controllerMode: state.controller.mode,
        codeRevision: state.coding.codeRevision,
        testsPassed: `${state.coding.lastRun?.passedCount || 10}/${TEST_DEFINITIONS.length}`,
        autoEvaluationsCount: state.coding.autoEvaluationsCount,
        autoObservedPumpOn: state.coding.autoObservedPumpOn,
        autoObservedPumpOffAfterOn: state.coding.autoObservedPumpOffAfterOn,
        autoObservedBandHold: state.coding.autoObservedBandHold,
        simulationBoundaryNotice:
          'Catatan: Pengendali otomatis dijalankan oleh kode OOP siswa di sandbox terisolasi; batas keamanan fisik tangki/wiring tetap terpisah di engine.',
      };
    }

    if (state.missions.M5.reportGenerated) {
      state.journal.debuggingReport = snap.journal.debuggingReport
        ? JSON.parse(JSON.stringify(snap.journal.debuggingReport))
        : null;
      state.journal.commissioningCertificate = snap.journal.commissioningCertificate
        ? JSON.parse(JSON.stringify(snap.journal.commissioningCertificate))
        : null;
    }

    return true;
  }

  function resetFullSession() {
    clock.reset(0);
    broker.reset();
    activeManualStartMoisture = params.initialMoistureBedA;
    activeManualStartBand = classifySoilVisual(params.initialMoistureBedA, params).band;
    const fresh = buildInitialState();
    Object.keys(state).forEach((k) => delete state[k]);
    Object.assign(state, fresh);
    return true;
  }

  return {
    state,
    clock,
    broker,
    startFromCover,
    submitIdentity,
    setMateriPage,
    nextMateriPage,
    prevMateriPage,
    toggleSubtitleVisible,
    acceptBriefing,
    markLobbyReady,
    force2DMode,
    startDoorEntry,
    finishDoorEntry,
    inspectZoneS03,
    allS03ZonesInspected,
    proceedToS04,
    inspectBedAMedia,
    setManualPump,
    setBedAHoseConnected,
    refillTank,
    setPaused,
    advanceVirtualSeconds,
    runScenarioNoAttendant,
    runScenarioForgotPumpOff,
    resetManualSimulation,
    getM1PracticeValidation,
    proceedToS05,
    submitProblemReport,
    // CP04 Misi 2 Virtual Hardware API (S06 - S10)
    proceedToS06,
    setIpoSlot,
    validateS06Architecture,
    proceedToS07,
    toggleInventoryComponent,
    validateS07Inventory,
    proceedToS08,
    placeHardwareComponent,
    removeHardwareComponent,
    validateS08Installation,
    proceedToS09,
    connectWire,
    disconnectWire,
    clearAllWires,
    getWiringDiagnostics,
    validateS09Wiring,
    proceedToS10,
    getVirtualSensorReading,
    prepareDryMediaSampleS10,
    captureDryCalibrationReference,
    captureWetCalibrationReference,
    applySensorCalibration,
    setVirtualDriverPump,
    completeMission2HardwareReport,
    // CP05 Misi 3 IoT & MQTT API (S11 - S13)
    proceedToS11,
    configureAndConnectDeviceNetwork,
    disconnectDeviceBroker,
    reconnectDeviceBroker,
    proceedToS12,
    setDevicePublishTopic,
    setMonitorSubscribeTopic,
    startWrongTopicGuidedTest,
    proceedToS13,
    toggleDashboardWidget,
    connectDashboardToBroker,
    disconnectDashboardFromBroker,
    completeMission3IoTReport,
    // CP06 Misi 4 Algorithm, OOP, Coding Sandbox & AUTO Integration (S14 - S17)
    proceedToS14,
    setFlowchartSlot,
    runFlowchartTestSuite,
    proceedToS15,
    setOopMapping,
    validateOopStation,
    proceedToS16,
    updateStudentCode,
    resetStudentCode,
    requestCodingHint,
    recordStudentCodeRun,
    proceedToS17,
    activateAutoMode,
    deactivateAutoMode,
    prepareDryConditionS17,
    applyStudentAutoDecision,
    completeMission4AutomationReport,
    // CP07 Misi 5 Fault Injection, Debugging & Final Commissioning API (S18 - S22)
    proceedToS18,
    recordNormalOperationBaselineS18,
    recordFluctuationComparisonS18,
    submitFluctuationAnalysisS18,
    proceedToS19,
    injectNetworkFaultS19,
    prepareDryMediaS19,
    recoverNetworkFaultS19,
    proceedToS20,
    verifyStartupProtectionS20,
    injectSensorFaultS20,
    recordSensorTimeoutProbeS20,
    proceedToS21,
    setDiagnosisAnswerS21,
    validateDebuggingDiagnosisS21,
    savePatchedCodeAndRecordRetestS21,
    restoreSensorS21,
    confirmFaultRecoveryS21,
    proceedToS22,
    getCommissioningChecklistS22,
    completeFinalCommissioningS22,
    // Shared status & persistence
    getStudentVisibleBedAStatus,
    exportSnapshot,
    restoreSnapshot,
    resetFullSession,
  };
}
