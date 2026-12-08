import './styles.css';
import { STAGES, createPilotStore } from './state/pilotState.js';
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
const toggleMotionBtn = document.getElementById('toggle-motion-btn');
const toggle2DBtn = document.getElementById('toggle-2d-btn');
const toggleAudioBtn = document.getElementById('toggle-audio-btn');
const webglMount = document.getElementById('webgl-mount');
const fallback2DLayer = document.getElementById('fallback-2d-layer');
const loadingOverlay = document.getElementById('loading-overlay');
const modeBadge = document.getElementById('mode-badge');
const lobbyFooter = document.getElementById('lobby-footer');
const missionPanel = document.getElementById('mission-panel');
const missionStatus = document.getElementById('mission-status');
const coverDesktopTitleTarget = document.querySelector('.cover-hero-desktop');

let scene3d = null;
let desktopSrHeading = null;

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

function render() {
  const { stage, renderMode, reducedMotion, muted } = store.state;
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
    scene3d.setStage(stage);
  }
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
  // CP02 verifies idempotent START transition trigger; CP03 wires S03 warp & S04 exploration
  render();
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
});

// Expose deterministic debug hook for automated Playwright inspection
window.__GHS_PILOT__ = {
  store,
  getScene: () => scene3d,
};

syncCoverHeadingAccessibility();
render();
openLabBtn.focus();
