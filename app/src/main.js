import './styles.css';
import {
  ACTORS,
  MANUAL_WEAKNESS_OPTIONS,
  S03_PHASES,
  SCENES,
  computeEntryFrame,
  createGreenhouseStore,
  validateSnapshotSchema,
} from './core/simulation/greenhouseStore.js';
import {
  clearLocalSession,
  inspectLocalSession,
  loadLocalSession,
  saveLocalSession,
} from './core/storage/localSession.js';
import { AudioManager } from './audio/audioManager.js';
import { GreenhouseScene, detectWebGLSupport } from './scene/GreenhouseScene.js';

const mediaReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const store = createGreenhouseStore({
  reducedMotion: mediaReduced,
  renderMode: '3d',
  muted: true,
});
const audio = new AudioManager();

const el = (id) => document.getElementById(id);
const appEl = el('app');
const screenS00 = el('screen-s00');
const screenS01 = el('screen-s01');
const screenS02 = el('screen-s02');
const screenWorkspace = el('screen-workspace');
const openLabBtn = el('open-lab-btn');
const resumeSessionBtn = el('resume-session-btn');
const coverGuideBtn = el('cover-guide-btn');
const corruptSessionNotice = el('corrupt-session-notice');
const clearCorruptBtn = el('clear-corrupt-btn');
const identityForm = el('identity-form');
const studentNameInput = el('student-name-input');
const identityError = el('identity-error');
const s01BackBtn = el('s01-back-btn');
const s02AcceptBtn = el('s02-accept-btn');
const topSceneTitle = el('top-scene-title');
const metaStudent = el('meta-student');
const metaMission = el('meta-mission');
const metaClock = el('meta-clock');
const workspaceBody = document.querySelector('.workspace-body');
const dioramaViewport = el('diorama-viewport');
const webglMount = el('webgl-mount');
const fallback2DLayer = el('fallback-2d-layer');
const fallback2DImg = el('fallback-2d-img');
const fallbackSoilIndicator = el('fallback-soil-indicator');
const s03HotspotOverlay = el('s03-hotspot-overlay');
const entryHud = el('entry-hud');
const skipEntryBtn = el('skip-entry-btn');
const loadingOverlay = el('loading-overlay');
const leftInstructionCard = el('left-instruction-card');
const toggleLeftInstBtn = el('toggle-left-inst-btn');
const leftInstBody = el('left-inst-body');
const modeBadge = el('mode-badge');
const rightPanel = el('right-panel');
const panelS03Explore = el('panel-s03-explore');
const panelS04Manual = el('panel-s04-manual');
const panelS05Report = el('panel-s05-report');
const s03ZoneDetail = el('s03-zone-detail');
const gotoS04Btn = el('goto-s04-btn');
const s04SoilVisual = el('s04-soil-visual');
const s04SoilDesc = el('s04-soil-desc');
const s04PumpStatus = el('s04-pump-status');
const s04TankStatus = el('s04-tank-status');
const btnInspectMedia = el('btn-inspect-media');
const btnTogglePump = el('btn-toggle-pump');
const btnPauseClock = el('btn-pause-clock');
const btnAdv10m = el('btn-adv-10m');
const btnAdv1h = el('btn-adv-1h');
const btnRefillTank = el('btn-refill-tank');
const btnResetSim = el('btn-reset-sim');
const btnScenarioAway = el('btn-scenario-away');
const btnScenarioForgot = el('btn-scenario-forgot');
const s04Feedback = el('s04-feedback');
const gotoS05Btn = el('goto-s05-btn');
const problemForm = el('problem-form');
const obsNotesInput = el('obs-notes-input');
const weaknessContainer = el('weakness-checkboxes');
const proposalInput = el('proposal-input');
const s05Error = el('s05-error');
const s05CompleteBox = el('s05-complete-box');
const s05ScoreSummary = el('s05-score-summary');
const openJournalFromS05 = el('open-journal-from-s05');
const lobbyFooter = el('lobby-footer');
const startBtn = el('greenhouse-start');
const dockMapBtn = el('dock-map-btn');
const dockJournalBtn = el('dock-journal-btn');
const dockGuideBtn = el('dock-guide-btn');
const toggleMotionBtn = el('toggle-motion-btn');
const toggle2DBtn = el('toggle-2d-btn');
const toggleAudioBtn = el('toggle-audio-btn');
const dockResetBtn = el('dock-reset-btn');
const modalBackdrop = el('modal-backdrop');
const modalTitle = el('modal-title');
const modalBody = el('modal-body');
const modalFooter = el('modal-footer');
const modalCloseBtn = el('modal-close-btn');

const ZONE_DESCRIPTIONS = {
  bedA: 'Bed A berisi 3 rambatan melon dengan media tanam konvensional. Belum terpasang sensor kelembapan digital — petugas hanya dapat menilai secara visual.',
  tank: 'Tangki air utama berkapasitas penuh (100%). Menyuplai air ke pompa air DC yang mengalirkan air lewat selang biru menuju Bed A.',
  pumpStation: 'Pompa air dan sakelar manual merah berada di bagian belakang kanan. Pompa hanya bisa dinyalakan dan dimatikan langsung oleh tangan petugas.',
};

const FALLBACK_2D_ZONE_PINS = {
  bedA: { left: '25%', top: '70%' },
  tank: { left: '76%', top: '34%' },
  pumpStation: { left: '66%', top: '68%' },
};

let scene3d = null;
let entryRafId = null;
let entryCutTimerId = null;
let liveTickTimerId = null;
let entryStartWallMs = 0;
let warpAudioPlayed = false;
let leftInstCollapsed = window.innerWidth < 520;
let lastFocusedBeforeModal = null;
const entryTrace = [];

const backgroundScreens = [screenS00, screenS01, screenS02, screenWorkspace];

function createEl(tag, { className, text, attrs } = {}, children = []) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = String(text);
  if (attrs) {
    Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
  }
  children.forEach((child) => {
    if (typeof child === 'string') node.appendChild(document.createTextNode(child));
    else if (child) node.appendChild(child);
  });
  return node;
}

function getModalFocusableElements() {
  const card = modalBackdrop.querySelector('.modal-card');
  if (!card) return [];
  return Array.from(
    card.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((node) => !node.hidden && node.offsetParent !== null);
}

function setBackgroundInert(isInert) {
  backgroundScreens.forEach((scr) => {
    if (!scr) return;
    scr.inert = isInert;
    if (isInert) scr.setAttribute('aria-hidden', 'true');
    else scr.removeAttribute('aria-hidden');
  });
}

function buildWeaknessCheckboxes() {
  if (weaknessContainer.childElementCount > 0) return;
  MANUAL_WEAKNESS_OPTIONS.forEach((opt) => {
    const label = document.createElement('label');
    label.className = 'weakness-label';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.name = 'weakness';
    cb.value = opt.id;
    const span = document.createElement('span');
    span.textContent = opt.label;
    label.append(cb, span);
    weaknessContainer.appendChild(label);
  });
}

function persistProgress() {
  if (store.state.sceneId !== SCENES.S00) {
    saveLocalSession(store.exportSnapshot());
  }
}

function openModal(title, contentNode, footerButtons = []) {
  lastFocusedBeforeModal = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  modalTitle.textContent = String(title);
  modalBody.replaceChildren();
  if (contentNode instanceof Node) {
    modalBody.appendChild(contentNode);
  }
  modalFooter.replaceChildren();
  footerButtons.forEach(({ label, className, onClick }) => {
    const btn = createEl('button', {
      className: className || 'btn-secondary',
      text: label,
      attrs: { type: 'button' },
    });
    btn.addEventListener('click', onClick);
    modalFooter.appendChild(btn);
  });
  setBackgroundInert(true);
  modalBackdrop.hidden = false;
  modalCloseBtn.focus();
}

function closeModal({ restoreFocus = true } = {}) {
  if (modalBackdrop.hidden) return;
  modalBackdrop.hidden = true;
  setBackgroundInert(false);
  const target = lastFocusedBeforeModal;
  lastFocusedBeforeModal = null;
  if (restoreFocus && target && document.contains(target) && !target.hidden && !target.disabled) {
    target.focus();
  }
}

function showGuideModal() {
  const frag = document.createDocumentFragment();
  frag.appendChild(
    createEl('p', {}, [
      createEl('strong', { text: 'Prinsip: ' }),
      'Kamu tidak memakai Smart Greenhouse yang sudah jadi — kamu membangunnya langkah demi langkah dari greenhouse manual (',
      createEl('strong', { text: 'State 0' }),
      ').',
    ])
  );
  const items = [
    ['S03: ', 'Buka pintu greenhouse dan amati Bed A, tangki air, dan sakelar pompa manual.'],
    ['S04: ', 'Uji penyiraman manual (ON/OFF), percepat waktu, lalu jalankan skenario petugas pergi dan pompa lupa dimatikan.'],
    ['S05: ', 'Catat hasil observasi dan identifikasi minimal 2 kelemahan sistem manual untuk Problem Identification Report.'],
    ['Aksesibilitas: ', 'Mendukung keyboard (Tab/Enter/Escape), mode Gerak Rendah, dan tampilan 2D bila WebGL tidak tersedia.'],
  ];
  const ul = createEl(
    'ul',
    {},
    items.map(([lead, rest]) => createEl('li', {}, [createEl('strong', { text: lead }), rest]))
  );
  frag.appendChild(ul);
  openModal('Panduan Lab Maya — Smart Greenhouse IoT', frag, [
    { label: 'Mengerti', className: 'btn-primary', onClick: () => closeModal() },
  ]);
}

function showMapModal() {
  const frag = document.createDocumentFragment();
  frag.appendChild(
    createEl('p', {}, [
      'Greenhouse konvensional berukuran ',
      createEl('strong', { text: '5,8 m × 8,4 m' }),
      ' (pintu di ',
      createEl('code', { text: 'z = 0' }),
      ', lorong steril ',
      createEl('code', { text: '1,8 m' }),
      ').',
    ])
  );
  const locations = [
    'Pintu masuk (z = 0)',
    'Jalur pejalan kaki',
    'Bed A (Misi inti)',
    'Bed B (Ekspansi opsional S24)',
    'Tangki air',
    'Stasiun pompa & sakelar manual',
    'Engineering Workshop (CP04)',
    'Kotak kontrol elektronik (CP04)',
    'Control Room (CP05)',
    'Coding Station (CP06)',
    'Testing Station (CP07)',
  ];
  const ol = createEl(
    'ol',
    { attrs: { style: 'columns:2;padding-left:18px' } },
    locations.map((loc) => createEl('li', { text: loc }))
  );
  frag.appendChild(ol);
  openModal('Peta 11 Lokasi — Master Greenhouse Opsi D', frag, [
    { label: 'Tutup', className: 'btn-secondary', onClick: () => closeModal() },
  ]);
}

function showJournalModal() {
  const { studentIdentity, entries, problemReport } = store.state.journal;
  const frag = document.createDocumentFragment();
  const actorLabels = {
    [ACTORS.STUDENT]: 'Siswa',
    [ACTORS.SIMULATOR_SCENARIO]: 'Skenario',
    [ACTORS.SYSTEM]: 'Sistem',
  };

  if (problemReport) {
    const box = createEl('div', { className: 'complete-box', attrs: { style: 'margin-bottom:10px' } }, [
      createEl('strong', { text: `Problem Identification Report (Percobaan #${problemReport.attemptId || 1})` }),
      document.createElement('br'),
      `Skor Praktik Otomatis: ${problemReport.autoPracticeScore} • Jawaban Terbuka (${problemReport.openAnswerPointsPendingTeacherReview} poin): `,
      createEl('strong', { text: 'REVIEW_REQUIRED' }),
      document.createElement('br'),
      createEl('em', { text: problemReport.simulationBoundaryNotice }),
    ]);
    frag.appendChild(box);
  }

  const list = createEl('ol', { className: 'journal-list' });
  const recent = entries.slice(-25).reverse();
  if (recent.length === 0) {
    list.appendChild(createEl('li', { text: 'Belum ada catatan aktivitas.' }));
  } else {
    recent.forEach((e) => {
      const actorTag = actorLabels[e.actor] || 'Sistem';
      const prefix = e.archived
        ? `[Arsip Percobaan #${e.attemptId} • ${e.sceneId} • ${actorTag}] `
        : `[Percobaan #${e.attemptId} • ${e.sceneId} • ${actorTag} • ${e.clockLabel}] `;
      list.appendChild(
        createEl('li', { className: e.archived ? 'journal-archived' : '' }, [
          createEl('strong', { text: prefix }),
          document.createTextNode(String(e.detail || '')),
        ])
      );
    });
  }
  frag.appendChild(list);

  openModal(`Engineering Journal — ${studentIdentity || 'Belum diisi'}`, frag, [
    { label: 'Tutup', className: 'btn-secondary', onClick: () => closeModal() },
  ]);
}

function showResetConfirmModal() {
  const p = createEl('p', {}, [
    'Tindakan ini akan menghapus bersih nama siswa, riwayat penyiraman manual, catatan observasi, dan mengembalikan simulasi ke ',
    createEl('strong', { text: 'State 0 awal' }),
    '. Lanjutkan?',
  ]);
  openModal('Konfirmasi Reset Sesi', p, [
    { label: 'Batal', className: 'btn-secondary', onClick: () => closeModal() },
    {
      label: 'Ya, Reset Bersih',
      className: 'btn-primary',
      onClick: () => {
        cancelTimers();
        clearLocalSession();
        audio.setMuted(true);
        audio.toggleBgm(false);
        store.resetFullSession();
        studentNameInput.value = '';
        obsNotesInput.value = '';
        proposalInput.value = '';
        weaknessContainer.querySelectorAll('input[type="checkbox"]').forEach((c) => {
          c.checked = false;
        });
        closeModal({ restoreFocus: false });
        render();
        openLabBtn.focus();
      },
    },
  ]);
}

function syncS03HotspotPins() {
  const { sceneId, s03Phase, renderMode } = store.state;
  if (sceneId !== SCENES.S03 || s03Phase !== S03_PHASES.EXPLORE) return;
  const pins = Array.from(s03HotspotOverlay.querySelectorAll('.hotspot-pin'));
  if (renderMode === '3d' && scene3d) {
    const projected = scene3d.projectHotspots();
    pins.forEach((pin) => {
      const pos = projected[pin.dataset.zone];
      if (pos) {
        pin.style.left = `${pos.xPct}%`;
        pin.style.top = `${pos.yPct}%`;
      }
    });
  } else {
    pins.forEach((pin) => {
      const pos = FALLBACK_2D_ZONE_PINS[pin.dataset.zone];
      if (pos) {
        pin.style.left = pos.left;
        pin.style.top = pos.top;
      }
    });
  }
  // Deterministic de-overlap pass for narrow viewports
  const stageRect = s03HotspotOverlay.getBoundingClientRect();
  if (stageRect.height > 100) {
    for (let i = 0; i < pins.length; i++) {
      for (let j = i + 1; j < pins.length; j++) {
        const a = pins[i].getBoundingClientRect();
        const b = pins[j].getBoundingClientRect();
        const overlapX = !(a.right + 4 <= b.left || b.right + 4 <= a.left);
        const overlapY = !(a.bottom + 4 <= b.top || b.bottom + 4 <= a.top);
        if (overlapX && overlapY) {
          const curTopPct = parseFloat(pins[j].style.top) || 60;
          const shiftPct = ((a.height + 10) / stageRect.height) * 100;
          const nextTop = curTopPct + shiftPct <= 88 ? curTopPct + shiftPct : Math.max(22, curTopPct - shiftPct);
          pins[j].style.top = `${nextTop.toFixed(1)}%`;
        }
      }
    }
  }
}

function ensureLiveSimulationTicker() {
  const shouldTick = store.state.sceneId === SCENES.S04 && !store.state.clock.paused;
  if (shouldTick && !liveTickTimerId) {
    liveTickTimerId = setInterval(() => {
      if (store.state.sceneId !== SCENES.S04 || store.state.clock.paused) return;
      // Advance 15 virtual seconds per real second when playing live so changes are immediately observable
      store.advanceVirtualSeconds(15);
      render();
    }, 1000);
  } else if (!shouldTick && liveTickTimerId) {
    clearInterval(liveTickTimerId);
    liveTickTimerId = null;
  }
}

function render() {
  const s = store.state;
  const crossedFrames = entryTrace.filter((f) => f.z <= 0);
  const badCrossings = crossedFrames.filter((f) => f.doorDeg < 80);
  const minDoorAtCross = crossedFrames.length ? Math.min(...crossedFrames.map((f) => f.doorDeg)) : 0;

  appEl.dataset.scene = s.sceneId;
  appEl.dataset.s03Phase = s.s03Phase;
  appEl.dataset.renderMode = s.renderMode;
  appEl.dataset.worldState = String(s.worldState);
  appEl.dataset.dashboardActive = String(s.dashboard.active);
  appEl.dataset.hardwareInstalled = String(s.hardware.installed);
  appEl.dataset.sensorInstalled = String(s.bedA.sensor.installed);
  appEl.dataset.entryCount = String(s.entryCount);
  appEl.dataset.actualEntryMs = String(s.actualEntryMs);
  appEl.dataset.warpFrames = String(entryTrace.length);
  appEl.dataset.doorCrossedCount = String(crossedFrames.length);
  appEl.dataset.doorBadCrossings = String(badCrossings.length);
  appEl.dataset.doorMinDeg = String(minDoorAtCross);
  appEl.dataset.clockSec = String(s.clock.nowSec);
  appEl.dataset.clockPaused = String(s.clock.paused);
  appEl.dataset.pumpOn = String(s.bedA.pump.on);
  appEl.dataset.flowActive = String(s.bedA.irrigation.isFlowing);
  appEl.dataset.flowReason = String(s.bedA.irrigation.flowReason);
  appEl.dataset.attemptId = String(s.missions.M1.attemptId);
  appEl.dataset.autoScoreM1 = String(s.assessment.autoScoreM1);

  screenS00.hidden = s.sceneId !== SCENES.S00;
  screenS01.hidden = s.sceneId !== SCENES.S01;
  screenS02.hidden = s.sceneId !== SCENES.S02;
  const inWorkspace = s.sceneId === SCENES.S03 || s.sceneId === SCENES.S04 || s.sceneId === SCENES.S05;
  screenWorkspace.hidden = !inWorkspace;

  if (s.sceneId === SCENES.S00) {
    const inspected = inspectLocalSession();
    const schemaOk = inspected.status === 'VALID' && validateSnapshotSchema(inspected.snapshot).ok;
    resumeSessionBtn.hidden = !schemaOk;
    corruptSessionNotice.hidden = !(inspected.status === 'CORRUPTED' || (inspected.status === 'VALID' && !schemaOk));
  }

  if (!inWorkspace) {
    ensureLiveSimulationTicker();
    return;
  }

  // Top bar
  const titles = {
    S03:
      s.s03Phase === S03_PHASES.EXPLORE
        ? 'S03 • Eksplorasi Greenhouse Konvensional (State 0)'
        : 'S03 • Lobi Greenhouse Konvensional (State 0)',
    S04: 'S04 • Praktik Penyiraman Manual (Bed A)',
    S05: 'S05 • Identifikasi Masalah Sistem Manual',
  };
  topSceneTitle.textContent = titles[s.sceneId] || 'Smart Greenhouse IoT';
  metaStudent.textContent = `Siswa: ${s.journal.studentIdentity || '-'}`;
  metaMission.textContent = `Misi 1 • Skor Otomatis: ${s.assessment.autoScoreM1}/${s.assessment.autoMaxM1}`;
  metaClock.hidden = s.sceneId === SCENES.S03;
  metaClock.textContent = s.clock.label;

  // Controls
  toggleMotionBtn.setAttribute('aria-pressed', String(s.reducedMotion));
  toggleMotionBtn.textContent = `Gerak Rendah: ${s.reducedMotion ? 'Aktif' : 'Mati'}`;
  toggle2DBtn.setAttribute('aria-pressed', String(s.renderMode === '2d'));
  toggle2DBtn.textContent = s.renderMode === '2d' ? 'Mode 2D Aktif' : 'Tampilan 2D';
  toggleAudioBtn.setAttribute('aria-pressed', String(!s.muted));
  toggleAudioBtn.textContent = `Suara: ${s.muted ? 'Mati' : 'Nyala'}`;

  // Stage layers
  loadingOverlay.hidden = !(s.sceneId === SCENES.S03 && s.s03Phase === S03_PHASES.LOBBY_LOADING);
  entryHud.hidden = !(s.sceneId === SCENES.S03 && s.s03Phase === S03_PHASES.ENTERING);
  s03HotspotOverlay.hidden = !(s.sceneId === SCENES.S03 && s.s03Phase === S03_PHASES.EXPLORE);
  webglMount.hidden = s.renderMode !== '3d';
  fallback2DLayer.hidden = s.renderMode !== '2d';

  if (s.renderMode === '2d') {
    const isLobby2d = s.sceneId === SCENES.S03 && (s.s03Phase === S03_PHASES.LOBBY_READY || s.s03Phase === S03_PHASES.LOBBY_LOADING);
    fallback2DImg.src = isLobby2d
      ? './assets/bg_greenhouse_exterior_v002.webp'
      : s.sceneId === SCENES.S04
        ? './assets/bg_bed_a_closeup_v002.webp'
        : './assets/bg_greenhouse_master_v002.webp';
    fallbackSoilIndicator.hidden = s.sceneId !== SCENES.S04;
    if (s.sceneId === SCENES.S04) {
      const vis = store.getStudentVisibleBedAStatus();
      fallbackSoilIndicator.textContent = `Bed A (Visual): ${vis.visual.icon} ${vis.visual.label} • Pompa ${vis.pumpOn ? 'ON' : 'OFF'}`;
    }
  }

  if (s.renderMode === '2d') {
    modeBadge.hidden = false;
    modeBadge.textContent = 'Mode 2D aktif (Opsi D)';
  } else if (s.reducedMotion) {
    modeBadge.hidden = false;
    modeBadge.textContent = 'Mode gerak rendah aktif';
  } else {
    modeBadge.hidden = true;
  }

  // Left collapsible instruction
  const showLeftInst = (s.sceneId === SCENES.S03 && s.s03Phase === S03_PHASES.EXPLORE) || s.sceneId === SCENES.S04;
  leftInstructionCard.hidden = !showLeftInst;
  if (showLeftInst) {
    leftInstBody.hidden = leftInstCollapsed;
    toggleLeftInstBtn.setAttribute('aria-expanded', String(!leftInstCollapsed));
    toggleLeftInstBtn.textContent = leftInstCollapsed ? 'Tampilkan' : 'Sembunyikan';
    leftInstBody.textContent =
      s.sceneId === SCENES.S03
        ? 'Periksa Bed A, Tangki Air, dan Stasiun Pompa Manual. Belum ada sensor digital di State 0.'
        : 'Nyalakan/matikan sakelar pompa manual, amati perubahan media secara visual, lalu jalankan 2 skenario kelemahan.';
  }

  // Lobby footer vs Right panel
  const isLobby = s.sceneId === SCENES.S03 && (s.s03Phase === S03_PHASES.LOBBY_READY || s.s03Phase === S03_PHASES.LOBBY_LOADING);
  lobbyFooter.hidden = !isLobby;
  startBtn.disabled = s.s03Phase !== S03_PHASES.LOBBY_READY;

  const showRight =
    (s.sceneId === SCENES.S03 && s.s03Phase === S03_PHASES.EXPLORE) ||
    s.sceneId === SCENES.S04 ||
    s.sceneId === SCENES.S05;
  rightPanel.hidden = !showRight;
  workspaceBody.classList.toggle('has-right-panel', showRight);
  panelS03Explore.hidden = !(s.sceneId === SCENES.S03 && s.s03Phase === S03_PHASES.EXPLORE);
  panelS04Manual.hidden = s.sceneId !== SCENES.S04;
  panelS05Report.hidden = s.sceneId !== SCENES.S05;

  // Render S03 Explore zone states
  if (s.sceneId === SCENES.S03 && s.s03Phase === S03_PHASES.EXPLORE) {
    Object.entries(s.missions.M1.inspectedZones).forEach(([zoneId, done]) => {
      document.querySelectorAll(`[data-zone="${zoneId}"]`).forEach((node) => {
        node.classList.toggle('is-done', done);
      });
      const stateSpan = document.querySelector(`[data-zone-state="${zoneId}"]`);
      if (stateSpan) stateSpan.textContent = done ? '✓ Sudah diamati' : 'Belum diamati';
    });
    gotoS04Btn.disabled = !store.allS03ZonesInspected();
  }

  // Render S04 Manual Irrigation (NO digital moisture number in State 0!)
  if (s.sceneId === SCENES.S04) {
    const vis = store.getStudentVisibleBedAStatus();
    s04SoilVisual.textContent = `${vis.visual.icon} ${vis.visual.label}`;
    s04SoilDesc.textContent = vis.visual.description;
    s04PumpStatus.textContent = vis.pumpOn
      ? s.bedA.pump.source === ACTORS.SIMULATOR_SCENARIO
        ? '▶ ON (Skenario)'
        : '▶ ON (Manual)'
      : '⏹ OFF';
    s04TankStatus.textContent = `${vis.tankLevelPct}% • ${vis.isFlowing ? 'Air Mengalir' : 'Aliran Berhenti'}`;

    btnTogglePump.setAttribute('aria-pressed', String(vis.pumpOn));
    btnTogglePump.textContent = vis.pumpOn
      ? 'Matikan Sakelar Pompa Manual (OFF)'
      : 'Nyalakan Sakelar Pompa Manual (ON)';
    btnPauseClock.textContent = s.clock.paused ? 'Lanjut' : 'Jeda';

    const v = store.getM1PracticeValidation();
    const setChk = (id, ok, text) => {
      const node = el(id);
      node.textContent = `${ok ? '✓' : '☐'} ${text}`;
      node.classList.toggle('is-done', ok);
    };
    setChk('chk-inspect', v.mediaInspectedOk, 'Inspeksi visual media Bed A di S04');
    setChk('chk-cycle', v.pumpCycleOk, 'Siklus sakelar manual siswa (ON → OFF)');
    setChk('chk-changed', v.mediaChangedOk, 'Media berubah akibat penyiraman manual siswa');
    setChk('chk-away', v.noAttendantOk, 'Skenario petugas pergi 4 jam (media kering)');
    setChk('chk-forgot', v.forgotPumpOffOk, 'Skenario pompa lupa mati 45 menit (media terlalu basah)');
    gotoS05Btn.disabled = !v.readyForS05;
  }

  // Render S05 Problem Identification
  if (s.sceneId === SCENES.S05) {
    buildWeaknessCheckboxes();
    const submitted = s.missions.M1.reportSubmitted;
    s05CompleteBox.hidden = !submitted;
    if (submitted && s.journal.problemReport) {
      s05ScoreSummary.textContent = `Skor Praktik Otomatis: ${s.journal.problemReport.autoPracticeScore} • Catatan Observasi & Analisis (${s.journal.problemReport.openAnswerPointsPendingTeacherReview} poin): REVIEW_REQUIRED.`;
    }
  }

  // Sync 3D Scene strictly from Single Source of Truth
  if (scene3d) {
    scene3d.setReducedMotion(s.reducedMotion);
    const desiredMode =
      s.sceneId === SCENES.S03
        ? s.s03Phase
        : s.sceneId === SCENES.S04
          ? 'MANUAL_SIM'
          : 'EXPLORE';
    if (desiredMode !== 'ENTERING' && scene3d.stageMode !== desiredMode) {
      scene3d.setStageMode(desiredMode);
    }
    scene3d.syncSimulationVisuals({
      visualBand: s.bedA.visual.band,
      pumpOn: s.bedA.pump.on,
      isFlowing: s.bedA.irrigation.isFlowing,
      tankLevelPct: s.tank.levelPct,
      weatherPhase: s.weather.phase,
    });
    appEl.dataset.sceneFlowing = String(scene3d.isFlowing);
    syncS03HotspotPins();
  } else {
    appEl.dataset.sceneFlowing = String(s.bedA.irrigation.isFlowing);
  }

  ensureLiveSimulationTicker();
  persistProgress();
}

function cancelTimers() {
  if (entryRafId) {
    cancelAnimationFrame(entryRafId);
    entryRafId = null;
  }
  if (entryCutTimerId) {
    clearTimeout(entryCutTimerId);
    entryCutTimerId = null;
  }
  if (liveTickTimerId) {
    clearInterval(liveTickTimerId);
    liveTickTimerId = null;
  }
  dioramaViewport.classList.remove('is-crossfading');
}

function init3DRendererForWorkspace() {
  if (store.state.renderMode === '2d' || !detectWebGLSupport()) {
    store.force2DMode();
    render();
    if (store.state.sceneId === SCENES.S03 && store.state.s03Phase === S03_PHASES.LOBBY_READY) {
      startBtn.focus();
    }
    return;
  }

  if (!scene3d) {
    scene3d = new GreenhouseScene(webglMount, {
      onReady: () => {
        store.markLobbyReady();
        render();
        if (store.state.sceneId === SCENES.S03 && store.state.s03Phase === S03_PHASES.LOBBY_READY) {
          startBtn.focus();
        }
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
    if (store.state.sceneId === SCENES.S03 && store.state.s03Phase === S03_PHASES.LOBBY_READY) {
      startBtn.focus();
    }
  }
}

function completeDoorEntry() {
  if (entryRafId) cancelAnimationFrame(entryRafId);
  if (entryCutTimerId) clearTimeout(entryCutTimerId);
  entryRafId = null;
  entryCutTimerId = null;
  dioramaViewport.classList.remove('is-crossfading');

  store.state.actualEntryMs = Math.round(performance.now() - entryStartWallMs);
  store.finishDoorEntry();
  render();
  if (scene3d) {
    scene3d.resize();
    syncS03HotspotPins();
  }
  el('panel-heading').focus();
}

function runDoorEntryAnimation() {
  entryTrace.length = 0;
  warpAudioPlayed = false;
  entryStartWallMs = performance.now();

  if (store.state.reducedMotion || store.state.renderMode === '2d') {
    dioramaViewport.classList.add('is-crossfading');
    entryCutTimerId = setTimeout(completeDoorEntry, 160);
    return;
  }

  const startTime = entryStartWallMs;
  const step = (now) => {
    if (store.state.s03Phase !== S03_PHASES.ENTERING) return;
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
    if (scene3d) scene3d.applyEntryFrame(frame);
    if (frame.done) {
      completeDoorEntry();
      return;
    }
    entryRafId = requestAnimationFrame(step);
  };
  entryRafId = requestAnimationFrame(step);
}

// Event bindings
openLabBtn.addEventListener('click', () => {
  if (!store.startFromCover()) return;
  audio.playClick();
  render();
  studentNameInput.focus();
});

resumeSessionBtn.addEventListener('click', () => {
  const saved = loadLocalSession();
  if (!saved || !store.restoreSnapshot(saved)) {
    corruptSessionNotice.hidden = false;
    resumeSessionBtn.hidden = true;
    return;
  }
  studentNameInput.value = store.state.journal.studentIdentity || '';
  obsNotesInput.value = store.state.missions.M1.observationNotes || '';
  proposalInput.value = store.state.missions.M1.automationProposal || '';
  buildWeaknessCheckboxes();
  const sel = new Set(store.state.missions.M1.selectedWeaknesses || []);
  weaknessContainer.querySelectorAll('input[type="checkbox"]').forEach((c) => {
    c.checked = sel.has(c.value);
  });
  render();
  if (store.state.sceneId === SCENES.S03 || store.state.sceneId === SCENES.S04 || store.state.sceneId === SCENES.S05) {
    requestAnimationFrame(init3DRendererForWorkspace);
  }
});

clearCorruptBtn.addEventListener('click', () => {
  clearLocalSession();
  render();
  openLabBtn.focus();
});

coverGuideBtn.addEventListener('click', showGuideModal);

s01BackBtn.addEventListener('click', () => {
  store.state.sceneId = SCENES.S00;
  render();
  openLabBtn.focus();
});

identityForm.addEventListener('submit', (ev) => {
  ev.preventDefault();
  if (!store.submitIdentity(studentNameInput.value)) {
    identityError.hidden = false;
    identityError.textContent = 'Masukkan nama minimal 2 karakter untuk catatan Engineering Journal lokal.';
    studentNameInput.focus();
    return;
  }
  identityError.hidden = true;
  audio.playClick();
  render();
  el('s02-heading').focus();
});

s02AcceptBtn.addEventListener('click', () => {
  if (!store.acceptBriefing()) return;
  audio.playClick();
  render();
  requestAnimationFrame(init3DRendererForWorkspace);
});

startBtn.addEventListener('click', () => {
  if (!store.startDoorEntry()) return;
  audio.playClick();
  render();
  runDoorEntryAnimation();
});

skipEntryBtn.addEventListener('click', () => {
  if (store.state.s03Phase === S03_PHASES.ENTERING) completeDoorEntry();
});

document.querySelectorAll('[data-zone]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const zoneId = btn.dataset.zone;
    if (store.inspectZoneS03(zoneId)) {
      audio.playClick();
      s03ZoneDetail.textContent = ZONE_DESCRIPTIONS[zoneId] || '';
      render();
    }
  });
});

gotoS04Btn.addEventListener('click', () => {
  if (!store.proceedToS04()) return;
  audio.playClick();
  render();
  if (scene3d) scene3d.resize();
  el('s04-heading').focus();
});

btnInspectMedia.addEventListener('click', () => {
  s04Feedback.hidden = true;
  store.inspectBedAMedia();
  audio.playClick();
  render();
});

btnTogglePump.addEventListener('click', () => {
  s04Feedback.hidden = true;
  store.setManualPump(!store.state.bedA.pump.on);
  audio.playClick();
  render();
});

btnPauseClock.addEventListener('click', () => {
  s04Feedback.hidden = true;
  store.setPaused(!store.state.clock.paused);
  render();
});

btnAdv10m.addEventListener('click', () => {
  if (store.state.clock.paused) {
    s04Feedback.textContent = 'Simulasi sedang dijeda. Tekan Lanjut terlebih dahulu untuk memajukan waktu.';
    s04Feedback.hidden = false;
    return;
  }
  s04Feedback.hidden = true;
  store.advanceVirtualSeconds(600, ACTORS.STUDENT);
  audio.playClick();
  render();
});

btnAdv1h.addEventListener('click', () => {
  if (store.state.clock.paused) {
    s04Feedback.textContent = 'Simulasi sedang dijeda. Tekan Lanjut terlebih dahulu untuk memajukan waktu.';
    s04Feedback.hidden = false;
    return;
  }
  s04Feedback.hidden = true;
  store.advanceVirtualSeconds(3600, ACTORS.STUDENT);
  audio.playClick();
  render();
});

btnRefillTank.addEventListener('click', () => {
  s04Feedback.hidden = true;
  store.refillTank();
  audio.playClick();
  render();
});

btnResetSim.addEventListener('click', () => {
  s04Feedback.hidden = true;
  store.resetManualSimulation();
  audio.playClick();
  render();
});

btnScenarioAway.addEventListener('click', () => {
  const res = store.runScenarioNoAttendant();
  if (!res.ok) {
    s04Feedback.textContent = res.message;
    s04Feedback.hidden = false;
    render();
    return;
  }
  s04Feedback.hidden = true;
  audio.playClick();
  render();
});

btnScenarioForgot.addEventListener('click', () => {
  const res = store.runScenarioForgotPumpOff();
  if (!res.ok) {
    s04Feedback.textContent = res.message;
    s04Feedback.hidden = false;
    render();
    return;
  }
  s04Feedback.hidden = true;
  audio.playClick();
  render();
});

gotoS05Btn.addEventListener('click', () => {
  if (!store.proceedToS05()) return;
  audio.playClick();
  render();
  el('s05-heading').focus();
});

problemForm.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const checked = Array.from(weaknessContainer.querySelectorAll('input[type="checkbox"]:checked')).map((c) => c.value);
  const res = store.submitProblemReport({
    observationNotes: obsNotesInput.value,
    selectedWeaknesses: checked,
    automationProposal: proposalInput.value,
  });
  if (!res.ok) {
    s05Error.hidden = false;
    s05Error.textContent = res.reason;
    return;
  }
  s05Error.hidden = true;
  audio.playClick();
  render();
});

openJournalFromS05.addEventListener('click', showJournalModal);

toggleLeftInstBtn.addEventListener('click', () => {
  leftInstCollapsed = !leftInstCollapsed;
  render();
});

dockMapBtn.addEventListener('click', showMapModal);
dockJournalBtn.addEventListener('click', showJournalModal);
dockGuideBtn.addEventListener('click', showGuideModal);
dockResetBtn.addEventListener('click', showResetConfirmModal);
modalCloseBtn.addEventListener('click', () => closeModal());
modalBackdrop.addEventListener('click', (ev) => {
  if (ev.target === modalBackdrop) closeModal();
});
window.addEventListener('keydown', (ev) => {
  if (modalBackdrop.hidden) return;
  if (ev.key === 'Escape') {
    ev.preventDefault();
    closeModal();
    return;
  }
  if (ev.key === 'Tab') {
    const focusables = getModalFocusableElements();
    if (focusables.length === 0) {
      ev.preventDefault();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (ev.shiftKey) {
      if (active === first || !modalBackdrop.contains(active)) {
        ev.preventDefault();
        last.focus();
      }
    } else if (active === last || !modalBackdrop.contains(active)) {
      ev.preventDefault();
      first.focus();
    }
  }
});

toggleMotionBtn.addEventListener('click', () => {
  store.state.reducedMotion = !store.state.reducedMotion;
  render();
});

toggle2DBtn.addEventListener('click', () => {
  if (store.state.renderMode === '2d') {
    if (detectWebGLSupport()) {
      store.state.renderMode = '3d';
      if (!scene3d) {
        if (store.state.sceneId === SCENES.S03) store.state.s03Phase = S03_PHASES.LOBBY_LOADING;
        render();
        requestAnimationFrame(init3DRendererForWorkspace);
        return;
      }
    }
  } else {
    store.force2DMode();
  }
  render();
  if (scene3d) scene3d.resize();
  syncS03HotspotPins();
});

toggleAudioBtn.addEventListener('click', () => {
  const nextMuted = !store.state.muted;
  store.state.muted = nextMuted;
  audio.setMuted(nextMuted);
  audio.toggleBgm(!nextMuted);
  render();
});

window.addEventListener('resize', () => {
  if (scene3d) scene3d.resize();
  syncS03HotspotPins();
});

function teardownApp() {
  cancelTimers();
  audio.dispose();
  if (scene3d) {
    scene3d.dispose();
    scene3d = null;
  }
}

window.addEventListener('pagehide', teardownApp);

// Mutable QA inspection hook exposed ONLY in explicit QA builds (VITE_ENABLE_QA_HOOK=true).
// Student production builds (`npm run build`) NEVER expose mutable store hooks on window (GHS-SUP-003).
if (import.meta.env.VITE_ENABLE_QA_HOOK === 'true') {
  window.__GHS_CP03__ = {
    store,
    entryTrace,
    getScene: () => scene3d,
    recreateScene: () => {
      if (scene3d) {
        scene3d.dispose();
        scene3d = null;
      }
      init3DRendererForWorkspace();
      return scene3d;
    },
  };
}

render();
openLabBtn.focus();
