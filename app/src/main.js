import './styles.css';
import {
  COMPONENTS,
  QUIZ_OPTIONS,
  STAGES,
  computeEntryFrame,
  createPilotStore,
} from './state/pilotState.js';
import { AudioManager } from './audio/audioManager.js';
import { GreenhouseScene, detectWebGLSupport } from './scene/GreenhouseScene.js';

const mediaReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const store = createPilotStore({
  reducedMotion: mediaReduced,
  renderMode: '3d',
  muted: true,
});
const audio = new AudioManager();

const appEl = document.getElementById('app');
const screenCover = document.getElementById('screen-cover');
const screenStage = document.getElementById('screen-stage');
const openLabBtn = document.getElementById('open-lab-btn');
const startBtn = document.getElementById('greenhouse-start');
const skipEntryBtn = document.getElementById('skip-entry-btn');
const toggleMotionBtn = document.getElementById('toggle-motion-btn');
const toggle2DBtn = document.getElementById('toggle-2d-btn');
const toggleAudioBtn = document.getElementById('toggle-audio-btn');
const dioramaViewport = document.getElementById('diorama-viewport');
const webglMount = document.getElementById('webgl-mount');
const fallback2DLayer = document.getElementById('fallback-2d-layer');
const loadingOverlay = document.getElementById('loading-overlay');
const entryHud = document.getElementById('entry-hud');
const hotspotOverlay = document.getElementById('hotspot-overlay');
const modeBadge = document.getElementById('mode-badge');
const lobbyFooter = document.getElementById('lobby-footer');
const missionPanel = document.getElementById('mission-panel');
const missionHeading = document.getElementById('mission-heading');
const componentDetail = document.getElementById('component-detail');
const exploreProgress = document.getElementById('explore-progress');
const quizLockNote = document.getElementById('quiz-lock-note');
const quizOptionsEl = document.getElementById('quiz-options');
const quizFeedbackEl = document.getElementById('quiz-feedback');
const pilotCompleteBox = document.getElementById('pilot-complete-box');
const backLobbyBtn = document.getElementById('back-lobby-btn');
const coverDesktopTitleTarget = document.querySelector('.cover-hero-desktop');

let scene3d = null;
let desktopSrHeading = null;
let entryRafId = null;
let entryCutTimerId = null;
let entryStartWallMs = 0;
let warpAudioPlayed = false;
const entryTrace = [];

const FALLBACK_2D_POSITIONS = {
  sensor: { left: '37%', top: '62%' },
  controller: { left: '31%', top: '44%' },
  pump: { left: '66%', top: '57%' },
  dashboard: { left: '62%', top: '39%' },
};

function syncCoverHeadingAccessibility() {
  const isMobile = window.innerWidth < 768;
  const mobileTitle = document.getElementById('cover-title');
  if (isMobile) {
    mobileTitle.removeAttribute('aria-hidden');
    if (desktopSrHeading) {
      desktopSrHeading.remove();
      desktopSrHeading = null;
    }
    screenCover.setAttribute('aria-labelledby', 'cover-title');
  } else {
    mobileTitle.setAttribute('aria-hidden', 'true');
    if (!desktopSrHeading) {
      desktopSrHeading = document.createElement('h1');
      desktopSrHeading.id = 'cover-title-sr';
      desktopSrHeading.className = 'sr-only';
      desktopSrHeading.textContent = 'GREENHOUSE IoT SEKOLAH — Lab Maya KKA XII';
      coverDesktopTitleTarget.prepend(desktopSrHeading);
    }
    screenCover.setAttribute('aria-labelledby', 'cover-title-sr');
  }
}

function buildQuizOptionsOnce() {
  if (quizOptionsEl.childElementCount > 0) return;
  QUIZ_OPTIONS.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-option-btn';
    btn.dataset.optionId = opt.id;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', 'false');
    btn.textContent = opt.label;
    btn.addEventListener('click', () => {
      store.submitQuiz(opt.id);
      render();
    });
    quizOptionsEl.appendChild(btn);
  });
}

function syncHotspotOverlayPositions() {
  const { stage, renderMode } = store.state;
  if (stage !== STAGES.EXPLORE) return;

  const pins = hotspotOverlay.querySelectorAll('.hotspot-pin');
  if (renderMode === '3d' && scene3d) {
    const projected = scene3d.projectHotspots();
    pins.forEach((pin) => {
      const id = pin.dataset.component;
      const pos = projected[id];
      if (pos) {
        pin.style.left = `${pos.xPct}%`;
        pin.style.top = `${pos.yPct}%`;
      }
    });
  } else {
    pins.forEach((pin) => {
      const pos = FALLBACK_2D_POSITIONS[pin.dataset.component];
      if (pos) {
        pin.style.left = pos.left;
        pin.style.top = pos.top;
      }
    });
  }
}

function renderExplorePanel() {
  const { explored, selectedComponent, quizSelected, quizStatus, quizFeedback, pilotCompleted } = store.state;

  // Sync component pins & tabs
  document.querySelectorAll('[data-component]').forEach((el) => {
    const id = el.dataset.component;
    const isActive = selectedComponent === id;
    const isExplored = Boolean(explored[id]);
    el.classList.toggle('is-active', isActive);
    el.classList.toggle('is-explored', isExplored);
    if (el.classList.contains('comp-btn')) {
      el.setAttribute('aria-pressed', String(isActive));
      const badge = el.querySelector('.comp-state');
      if (badge) badge.textContent = isExplored ? '✓ Sudah ditinjau' : 'Belum ditinjau';
    }
  });

  // Component definition card
  if (selectedComponent && COMPONENTS[selectedComponent]) {
    const comp = COMPONENTS[selectedComponent];
    componentDetail.innerHTML = '';
    const h4 = document.createElement('h4');
    h4.textContent = `${comp.shortLabel} (${comp.name})`;
    const pRole = document.createElement('p');
    pRole.textContent = comp.role;
    const pNote = document.createElement('p');
    pNote.textContent = comp.pilotNote;
    componentDetail.append(h4, pRole, pNote);
  } else {
    componentDetail.innerHTML =
      '<p class="detail-placeholder">Pilih komponen pertama (<strong>Sensor A</strong>) untuk melihat definisi dan jalur datanya.</p>';
  }

  // Highlight flow diagram node
  document.querySelectorAll('[data-flow-node]').forEach((node) => {
    node.classList.toggle('is-highlighted', node.dataset.flowNode === selectedComponent);
  });

  // Progress & Quiz
  const count = Object.values(explored).filter(Boolean).length;
  exploreProgress.textContent = `${count}/4 ditinjau`;

  const allDone = store.allComponentsExplored();
  quizLockNote.hidden = allDone;
  quizOptionsEl.hidden = !allDone;
  if (allDone) {
    buildQuizOptionsOnce();
    quizOptionsEl.querySelectorAll('.quiz-option-btn').forEach((btn) => {
      btn.setAttribute('aria-checked', String(btn.dataset.optionId === quizSelected));
    });
  }

  if (quizStatus === 'idle') {
    quizFeedbackEl.hidden = true;
  } else {
    quizFeedbackEl.hidden = false;
    quizFeedbackEl.className = `quiz-feedback ${quizStatus === 'correct' ? 'is-correct' : 'is-wrong'}`;
    quizFeedbackEl.textContent = `${quizStatus === 'correct' ? '✓ Benar: ' : '✕ Petunjuk: '}${quizFeedback}`;
  }

  pilotCompleteBox.hidden = !pilotCompleted;
}

function render() {
  const { stage, renderMode, reducedMotion, muted, selectedComponent } = store.state;
  appEl.dataset.stage = stage;
  appEl.dataset.renderMode = renderMode;

  const isCover = stage === STAGES.COVER;
  screenCover.hidden = !isCover;
  screenStage.hidden = isCover;

  toggleMotionBtn.setAttribute('aria-pressed', String(reducedMotion));
  toggleMotionBtn.textContent = `Gerak Rendah: ${reducedMotion ? 'Aktif' : 'Mati'}`;

  toggle2DBtn.setAttribute('aria-pressed', String(renderMode === '2d'));
  toggle2DBtn.textContent = renderMode === '2d' ? 'Mode 2D Aktif' : 'Gunakan tampilan 2D';

  toggleAudioBtn.setAttribute('aria-pressed', String(!muted));
  toggleAudioBtn.textContent = `Suara: ${muted ? 'Mati' : 'Nyala'}`;

  loadingOverlay.hidden = stage !== STAGES.LOBBY_LOADING;
  fallback2DLayer.hidden = renderMode !== '2d';
  webglMount.hidden = renderMode !== '3d';
  entryHud.hidden = stage !== STAGES.ENTERING;
  hotspotOverlay.hidden = stage !== STAGES.EXPLORE;

  if (renderMode === '2d' && !isCover) {
    modeBadge.hidden = false;
    modeBadge.textContent = 'Mode 2D aktif';
  } else if (reducedMotion && !isCover) {
    modeBadge.hidden = false;
    modeBadge.textContent = 'Mode gerak rendah aktif';
  } else {
    modeBadge.hidden = true;
  }

  lobbyFooter.hidden = stage !== STAGES.LOBBY_READY && stage !== STAGES.LOBBY_LOADING;
  startBtn.disabled = stage !== STAGES.LOBBY_READY;
  missionPanel.hidden = stage !== STAGES.EXPLORE;

  if (scene3d) {
    scene3d.setReducedMotion(reducedMotion);
    if (stage !== STAGES.ENTERING) {
      scene3d.setStage(stage);
    }
    scene3d.setHighlight(stage === STAGES.EXPLORE ? selectedComponent || 'sensor' : null);
  }

  if (stage === STAGES.EXPLORE) {
    renderExplorePanel();
    syncHotspotOverlayPositions();
  }
}

function cancelEntryTimers() {
  if (entryRafId) {
    cancelAnimationFrame(entryRafId);
    entryRafId = null;
  }
  if (entryCutTimerId) {
    clearTimeout(entryCutTimerId);
    entryCutTimerId = null;
  }
  dioramaViewport.classList.remove('is-crossfading');
}

function completeEntryToExplore() {
  cancelEntryTimers();
  store.state.actualEntryMs = Math.round(performance.now() - entryStartWallMs);
  store.finishEntry();
  render();
  // Ensure scene resized for 2-column EXPLORE layout then project pins accurately
  if (scene3d) {
    scene3d.resize();
    syncHotspotOverlayPositions();
  }
  missionHeading.focus();
}

function runEntrySequence() {
  cancelEntryTimers();
  entryTrace.length = 0;
  warpAudioPlayed = false;
  entryStartWallMs = performance.now();

  if (store.state.reducedMotion || store.state.renderMode === '2d') {
    // 160ms soft cut without warp/zoom/shake/whoosh
    dioramaViewport.classList.add('is-crossfading');
    entryCutTimerId = setTimeout(() => {
      completeEntryToExplore();
    }, 160);
    return;
  }

  const startTime = entryStartWallMs;
  const step = (now) => {
    if (store.state.stage !== STAGES.ENTERING) return;
    const elapsed = now - startTime;
    const frame = computeEntryFrame(elapsed);
    store.state.entryElapsedMs = elapsed;
    entryTrace.push({
      t: Math.round(elapsed),
      z: Number(frame.pos[2].toFixed(3)),
      doorDeg: Number(frame.doorAngleDeg.toFixed(1)),
      crossed: frame.crossedThreshold,
    });

    if (elapsed >= 460 && !warpAudioPlayed) {
      warpAudioPlayed = true;
      audio.playWarpAccent();
    }

    if (scene3d) {
      scene3d.applyEntryFrame(frame);
      if (frame.highlightSensorA) {
        scene3d.setHighlight('sensor');
      }
    }

    if (frame.done) {
      completeEntryToExplore();
      return;
    }
    entryRafId = requestAnimationFrame(step);
  };
  entryRafId = requestAnimationFrame(step);
}

function initLobbyRenderer() {
  if (store.state.renderMode === '2d' || !detectWebGLSupport()) {
    store.force2DMode();
    render();
    startBtn.focus();
    return;
  }

  if (!scene3d) {
    scene3d = new GreenhouseScene(webglMount, {
      onReady: () => {
        store.markLobbyReady();
        render();
        startBtn.focus();
      },
      onError: () => {
        store.force2DMode();
        render();
        startBtn.focus();
      },
    });
  } else {
    store.markLobbyReady();
    render();
    startBtn.focus();
  }
}

openLabBtn.addEventListener('click', () => {
  if (!store.openLab()) return;
  render();
  requestAnimationFrame(() => {
    initLobbyRenderer();
  });
});

startBtn.addEventListener('click', () => {
  if (!store.startEntry()) return;
  audio.playClick();
  render();
  runEntrySequence();
});

skipEntryBtn.addEventListener('click', () => {
  if (store.state.stage === STAGES.ENTERING) {
    completeEntryToExplore();
  }
});

document.querySelectorAll('[data-component]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.component;
    if (store.selectComponent(id)) {
      audio.playClick();
      render();
    }
  });
});

backLobbyBtn.addEventListener('click', () => {
  cancelEntryTimers();
  store.returnToLobby();
  render();
  if (scene3d) scene3d.resize();
  startBtn.focus();
});

toggleMotionBtn.addEventListener('click', () => {
  store.setReducedMotion(!store.state.reducedMotion);
  render();
});

toggle2DBtn.addEventListener('click', () => {
  if (store.state.renderMode === '2d') {
    if (detectWebGLSupport()) {
      store.state.renderMode = '3d';
      if (!scene3d) {
        store.state.stage = STAGES.LOBBY_LOADING;
        render();
        requestAnimationFrame(initLobbyRenderer);
        return;
      }
    }
  } else {
    store.force2DMode();
  }
  render();
  if (scene3d) scene3d.resize();
  syncHotspotOverlayPositions();
});

toggleAudioBtn.addEventListener('click', () => {
  const nextMuted = !store.state.muted;
  store.setMuted(nextMuted);
  audio.setMuted(nextMuted);
  audio.toggleBgm(!nextMuted);
  render();
});

window.addEventListener('resize', () => {
  syncCoverHeadingAccessibility();
  if (scene3d) scene3d.resize();
  syncHotspotOverlayPositions();
});

// Deterministic inspection hook for E2E verification
window.__GHS_PILOT__ = {
  store,
  entryTrace,
  getScene: () => scene3d,
};

syncCoverHeadingAccessibility();
render();
openLabBtn.focus();
