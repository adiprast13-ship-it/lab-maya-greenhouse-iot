import denah from '../config/denah3d.json' with { type: 'json' };

export const STAGES = Object.freeze({
  COVER: 'COVER',
  LOBBY_LOADING: 'LOBBY_LOADING',
  LOBBY_READY: 'LOBBY_READY',
  ENTERING: 'ENTERING',
  EXPLORE: 'EXPLORE',
});

export const COMPONENTS = Object.freeze({
  sensor: {
    id: 'sensor',
    name: 'Sensor',
    shortLabel: 'Sensor A',
    role: 'Membaca kelembapan media tanam di dekat akar melon (indeks 0–100) dan mengirim paket pembacaan beserta waktu ukur.',
    pilotNote: 'Titik awal data pada sistem irigasi.',
  },
  controller: {
    id: 'controller',
    name: 'Pengendali',
    shortLabel: 'Pengendali',
    role: 'Mengevaluasi aturan irigasi terhadap data sensor terbaru dan memutuskan perintah ON/OFF untuk pompa.',
    pilotNote: 'Menyimpan keadaan pompa masing-masing bedeng dan mengirim status ke jaringan.',
  },
  pump: {
    id: 'pump',
    name: 'Pompa',
    shortLabel: 'Pompa',
    role: 'Menjalankan perintah ON/OFF dari pengendali untuk mengalirkan air dari tandon melalui pipa ke bedeng.',
    pilotNote: 'Aktuator fisik simulasi — hanya bertindak berdasarkan perintah pengendali.',
  },
  dashboard: {
    id: 'dashboard',
    name: 'Dasbor',
    shortLabel: 'Dasbor',
    role: 'Menampilkan angka indeks, umur data, dan status pompa secara jarak jauh lewat jaringan.',
    pilotNote: 'Fungsi pemantauan saja — tidak mengendalikan pompa secara langsung.',
  },
});

export const QUIZ_OPTIONS = Object.freeze([
  {
    id: 'opt-a',
    label: 'A. Alur kendali: Sensor → Pengendali → Pompa; Alur pantau: Pengendali → Jaringan → Dasbor',
    correct: true,
    feedback: 'Tepat! Sensor membaca media tanam, pengendali memutuskan, pompa bertindak, dan dasbor memantau lewat jaringan.',
  },
  {
    id: 'opt-b',
    label: 'B. Alur kendali: Dasbor → Pompa → Sensor; Alur pantau: Pompa → Pengendali',
    correct: false,
    feedback: 'Belum tepat. Petunjuk: dasbor hanya menampilkan pemantauan jarak jauh, sedangkan keputusan menyalakan pompa dibuat oleh pengendali dari pembacaan sensor.',
  },
  {
    id: 'opt-c',
    label: 'C. Alur kendali: Sensor → Dasbor → Pompa; Pengendali hanya mencatat log',
    correct: false,
    feedback: 'Belum tepat. Petunjuk: bila jaringan dasbor putus, pompa lokal tetap harus dikendalikan langsung oleh pengendali yang menerima data sensor.',
  },
]);

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpVec3(a, b, t) {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}

function easeInOutCubic(t) {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutCubic(t) {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

/**
 * Computes deterministic door angle, camera pose, and warp streak opacity for S03 entry.
 * Enforces DENAH_3D constraint: doorway is >= 80 deg open before camera crosses z = 0.
 */
export function computeEntryFrame(elapsedMs) {
  const cam = denah.camera;
  const t = Math.max(0, elapsedMs);

  // Doors start opening at 0ms and reach full 95 deg by 480ms (well before clear_door_by_ms=550 & crossing=700)
  const doorProgress = easeOutCubic(clamp01(t / 480));
  const doorAngleDeg = lerp(0, 95, doorProgress);

  let pos = cam.lobby.pos;
  let look = cam.lobby.look;
  let warpIntensity = 0;

  if (t <= cam.align.t_ms) {
    const u = easeInOutCubic(t / cam.align.t_ms);
    pos = lerpVec3(cam.lobby.pos, cam.align.pos, u);
    look = lerpVec3(cam.lobby.look, cam.align.look, u);
    warpIntensity = 0;
  } else if (t <= cam.crossing.target_t_ms) {
    const u = clamp01((t - cam.align.t_ms) / (cam.crossing.target_t_ms - cam.align.t_ms));
    const eased = u * u * (1.5 - 0.5 * u);
    pos = lerpVec3(cam.align.pos, cam.crossing.pos, eased);
    look = lerpVec3(cam.align.look, cam.crossing.look, eased);
    warpIntensity = clamp01((t - cam.align.t_ms) / 220) * 0.85;
  } else if (t <= cam.through.t_ms) {
    const u = clamp01((t - cam.crossing.target_t_ms) / (cam.through.t_ms - cam.crossing.target_t_ms));
    pos = lerpVec3(cam.crossing.pos, cam.through.pos, u);
    look = lerpVec3(cam.crossing.look, cam.through.look, u);
    warpIntensity = 0.85;
  } else if (t <= cam.interior_stop.t_ms) {
    const u = easeOutCubic((t - cam.through.t_ms) / (cam.interior_stop.t_ms - cam.through.t_ms));
    pos = lerpVec3(cam.through.pos, cam.interior_stop.pos, u);
    look = lerpVec3(cam.through.look, cam.interior_stop.look, u);
    warpIntensity = lerp(0.85, 0, clamp01(u * 1.15));
  } else {
    pos = [...cam.interior_stop.pos];
    look = [...cam.interior_stop.look];
    warpIntensity = 0;
  }

  return {
    elapsedMs: t,
    doorAngleDeg,
    pos,
    look,
    warpIntensity,
    crossedThreshold: pos[2] <= 0,
    done: t >= cam.focus_ready_ms,
    highlightSensorA: t >= cam.interior_stop.t_ms,
  };
}

export function createPilotStore({ reducedMotion = false, renderMode = '3d', muted = true } = {}) {
  const state = {
    stage: STAGES.COVER,
    renderMode,
    reducedMotion,
    muted,
    entryCount: 0,
    entryElapsedMs: 0,
    entryTimerActive: false,
    explored: {
      sensor: false,
      controller: false,
      pump: false,
      dashboard: false,
    },
    selectedComponent: null,
    quizSelected: null,
    quizStatus: 'idle',
    quizFeedback: '',
    pilotCompleted: false,
  };

  function openLab() {
    if (state.stage !== STAGES.COVER) return false;
    state.stage = state.renderMode === '2d' ? STAGES.LOBBY_READY : STAGES.LOBBY_LOADING;
    return true;
  }

  function markLobbyReady() {
    if (state.stage === STAGES.LOBBY_LOADING) {
      state.stage = STAGES.LOBBY_READY;
      return true;
    }
    return false;
  }

  function force2DMode() {
    state.renderMode = '2d';
    if (state.stage === STAGES.LOBBY_LOADING) {
      state.stage = STAGES.LOBBY_READY;
    }
    if (state.stage === STAGES.ENTERING) {
      finishEntry();
    }
    return true;
  }

  function startEntry() {
    // Idempotent: ignore rapid double taps/clicks once outside LOBBY_READY
    if (state.stage !== STAGES.LOBBY_READY) return false;
    state.entryCount += 1;
    state.entryElapsedMs = 0;
    state.stage = STAGES.ENTERING;
    state.entryTimerActive = true;
    return true;
  }

  function finishEntry() {
    if (state.stage !== STAGES.ENTERING) return false;
    state.entryElapsedMs = denah.camera.focus_ready_ms;
    state.entryTimerActive = false;
    state.stage = STAGES.EXPLORE;
    return true;
  }

  function selectComponent(id) {
    if (state.stage !== STAGES.EXPLORE) return false;
    if (!Object.prototype.hasOwnProperty.call(COMPONENTS, id)) return false;
    state.selectedComponent = id;
    state.explored[id] = true;
    return true;
  }

  function allComponentsExplored() {
    return Object.values(state.explored).every(Boolean);
  }

  function submitQuiz(optionId) {
    if (state.stage !== STAGES.EXPLORE) return false;
    const option = QUIZ_OPTIONS.find((o) => o.id === optionId);
    if (!option) return false;
    state.quizSelected = optionId;
    state.quizFeedback = option.feedback;
    if (option.correct) {
      state.quizStatus = 'correct';
      state.pilotCompleted = true;
    } else {
      state.quizStatus = 'wrong';
      // Explicitly preserve exploration progress on wrong answer (QA P06)
    }
    return true;
  }

  function setReducedMotion(val) {
    state.reducedMotion = Boolean(val);
  }

  function setMuted(val) {
    state.muted = Boolean(val);
  }

  function returnToLobby() {
    state.stage = STAGES.LOBBY_READY;
    state.entryTimerActive = false;
    state.entryElapsedMs = 0;
  }

  return {
    state,
    openLab,
    markLobbyReady,
    force2DMode,
    startEntry,
    finishEntry,
    selectComponent,
    allComponentsExplored,
    submitQuiz,
    setReducedMotion,
    setMuted,
    returnToLobby,
  };
}
