import { createVirtualClock } from '../clock/virtualClock.js';
import {
  DEFAULT_MOISTURE_PARAMS,
  classifySoilVisual,
  stepMoisture,
} from './moistureModel.js';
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
    clock.reset(0);
    state.bedA.moistureIndex = params.initialMoistureBedA;
    state.bedA.visual = classifySoilVisual(params.initialMoistureBedA, params);
    state.bedA.pump.on = false;
    state.bedA.irrigation.isFlowing = false;
    state.bedA.irrigation.totalWaterLiters = 0;
    state.tank.levelPct = params.initialTankLevelPct;
    syncClockSnapshot();
    addJournal('SIM_RESET', 'Simulasi manual direset ke kondisi awal (Hari 1, 07:00, Pompa OFF).');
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
    return JSON.parse(JSON.stringify(state));
  }

  function restoreSnapshot(snap) {
    if (!snap || typeof snap !== 'object') return false;
    Object.assign(state, buildInitialState(), snap);
    clock.reset(snap.clock?.nowSec || 0);
    clock.setPaused(Boolean(snap.clock?.paused));
    syncClockSnapshot();
    if (state.sceneId === SCENES.S03 && state.s03Phase === S03_PHASES.ENTERING) {
      state.s03Phase = S03_PHASES.EXPLORE;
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
