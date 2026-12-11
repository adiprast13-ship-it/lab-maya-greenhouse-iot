import { createVirtualClock } from '../clock/virtualClock.js';
import { deriveWaterFlowState } from './flowModel.js';
import {
  DEFAULT_MOISTURE_PARAMS,
  classifySoilVisual,
  stepMoisture,
} from './moistureModel.js';
import { SNAPSHOT_SCHEMA_VERSION } from '../storage/localSession.js';
import { computeEntryFrame } from '../../state/pilotState.js';

export { computeEntryFrame, deriveWaterFlowState };

export const SCENES = Object.freeze({
  S00: 'S00', // Cover
  S01: 'S01', // Player Identity
  S02: 'S02', // Project Briefing
  S03: 'S03', // Enter Greenhouse (Lobby -> Door-Open Warp -> Explore State 0)
  S04: 'S04', // Manual Irrigation
  S05: 'S05', // Problem Identification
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
const VALID_PHASES = new Set(Object.values(S03_PHASES));
const VALID_ACTORS = new Set(Object.values(ACTORS));
const VALID_WEAKNESS_IDS = new Set(MANUAL_WEAKNESS_OPTIONS.map((o) => o.id));
const VALID_M1_STATUSES = new Set(['AVAILABLE', 'IN_PROGRESS', 'REVIEW_REQUIRED']);
const VALID_M2_STATUSES = new Set(['LOCKED', 'AVAILABLE']);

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
 * Pure strict validator for serialized localStorage snapshots (CP03-R1 / GHS-SUP-003).
 * - Rejects non-strict types (never coerces "false" -> true!).
 * - Enforces State 0 invariants, range bounds, evidence sequencing, progression gates,
 *   and score/report consistency.
 */
export function validateSnapshotSchema(snap) {
  if (!snap || typeof snap !== 'object' || Array.isArray(snap)) {
    return { ok: false, reason: 'Snapshot bukan objek valid.' };
  }
  if (snap.schemaVersion !== SNAPSHOT_SCHEMA_VERSION) {
    return { ok: false, reason: `Schema version tidak didukung (diharapkan v${SNAPSHOT_SCHEMA_VERSION}).` };
  }
  if (snap.worldState !== 0) {
    return { ok: false, reason: 'Invarian State 0 dilanggar (worldState != 0).' };
  }
  if (!VALID_SCENES.has(snap.sceneId)) {
    return { ok: false, reason: 'sceneId tidak valid.' };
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
  if (!snap.bedA || typeof snap.bedA !== 'object' || !snap.bedA.pump || !snap.bedA.irrigation || !snap.bedA.sensor) {
    return { ok: false, reason: 'Struktur bedA tidak lengkap.' };
  }
  if (!isStrictNum(snap.bedA.moistureIndex) || snap.bedA.moistureIndex < 0 || snap.bedA.moistureIndex > 100) {
    return { ok: false, reason: 'bedA.moistureIndex tidak valid.' };
  }
  if (
    !isStrictBool(snap.bedA.soilInspected) ||
    !isStrictBool(snap.bedA.pump.on) ||
    !isStrictBool(snap.bedA.irrigation.hoseConnected) ||
    !isStrictBool(snap.bedA.irrigation.isFlowing) ||
    !isStrictBool(snap.bedA.sensor.installed)
  ) {
    return { ok: false, reason: 'Tipe boolean pada bedA tidak valid.' };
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

  // State 0 hardware / dashboard invariants
  if (
    snap.bedA.sensor.installed !== false ||
    snap.hardware?.installed !== false ||
    snap.dashboard?.active !== false ||
    snap.wiring?.valid !== false ||
    snap.network?.connected !== false ||
    snap.broker?.connected !== false
  ) {
    return { ok: false, reason: 'Invarian perangkat IoT/dashboard State 0 dilanggar.' };
  }

  // Missions M1 / M2
  const m1 = snap.missions?.M1;
  const m2 = snap.missions?.M2;
  if (!m1 || typeof m1 !== 'object' || !m1.inspectedZones || typeof m1.inspectedZones !== 'object' || !m2) {
    return { ok: false, reason: 'Struktur missions tidak lengkap.' };
  }
  if (!VALID_M1_STATUSES.has(m1.status) || !VALID_M2_STATUSES.has(m2.status)) {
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

  // Progression gates consistency (reject forged scene jumps!)
  const identityClean = snap.journal.studentIdentity.trim();
  const allZonesOk = m1.inspectedZones.bedA && m1.inspectedZones.tank && m1.inspectedZones.pumpStation;
  const val = computeM1ValidationFromRecord(m1);
  const expectedScore = computeM1AutoScoreFromValidation(val);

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
  if (m2.status === 'AVAILABLE' && !m1.reportSubmitted) {
    return { ok: false, reason: 'Status M2 AVAILABLE palsu sebelum M1 selesai.' };
  }
  if (!snap.assessment || !isStrictInt(snap.assessment.autoScoreM1) || snap.assessment.autoScoreM1 !== expectedScore) {
    return { ok: false, reason: 'Skor otomatis tidak konsisten dengan evidence aktif.' };
  }
  if (snap.assessment.reviewStatus === 'REVIEW_REQUIRED' && !m1.reportSubmitted) {
    return { ok: false, reason: 'Status assessment REVIEW_REQUIRED palsu.' };
  }

  return { ok: true, validation: val, expectedScore };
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
      hardware: { installed: false, components: [] },
      wiring: { valid: false, connections: [] },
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
        M2: { status: 'LOCKED' },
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
        reviewStatus: 'NOT_SUBMITTED',
      },
      journal: {
        studentIdentity: '',
        entries: [],
        problemReport: null,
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
    const derived = deriveWaterFlowState({
      paused: clock.isPaused(),
      pumpOn: state.bedA.pump.on,
      hoseConnected: state.bedA.irrigation.hoseConnected,
      tankLevelPct: state.tank.levelPct,
      controlMode: state.bedA.pump.mode,
      wiringValid: state.wiring.valid,
      driverAvailable: state.bedA.driver.installed,
      hardwareFault: false,
    });
    state.bedA.irrigation.isFlowing = derived.isFlowing;
    state.bedA.irrigation.flowReason = derived.reason;
    return derived;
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
    const res = stepMoisture(
      {
        moistureIndex: state.bedA.moistureIndex,
        tankLevelPct: state.tank.levelPct,
        pumpOn: state.bedA.pump.on,
        hoseConnected: state.bedA.irrigation.hoseConnected,
        paused: clock.isPaused(),
        sunlightFactor: disp.sunlightFactor,
        controlMode: state.bedA.pump.mode,
        wiringValid: state.wiring.valid,
        driverAvailable: state.bedA.driver.installed,
        hardwareFault: false,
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

    // GHS-SUP-001: Credit manual media change ONLY when STUDENT is actively watering via student-operated pump!
    if (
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

  /**
   * Student-facing media status: strictly hides numeric moistureIndex in State 0 (before sensor installation).
   */
  function getStudentVisibleBedAStatus() {
    return {
      hasDigitalSensor: Boolean(state.bedA.sensor.installed),
      moistureNumber: state.bedA.sensor.installed ? Math.round(state.bedA.moistureIndex) : null,
      visual: state.bedA.visual,
      pumpOn: state.bedA.pump.on,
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
   * Strict allowlisted snapshot restoration (CP03-R1 / GHS-SUP-003).
   * Rejects invalid types, inconsistent evidence, forged progression/scores, or old schema versions
   * WITHOUT mutating live store state.
   */
  function restoreSnapshot(snap) {
    const check = validateSnapshotSchema(snap);
    if (!check.ok) return false;

    const fresh = buildInitialState();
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
    fresh.bedA.pump.source = snap.bedA.pump.source ?? null;
    fresh.bedA.irrigation.hoseConnected = snap.bedA.irrigation.hoseConnected;
    fresh.bedA.irrigation.totalWaterLiters = snap.bedA.irrigation.totalWaterLiters;
    fresh.bedA.irrigation.pumpCycles = snap.bedA.irrigation.pumpCycles;

    fresh.bedB.moistureIndex = snap.bedB.moistureIndex;
    fresh.bedB.visual = classifySoilVisual(snap.bedB.moistureIndex, params);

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
    syncDerivedFlowState();
    recomputeM1AutoScore();

    if (state.missions.M1.reportSubmitted) {
      state.missions.M1.status = 'REVIEW_REQUIRED';
      state.missions.M2.status = 'AVAILABLE';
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
    getStudentVisibleBedAStatus,
    exportSnapshot,
    restoreSnapshot,
    resetFullSession,
  };
}
