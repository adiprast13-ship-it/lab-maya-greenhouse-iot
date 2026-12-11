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
import { SNAPSHOT_SCHEMA_VERSION } from '../storage/localSession.js';
import { computeEntryFrame } from '../../state/pilotState.js';

export {
  CANONICAL_WIRING_PAIRS,
  EXPECTED_PLACEMENTS,
  INSTALLATION_ZONES,
  IPO_CARDS,
  IPO_SLOTS,
  MIN_CALIBRATION_SPAN,
  REQUIRED_COMPONENT_IDS,
  TERMINAL_MAP,
  WIRING_TERMINALS,
  WORKSHOP_INVENTORY,
  computeEntryFrame,
  deriveWaterFlowState,
  evaluateWiringGraph,
  readVirtualSoilSensor,
  validateCalibration,
  validateHardwareInstallation,
  validateInventorySelection,
  validateIpoArchitecture,
};

export const SCENES = Object.freeze({
  S00: 'S00', // Cover
  S01: 'S01', // Player Identity
  S02: 'S02', // Project Briefing
  S03: 'S03', // Enter Greenhouse (Lobby -> Door-Open Warp -> Explore State 0)
  S04: 'S04', // Manual Irrigation
  S05: 'S05', // Problem Identification
  S06: 'S06', // Misi 2: Design Solution (IPO Architecture)
  S07: 'S07', // Misi 2: Engineering Workshop (Component Inventory)
  S08: 'S08', // Misi 2: Installation (Drag/Drop + Snap Zones -> World State 1)
  S09: 'S09', // Misi 2: Wiring Station (Virtual Terminal Wiring Graph)
  S10: 'S10', // Misi 2: Hardware Testing (Sensor Calibration & Driver Actuator Test)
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
const VALID_PHASES = new Set(Object.values(S03_PHASES));
const VALID_ACTORS = new Set(Object.values(ACTORS));
const VALID_WEAKNESS_IDS = new Set(MANUAL_WEAKNESS_OPTIONS.map((o) => o.id));
const VALID_M1_STATUSES = new Set(['AVAILABLE', 'IN_PROGRESS', 'REVIEW_REQUIRED']);
const VALID_M2_STATUSES = new Set(['LOCKED', 'AVAILABLE', 'IN_PROGRESS', 'PASSED']);
const VALID_M3_STATUSES = new Set(['LOCKED', 'AVAILABLE']);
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

function computeM1AutoScoreFromValidation(v) {
  let score = 0;
  if (v.manualControlOk) score += 1;
  if (v.mediaChangedOk) score += 1;
  if (v.noAttendantOk) score += 1;
  if (v.forgotPumpOffOk) score += 1;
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
 * Pure strict validator for serialized localStorage snapshots (CP03-R1 GHS-SUP-003 + CP04 v4).
 * - Rejects non-strict types (never coerces "false" -> true!).
 * - Enforces State 0 / State 1 invariants, range bounds, evidence sequencing, progression gates,
 *   and M1 + M2 score/report consistency.
 */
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
  if (snap.worldState !== 0 && snap.worldState !== 1) {
    return { ok: false, reason: 'worldState tidak valid untuk ruang lingkup CP04 (harus 0 atau 1).' };
  }
  if (STATE0_ONLY_SCENES.has(snap.sceneId) && snap.worldState !== 0) {
    return { ok: false, reason: 'Invarian State 0 dilanggar (worldState != 0 pada scene S00–S07).' };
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

  // CP04 scope invariant: MQTT/network/broker/dashboard MUST remain inactive!
  if (
    snap.dashboard?.active !== false ||
    snap.network?.connected !== false ||
    snap.broker?.connected !== false
  ) {
    return { ok: false, reason: 'Invarian CP04 dilanggar: dashboard/network/broker harus nonaktif sebelum CP05.' };
  }
  if (
    STATE0_ONLY_SCENES.has(snap.sceneId) &&
    (snap.bedA.sensor.installed !== false || snap.hardware?.installed !== false || snap.wiring?.valid !== false)
  ) {
    return { ok: false, reason: 'Invarian perangkat IoT State 0 dilanggar pada S00–S07.' };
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

  // Missions M1 / M2 / M3
  const m1 = snap.missions?.M1;
  const m2 = snap.missions?.M2;
  const m3 = snap.missions?.M3;
  if (!m1 || typeof m1 !== 'object' || !m1.inspectedZones || typeof m1.inspectedZones !== 'object' || !m2 || !m3) {
    return { ok: false, reason: 'Struktur missions tidak lengkap.' };
  }
  if (!VALID_M1_STATUSES.has(m1.status) || !VALID_M2_STATUSES.has(m2.status) || !VALID_M3_STATUSES.has(m3.status)) {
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
  if (!isStrictNum(m2.driverWateringDelta) || m2.driverWateringDelta < 0 || !isStrictNum(m2.bedBBaselineMoisture) || m2.bedBBaselineMoisture < 0 || m2.bedBBaselineMoisture > 100) {
    return { ok: false, reason: 'Metrik pengujian aktuator M2 tidak valid.' };
  }
  if (!isStrictStr(m1.observationNotes) || !isStrictStr(m1.automationProposal) || !Array.isArray(m1.selectedWeaknesses)) {
    return { ok: false, reason: 'Field teks/array laporan M1 tidak valid.' };
  }
  if (m1.observationNotes.length > 2000 || m1.automationProposal.length > 2000) {
    return { ok: false, reason: 'Panjang teks laporan melebihi batas.' };
  }
  if (!m1.selectedWeaknesses.every((id) => isStrictStr(id) && VALID_WEAKNESS_IDS.has(id))) {
    return { ok: false, reason: 'ID kelemahan tidak valid.' };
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

  // Progression gates consistency (reject forged scene jumps across S00..S10!)
  const identityClean = snap.journal.studentIdentity.trim();
  const allZonesOk = m1.inspectedZones.bedA && m1.inspectedZones.tank && m1.inspectedZones.pumpStation;
  const val = computeM1ValidationFromRecord(m1);
  const expectedScoreM1 = computeM1AutoScoreFromValidation(val);
  const expectedScoreM2 = computeM2AutoScoreFromRecord(m2);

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
  const notesOk = m1.observationNotes.trim().length >= 10;
  const proposalOk = m1.automationProposal.trim().length >= 10;
  const uniqueWeaknesses = new Set(m1.selectedWeaknesses);
  const reportRequirementsMet = val.readyForS05 && notesOk && proposalOk && uniqueWeaknesses.size >= 2;

  if (m1.reportSubmitted && !reportRequirementsMet) {
    return { ok: false, reason: 'Status reportSubmitted palsu: syarat laporan belum terpenuhi.' };
  }
  if (m1.status === 'REVIEW_REQUIRED' && !m1.reportSubmitted) {
    return { ok: false, reason: 'Status M1 REVIEW_REQUIRED palsu tanpa laporan sah.' };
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
  if (m3.status === 'AVAILABLE' && m2.status !== 'PASSED') {
    return { ok: false, reason: 'Status M3 AVAILABLE palsu sebelum M2 PASSED.' };
  }
  if (
    !snap.assessment ||
    !isStrictInt(snap.assessment.autoScoreM1) ||
    snap.assessment.autoScoreM1 !== expectedScoreM1 ||
    !isStrictInt(snap.assessment.autoScoreM2) ||
    snap.assessment.autoScoreM2 !== expectedScoreM2
  ) {
    return { ok: false, reason: 'Skor otomatis M1/M2 tidak konsisten dengan evidence aktif.' };
  }
  if (snap.assessment.reviewStatus === 'REVIEW_REQUIRED' && !m1.reportSubmitted) {
    return { ok: false, reason: 'Status assessment REVIEW_REQUIRED palsu.' };
  }

  return { ok: true, validation: val, expectedScore: expectedScoreM1, expectedScoreM2 };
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
      network: { configured: false, connected: false },
      broker: { connected: false, messages: [] },
      telemetry: { active: false, lastPayload: null },
      dashboard: { active: false, widgets: [] },
      controller: { installed: false, mode: 'NONE' },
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
          // S05 report
          observationNotes: '',
          selectedWeaknesses: [],
          automationProposal: '',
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
        M3: { status: 'LOCKED' },
        M4: { status: 'LOCKED' },
        M5: { status: 'LOCKED' },
        M6: { status: 'LOCKED' },
      },
      tests: { records: [] },
      assessment: {
        autoScoreM1: 0,
        autoMaxM1: 4,
        reviewRequiredMaxM1: 6,
        autoScoreM2: 0,
        autoMaxM2: 20,
        reviewStatus: 'NOT_SUBMITTED',
      },
      journal: {
        studentIdentity: '',
        entries: [],
        problemReport: null,
        hardwareReport: null,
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
    state.assessment.autoScoreM1 = computeM1AutoScoreFromValidation(v);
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
    addJournal('IDENTITY_SAVED', `Identitas sesi lokal dicatat: ${state.journal.studentIdentity}`, ACTORS.STUDENT);
    return true;
  }

  function acceptBriefing() {
    if (state.sceneId !== SCENES.S02) return false;
    state.sceneId = SCENES.S03;
    state.s03Phase = state.renderMode === '2d' ? S03_PHASES.LOBBY_READY : S03_PHASES.LOBBY_LOADING;
    state.missions.M1.status = 'IN_PROGRESS';
    addJournal('BRIEFING_ACCEPTED', 'Siswa menerima peran Junior IoT Engineer untuk Misi 1.', ACTORS.STUDENT);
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
    state.entryElapsedMs = 1550;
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
    m.observationNotes = '';
    m.selectedWeaknesses = [];
    m.automationProposal = '';
    m.reportSubmitted = false;

    state.missions.M2.status = 'LOCKED';
    state.assessment.autoScoreM1 = 0;
    state.assessment.reviewStatus = 'NOT_SUBMITTED';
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

  function submitProblemReport({ observationNotes, selectedWeaknesses, automationProposal }) {
    const notes = String(observationNotes || '').trim();
    const proposal = String(automationProposal || '').trim();
    const weaknesses = Array.isArray(selectedWeaknesses)
      ? Array.from(new Set(selectedWeaknesses.filter((id) => VALID_WEAKNESS_IDS.has(id))))
      : [];
    const practice = getM1PracticeValidation();

    if (!practice.readyForS05 || notes.length < 10 || weaknesses.length < 2 || proposal.length < 10) {
      return {
        ok: false,
        reason:
          'Pastikan praktik manual & kedua skenario selesai, catatan observasi & usulan otomatisasi terisi (min. 10 karakter), dan minimal 2 kelemahan sistem dipilih.',
      };
    }

    const m = state.missions.M1;
    m.observationNotes = notes.slice(0, 2000);
    m.selectedWeaknesses = weaknesses;
    m.automationProposal = proposal.slice(0, 2000);
    m.reportSubmitted = true;
    // Bab V line 293 & Bab VII line 969: open answers are flagged REVIEW_REQUIRED for teacher, NOT auto-graded as 10/10
    m.status = 'REVIEW_REQUIRED';
    state.missions.M2.status = 'AVAILABLE';
    state.assessment.reviewStatus = 'REVIEW_REQUIRED';
    recomputeM1AutoScore();

    state.journal.problemReport = {
      studentIdentity: state.journal.studentIdentity,
      attemptId: m.attemptId,
      submittedAtSec: clock.getNowSec(),
      autoPracticeScore: `${state.assessment.autoScoreM1}/${state.assessment.autoMaxM1}`,
      openAnswerPointsPendingTeacherReview: state.assessment.reviewRequiredMaxM1,
      observationNotes: m.observationNotes,
      selectedWeaknesses: weaknesses.map((id) => MANUAL_WEAKNESS_OPTIONS.find((o) => o.id === id)?.label || id),
      automationProposal: m.automationProposal,
      simulationBoundaryNotice:
        'Catatan: Pengujian ini membuktikan keterbatasan pengendalian manual dalam simulasi, bukan hasil budidaya tanaman nyata.',
    };
    addJournal(
      'PROBLEM_REPORT_SUBMITTED',
      'Problem Identification Report Misi 1 disimpan (jawaban terbuka bertanda REVIEW_REQUIRED).',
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
    return readVirtualSoilSensor({
      bedAMoistureIndex: state.bedA.moistureIndex,
      sensorPlacement: state.hardware.placements.sensor,
      wiringDiag: wireDiag,
      calibration: state.calibration,
    });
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

  /**
   * Student-facing media status:
   * - State 0 (S00-S07): strictly hides numeric moistureIndex (`moistureNumber === null`).
   * - State 1 (S08-S10): exposes raw ADC only when wired & powered, and `moistureNumber` ONLY after valid calibration!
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
   * Strict allowlisted snapshot restoration (CP03-R1 GHS-SUP-003 + CP04 v4).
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
    m1.observationNotes = rawM1.observationNotes.trim();
    m1.selectedWeaknesses = Array.from(new Set(rawM1.selectedWeaknesses));
    m1.automationProposal = rawM1.automationProposal.trim();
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

    fresh.missions.M3.status = snap.missions.M3.status;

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

    clock.reset(snap.clock.nowSec);
    clock.setPaused(snap.clock.paused);
    syncClockSnapshot();
    syncHardwareAndWiringDerived();
    recomputeM1AutoScore();
    recomputeM2AutoScore();

    if (state.missions.M1.reportSubmitted) {
      state.missions.M1.status = 'REVIEW_REQUIRED';
      if (state.missions.M2.status === 'LOCKED') state.missions.M2.status = 'AVAILABLE';
      state.assessment.reviewStatus = 'REVIEW_REQUIRED';
      state.journal.problemReport = {
        studentIdentity: state.journal.studentIdentity,
        attemptId: state.missions.M1.attemptId,
        submittedAtSec: isStrictInt(snap.journal.problemReport?.submittedAtSec)
          ? snap.journal.problemReport.submittedAtSec
          : snap.clock.nowSec,
        autoPracticeScore: `${state.assessment.autoScoreM1}/${state.assessment.autoMaxM1}`,
        openAnswerPointsPendingTeacherReview: state.assessment.reviewRequiredMaxM1,
        observationNotes: state.missions.M1.observationNotes,
        selectedWeaknesses: state.missions.M1.selectedWeaknesses.map(
          (id) => MANUAL_WEAKNESS_OPTIONS.find((o) => o.id === id)?.label || id
        ),
        automationProposal: state.missions.M1.automationProposal,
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

    return true;
  }

  function resetFullSession() {
    clock.reset(0);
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
    startFromCover,
    submitIdentity,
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
    // Shared status & persistence
    getStudentVisibleBedAStatus,
    exportSnapshot,
    restoreSnapshot,
    resetFullSession,
  };
}
