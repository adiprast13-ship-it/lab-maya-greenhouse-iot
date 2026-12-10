import { createVirtualClock } from '../clock/virtualClock.js';
import {
  DEFAULT_MOISTURE_PARAMS,
  clamp,
  classifySoilVisual,
  stepMoisture,
} from './moistureModel.js';
import { SNAPSHOT_SCHEMA_VERSION } from '../storage/localSession.js';
import { computeEntryFrame } from '../../state/pilotState.js';

export { computeEntryFrame };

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

/**
 * Single Source of Truth store (Blueprint v1.0 Bab VI §6.1-6.4, §6.8, §6.10).
 * World starts strictly at State 0 (Conventional Greenhouse):
 * - No pre-installed IoT hardware
 * - No active dashboard
 * - No digital moisture numbers exposed to student before sensor installation
 */
export function createGreenhouseStore({
  reducedMotion = false,
  renderMode = '3d',
  muted = true,
  params = DEFAULT_MOISTURE_PARAMS,
} = {}) {
  const clock = createVirtualClock(0);

  function buildInitialState() {
    const bedAMoist = params.initialMoistureBedA;
    const bedBMoist = params.initialMoistureBedB;
    return {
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
        pump: { on: false, mode: 'MANUAL' },
        driver: { installed: false },
        sensor: { installed: false },
        irrigation: {
          hoseConnected: true,
          isFlowing: false,
          totalWaterLiters: 0,
          pumpCycles: 0,
        },
      },
      bedB: {
        moistureIndex: bedBMoist,
        visual: classifySoilVisual(bedBMoist, params),
        pump: { on: false, mode: 'MANUAL' },
        sensor: { installed: false },
        irrigation: {
          hoseConnected: false,
          isFlowing: false,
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
          inspectedZones: { bedA: false, tank: false, pumpStation: false },
          pumpTurnedOn: false,
          pumpTurnedOff: false,
          mediaChangedByWatering: false,
          noAttendantScenarioDone: false,
          forgotPumpOffScenarioDone: false,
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

  function addJournal(eventType, detail) {
    state.journal.entries.push({
      timeSec: clock.getNowSec(),
      clockLabel: clock.getClockDisplay().label,
      sceneId: state.sceneId,
      eventType,
      detail,
    });
    // Bound journal size per Bab XVII §17.2
    if (state.journal.entries.length > 200) {
      state.journal.entries.shift();
    }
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

  function startFromCover() {
    if (state.sceneId !== SCENES.S00) return false;
    state.sceneId = SCENES.S01;
    addJournal('SESSION_START', 'Siswa membuka Lab Maya dari halaman sampul.');
    return true;
  }

  function submitIdentity(name) {
    const cleaned = String(name || '').trim();
    if (cleaned.length < 2) return false;
    state.journal.studentIdentity = cleaned;
    state.sceneId = SCENES.S02;
    addJournal('IDENTITY_SAVED', `Identitas sesi lokal dicatat: ${cleaned}`);
    return true;
  }

  function acceptBriefing() {
    if (state.sceneId !== SCENES.S02) return false;
    state.sceneId = SCENES.S03;
    state.s03Phase = state.renderMode === '2d' ? S03_PHASES.LOBBY_READY : S03_PHASES.LOBBY_LOADING;
    state.missions.M1.status = 'IN_PROGRESS';
    addJournal('BRIEFING_ACCEPTED', 'Siswa menerima peran Junior IoT Engineer untuk Misi 1.');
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
    addJournal('ENTER_GREENHOUSE', 'Pintu greenhouse dibuka; siswa masuk ke State 0 Konvensional.');
    return true;
  }

  function inspectZoneS03(zoneId) {
    if (state.sceneId !== SCENES.S03 || state.s03Phase !== S03_PHASES.EXPLORE) return false;
    if (!Object.prototype.hasOwnProperty.call(state.missions.M1.inspectedZones, zoneId)) return false;
    state.missions.M1.inspectedZones[zoneId] = true;
    if (zoneId === 'bedA') state.bedA.soilInspected = true;
    addJournal('INSPECT_STATE0', `Siswa mengamati zona konvensional: ${zoneId}`);
    return true;
  }

  function allS03ZonesInspected() {
    return Object.values(state.missions.M1.inspectedZones).every(Boolean);
  }

  function proceedToS04() {
    if (state.sceneId !== SCENES.S03 || !allS03ZonesInspected()) return false;
    state.sceneId = SCENES.S04;
    addJournal('START_MANUAL_IRRIGATION', 'Masuk S04: Praktik penyiraman manual.');
    return true;
  }

  function inspectBedAMedia() {
    state.bedA.soilInspected = true;
    addJournal('INSPECT_MEDIA_VISUAL', `Inspeksi visual Bed A: ${state.bedA.visual.label}`);
    return state.bedA.visual;
  }

  function setManualPump(on) {
    const next = Boolean(on);
    if (state.bedA.pump.on === next) return false;
    state.bedA.pump.on = next;
    state.bedA.irrigation.isFlowing = Boolean(next && state.bedA.irrigation.hoseConnected && state.tank.levelPct > 0);
    if (next) {
      state.missions.M1.pumpTurnedOn = true;
      state.bedA.irrigation.pumpCycles += 1;
      addJournal('MANUAL_PUMP_ON', 'Sakelar pompa manual dinyalakan (ON).');
    } else {
      state.missions.M1.pumpTurnedOff = true;
      addJournal('MANUAL_PUMP_OFF', 'Sakelar pompa manual dimatikan (OFF).');
    }
    recomputeM1AutoScore();
    return true;
  }

  function refillTank() {
    state.tank.levelPct = 100;
    state.bedA.irrigation.isFlowing = Boolean(state.bedA.pump.on && state.bedA.irrigation.hoseConnected);
    addJournal('TANK_REFILLED', 'Tangki air diisi ulang secara manual (100%).');
    return true;
  }

  function setPaused(paused) {
    clock.setPaused(paused);
    syncClockSnapshot();
    if (paused) {
      state.bedA.irrigation.isFlowing = false;
    } else {
      state.bedA.irrigation.isFlowing = Boolean(state.bedA.pump.on && state.bedA.irrigation.hoseConnected && state.tank.levelPct > 0);
    }
    return clock.isPaused();
  }

  function stepLogicalTick(dtSec) {
    const prevBand = state.bedA.visual.band;
    const prevMoisture = state.bedA.moistureIndex;
    const disp = clock.getClockDisplay();
    const res = stepMoisture(
      {
        moistureIndex: state.bedA.moistureIndex,
        tankLevelPct: state.tank.levelPct,
        pumpOn: state.bedA.pump.on,
        hoseConnected: state.bedA.irrigation.hoseConnected,
        sunlightFactor: disp.sunlightFactor,
      },
      dtSec,
      params
    );
    state.bedA.moistureIndex = res.moistureIndex;
    state.bedA.visual = res.visual;
    state.tank.levelPct = res.tankLevelPct;
    state.bedA.irrigation.isFlowing = res.isFlowing;
    state.bedA.irrigation.totalWaterLiters += res.waterUsedLiters;

    if (state.bedA.pump.on && res.moistureIndex > prevMoisture && res.visual.band !== prevBand) {
      state.missions.M1.mediaChangedByWatering = true;
    }
    if (state.bedA.pump.on && res.moistureIndex - params.initialMoistureBedA >= 12) {
      state.missions.M1.mediaChangedByWatering = true;
    }
  }

  function advanceVirtualSeconds(seconds) {
    if (clock.isPaused()) return 0;
    const ticks = clock.advanceSeconds(seconds, (dt) => {
      stepLogicalTick(dt);
    });
    syncClockSnapshot();
    recomputeM1AutoScore();
    return ticks;
  }

  function runScenarioNoAttendant() {
    // Petugas meninggalkan greenhouse selama 4 jam dengan pompa OFF -> media mengering
    if (clock.isPaused()) clock.setPaused(false);
    state.bedA.pump.on = false;
    state.missions.M1.pumpTurnedOff = true;
    // Start from moderate moisture if already bone-dry so student observes real drying transition
    if (state.bedA.moistureIndex < 45) {
      state.bedA.moistureIndex = 50;
      state.bedA.visual = classifySoilVisual(50, params);
    }
    clock.advanceHours(4, (dt) => stepLogicalTick(dt));
    syncClockSnapshot();
    if (state.bedA.visual.band === 'DRY') {
      state.missions.M1.noAttendantScenarioDone = true;
    }
    addJournal(
      'SCENARIO_NO_ATTENDANT',
      `Petugas meninggalkan greenhouse 4 jam (pompa OFF) → kondisi media menjadi: ${state.bedA.visual.label}.`
    );
    recomputeM1AutoScore();
    return state.bedA.visual;
  }

  function runScenarioForgotPumpOff() {
    // Pompa lupa dimatikan selama 45 menit (2700 detik) -> media jenuh/terlalu basah
    if (clock.isPaused()) clock.setPaused(false);
    if (state.tank.levelPct < 40) state.tank.levelPct = 100;
    state.bedA.pump.on = true;
    state.missions.M1.pumpTurnedOn = true;
    state.bedA.irrigation.pumpCycles += 1;
    clock.advanceMinutes(45, (dt) => stepLogicalTick(dt));
    syncClockSnapshot();
    if (state.bedA.visual.band === 'WET') {
      state.missions.M1.forgotPumpOffScenarioDone = true;
      state.missions.M1.mediaChangedByWatering = true;
    }
    addJournal(
      'SCENARIO_FORGOT_PUMP_OFF',
      `Pompa lupa dimatikan 45 menit (pompa ON) → kondisi media menjadi: ${state.bedA.visual.label}.`
    );
    recomputeM1AutoScore();
    return state.bedA.visual;
  }

  function resetManualSimulation() {
    // True deterministic reset of S04 physical + M1 practice state (Codex Audit GHS-REV-004).
    // Preserves student identity & S03 zone inspection while resetting all S04 physical conditions,
    // counters, practice flags, report status, and auto score back to clean S04 entry state.
    clock.reset(0);
    state.bedA.moistureIndex = params.initialMoistureBedA;
    state.bedA.visual = classifySoilVisual(params.initialMoistureBedA, params);
    state.bedA.soilInspected = false;
    state.bedA.pump.on = false;
    state.bedA.irrigation.isFlowing = false;
    state.bedA.irrigation.totalWaterLiters = 0;
    state.bedA.irrigation.pumpCycles = 0;

    state.bedB.moistureIndex = params.initialMoistureBedB;
    state.bedB.visual = classifySoilVisual(params.initialMoistureBedB, params);
    state.tank.levelPct = params.initialTankLevelPct;

    const m = state.missions.M1;
    m.status = 'IN_PROGRESS';
    m.pumpTurnedOn = false;
    m.pumpTurnedOff = false;
    m.mediaChangedByWatering = false;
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

    syncClockSnapshot();
    addJournal(
      'SIM_RESET',
      'Simulasi & praktik manual direset penuh ke kondisi awal S04 (Hari 1, 07:00, Pompa OFF, bukti praktik dibersihkan).'
    );
    return true;
  }

  function getM1PracticeValidation() {
    const m = state.missions.M1;
    const pumpCycleOk = Boolean(m.pumpTurnedOn && m.pumpTurnedOff);
    return {
      pumpCycleOk,
      mediaChangedOk: Boolean(m.mediaChangedByWatering),
      noAttendantOk: Boolean(m.noAttendantScenarioDone),
      forgotPumpOffOk: Boolean(m.forgotPumpOffScenarioDone),
      readyForS05: Boolean(
        pumpCycleOk &&
          m.mediaChangedByWatering &&
          m.noAttendantScenarioDone &&
          m.forgotPumpOffScenarioDone
      ),
    };
  }

  function recomputeM1AutoScore() {
    const v = getM1PracticeValidation();
    let score = 0;
    if (v.pumpCycleOk) score += 1;
    if (v.mediaChangedOk) score += 1;
    if (v.noAttendantOk) score += 1;
    if (v.forgotPumpOffOk) score += 1;
    state.assessment.autoScoreM1 = score;
  }

  function proceedToS05() {
    const v = getM1PracticeValidation();
    if (state.sceneId !== SCENES.S04 || !v.readyForS05) return false;
    state.bedA.pump.on = false;
    state.bedA.irrigation.isFlowing = false;
    state.sceneId = SCENES.S05;
    addJournal('ENTER_S05_PROBLEM_ID', 'Seluruh praktik manual S04 tuntas; masuk S05 Identifikasi Masalah.');
    return true;
  }

  function submitProblemReport({ observationNotes, selectedWeaknesses, automationProposal }) {
    const notes = String(observationNotes || '').trim();
    const proposal = String(automationProposal || '').trim();
    const weaknesses = Array.isArray(selectedWeaknesses)
      ? selectedWeaknesses.filter((id) => MANUAL_WEAKNESS_OPTIONS.some((o) => o.id === id))
      : [];
    const practice = getM1PracticeValidation();

    if (!practice.readyForS05 || notes.length < 10 || weaknesses.length < 2 || proposal.length < 10) {
      return {
        ok: false,
        reason:
          'Pastikan praktik manual selesai, catatan observasi & usulan otomatisasi terisi (min. 10 karakter), dan minimal 2 kelemahan sistem dipilih.',
      };
    }

    const m = state.missions.M1;
    m.observationNotes = notes;
    m.selectedWeaknesses = weaknesses;
    m.automationProposal = proposal;
    m.reportSubmitted = true;
    // Bab V line 293 & Bab VII line 969: open answers are flagged REVIEW_REQUIRED for teacher, NOT auto-graded as full 10/10
    m.status = 'REVIEW_REQUIRED';
    state.missions.M2.status = 'AVAILABLE';
    state.assessment.reviewStatus = 'REVIEW_REQUIRED';
    recomputeM1AutoScore();

    state.journal.problemReport = {
      studentIdentity: state.journal.studentIdentity,
      submittedAtSec: clock.getNowSec(),
      autoPracticeScore: `${state.assessment.autoScoreM1}/${state.assessment.autoMaxM1}`,
      openAnswerPointsPendingTeacherReview: state.assessment.reviewRequiredMaxM1,
      observationNotes: notes,
      selectedWeaknesses: weaknesses.map((id) => MANUAL_WEAKNESS_OPTIONS.find((o) => o.id === id)?.label || id),
      automationProposal: proposal,
      simulationBoundaryNotice:
        'Catatan: Pengujian ini membuktikan keterbatasan pengendalian manual dalam simulasi, bukan hasil budidaya tanaman nyata.',
    };
    addJournal('PROBLEM_REPORT_SUBMITTED', 'Problem Identification Report Misi 1 disimpan (jawaban terbuka bertanda REVIEW_REQUIRED).');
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
      tankLevelPct: Math.round(state.tank.levelPct),
    };
  }

  function exportSnapshot() {
    const copy = JSON.parse(JSON.stringify(state));
    copy.schemaVersion = SNAPSHOT_SCHEMA_VERSION;
    return copy;
  }

  function safeNonNegNum(val, fallback = 0, max = 1e9) {
    return typeof val === 'number' && Number.isFinite(val) ? clamp(val, 0, max) : fallback;
  }

  function safeText(val, maxLen = 2000) {
    return typeof val === 'string' ? val.slice(0, maxLen) : '';
  }

  /**
   * Strict allowlisted snapshot restoration (Codex Audit GHS-REV-005):
   * - Validates schemaVersion, enums, nested objects, and clamps all numbers.
   * - Enforces State 0 hardware/dashboard invariants.
   * - Recomputes visual state, mission status, and auto score strictly from verified evidence (never trusts serialized score).
   */
  function restoreSnapshot(snap) {
    if (!snap || typeof snap !== 'object' || Array.isArray(snap)) return false;
    if (snap.schemaVersion !== SNAPSHOT_SCHEMA_VERSION) return false;

    const validScenes = new Set(Object.values(SCENES));
    const validPhases = new Set(Object.values(S03_PHASES));
    if (!validScenes.has(snap.sceneId)) return false;
    if (snap.s03Phase !== undefined && !validPhases.has(snap.s03Phase)) return false;

    const fresh = buildInitialState();

    // Allowlisted user preferences
    fresh.renderMode = snap.renderMode === '2d' ? '2d' : '3d';
    fresh.reducedMotion = Boolean(snap.reducedMotion);
    fresh.muted = snap.muted !== false;
    fresh.entryCount = Math.floor(safeNonNegNum(snap.entryCount, 0, 1000));
    fresh.entryElapsedMs = safeNonNegNum(snap.entryElapsedMs, 0, 10000);
    fresh.actualEntryMs = safeNonNegNum(snap.actualEntryMs, 0, 60000);

    // Clock
    const nowSec = Math.floor(safeNonNegNum(snap.clock?.nowSec, 0, 86400 * 365));
    const paused = Boolean(snap.clock?.paused);

    // Tank & beds (strictly clamped [0, 100])
    fresh.tank.levelPct = clamp(
      typeof snap.tank?.levelPct === 'number' && Number.isFinite(snap.tank.levelPct)
        ? snap.tank.levelPct
        : params.initialTankLevelPct,
      0,
      100
    );

    const bedAMoist = clamp(
      typeof snap.bedA?.moistureIndex === 'number' && Number.isFinite(snap.bedA.moistureIndex)
        ? snap.bedA.moistureIndex
        : params.initialMoistureBedA,
      0,
      100
    );
    const bedBMoist = clamp(
      typeof snap.bedB?.moistureIndex === 'number' && Number.isFinite(snap.bedB.moistureIndex)
        ? snap.bedB.moistureIndex
        : params.initialMoistureBedB,
      0,
      100
    );

    fresh.bedA.moistureIndex = bedAMoist;
    fresh.bedA.visual = classifySoilVisual(bedAMoist, params);
    fresh.bedA.soilInspected = Boolean(snap.bedA?.soilInspected);
    fresh.bedA.pump.on = Boolean(snap.bedA?.pump?.on);
    fresh.bedA.irrigation.hoseConnected = true;
    fresh.bedA.irrigation.isFlowing = Boolean(!paused && fresh.bedA.pump.on && fresh.tank.levelPct > 0);
    fresh.bedA.irrigation.totalWaterLiters = safeNonNegNum(snap.bedA?.irrigation?.totalWaterLiters, 0, 1e6);
    fresh.bedA.irrigation.pumpCycles = Math.floor(safeNonNegNum(snap.bedA?.irrigation?.pumpCycles, 0, 10000));

    fresh.bedB.moistureIndex = bedBMoist;
    fresh.bedB.visual = classifySoilVisual(bedBMoist, params);

    // Journal & identity (strict plain strings, bounded)
    const identity = safeText(snap.journal?.studentIdentity, 120).trim();
    fresh.journal.studentIdentity = identity;
    if (Array.isArray(snap.journal?.entries)) {
      fresh.journal.entries = snap.journal.entries
        .slice(-200)
        .filter((e) => e && typeof e === 'object')
        .map((e) => ({
          timeSec: Math.floor(safeNonNegNum(e.timeSec, 0, 86400 * 365)),
          clockLabel: safeText(e.clockLabel, 64),
          sceneId: validScenes.has(e.sceneId) ? e.sceneId : SCENES.S00,
          eventType: safeText(e.eventType, 64),
          detail: safeText(e.detail, 400),
        }));
    }

    // M1 Evidence (allowlisted fields only; score & statuses ALWAYS recomputed!)
    const rawM1 = snap.missions?.M1;
    const m1 = fresh.missions.M1;
    if (rawM1 && typeof rawM1 === 'object') {
      m1.inspectedZones = {
        bedA: Boolean(rawM1.inspectedZones?.bedA),
        tank: Boolean(rawM1.inspectedZones?.tank),
        pumpStation: Boolean(rawM1.inspectedZones?.pumpStation),
      };
      m1.pumpTurnedOn = Boolean(rawM1.pumpTurnedOn);
      m1.pumpTurnedOff = Boolean(rawM1.pumpTurnedOff);
      m1.mediaChangedByWatering = Boolean(rawM1.mediaChangedByWatering);
      m1.noAttendantScenarioDone = Boolean(rawM1.noAttendantScenarioDone);
      m1.forgotPumpOffScenarioDone = Boolean(rawM1.forgotPumpOffScenarioDone);
      m1.observationNotes = safeText(rawM1.observationNotes, 2000).trim();
      m1.automationProposal = safeText(rawM1.automationProposal, 2000).trim();
      m1.selectedWeaknesses = Array.isArray(rawM1.selectedWeaknesses)
        ? Array.from(
            new Set(
              rawM1.selectedWeaknesses.filter((id) => MANUAL_WEAKNESS_OPTIONS.some((o) => o.id === id))
            )
          )
        : [];
    }

    // Enforce scene progression gates against verified evidence
    const allZonesOk = Object.values(m1.inspectedZones).every(Boolean);
    const practiceReady = Boolean(
      m1.pumpTurnedOn &&
        m1.pumpTurnedOff &&
        m1.mediaChangedByWatering &&
        m1.noAttendantScenarioDone &&
        m1.forgotPumpOffScenarioDone
    );

    let targetScene = snap.sceneId;
    if (targetScene !== SCENES.S00 && targetScene !== SCENES.S01 && identity.length < 2) {
      targetScene = SCENES.S01;
    } else if (targetScene === SCENES.S04 && !allZonesOk) {
      targetScene = SCENES.S03;
    } else if (targetScene === SCENES.S05 && !practiceReady) {
      targetScene = allZonesOk ? SCENES.S04 : SCENES.S03;
    }

    fresh.sceneId = targetScene;
    fresh.s03Phase =
      snap.s03Phase === S03_PHASES.ENTERING
        ? S03_PHASES.EXPLORE
        : snap.s03Phase || (targetScene === SCENES.S03 ? S03_PHASES.LOBBY_READY : S03_PHASES.EXPLORE);
    if (targetScene === SCENES.S03 && allZonesOk) {
      fresh.s03Phase = S03_PHASES.EXPLORE;
    }

    // Recompute report validity & scores strictly from evidence (never trust serialized score!)
    const validReportSubmitted = Boolean(
      rawM1?.reportSubmitted &&
        practiceReady &&
        m1.observationNotes.length >= 10 &&
        m1.selectedWeaknesses.length >= 2 &&
        m1.automationProposal.length >= 10
    );
    m1.reportSubmitted = validReportSubmitted;

    // Commit sanitized state atomically
    Object.keys(state).forEach((k) => delete state[k]);
    Object.assign(state, fresh);

    clock.reset(nowSec);
    clock.setPaused(paused);
    syncClockSnapshot();
    recomputeM1AutoScore();

    if (validReportSubmitted) {
      state.missions.M1.status = 'REVIEW_REQUIRED';
      state.missions.M2.status = 'AVAILABLE';
      state.assessment.reviewStatus = 'REVIEW_REQUIRED';
      state.journal.problemReport = {
        studentIdentity: state.journal.studentIdentity,
        submittedAtSec: Math.floor(safeNonNegNum(snap.journal?.problemReport?.submittedAtSec, nowSec, 86400 * 365)),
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
    } else if (targetScene === SCENES.S03 || targetScene === SCENES.S04 || targetScene === SCENES.S05) {
      state.missions.M1.status = 'IN_PROGRESS';
      state.missions.M2.status = 'LOCKED';
      state.assessment.reviewStatus = 'NOT_SUBMITTED';
      state.journal.problemReport = null;
    }

    return true;
  }

  function resetFullSession() {
    clock.reset(0);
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
