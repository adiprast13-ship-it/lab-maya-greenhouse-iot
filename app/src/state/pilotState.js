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

function smootherstep(t) {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function cubicBezierVec3(p0, p1, p2, p3, u) {
  const o = 1 - u;
  const b0 = o * o * o;
  const b1 = 3 * o * o * u;
  const b2 = 3 * o * u * u;
  const b3 = u * u * u;
  return [
    b0 * p0[0] + b1 * p1[0] + b2 * p2[0] + b3 * p3[0],
    b0 * p0[1] + b1 * p1[1] + b2 * p2[1] + b3 * p3[1],
    b0 * p0[2] + b1 * p1[2] + b2 * p2[2] + b3 * p3[2],
  ];
}

let cachedStartKey = '';
let cachedArcTable = null;

function getEntryArcTable(startPos) {
  const key = startPos.map((n) => Number(n).toFixed(3)).join(',');
  if (cachedArcTable && cachedStartKey === key) return cachedArcTable;

  const cam = denah.camera;
  const B0 = startPos;
  // Exterior J-arc ending at B3=[0, 1.54, 2.4] with exact -Z tangent (B3 - B2 = [0, 0, -2.8]) matching straight aisle glide!
  const B1 = [lerp(startPos[0], 0, 0.5), lerp(startPos[1], cam.align.pos[1], 0.59), lerp(startPos[2], cam.align.pos[2], 0.37)];
  const B2 = [cam.align.pos[0], cam.align.pos[1], cam.align.pos[2] + 2.8];
  const B3 = cam.align.pos;
  const END = cam.interior_stop.pos;

  const samples = [];
  const N1 = 90;
  const N2 = 45;
  let dist = 0;
  let prev = B0;
  for (let i = 0; i <= N1; i++) {
    const p = cubicBezierVec3(B0, B1, B2, B3, i / N1);
    if (i > 0) dist += Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]);
    samples.push({ dist, p });
    prev = p;
  }
  for (let i = 1; i <= N2; i++) {
    const p = lerpVec3(B3, END, i / N2);
    dist += Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]);
    samples.push({ dist, p });
    prev = p;
  }

  cachedStartKey = key;
  cachedArcTable = { samples, totalLen: dist };
  return cachedArcTable;
}

function sampleEntryArc(table, sNorm) {
  if (sNorm <= 0) return [...table.samples[0].p];
  if (sNorm >= 1) return [...table.samples[table.samples.length - 1].p];
  const target = sNorm * table.totalLen;
  const arr = table.samples;
  // Binary search for O(log N) exact interpolation
  let lo = 0;
  let hi = arr.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (arr[mid].dist < target) lo = mid;
    else hi = mid;
  }
  const span = arr[hi].dist - arr[lo].dist || 1;
  const w = (target - arr[lo].dist) / span;
  return lerpVec3(arr[lo].p, arr[hi].p, w);
}

/**
 * Computes C2-smooth, arc-length-parameterized door angle and camera pose for S03 entry.
 * - Single continuous spline (zero mid-flight stops, zero corner kinks, zero doorway offset)
 * - Enforces DENAH_3D constraint: doorway reaches 95 deg (>= 80 deg) well before camera crosses z = 0.
 */
export function computeEntryFrame(elapsedMs, { startPos } = {}) {
  const cam = denah.camera;
  const duration = cam.focus_ready_ms;
  const t = Math.max(0, elapsedMs);
  const progress = clamp01(t / duration);

  // Doors swing smoothly to full 95 deg by clear_door_by_ms (950ms), well before camera reaches doorway (~1730ms)
  const doorProgress = smootherstep(t / cam.clear_door_by_ms);
  const doorAngleDeg = lerp(0, 95, doorProgress);

  // Arc-length parameterized smootherstep (zero velocity & zero acceleration at both start and arrival!)
  const sNorm = smootherstep(progress);
  const origin = Array.isArray(startPos) && startPos.length === 3 ? startPos : cam.lobby.pos;
  const table = getEntryArcTable(origin);
  const pos = progress >= 1 ? [...cam.interior_stop.pos] : sampleEntryArc(table, sNorm);

  // Smooth C2 look-at curve keeping the open doorway and central melon aisle cleanly centered
  const look =
    progress >= 1
      ? [...cam.interior_stop.look]
      : cubicBezierVec3(
          cam.lobby.look,
          [0, 1.52, -4.3],
          [0, 1.45, -5.0],
          cam.interior_stop.look,
          sNorm
        );

  return {
    elapsedMs: t,
    progress,
    smoothProgress: sNorm,
    doorAngleDeg,
    pos,
    look,
    warpIntensity: 0,
    crossedThreshold: pos[2] <= 0,
    done: t >= duration,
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
