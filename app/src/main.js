import {
  ACTORS,
  AUTOMATION_PROPOSAL_OPTIONS,
  CANONICAL_TELEMETRY_TOPIC,
  CODING_HINTS,
  DASHBOARD_WIDGET_CATALOG,
  DEBUGGING_DIAGNOSIS_ITEMS,
  FLOWCHART_SLOTS,
  FLUCTUATION_ANALYSIS_OPTIONS,
  INSTALLATION_ZONES,
  IPO_CARDS,
  IPO_SLOTS,
  MANUAL_OBSERVATION_OPTIONS,
  MANUAL_WEAKNESS_OPTIONS,
  OOP_MAPPING_ITEMS,
  REQUIRED_COMPONENT_IDS,
  S03_PHASES,
  SCENES,
  VALID_BROKER_URL,
  WORKSHOP_INVENTORY,
  computeEntryFrame,
  createGreenhouseStore,
  validateSnapshotSchema,
} from './core/simulation/greenhouseStore.js';
import {
  STATION_BACKDROP_MAP,
  SUPERVISOR_AVATAR_MAP,
  deriveControlPanel3DStatus,
  resolveSupervisorExpression,
} from './core/assets/finalAssetCatalog.js';
import { createSessionGuard } from './core/simulation/sessionGuard.js';
import {
  clearLocalSession,
  inspectLocalSession,
  loadLocalSession,
  saveLocalSession,
} from './core/storage/localSession.js';
import { AudioManager } from './audio/audioManager.js';
import { GreenhouseScene, detectWebGLSupport } from './scene/GreenhouseScene.js';
import { renderWiringBoardSvg } from './ui/wiringBoard.js';
import { renderIoTStageOverlay } from './ui/iotMonitorStage.js';
import {
  MATERI_CHAPTERS,
  MATERI_PAGES,
  MATERI_PAGE_COUNT,
  renderMateriDiagramSvg,
  renderMateriInteractiveExplorer,
} from './core/learning/materiCatalog.js';
import { getActiveVoiceOverCue } from './core/audio/voiceOverCatalog.js';
import { createHardwareIconSvg } from './ui/componentIcons.js';
import { createBrowserSandboxRunner } from './core/coding/studentSandbox.js';
import { evaluateStudentCodeTick, runStudentTestSuite } from './core/coding/testRunner.js';
import {
  S21_DEBUGGING_HINTS,
  S21_FAILSAFE_SCAFFOLD_COMMENT,
  probeStudentSensorSilenceAtTimeout,
  runFaultReliabilitySuite,
  runFluctuationComparison,
} from './core/coding/faultTestRunner.js';
import {
  createS16CodingStageController,
  renderS14FlowchartStage,
  renderS15OopStage,
  renderS16TestRunnerList,
} from './ui/codingStation.js';
import {
  createS21DebuggingStageController,
  renderS18FaultStage,
  renderS19FaultStage,
  renderS20FaultStage,
  renderS21FaultTestList,
  renderS22CommissioningStage,
} from './ui/faultStation.js';

const mediaReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const store = createGreenhouseStore({
  reducedMotion: mediaReduced,
  renderMode: '3d',
  muted: true,
});
const audio = new AudioManager();
const sandboxRunner = createBrowserSandboxRunner();

const el = (id) => document.getElementById(id);
const appEl = el('app');
const screenS00 = el('screen-s00');
const screenS01 = el('screen-s01');
const screenS02 = el('screen-s02');
const screenWorkspace = el('screen-workspace');
const openLabBtn = el('open-lab-btn');
const resumeSessionBtn = el('resume-session-btn');
const coverGuideBtn = el('cover-guide-btn');
const coverBibBtn = el('cover-bib-btn');
const coverAudioBtn = el('cover-audio-btn');
const coverFullscreenBtn = el('cover-fullscreen-btn');
const corruptSessionNotice = el('corrupt-session-notice');
const clearCorruptBtn = el('clear-corrupt-btn');
const identityForm = el('identity-form');
const studentNameInput = el('student-name-input');
const identityError = el('identity-error');
const s01BackBtn = el('s01-back-btn');
const s02FlowProgress = el('s02-flow-progress');
const s02VisitedPill = el('s02-visited-pill');
const s02AudioBtn = el('s02-audio-btn');
const s02FullscreenBtn = el('s02-fullscreen-btn');
const s02ChapterTabs = el('s02-chapter-tabs');
const s02ProgressPips = el('s02-progress-pips');
const s02DiagramStage = el('s02-diagram-stage');
const s02MiniSim = el('s02-mini-sim');
const s02TopicTags = el('s02-topic-tags');
const s02ModuleTag = el('s02-module-tag');
const s02Heading = el('s02-heading');
const s02BulletList = el('s02-bullet-list');
const s02ExampleBox = el('s02-example-box');
const s02TakeawayBox = el('s02-takeaway-box');
const s02VoStrip = el('s02-vo-strip');
const s02VoCueId = el('s02-vo-cue-id');
const s02VoSubtitle = el('s02-vo-subtitle');
const s02VoReplayBtn = el('s02-vo-replay-btn');
const s02VoSkipBtn = el('s02-vo-skip-btn');
const s02VoVolumeBtn = el('s02-vo-volume-btn');
const s02VoStatusPill = el('s02-vo-status-pill');
const s02MateriPrev = el('s02-materi-prev');
const s02SlideCounter = el('s02-slide-counter');
const s02MateriNext = el('s02-materi-next');
const s02UnlockHint = el('s02-unlock-hint');
const s02AcceptBtn = el('s02-accept-btn');
const learningStepper = el('learning-stepper');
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
const s04SoilBar = el('s04-soil-bar');
const s04SoilDesc = el('s04-soil-desc');
const s04PumpStatus = el('s04-pump-status');
const s04TankStatus = el('s04-tank-status');
const s04TankFill = el('s04-tank-fill');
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
const observationContainer = el('observation-checkboxes');
const weaknessContainer = el('weakness-checkboxes');
const proposalContainer = el('proposal-checkboxes');
const s05Error = el('s05-error');
const s05CompleteBox = el('s05-complete-box');
const s05ScoreSummary = el('s05-score-summary');
const openJournalFromS05 = el('open-journal-from-s05');
const lobbyFooter = el('lobby-footer');
const startBtn = el('greenhouse-start');
const voSubtitleBar = el('vo-subtitle-bar');
const voSupervisorAvatar = el('vo-supervisor-avatar');
const s02SupervisorAvatar = el('s02-supervisor-avatar');
const stationStageBackdrop = el('station-stage-backdrop');
const s07WorkshopStageOverlay = el('s07-workshop-stage-overlay');
const s07BenchCountPill = el('s07-bench-count-pill');
const s07WorkbenchTray = el('s07-workbench-tray');
const voCueBadge = el('vo-cue-badge');
const voSubtitleText = el('vo-subtitle-text');
const voReplayBtn = el('vo-replay-btn');
const voSkipBtn = el('vo-skip-btn');
const voVolumeBtn = el('vo-volume-btn');
const voStatusPill = el('vo-status-pill');
const dockMateriBtn = el('dock-materi-btn');
const dockMapBtn = el('dock-map-btn');
const dockJournalBtn = el('dock-journal-btn');
const dockGuideBtn = el('dock-guide-btn');
const dockBibBtn = el('dock-bib-btn');
const dockVoBtn = el('dock-vo-btn');
const toggleMotionBtn = el('toggle-motion-btn');
const toggle2DBtn = el('toggle-2d-btn');
const toggleAudioBtn = el('toggle-audio-btn');
const dockFullscreenBtn = el('dock-fullscreen-btn');
const dockResetBtn = el('dock-reset-btn');
const modalBackdrop = el('modal-backdrop');
const modalTitle = el('modal-title');
const modalBody = el('modal-body');
const modalFooter = el('modal-footer');
const modalCloseBtn = el('modal-close-btn');

// CP04 Misi 2 DOM elements (S06 - S10)
const gotoS06Btn = el('goto-s06-btn');
const s09WiringStageOverlay = el('s09-wiring-stage-overlay');
const s09WiringBoard = el('s09-wiring-board');
const s09SelectedPinPill = el('s09-selected-pin-pill');
const panelS06Design = el('panel-s06-design');
const panelS07Workshop = el('panel-s07-workshop');
const panelS08Install = el('panel-s08-install');
const panelS09Wiring = el('panel-s09-wiring');
const panelS10Testing = el('panel-s10-testing');
// CP06 Misi 4 DOM elements (S14 - S17)
const s14S16CodingStageOverlay = el('s14-s16-coding-stage-overlay');
const gotoS14Btn = el('goto-s14-btn');
const panelS14Algorithm = el('panel-s14-algorithm');
const s14SlotControls = el('s14-slot-controls');
const s14Feedback = el('s14-feedback');
const btnValidateS14 = el('btn-validate-s14');
const gotoS15Btn = el('goto-s15-btn');
const panelS15Oop = el('panel-s15-oop');
const s15MappingControls = el('s15-mapping-controls');
const s15Feedback = el('s15-feedback');
const btnValidateS15 = el('btn-validate-s15');
const gotoS16Btn = el('goto-s16-btn');
const panelS16Coding = el('panel-s16-coding');
const s16TestSummary = el('s16-test-summary');
const s16TestRunnerList = el('s16-test-runner-list');
const gotoS17Btn = el('goto-s17-btn');
const panelS17Integration = el('panel-s17-integration');
const s17ControllerMode = el('s17-controller-mode');
const s17Thresholds = el('s17-thresholds');
const s17MoisturePct = el('s17-moisture-pct');
const s17TankPct = el('s17-tank-pct');
const s17PumpStatus = el('s17-pump-status');
const s17LastDecision = el('s17-last-decision');
const btnS17ToggleAuto = el('btn-s17-toggle-auto');
const btnS17PrepDry = el('btn-s17-prep-dry');
const btnS17EvalTick = el('btn-s17-eval-tick');
const btnS17StepAuto = el('btn-s17-step-auto');
const btnS17EditCode = el('btn-s17-edit-code');
const s17Feedback = el('s17-feedback');
const btnCompleteM4 = el('btn-complete-m4');
const s17CompleteBox = el('s17-complete-box');
const s17ScoreSummary = el('s17-score-summary');
const gotoS18Btn = el('goto-s18-btn');
const openJournalFromS17 = el('open-journal-from-s17');

// CP07 Misi 5 DOM elements (S18 - S22)
const s18S22FaultStageOverlay = el('s18-s22-fault-stage-overlay');
const panelS18Normal = el('panel-s18-normal');
const btnS18RecordBaseline = el('btn-s18-record-baseline');
const btnS18RunFluctuation = el('btn-s18-run-fluctuation');
const s18AnalysisOptions = el('s18-analysis-options');
const btnS18SubmitAnalysis = el('btn-s18-submit-analysis');
const s18Feedback = el('s18-feedback');
const gotoS19Btn = el('goto-s19-btn');

const panelS19Network = el('panel-s19-network');
const btnS19PrepDry = el('btn-s19-prep-dry');
const btnS19Pause = el('btn-s19-pause');
const btnS19InjectNet = el('btn-s19-inject-net');
const btnS19RecoverNet = el('btn-s19-recover-net');
const btnS19Adv4s = el('btn-s19-adv-4s');
const btnS19RunLocalAuto = el('btn-s19-run-local-auto');
const s19Feedback = el('s19-feedback');
const gotoS20Btn = el('goto-s20-btn');

const panelS20Sensor = el('panel-s20-sensor');
const btnS20TestStartup = el('btn-s20-test-startup');
const btnS20InjectSensor = el('btn-s20-inject-sensor');
const btnS20Adv5s = el('btn-s20-adv-5s');
const btnS20Adv1s = el('btn-s20-adv-1s');
const btnS20Pause = el('btn-s20-pause');
const btnS20ProbeTimeout = el('btn-s20-probe-timeout');
const s20Feedback = el('s20-feedback');
const gotoS21Btn = el('goto-s21-btn');

const panelS21Debugging = el('panel-s21-debugging');
const s21PaneDiag = el('s21-pane-diag');
const s21PaneTests = el('s21-pane-tests');
const s21PaneLatch = el('s21-pane-latch');
const s21DiagControls = el('s21-diag-controls');
const btnS21ValidateDiag = el('btn-s21-validate-diag');
const s21TestSummary = el('s21-test-summary');
const s21FaultTestList = el('s21-fault-test-list');
const s21LatchSensor = el('s21-latch-sensor');
const s21LatchState = el('s21-latch-state');
const s21LatchPump = el('s21-latch-pump');
const s21LatchConfirm = el('s21-latch-confirm');
const btnS21RestoreSensor = el('btn-s21-restore-sensor');
const btnS21ConfirmLatch = el('btn-s21-confirm-latch');
const s21Feedback = el('s21-feedback');
const gotoS22Btn = el('goto-s22-btn');

const panelS22Commissioning = el('panel-s22-commissioning');
const s22CheckCount = el('s22-check-count');
const s22WorldState = el('s22-world-state');
const s22M5Score = el('s22-m5-score');
const s22TotalScore = el('s22-total-score');
const s22Feedback = el('s22-feedback');
const btnCompleteM5 = el('btn-complete-m5');
const s22CompleteBox = el('s22-complete-box');
const s22ScoreSummary = el('s22-score-summary');
const openJournalFromS22 = el('open-journal-from-s22');
const s06CardBank = el('s06-card-bank');
const s06Feedback = el('s06-feedback');
const btnValidateS06 = el('btn-validate-s06');
const gotoS07Btn = el('goto-s07-btn');
const s07InventoryList = el('s07-inventory-list');
const s07Feedback = el('s07-feedback');
const btnValidateS07 = el('btn-validate-s07');
const gotoS08Btn = el('goto-s08-btn');
const s08ComponentTray = el('s08-component-tray');
const s08SnapZones = el('s08-snap-zones');
const s08Feedback = el('s08-feedback');
const btnValidateS08 = el('btn-validate-s08');
const gotoS09Btn = el('goto-s09-btn');
const s09DiagBox = el('s09-diag-box');
const s09WireList = el('s09-wire-list');
const s09Feedback = el('s09-feedback');
const btnClearWires = el('btn-clear-wires');
const btnValidateS09 = el('btn-validate-s09');
const gotoS10Btn = el('goto-s10-btn');
const s10RawAdc = el('s10-raw-adc');
const s10CalPct = el('s10-cal-pct');
const s10DriverStatus = el('s10-driver-status');
const s10BedStatus = el('s10-bed-status');
const btnCalDry = el('btn-cal-dry');
const btnCalWet = el('btn-cal-wet');
const btnPrepDryS10 = el('btn-prep-dry-s10');
const btnApplyCal = el('btn-apply-cal');
const s10CalSummary = el('s10-cal-summary');
const btnS10DriverPump = el('btn-s10-driver-pump');
const btnS10Adv10m = el('btn-s10-adv-10m');
const btnS10Refill = el('btn-s10-refill');
const s10Feedback = el('s10-feedback');
const btnCompleteM2 = el('btn-complete-m2');
const s10CompleteBox = el('s10-complete-box');
const s10ScoreSummary = el('s10-score-summary');
const openJournalFromS10 = el('open-journal-from-s10');

// CP05 Misi 3 DOM elements (S11 - S13)
const gotoS11Btn = el('goto-s11-btn');
const s12S13IoTStageOverlay = el('s12-s13-iot-stage-overlay');
const panelS11Network = el('panel-s11-network');
const panelS12Mqtt = el('panel-s12-mqtt');
const panelS13Dashboard = el('panel-s13-dashboard');
const s11DeviceIdInput = el('s11-device-id');
const s11NetworkSelect = el('s11-network-select');
const s11BrokerUrlInput = el('s11-broker-url');
const s11IntervalSecInput = el('s11-interval-sec');
const s11Feedback = el('s11-feedback');
const btnS11Connect = el('btn-s11-connect');
const gotoS12Btn = el('goto-s12-btn');
const s12PubTopicInput = el('s12-pub-topic');
const btnS12SetPub = el('btn-s12-set-pub');
const s12SubTopicInput = el('s12-sub-topic');
const btnS12SetSub = el('btn-s12-set-sub');
const btnS12Adv4s = el('btn-s12-adv-4s');
const btnS12ToggleBroker = el('btn-s12-toggle-broker');
const btnS12WrongTopic = el('btn-s12-wrong-topic');
const s12Feedback = el('s12-feedback');
const gotoS13Btn = el('goto-s13-btn');
const s13WidgetPalette = el('s13-widget-palette');
const s13DashBrokerInput = el('s13-dash-broker');
const s13DashSubTopicInput = el('s13-dash-sub-topic');
const btnS13ConnectDash = el('btn-s13-connect-dash');
const btnS13TogglePump = el('btn-s13-toggle-pump');
const btnS13Adv4s = el('btn-s13-adv-4s');
const s13Feedback = el('s13-feedback');
const btnCompleteM3 = el('btn-complete-m3');
const s13CompleteBox = el('s13-complete-box');
const s13ScoreSummary = el('s13-score-summary');
const openJournalFromS13 = el('open-journal-from-s13');

let activeIpoSlot = 'input';
let selectedInstallComponent = 'sensor';
let selectedWiringTerminal = null;
let s14SimInput = { moisture: 40, sensorValid: true, prevPumpOn: false };
let s15SelectedClassId = 'IrrigationController';
const sessionGuard = createSessionGuard();
let s16IdeController = null;
let s16StageMounted = false;
let s21IdeController = null;
let s21StageMounted = false;
let s21ActiveTab = 'diag';
let s21HintsUnlocked = 0;
let s21DraftCode = '';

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

function buildChecklistInto(container, name, options) {
  if (!container || container.childElementCount > 0) return;
  options.forEach((opt) => {
    const label = document.createElement('label');
    label.className = 'weakness-label';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.name = name;
    cb.value = opt.id;
    const span = document.createElement('span');
    span.textContent = opt.label;
    label.append(cb, span);
    container.appendChild(label);
  });
}

function buildS05Checklists() {
  buildChecklistInto(observationContainer, 'observation', MANUAL_OBSERVATION_OPTIONS);
  buildChecklistInto(weaknessContainer, 'weakness', MANUAL_WEAKNESS_OPTIONS);
  buildChecklistInto(proposalContainer, 'proposal', AUTOMATION_PROPOSAL_OPTIONS);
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
    ['S02 (Materi Visual): ', 'Pelajari 18 slide konsep terstruktur (MAT-01–MAT-18 dalam 5 bab) lengkap dengan diagram interaktif sebelum memulai praktik.'],
    ['Misi 1 (S03–S05): ', 'Masuk greenhouse State 0, amati Bed A/Tangki/Pompa, uji penyiraman manual + 2 skenario kelemahan, dan susun laporan masalah.'],
    ['Misi 2 (S06–S10): ', 'Rancang IPO, pilih 6 komponen wajib, pasang perangkat, rangkai wiring ESP32 + Driver MOSFET, kalibrasi sensor, dan uji aktuator.'],
    ['Misi 3 (S11–S13): ', 'Konfigurasi jaringan virtual & broker MQTT, uji salah topik, lalu susun 4 widget dashboard berbasis broker.'],
    ['Aksesibilitas & Audio: ', 'Mendukung keyboard (Tab/Enter/Panah/Escape), kontrol Ulangi/Lewati narasi, Layar Penuh, mode Gerak Rendah, dan tampilan 2D.'],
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

function showBibliographyModal() {
  const frag = document.createDocumentFragment();
  frag.appendChild(
    createEl('p', {}, [
      'Sumber belajar, kurikulum, dan rujukan rekayasa berikut menjadi acuan akademik dalam perancangan ',
      createEl('strong', { text: 'Lab Maya Smart Greenhouse IoT (GHS-001)' }),
      ':',
    ])
  );
  const refs = [
    'Badan Standar, Kurikulum, dan Asesmen Pendidikan (BSKAP). (2025). Keputusan Kepala BSKAP tentang Capaian Pembelajaran Koding dan Kecerdasan Artifisial (KKA) Fase F.',
    'Pusat Kurikulum dan Pembelajaran (Puskurjar), Kemendikdasmen. (2025). Panduan Mata Pelajaran Koding dan Kecerdasan Artifisial (Revisi 3, 12 September 2025).',
    'Espressif Systems. (2024). ESP32 Technical Reference Manual — ADC1 Channels (GPIO34) & GPIO Electrical Characteristics.',
    'OASIS Standard. (2019). MQTT Version 3.1.1 / 5.0 Publish–Subscribe Messaging Protocol Specification.',
    'W3C Web Accessibility Initiative (WAI). (2023). Web Content Accessibility Guidelines (WCAG) 2.1 Level AA.',
  ];
  const ol = createEl(
    'ol',
    { className: 'journal-list' },
    refs.map((r) => createEl('li', { text: r }))
  );
  frag.appendChild(ol);
  frag.appendChild(
    createEl('p', {
      className: 'muted-copy',
      text: 'Catatan Keselamatan: Simulasi ini dirancang untuk pembelajaran logika rekayasa offline; praktik instalasi listrik/perangkat fisik di bengkel wajib mengikuti datasheet dan pendampingan guru.',
    })
  );
  openModal('Daftar Pustaka & Rujukan Akademik', frag, [
    { label: 'Tutup', className: 'btn-primary', onClick: () => closeModal() },
  ]);
}

function toggleGlobalMute() {
  const nextMuted = !store.state.muted;
  store.state.muted = nextMuted;
  audio.setMuted(nextMuted);
  audio.toggleBgm(!nextMuted);
  if (!nextMuted) audio.playChime('click');
  render();
}

function toggleFullscreenMode() {
  try {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  } catch {
    /* Fullscreen API may be restricted by browser sandbox; fail gracefully */
  }
}

function syncAudioAndFullscreenButtons(s) {
  const isFs = Boolean(document.fullscreenElement);
  const audioLabel = `Suara: ${s.muted ? 'Mati' : 'Nyala'}`;
  const fsLabel = isFs ? 'Keluar Penuh' : 'Layar Penuh';
  [coverAudioBtn, s02AudioBtn, toggleAudioBtn].forEach((btn) => {
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(!s.muted));
    btn.textContent = audioLabel;
  });
  [coverFullscreenBtn, s02FullscreenBtn, dockFullscreenBtn].forEach((btn) => {
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(isFs));
    btn.textContent = fsLabel;
  });
}

function syncVoStatusPills() {
  const activeCue = getActiveVoiceOverCue(store.state);
  const info = audio.getCuePlaybackStatus(activeCue.cueId);
  const summary = audio.getAudioSettings().ownerDubbing;
  appEl.dataset.audioOwnerRecorded = String(summary.recordedCount);
  appEl.dataset.audioOwnerTotal = String(summary.totalCues);
  appEl.dataset.audioVoStatus = info.status;
  [s02VoStatusPill, voStatusPill].forEach((pill) => {
    if (!pill) return;
    pill.textContent = info.badgeText;
    pill.classList.toggle('is-ready', info.hasRecording && !info.playing);
    pill.classList.toggle('is-playing', info.playing);
  });
}

function showAudioSettingsModal() {
  const cfg = audio.getAudioSettings();
  const dub = cfg.ownerDubbing;
  const wrap = createEl('div', { className: 'audio-mixer-modal' });

  const statusText =
    dub.recordedCount === 0
      ? `Rekaman suara asli Owner: 0 / ${dub.totalCues} terpasang (Menunggu Rekaman Owner — tanpa suara AI/TTS). Subtitel sinkron dan efek suara tetap siap dipakai.`
      : dub.voiceSource === 'OWNER_AUTHORIZED_LOCAL_OMNIVOICE_CLONE'
        ? `Narasi suara (berbasis sampel suara asli Owner, izin Owner 16 Des 2026): ${dub.recordedCount} / ${dub.totalCues} aktif. Musik suasana otomatis mengecil (30%) saat narasi berbunyi.`
        : `Rekaman suara asli Owner: ${dub.recordedCount} / ${dub.totalCues} aktif. Musik suasana otomatis mengecil (30%) saat narasi berbunyi.`;
  wrap.appendChild(
    createEl('div', {
      className: `audio-mixer-status${dub.recordedCount > 0 ? ' is-ready' : ''}`,
      attrs: { id: 'audio-mixer-status-box' },
      text: statusText,
    })
  );

  const makeSlider = (id, label, initialVal, hint, onChange) => {
    const pct = Math.round(initialVal * 100);
    const out = createEl('output', { attrs: { for: id }, text: `${pct}%` });
    const input = createEl('input', {
      attrs: {
        id,
        type: 'range',
        min: '0',
        max: '100',
        step: '5',
        value: String(pct),
        'aria-label': label,
      },
    });
    input.addEventListener('input', () => {
      const val = Number(input.value);
      out.textContent = `${val}%`;
      onChange(val / 100);
    });
    return createEl('div', { className: 'audio-mixer-row' }, [
      createEl('label', { attrs: { for: id }, text: label }),
      out,
      input,
      createEl('p', { className: 'audio-mixer-hint', text: hint }),
    ]);
  };

  wrap.appendChild(
    makeSlider(
      'audio-vo-range',
      'Volume Narasi Suara Pembina (Voice-Over)',
      cfg.voVolume,
      'Mengatur kenyaringan narasi suara Pembina saat diputar atau diulang.',
      (v) => audio.setChannelVolumes({ voVolume: v })
    )
  );
  wrap.appendChild(
    makeSlider(
      'audio-sfx-range',
      'Volume Efek Suara & Nada Umpan Balik (SFX)',
      cfg.sfxVolume,
      'Mengatur suara klik tombol, pintu masuk greenhouse, dan nada umpan balik benar/salah.',
      (v) => audio.setChannelVolumes({ sfxVolume: v })
    )
  );
  wrap.appendChild(
    makeSlider(
      'audio-ambience-range',
      'Volume Suasana / Ambience (Auto-Ducking 30%)',
      cfg.ambienceVolume,
      'Otomatis mengecil saat narasi Owner berbunyi dan kembali normal saat narasi selesai.',
      (v) => audio.setChannelVolumes({ ambienceVolume: v })
    )
  );

  const autoChk = createEl('input', {
    attrs: { id: 'audio-autoplay-scene-chk', type: 'checkbox' },
  });
  autoChk.checked = cfg.autoPlayOnSceneChange;
  autoChk.addEventListener('change', () => audio.setAutoPlayOnSceneChange(autoChk.checked));
  wrap.appendChild(
    createEl('label', { className: 'audio-mixer-toggle', attrs: { for: 'audio-autoplay-scene-chk' } }, [
      autoChk,
      createEl('span', { text: 'Putar narasi suara Owner otomatis saat berpindah layar (jika Suara: Nyala)' }),
    ])
  );

  const muteBtn = createEl('button', {
    className: 'btn-secondary',
    attrs: { type: 'button', id: 'audio-modal-mute-btn' },
    text: store.state.muted ? 'Nyalakan Suara' : 'Bisukan Semua Suara',
  });
  muteBtn.addEventListener('click', () => {
    toggleGlobalMute();
    muteBtn.textContent = store.state.muted ? 'Nyalakan Suara' : 'Bisukan Semua Suara';
  });

  const testChimeBtn = createEl('button', {
    className: 'btn-primary',
    attrs: { type: 'button', id: 'audio-test-chime-btn' },
    text: 'Uji Nada Suara',
  });
  testChimeBtn.addEventListener('click', () => {
    if (store.state.muted) {
      toggleGlobalMute();
      muteBtn.textContent = 'Bisukan Semua Suara';
    }
    audio.playChime('success');
  });

  wrap.appendChild(createEl('div', { className: 'audio-mixer-actions' }, [muteBtn, testChimeBtn]));

  openModal('Pengaturan Audio & Kanal Suara', wrap, [
    { label: 'Selesai', className: 'btn-primary', onClick: () => closeModal() },
  ]);
}

function triggerReplayVo(stripNode) {
  const cue = getActiveVoiceOverCue(store.state);
  audio.replayVO(cue.cueId);
  syncVoStatusPills();
  if (stripNode) {
    stripNode.classList.remove('is-replaying');
    void stripNode.offsetWidth;
    stripNode.classList.add('is-replaying');
    setTimeout(() => stripNode.classList.remove('is-replaying'), 900);
  }
}

audio.onStateChange(() => {
  syncVoStatusPills();
});

function showMateriReviewModal(initialPage = 1) {
  let reviewPage = Math.max(1, Math.min(MATERI_PAGE_COUNT, initialPage));
  const wrap = createEl('div', { className: 'materi-modal-body' });
  const topRow = createEl('div', { className: 'materi-top-strip' });
  const modLabel = createEl('span', { className: 'eyebrow' });
  const pagePill = createEl('span', { className: 'meta-chip meta-chip-accent' });
  topRow.append(modLabel, pagePill);

  const diagStage = createEl('div', { className: 'materi-diagram-stage' });
  const titleEl = createEl('h4', { attrs: { style: 'margin:0;color:#f7fafa;font-size:1rem' } });
  const bulletsEl = createEl('ul', { className: 'materi-bullet-list' });
  const exampleEl = createEl('div', { className: 'materi-example-box' });
  const takeawayEl = createEl('div', { className: 'materi-takeaway-box' });
  const navRow = createEl('div', { className: 'btn-row-2' });
  const prevBtn = createEl('button', { className: 'btn-secondary', text: '← Materi Sebelumnya', attrs: { type: 'button', id: 'modal-materi-prev' } });
  const nextBtn = createEl('button', { className: 'btn-secondary', text: 'Materi Berikutnya →', attrs: { type: 'button', id: 'modal-materi-next' } });
  navRow.append(prevBtn, nextBtn);

  wrap.append(topRow, diagStage, titleEl, bulletsEl, exampleEl, takeawayEl, navRow);

  const paintReview = () => {
    const pageMeta = MATERI_PAGES[reviewPage - 1] || MATERI_PAGES[0];
    modLabel.textContent = pageMeta.missionTag;
    pagePill.textContent = `${pageMeta.matId} (${reviewPage}/${MATERI_PAGE_COUNT})`;
    titleEl.textContent = pageMeta.title;
    renderMateriDiagramSvg(diagStage, reviewPage);
    bulletsEl.replaceChildren(...pageMeta.bullets.map((b) => createEl('li', { text: b })));
    exampleEl.textContent = `Contoh di Greenhouse: ${pageMeta.example}`;
    takeawayEl.textContent = `Inti Konsep: ${pageMeta.takeaway}`;
    prevBtn.disabled = reviewPage <= 1;
    nextBtn.disabled = reviewPage >= MATERI_PAGE_COUNT;
  };

  prevBtn.addEventListener('click', () => {
    if (reviewPage > 1) {
      reviewPage -= 1;
      paintReview();
    }
  });
  nextBtn.addEventListener('click', () => {
    if (reviewPage < MATERI_PAGE_COUNT) {
      reviewPage += 1;
      paintReview();
    }
  });

  paintReview();
  openModal('Tinjau Materi Visual (MAT-01–MAT-18)', wrap, [
    { label: 'Kembali ke Praktik', className: 'btn-primary', onClick: () => closeModal() },
  ]);
}

function renderS02MateriDeck(s) {
  const pageNum = s.learning.materiPage || 1;
  const visitedSet = new Set(s.learning.materiVisited || [1]);
  const meta = MATERI_PAGES[pageNum - 1] || MATERI_PAGES[0];
  const cue = getActiveVoiceOverCue(s);

  s02FlowProgress.textContent = `Materi (${visitedSet.size}/${MATERI_PAGE_COUNT})`;
  s02VisitedPill.textContent = s.learning.materiCompleted
    ? `✓ Materi Tuntas (${MATERI_PAGE_COUNT}/${MATERI_PAGE_COUNT})`
    : `Progres: ${visitedSet.size}/${MATERI_PAGE_COUNT}`;
  s02ModuleTag.textContent = meta.missionTag;
  s02Heading.textContent = meta.title;

  renderMateriDiagramSvg(s02DiagramStage, pageNum);
  renderMateriInteractiveExplorer(s02MiniSim, pageNum);

  s02TopicTags.replaceChildren(
    ...meta.topics.map((t) => createEl('span', { className: 'materi-topic-pill', text: t }))
  );
  s02BulletList.replaceChildren(...meta.bullets.map((b) => createEl('li', { text: b })));
  s02ExampleBox.textContent = `Contoh di Greenhouse: ${meta.example}`;
  s02TakeawayBox.textContent = `Inti Konsep: ${meta.takeaway}`;

  s02VoCueId.textContent = cue.cueId;
  s02VoSubtitle.textContent = cue.subtitle;
  s02SlideCounter.textContent = `${meta.matId} (${pageNum} / ${MATERI_PAGE_COUNT})`;

  // Render 5 Chapter Tabs (large 44px+ tap targets, zero wrapping overflow)
  s02ChapterTabs.replaceChildren();
  MATERI_CHAPTERS.forEach((chap) => {
    const isActiveChap = chap.id === meta.chapterId;
    const isChapDone = chap.pages.every((p) => visitedSet.has(p));
    const btn = createEl('button', {
      className: `materi-chapter-btn${isChapDone ? ' is-complete' : ''}${isActiveChap ? ' is-active' : ''}`,
      text: `${isChapDone ? '✓ ' : ''}${chap.shortLabel}`,
      attrs: {
        type: 'button',
        role: 'tab',
        'aria-selected': String(isActiveChap),
        'data-materi-chapter': chap.id,
        'aria-label': `${chap.fullLabel} (${chap.pages[0]} sampai ${chap.pages[chap.pages.length - 1]})`,
      },
    });
    btn.addEventListener('click', () => {
      const targetPage = chap.pages.find((p) => !visitedSet.has(p)) || chap.pages[0];
      store.setMateriPage(targetPage);
      audio.playClick();
      render();
    });
    s02ChapterTabs.appendChild(btn);
  });

  // Render 18 visual progress segments
  s02ProgressPips.replaceChildren();
  for (let i = 1; i <= MATERI_PAGE_COUNT; i += 1) {
    const cls = `materi-pip${visitedSet.has(i) ? ' is-visited' : ''}${i === pageNum ? ' is-current' : ''}`;
    s02ProgressPips.appendChild(createEl('span', { className: cls }));
  }

  s02MateriPrev.disabled = pageNum <= 1;
  s02MateriNext.disabled = pageNum >= MATERI_PAGE_COUNT;
  s02AcceptBtn.disabled = !s.learning.materiCompleted;
  s02UnlockHint.textContent = s.learning.materiCompleted
    ? `✓ Seluruh ${MATERI_PAGE_COUNT} materi tuntas — siap masuk greenhouse State 0!`
    : `Buka seluruh ${MATERI_PAGE_COUNT} slide (${visitedSet.size}/${MATERI_PAGE_COUNT}) untuk mengaktifkan tombol praktik.`;
}

function renderWorkspaceStepperAndVo(s, isM2Scene, isM3Scene, isM4Scene, isM5Scene) {
  const cue = getActiveVoiceOverCue(s);
  appEl.dataset.voCueId = cue.cueId;

  const stepM1 = learningStepper.querySelector('[data-step="M1"]');
  const stepM2 = learningStepper.querySelector('[data-step="M2"]');
  const stepM3 = learningStepper.querySelector('[data-step="M3"]');
  const stepM4 = learningStepper.querySelector('[data-step="M4"]');
  const stepM5 = learningStepper.querySelector('[data-step="M5"]');
  const stepM6 = learningStepper.querySelector('[data-step="M6"]');

  const m1Done = s.missions.M1.reportSubmitted;
  const m2Done = s.missions.M2.status === 'PASSED';
  const m3Done = s.missions.M3.status === 'PASSED';
  const m4Done = s.missions.M4.status === 'PASSED';
  const m5Done = s.missions.M5.status === 'PASSED';

  if (stepM1) {
    stepM1.className = !isM2Scene && !isM3Scene && !isM4Scene && !isM5Scene ? 'is-active' : m1Done ? 'is-done' : '';
    stepM1.textContent = m1Done ? '✓ M1 Manual' : 'M1 Manual';
  }
  if (stepM2) {
    stepM2.className = isM2Scene ? 'is-active' : m2Done ? 'is-done' : s.missions.M2.status === 'LOCKED' ? 'is-locked' : '';
    stepM2.textContent = m2Done ? '✓ M2 Hardware' : 'M2 Hardware';
  }
  if (stepM3) {
    stepM3.className = isM3Scene ? 'is-active' : m3Done ? 'is-done' : s.missions.M3.status === 'LOCKED' ? 'is-locked' : '';
    stepM3.textContent = m3Done ? '✓ M3 IoT' : 'M3 IoT';
  }
  if (stepM4) {
    stepM4.className = isM4Scene ? 'is-active' : m4Done ? 'is-done' : s.missions.M4.status === 'LOCKED' ? 'is-locked' : '';
    stepM4.textContent = m4Done ? '✓ M4 OOP' : 'M4 OOP';
  }
  if (stepM5) {
    stepM5.className = isM5Scene ? 'is-active' : m5Done ? 'is-done' : s.missions.M5.status === 'LOCKED' ? 'is-locked' : '';
    stepM5.textContent = m5Done ? '✓ M5 Fault' : 'M5 Fault';
  }
  if (stepM6) {
    stepM6.className = 'is-locked';
    stepM6.textContent = 'M6 🔒';
  }

  voSubtitleBar.hidden = !s.learning.subtitleVisible;
  voCueBadge.textContent = cue.cueId;
  voSubtitleText.textContent = cue.subtitle;
  const anyVisibleError = [
    s04Feedback,
    s05Error,
    s06Feedback,
    s07Feedback,
    s08Feedback,
    s09Feedback,
    s10Feedback,
    s11Feedback,
    s12Feedback,
    s13Feedback,
    s14Feedback,
    s15Feedback,
    s17Feedback,
    s18Feedback,
    s19Feedback,
    s20Feedback,
    s21Feedback,
    s22Feedback,
  ].some((node) => node && !node.hidden && node.offsetParent !== null);
  const supExpr = resolveSupervisorExpression(s, { hasActiveError: anyVisibleError });
  const supSrc = SUPERVISOR_AVATAR_MAP[supExpr] || SUPERVISOR_AVATAR_MAP.neutral;
  appEl.dataset.supervisorExpression = supExpr;
  if (voSupervisorAvatar) {
    if (voSupervisorAvatar.dataset.expression !== supExpr) {
      voSupervisorAvatar.src = supSrc;
      voSupervisorAvatar.dataset.expression = supExpr;
    }
  }
  if (s02SupervisorAvatar) {
    const s02Expr = s.learning.materiCompleted ? 'approving' : 'explaining';
    if (s02SupervisorAvatar.dataset.expression !== s02Expr) {
      s02SupervisorAvatar.src = SUPERVISOR_AVATAR_MAP[s02Expr];
      s02SupervisorAvatar.dataset.expression = s02Expr;
    }
  }
  dockVoBtn.setAttribute('aria-pressed', String(s.learning.subtitleVisible));
  dockVoBtn.textContent = `Narasi: ${s.learning.subtitleVisible ? 'Aktif' : 'Mati'}`;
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
    'Bed B (Ekspansi wajib S24 — terkunci tahap lanjut)',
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
  const {
    studentIdentity,
    entries,
    problemReport,
    hardwareReport,
    iotReport,
    automationReport,
    debuggingReport,
    commissioningCertificate,
  } = store.state.journal;
  const frag = document.createDocumentFragment();
  const actorLabels = {
    [ACTORS.STUDENT]: 'Siswa',
    [ACTORS.SIMULATOR_SCENARIO]: 'Skenario',
    [ACTORS.SYSTEM]: 'Sistem',
  };

  if (commissioningCertificate) {
    const diff = debuggingReport?.sensorFaultProof?.codeDiff;
    const commBox = createEl('div', { className: 'complete-box', attrs: { style: 'margin-bottom:10px' } }, [
      createEl('strong', { text: `Sertifikat Commissioning Internal (Simulasi) — ${commissioningCertificate.worldStateLabel}` }),
      document.createElement('br'),
      `Skor Otomatis Misi 5: ${debuggingReport?.autoScoreM5 || '20/20'} • Total M1–M5: ${commissioningCertificate.totalScoreM1ToM5} • Indikator Commissioning: ${commissioningCertificate.checklistSummary} • Revisi Kode: #${debuggingReport?.sensorFaultProof?.codeRevision || store.state.coding.codeRevision}`,
      document.createElement('br'),
      `Bukti Debugging: FAILED → DIAGNOSIS → REVISION (+${diff?.addedCount || 0}/-${diff?.removedCount || 0} baris) → RETEST (${debuggingReport?.sensorFaultProof?.faultSuitePassed || '6/6'} F01–F06 & 10/10 T01–T10) → PASSED + Fault Latch Recovery`,
      document.createElement('br'),
      createEl('em', { text: commissioningCertificate.disclaimer }),
    ]);
    frag.appendChild(commBox);
  }

  if (automationReport) {
    const autoBox = createEl('div', { className: 'complete-box', attrs: { style: 'margin-bottom:10px' } }, [
      createEl('strong', { text: 'Automation & OOP Report (Misi 4 • CP06 — World State 3)' }),
      document.createElement('br'),
      `Skor Otomatis Misi 4: ${automationReport.autoScoreM4} • Uji T01–T10: ${automationReport.testsPassed} (Revisi #${automationReport.codeRevision}) • Mode: ${automationReport.controllerMode}`,
      document.createElement('br'),
      `Evaluasi Program Siswa: ${automationReport.autoEvaluationsCount} siklus (ON: ${automationReport.autoObservedPumpOn ? 'Ya' : 'Belum'}, OFF: ${automationReport.autoObservedPumpOffAfterOn ? 'Ya' : 'Belum'})`,
      document.createElement('br'),
      createEl('em', { text: automationReport.simulationBoundaryNotice }),
    ]);
    frag.appendChild(autoBox);
  }

  if (iotReport) {
    const iotBox = createEl('div', { className: 'complete-box', attrs: { style: 'margin-bottom:10px' } }, [
      createEl('strong', { text: 'IoT Configuration Report & MQTT Communication Log (Misi 3 • CP05)' }),
      document.createElement('br'),
      `Skor Otomatis Misi 3: ${iotReport.autoScoreM3} • Device: ${iotReport.networkProfile.deviceId} • Jaringan: ${iotReport.networkProfile.virtualNetwork} • Broker: ${iotReport.networkProfile.brokerUrl} (${iotReport.networkProfile.intervalSec}s)`,
      document.createElement('br'),
      `Topik Pub/Sub: ${iotReport.mqttTopics.publishTopic} / ${iotReport.mqttTopics.subscribeTopic} • Terkirim: ${iotReport.mqttTopics.publishedCount} • Dashboard Terima: ${iotReport.mqttTopics.dashboardReceivedCount} • Widget: ${iotReport.dashboardWidgets.join(', ')}`,
      document.createElement('br'),
      createEl('em', { text: iotReport.simulationBoundaryNotice }),
    ]);
    frag.appendChild(iotBox);
  }

  if (hardwareReport) {
    const hwBox = createEl('div', { className: 'complete-box', attrs: { style: 'margin-bottom:10px' } }, [
      createEl('strong', { text: 'Hardware Installation Report & Wiring Diagram (Misi 2 • CP04)' }),
      document.createElement('br'),
      `Skor Otomatis Misi 2: ${hardwareReport.autoScoreM2} • Kalibrasi ADC: Kering ${hardwareReport.calibration.dryAdc} / Basah ${hardwareReport.calibration.wetAdc} (rentang ${hardwareReport.calibration.span})`,
      document.createElement('br'),
      `Topologi Kabel (${hardwareReport.wiringDiagram.length} jalur): ${hardwareReport.wiringDiagram.join(' | ')}`,
      document.createElement('br'),
      createEl('em', { text: hardwareReport.educationalDisclaimer }),
    ]);
    frag.appendChild(hwBox);
  }

  if (problemReport) {
    const box = createEl('div', { className: 'complete-box', attrs: { style: 'margin-bottom:10px' } }, [
      createEl('strong', { text: `Problem Identification Report (Percobaan #${problemReport.attemptId || 1})` }),
      document.createElement('br'),
      `Skor Otomatis Misi 1: ${problemReport.autoScoreM1} • Observasi: ${(problemReport.selectedObservations || []).length} • Kelemahan: ${(problemReport.selectedWeaknesses || []).length} • Kebutuhan Otomatisasi: ${(problemReport.selectedProposals || []).length}`,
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
    'Tindakan ini akan menghapus bersih nama siswa, riwayat penyiraman manual, konfigurasi IoT, kode program, laporan, dan seluruh Engineering Journal, lalu mengembalikan simulasi ke ',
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
        sessionGuard.invalidateAll();
        sandboxRunner.destroy();
        clearLocalSession();
        audio.setMuted(true);
        audio.toggleBgm(false);
        store.resetFullSession();
        studentNameInput.value = '';
        s11DeviceIdInput.value = '';
        s11NetworkSelect.value = '';
        s11BrokerUrlInput.value = '';
        s11IntervalSecInput.value = '2';
        s12PubTopicInput.value = '';
        s12SubTopicInput.value = '';
        s13DashBrokerInput.value = '';
        s13DashSubTopicInput.value = '';
        [observationContainer, weaknessContainer, proposalContainer, s18AnalysisOptions].forEach((box) => {
          box?.querySelectorAll('input[type="checkbox"]').forEach((c) => {
            c.checked = false;
          });
        });
        [
          s04Feedback,
          s05Error,
          s06Feedback,
          s07Feedback,
          s08Feedback,
          s09Feedback,
          s10Feedback,
          s11Feedback,
          s12Feedback,
          s13Feedback,
          s14Feedback,
          s15Feedback,
          s17Feedback,
          s18Feedback,
          s19Feedback,
          s20Feedback,
          s21Feedback,
          s22Feedback,
        ].forEach((node) => {
          if (node) node.hidden = true;
        });
        if (s03ZoneDetail) s03ZoneDetail.replaceChildren();
        if (s07WorkbenchTray) s07WorkbenchTray.replaceChildren();
        if (s16TestRunnerList) s16TestRunnerList.replaceChildren();
        if (s21FaultTestList) s21FaultTestList.replaceChildren();
        if (s14S16CodingStageOverlay) s14S16CodingStageOverlay.replaceChildren();
        if (s18S22FaultStageOverlay) s18S22FaultStageOverlay.replaceChildren();
        if (s21TestSummary) {
          s21TestSummary.textContent = 'Belum ada pengujian F01–F06 pada sesi ini.';
        }
        activeIpoSlot = 'input';
        selectedInstallComponent = 'sensor';
        selectedWiringTerminal = null;
        leftInstCollapsed = false;
        s14SimInput = { moisture: 40, sensorValid: true, prevPumpOn: false };
        s15SelectedClassId = 'IrrigationController';
        s16IdeController = null;
        s16StageMounted = false;
        s21IdeController = null;
        s21StageMounted = false;
        s21DraftCode = '';
        s21ActiveTab = 'diag';
        s21HintsUnlocked = 0;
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
  const renderedZs = entryTrace.map((f) => f.renderedZ).filter((v) => typeof v === 'number');
  const entryCameraSpanZ = renderedZs.length >= 2 ? Number((Math.max(...renderedZs) - Math.min(...renderedZs)).toFixed(2)) : 0;
  const entryMinRenderedZ = renderedZs.length ? Number(Math.min(...renderedZs).toFixed(2)) : 0;
  const entryStageModeOk = entryTrace.length > 0 && entryTrace.every((f) => f.stageMode === 'ENTERING');

  const activeCue = getActiveVoiceOverCue(s);
  audio.setSceneCue(activeCue.cueId);
  syncVoStatusPills();

  appEl.dataset.scene = s.sceneId;
  appEl.dataset.s03Phase = s.s03Phase;
  appEl.dataset.renderMode = s.renderMode;
  appEl.dataset.reducedMotion = String(s.reducedMotion);
  appEl.dataset.worldState = String(s.worldState);
  appEl.dataset.materiPage = String(s.learning.materiPage);
  appEl.dataset.materiVisitedCount = String(s.learning.materiVisited.length);
  appEl.dataset.materiCompleted = String(s.learning.materiCompleted);
  appEl.dataset.voCueId = activeCue.cueId;
  syncAudioAndFullscreenButtons(s);
  appEl.dataset.dashboardActive = String(s.dashboard.active);
  appEl.dataset.hardwareInstalled = String(s.hardware.installed);
  appEl.dataset.sensorInstalled = String(s.bedA.sensor.installed);
  appEl.dataset.entryCount = String(s.entryCount);
  appEl.dataset.actualEntryMs = String(s.actualEntryMs);
  appEl.dataset.warpFrames = String(entryTrace.length);
  appEl.dataset.doorCrossedCount = String(crossedFrames.length);
  appEl.dataset.doorBadCrossings = String(badCrossings.length);
  appEl.dataset.doorMinDeg = String(minDoorAtCross);
  appEl.dataset.entryCameraSpanZ = String(entryCameraSpanZ);
  appEl.dataset.entryMinRenderedZ = String(entryMinRenderedZ);
  appEl.dataset.entryStageModeOk = String(entryStageModeOk);
  appEl.dataset.clockSec = String(s.clock.nowSec);
  appEl.dataset.clockPaused = String(s.clock.paused);
  appEl.dataset.pumpOn = String(s.bedA.pump.on);
  appEl.dataset.flowActive = String(s.bedA.irrigation.isFlowing);
  appEl.dataset.flowReason = String(s.bedA.irrigation.flowReason);
  appEl.dataset.attemptId = String(s.missions.M1.attemptId);
  appEl.dataset.autoScoreM1 = String(s.assessment.autoScoreM1);
  appEl.dataset.autoScoreM2 = String(s.assessment.autoScoreM2);
  appEl.dataset.autoScoreM3 = String(s.assessment.autoScoreM3);
  appEl.dataset.autoScoreM4 = String(s.assessment.autoScoreM4);
  appEl.dataset.autoScoreM5 = String(s.assessment.autoScoreM5);
  appEl.dataset.controllerMode = String(s.controller.mode);
  appEl.dataset.wiringValid = String(s.wiring.valid);
  appEl.dataset.calibrationValid = String(s.calibration.valid);
  appEl.dataset.m2Status = String(s.missions.M2.status);
  appEl.dataset.m3Status = String(s.missions.M3.status);
  appEl.dataset.m4Status = String(s.missions.M4.status);
  appEl.dataset.m5Status = String(s.missions.M5.status);
  appEl.dataset.m6Status = String(s.missions.M6.status);
  appEl.dataset.dashboardStale = String(s.faults.dashboardStale);
  appEl.dataset.sensorTimeoutTriggered = String(s.faults.sensorTimeoutTriggered);
  appEl.dataset.faultLatched = String(s.faults.faultLatched);
  appEl.dataset.brokerConnected = String(s.broker.connected);
  appEl.dataset.publishedCount = String(s.telemetry.publishedCount);
  appEl.dataset.dashReceivedCount = String(s.dashboard.receivedCount);
  appEl.dataset.dashWidgetsCount = String(s.dashboard.widgets.length);
  appEl.dataset.bedBMoisture = String(Math.round(s.bedB.moistureIndex));
  const liveSensorRead = s.bedA.sensor.installed ? store.getVirtualSensorReading() : null;
  appEl.dataset.sensorAdc = liveSensorRead && liveSensorRead.rawAdc !== null ? String(liveSensorRead.rawAdc) : 'null';

  screenS00.hidden = s.sceneId !== SCENES.S00;
  screenS01.hidden = s.sceneId !== SCENES.S01;
  screenS02.hidden = s.sceneId !== SCENES.S02;
  const isM2Scene =
    s.sceneId === SCENES.S06 ||
    s.sceneId === SCENES.S07 ||
    s.sceneId === SCENES.S08 ||
    s.sceneId === SCENES.S09 ||
    s.sceneId === SCENES.S10;
  const isM3Scene = s.sceneId === SCENES.S11 || s.sceneId === SCENES.S12 || s.sceneId === SCENES.S13;
  const isM4Scene =
    s.sceneId === SCENES.S14 ||
    s.sceneId === SCENES.S15 ||
    s.sceneId === SCENES.S16 ||
    s.sceneId === SCENES.S17;
  const isM5Scene =
    s.sceneId === SCENES.S18 ||
    s.sceneId === SCENES.S19 ||
    s.sceneId === SCENES.S20 ||
    s.sceneId === SCENES.S21 ||
    s.sceneId === SCENES.S22;
  const inWorkspace =
    s.sceneId === SCENES.S03 ||
    s.sceneId === SCENES.S04 ||
    s.sceneId === SCENES.S05 ||
    isM2Scene ||
    isM3Scene ||
    isM4Scene ||
    isM5Scene;
  screenWorkspace.hidden = !inWorkspace;

  if (s.sceneId === SCENES.S00) {
    const inspected = inspectLocalSession();
    const schemaOk = inspected.status === 'VALID' && validateSnapshotSchema(inspected.snapshot).ok;
    resumeSessionBtn.hidden = !schemaOk;
    corruptSessionNotice.hidden = !(inspected.status === 'CORRUPTED' || (inspected.status === 'VALID' && !schemaOk));
  }

  if (s.sceneId === SCENES.S02) {
    renderS02MateriDeck(s);
    persistProgress();
  }

  if (!inWorkspace) {
    ensureLiveSimulationTicker();
    return;
  }

  renderWorkspaceStepperAndVo(s, isM2Scene, isM3Scene, isM4Scene, isM5Scene);

  // Top bar
  const titles = {
    S03:
      s.s03Phase === S03_PHASES.EXPLORE
        ? 'S03 • Eksplorasi Greenhouse Konvensional (State 0)'
        : 'S03 • Lobi Greenhouse Konvensional (State 0)',
    S04: 'S04 • Praktik Penyiraman Manual (Bed A)',
    S05: 'S05 • Identifikasi Masalah Sistem Manual',
    S06: 'S06 • Design Solution (Arsitektur IPO)',
    S07: 'S07 • Engineering Workshop (Pilih Komponen)',
    S08: 'S08 • Installation (Pasang Perangkat — State 1)',
    S09: 'S09 • Wiring Station (Rangkai Kabel ESP32 + MOSFET)',
    S10: 'S10 • Hardware Testing (Kalibrasi & Uji Pompa)',
    S11: 'S11 • Network Configuration (Perangkat & Broker Virtual)',
    S12: 'S12 • MQTT Communication (Publish, Subscribe & Salah Topik)',
    S13: 'S13 • Dashboard Builder (Monitoring Berbasis Broker MQTT)',
    S14: 'S14 • Algorithm Design (Flowchart Builder & Uji Histeresis)',
    S15: 'S15 • OOP Learning (SoilSensor, WaterPump, IrrigationController)',
    S16: 'S16 • Coding Station (Sandbox Terisolasi & Uji T01–T10)',
    S17: 'S17 • System Integration (Mode AUTO Program Siswa — State 3)',
    S18: 'S18 • Normal Operation (Baseline & Uji Fluktuasi Histeresis)',
    S19: 'S19 • Network Failure (Kontrol Lokal vs Dashboard STALE > 6 dtk)',
    S20: 'S20 • Sensor Failure (Startup Protection & Timeout 10 Detik)',
    S21: 'S21 • Debugging Station (Patch Fail-Safe F01–F06 & Fault Latch)',
    S22: 'S22 • Final Commissioning (12 Indikator — World State 4)',
  };
  topSceneTitle.textContent = titles[s.sceneId] || 'Smart Greenhouse IoT';
  metaStudent.textContent = `Siswa: ${s.journal.studentIdentity || '-'}`;
  metaMission.textContent = isM5Scene
    ? `Misi 5 • Skor Otomatis: ${s.assessment.autoScoreM5}/${s.assessment.autoMaxM5}`
    : isM4Scene
      ? `Misi 4 • Skor Otomatis: ${s.assessment.autoScoreM4}/${s.assessment.autoMaxM4}`
      : isM3Scene
        ? `Misi 3 • Skor Otomatis: ${s.assessment.autoScoreM3}/${s.assessment.autoMaxM3}`
        : isM2Scene
          ? `Misi 2 • Skor Otomatis: ${s.assessment.autoScoreM2}/${s.assessment.autoMaxM2}`
          : `Misi 1 • Skor Otomatis: ${s.assessment.autoScoreM1}/${s.assessment.autoMaxM1}`;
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
  if (s07WorkshopStageOverlay) s07WorkshopStageOverlay.hidden = s.sceneId !== SCENES.S07;
  s09WiringStageOverlay.hidden = s.sceneId !== SCENES.S09;
  s12S13IoTStageOverlay.hidden = !(s.sceneId === SCENES.S12 || s.sceneId === SCENES.S13);
  const showCodingOverlay = s.sceneId === SCENES.S14 || s.sceneId === SCENES.S15 || s.sceneId === SCENES.S16;
  s14S16CodingStageOverlay.hidden = !showCodingOverlay;
  if (!showCodingOverlay) {
    s16StageMounted = false;
    s16IdeController = null;
  }
  s18S22FaultStageOverlay.hidden = !isM5Scene;
  if (s.sceneId !== SCENES.S21) {
    s21StageMounted = false;
    s21IdeController = null;
  }
  if (stationStageBackdrop) {
    const backdropKey =
      s.sceneId === SCENES.S07
        ? 'workshop'
        : s.sceneId === SCENES.S09
          ? 'wiring'
          : s.sceneId === SCENES.S12 || s.sceneId === SCENES.S13
            ? 'controlRoom'
            : showCodingOverlay || isM5Scene
              ? 'testing'
              : null;
    stationStageBackdrop.hidden = !backdropKey;
    if (backdropKey && stationStageBackdrop.dataset.backdropKey !== backdropKey) {
      stationStageBackdrop.src = STATION_BACKDROP_MAP[backdropKey];
      stationStageBackdrop.dataset.backdropKey = backdropKey;
    }
  }
  webglMount.hidden = s.renderMode !== '3d';
  fallback2DLayer.hidden = s.renderMode !== '2d';

  if (s.renderMode === '2d') {
    const isLobby2d = s.sceneId === SCENES.S03 && (s.s03Phase === S03_PHASES.LOBBY_READY || s.s03Phase === S03_PHASES.LOBBY_LOADING);
    const assetName = isLobby2d
      ? 'bg_greenhouse_exterior_v002.webp'
      : s.sceneId === SCENES.S04 || s.sceneId === SCENES.S10
        ? 'bg_bed_a_closeup_v002.webp'
        : 'bg_greenhouse_master_v002.webp';
    fallback2DImg.dataset.assetName = assetName;
    fallback2DImg.src = isLobby2d
      ? './assets/bg_greenhouse_exterior_v002.webp'
      : s.sceneId === SCENES.S04 || s.sceneId === SCENES.S10
        ? './assets/bg_bed_a_closeup_v002.webp'
        : './assets/bg_greenhouse_master_v002.webp';
    fallbackSoilIndicator.hidden = !(s.sceneId === SCENES.S04 || s.sceneId === SCENES.S10);
    if (s.sceneId === SCENES.S04 || s.sceneId === SCENES.S10) {
      const vis = store.getStudentVisibleBedAStatus();
      const extra =
        s.sceneId === SCENES.S10 && vis.sensorReading?.rawAdc !== null
          ? ` • ADC ${vis.sensorReading.rawAdc}${vis.moistureNumber !== null ? ` (${vis.moistureNumber}%)` : ''}`
          : '';
      fallbackSoilIndicator.textContent = `Bed A (Visual): ${vis.visual.icon} ${vis.visual.label} • Pompa ${vis.pumpOn ? 'ON' : 'OFF'}${extra}`;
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
    s.sceneId === SCENES.S05 ||
    isM2Scene ||
    isM3Scene ||
    isM4Scene ||
    isM5Scene;
  rightPanel.hidden = !showRight;
  workspaceBody.classList.toggle('has-right-panel', showRight);
  panelS03Explore.hidden = !(s.sceneId === SCENES.S03 && s.s03Phase === S03_PHASES.EXPLORE);
  panelS04Manual.hidden = s.sceneId !== SCENES.S04;
  panelS05Report.hidden = s.sceneId !== SCENES.S05;
  panelS06Design.hidden = s.sceneId !== SCENES.S06;
  panelS07Workshop.hidden = s.sceneId !== SCENES.S07;
  panelS08Install.hidden = s.sceneId !== SCENES.S08;
  panelS09Wiring.hidden = s.sceneId !== SCENES.S09;
  panelS10Testing.hidden = s.sceneId !== SCENES.S10;
  panelS11Network.hidden = s.sceneId !== SCENES.S11;
  panelS12Mqtt.hidden = s.sceneId !== SCENES.S12;
  panelS13Dashboard.hidden = s.sceneId !== SCENES.S13;
  panelS14Algorithm.hidden = s.sceneId !== SCENES.S14;
  panelS15Oop.hidden = s.sceneId !== SCENES.S15;
  panelS16Coding.hidden = s.sceneId !== SCENES.S16;
  panelS17Integration.hidden = s.sceneId !== SCENES.S17;
  panelS18Normal.hidden = s.sceneId !== SCENES.S18;
  panelS19Network.hidden = s.sceneId !== SCENES.S19;
  panelS20Sensor.hidden = s.sceneId !== SCENES.S20;
  panelS21Debugging.hidden = s.sceneId !== SCENES.S21;
  panelS22Commissioning.hidden = s.sceneId !== SCENES.S22;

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
    if (s04SoilBar) s04SoilBar.dataset.band = vis.visual.band;
    s04SoilDesc.textContent = vis.visual.description;
    s04PumpStatus.textContent = vis.pumpOn
      ? s.bedA.pump.source === ACTORS.SIMULATOR_SCENARIO
        ? '▶ ON (Skenario)'
        : '▶ ON (Manual)'
      : '⏹ OFF';
    s04TankStatus.textContent = `${vis.tankLevelPct}% • ${vis.isFlowing ? 'Air Mengalir' : 'Aliran Berhenti'}`;
    if (s04TankFill) s04TankFill.style.width = `${Math.max(0, Math.min(100, vis.tankLevelPct))}%`;

    btnTogglePump.setAttribute('aria-pressed', String(vis.pumpOn));
    btnTogglePump.textContent = vis.pumpOn
      ? 'Matikan Pompa (OFF)'
      : 'Sakelar Pompa (ON)';
    btnPauseClock.textContent = s.clock.paused ? 'Lanjut' : 'Jeda';

    const v = store.getM1PracticeValidation();
    const setChk = (id, ok, text) => {
      const node = el(id);
      node.textContent = `${ok ? '✓' : '☐'} ${text}`;
      node.classList.toggle('is-done', ok);
    };
    setChk('chk-inspect', v.mediaInspectedOk, 'Inspeksi visual media Bed A di S04');
    setChk('chk-cycle', v.pumpCycleOk, 'Siklus sakelar manual siswa (ON → OFF)');
    setChk('chk-changed', v.mediaChangedOk, 'Media berubah akibat penyiraman manual');
    setChk('chk-away', v.noAttendantOk, 'Skenario petugas pergi 4 jam (kering)');
    setChk('chk-forgot', v.forgotPumpOffOk, 'Skenario lupa mati 45 menit (jenuh)');
    gotoS05Btn.disabled = !v.readyForS05;
  }

  // Render S05 Problem Identification (Zero-Essay Structured Selection, Owner Approved)
  if (s.sceneId === SCENES.S05) {
    buildS05Checklists();
    const submitted = s.missions.M1.reportSubmitted;
    s05CompleteBox.hidden = !submitted;
    if (submitted && s.journal.problemReport) {
      s05ScoreSummary.textContent = `Skor Otomatis Misi 1: ${s.journal.problemReport.autoScoreM1} (4 praktik manual + 3 observasi + 3 analisis & kebutuhan otomatisasi).`;
    }
  }

  // Render S06 - S10 (CP04 Misi 2 Virtual Hardware)
  if (s.sceneId === SCENES.S06) renderS06Panel(s);
  if (s.sceneId === SCENES.S07) renderS07Panel(s);
  if (s.sceneId === SCENES.S08) renderS08Panel(s);
  if (s.sceneId === SCENES.S09) renderS09Panel(s);
  if (s.sceneId === SCENES.S10) renderS10Panel(s);

  // Render S11 - S13 (CP05 Misi 3 IoT & Virtual MQTT)
  if (s.sceneId === SCENES.S11) renderS11Panel(s);
  if (s.sceneId === SCENES.S12) renderS12Panel(s);
  if (s.sceneId === SCENES.S13) renderS13Panel(s);
  if (s.sceneId === SCENES.S12 || s.sceneId === SCENES.S13) {
    renderIoTStageOverlay(s12S13IoTStageOverlay, s);
  }

  // Render S14 - S17 (CP06 Misi 4 Algorithm, OOP, Coding Station & Live AUTO)
  if (s.sceneId === SCENES.S14) renderS14Scene(s);
  if (s.sceneId === SCENES.S15) renderS15Scene(s);
  if (s.sceneId === SCENES.S16) renderS16Scene(s);
  if (s.sceneId === SCENES.S17) renderS17Scene(s);

  // Render S18 - S22 (CP07 Misi 5 Fault, Debugging & Final Commissioning)
  if (s.sceneId === SCENES.S18) renderS18Scene(s);
  if (s.sceneId === SCENES.S19) renderS19Scene(s);
  if (s.sceneId === SCENES.S20) renderS20Scene(s);
  if (s.sceneId === SCENES.S21) renderS21Scene(s);
  if (s.sceneId === SCENES.S22) renderS22Scene(s);

  // Sync 3D Scene strictly from Single Source of Truth
  const panelStatus = deriveControlPanel3DStatus(s);
  appEl.dataset.panelStatusCode = panelStatus.code;
  if (scene3d) {
    scene3d.setReducedMotion(s.reducedMotion);
    const desiredMode =
      s.sceneId === SCENES.S03
        ? s.s03Phase
        : s.sceneId === SCENES.S04
          ? 'MANUAL_SIM'
          : s.sceneId === SCENES.S08 || s.sceneId === SCENES.S10 || s.sceneId === SCENES.S17
            ? 'HARDWARE_VIEW'
            : 'EXPLORE';
    if (scene3d.stageMode !== desiredMode) {
      scene3d.setStageMode(desiredMode);
    }
    scene3d.syncSimulationVisuals({
      visualBand: s.bedA.visual.band,
      bedBVisualBand: s.bedB.visual.band,
      pumpOn: s.bedA.pump.on,
      isFlowing: s.bedA.irrigation.isFlowing,
      paused: s.clock.paused,
      tankLevelPct: s.tank.levelPct,
      weatherPhase: s.weather.phase,
      hardwareVisuals: {
        worldState: s.worldState,
        placements: s.hardware.placements,
        esp32Powered: s.wiring.esp32Powered,
        driverActive: s.bedA.pump.mode === 'VIRTUAL_DRIVER' && s.bedA.pump.on && s.wiring.driverAvailable && !s.wiring.hardwareFault,
        wiringValid: s.wiring.valid,
        panelStatus,
      },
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
  if (scene3d) scene3d.cancelEntryTransition();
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
  if (scene3d) scene3d.cancelEntryTransition();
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

  if (store.state.reducedMotion || store.state.renderMode === '2d' || !scene3d) {
    dioramaViewport.classList.add('is-crossfading');
    entryCutTimerId = setTimeout(completeDoorEntry, 160);
    return;
  }

  scene3d.setStageMode('ENTERING');
  scene3d.resize();
  scene3d.startEntryTransition({
    computeFrame: computeEntryFrame,
    onFrame: (frame, elapsed) => {
      store.state.entryElapsedMs = elapsed;
      if (elapsed >= 220 && !warpAudioPlayed) {
        warpAudioPlayed = true;
        audio.playWarpAccent();
      }
      const renderedZ = Number(scene3d.getCameraWorldZ().toFixed(3));
      entryTrace.push({
        t: Math.round(elapsed),
        z: Number(frame.pos[2].toFixed(3)),
        renderedZ,
        stageMode: scene3d.stageMode,
        doorDeg: Number(frame.doorAngleDeg.toFixed(1)),
        crossed: renderedZ <= 0,
      });
    },
    onComplete: () => {
      if (store.state.s03Phase === S03_PHASES.ENTERING) {
        completeDoorEntry();
      }
    },
  });
}

// Event bindings
openLabBtn.addEventListener('click', () => {
  if (!store.startFromCover()) return;
  audio.playClick();
  render();
  studentNameInput.focus();
});

resumeSessionBtn.addEventListener('click', () => {
  sessionGuard.invalidateAll();
  sandboxRunner.destroy();
  const saved = loadLocalSession();
  if (!saved || !store.restoreSnapshot(saved)) {
    corruptSessionNotice.hidden = false;
    resumeSessionBtn.hidden = true;
    return;
  }
  studentNameInput.value = store.state.journal.studentIdentity || '';
  s11DeviceIdInput.value = store.state.network.deviceId || '';
  s11NetworkSelect.value = store.state.network.networkName || '';
  s11BrokerUrlInput.value = store.state.network.brokerUrl || '';
  s11IntervalSecInput.value = store.state.network.intervalSec ? String(store.state.network.intervalSec) : '';
  s12PubTopicInput.value = store.state.telemetry.publishTopic || '';
  s12SubTopicInput.value = store.state.telemetry.monitorSubTopic || '';
  s13DashBrokerInput.value = store.state.dashboard.brokerUrl || '';
  s13DashSubTopicInput.value = store.state.dashboard.subscribedTopic || '';
  buildS05Checklists();
  const selObs = new Set(store.state.missions.M1.selectedObservations || []);
  observationContainer.querySelectorAll('input[type="checkbox"]').forEach((c) => {
    c.checked = selObs.has(c.value);
  });
  const selWeak = new Set(store.state.missions.M1.selectedWeaknesses || []);
  weaknessContainer.querySelectorAll('input[type="checkbox"]').forEach((c) => {
    c.checked = selWeak.has(c.value);
  });
  const selProp = new Set(store.state.missions.M1.selectedProposals || []);
  proposalContainer.querySelectorAll('input[type="checkbox"]').forEach((c) => {
    c.checked = selProp.has(c.value);
  });
  // CP08 BUG-CP08-02 fix: sync M5 S18/S21 UI state on mid-journey resume
  s21DraftCode = store.state.coding.studentCode || '';
  s21ActiveTab = store.state.missions.M5.faultTestsPassed
    ? 'latch'
    : store.state.missions.M5.diagnosisValid
      ? 'tests'
      : 'diag';
  s21StageMounted = false;
  s21IdeController = null;
  render();
  if (store.state.sceneId !== SCENES.S00 && store.state.sceneId !== SCENES.S01 && store.state.sceneId !== SCENES.S02) {
    requestAnimationFrame(init3DRendererForWorkspace);
  }
});

clearCorruptBtn.addEventListener('click', () => {
  clearLocalSession();
  render();
  openLabBtn.focus();
});

coverGuideBtn.addEventListener('click', showGuideModal);
coverBibBtn.addEventListener('click', showBibliographyModal);
coverAudioBtn.addEventListener('click', toggleGlobalMute);
coverFullscreenBtn.addEventListener('click', toggleFullscreenMode);
s02AudioBtn.addEventListener('click', toggleGlobalMute);
s02FullscreenBtn.addEventListener('click', toggleFullscreenMode);
s02VoReplayBtn.addEventListener('click', () => triggerReplayVo(s02VoStrip));
s02VoSkipBtn.addEventListener('click', () => audio.skipVO());
if (s02VoVolumeBtn) s02VoVolumeBtn.addEventListener('click', showAudioSettingsModal);
voReplayBtn.addEventListener('click', () => triggerReplayVo(voSubtitleBar));
voSkipBtn.addEventListener('click', () => {
  audio.skipVO();
  if (store.state.learning.subtitleVisible) {
    store.toggleSubtitleVisible();
    render();
  }
});
if (voVolumeBtn) voVolumeBtn.addEventListener('click', showAudioSettingsModal);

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

s02MateriPrev.addEventListener('click', () => {
  if (!store.prevMateriPage()) return;
  audio.playClick();
  render();
});

s02MateriNext.addEventListener('click', () => {
  if (!store.nextMateriPage()) return;
  audio.playClick();
  render();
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
      s03ZoneDetail.replaceChildren(
        createEl('div', { className: 'zone-detail-row' }, [
          createHardwareIconSvg(zoneId, { size: 'lg' }),
          createEl('p', { className: 'zone-detail-text', text: ZONE_DESCRIPTIONS[zoneId] || '' }),
        ])
      );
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
  const checkedObs = Array.from(observationContainer.querySelectorAll('input[type="checkbox"]:checked')).map((c) => c.value);
  const checkedWeak = Array.from(weaknessContainer.querySelectorAll('input[type="checkbox"]:checked')).map((c) => c.value);
  const checkedProp = Array.from(proposalContainer.querySelectorAll('input[type="checkbox"]:checked')).map((c) => c.value);
  const res = store.submitProblemReport({
    selectedObservations: checkedObs,
    selectedWeaknesses: checkedWeak,
    selectedProposals: checkedProp,
  });
  if (!res.ok) {
    s05Error.hidden = false;
    s05Error.textContent = res.reason;
    audio.playChime('error');
    return;
  }
  s05Error.hidden = true;
  audio.playChime('complete');
  render();
});

openJournalFromS05.addEventListener('click', showJournalModal);

// ============================================================================
// CP04 — MISI 2 RENDERERS & EVENT HANDLERS (S06 - S10, safe DOM-only rendering!)
// ============================================================================

function renderS06Panel(s) {
  IPO_SLOTS.forEach((slot) => {
    const btn = el(`ipo-slot-${slot}`);
    const valEl = el(`ipo-val-${slot}`);
    const cardId = s.design.ipoSlots[slot];
    const card = IPO_CARDS.find((c) => c.id === cardId);
    valEl.textContent = card ? card.label : 'Belum diisi (klik / drop kartu)';
    btn.classList.toggle('is-active', activeIpoSlot === slot);
    btn.classList.toggle('is-filled', Boolean(card));
  });

  s06CardBank.replaceChildren();
  IPO_CARDS.forEach((card) => {
    const btn = createEl(
      'button',
      {
        className: 'hw-card-btn',
        attrs: { type: 'button', draggable: 'true', 'data-ipo-card': card.id },
      },
      [
        createEl('div', { className: 'hw-item-head' }, [
          createHardwareIconSvg(card.id),
          createEl('div', { className: 'hw-item-text' }, [
            createEl('strong', { text: card.label }),
            createEl('small', { text: card.summary }),
          ]),
        ]),
      ]
    );
    btn.addEventListener('dragstart', (ev) => {
      ev.dataTransfer?.setData('text/plain', card.id);
    });
    btn.addEventListener('click', () => {
      store.setIpoSlot(activeIpoSlot, card.id);
      const nextIdx = (IPO_SLOTS.indexOf(activeIpoSlot) + 1) % IPO_SLOTS.length;
      activeIpoSlot = IPO_SLOTS[nextIdx];
      s06Feedback.hidden = true;
      render();
    });
    s06CardBank.appendChild(btn);
  });

  gotoS07Btn.disabled = !s.missions.M2.architectureValid;
}

function renderS07Panel(s) {
  s07InventoryList.replaceChildren();
  const chosen = new Set(s.hardware.selectedComponents);
  WORKSHOP_INVENTORY.forEach((item) => {
    const isSel = chosen.has(item.id);
    const headRow = createEl('div', { className: 'hw-item-head' }, [
      createHardwareIconSvg(item.id),
      createEl('div', { className: 'hw-item-text' }, [
        createEl('strong', { text: `${isSel ? '✓ ' : '☐ '}${item.name}` }),
        createEl('small', { text: `${item.category} • ${item.spec}` }),
      ]),
    ]);
    const btn = createEl(
      'button',
      {
        className: `inv-item-btn${isSel ? ' is-selected' : ''}`,
        attrs: {
          type: 'button',
          'aria-pressed': String(isSel),
          'data-inv-id': item.id,
        },
      },
      [headRow]
    );
    btn.addEventListener('click', () => {
      store.toggleInventoryComponent(item.id);
      s07Feedback.hidden = true;
      render();
    });
    s07InventoryList.appendChild(btn);
  });
  gotoS08Btn.disabled = !s.missions.M2.inventoryValid;
  if (s07BenchCountPill) {
    s07BenchCountPill.textContent = `Terpilih: ${chosen.size} / 6 komponen wajib`;
  }
  if (s07WorkbenchTray) {
    s07WorkbenchTray.replaceChildren();
    const chosenItems = WORKSHOP_INVENTORY.filter((it) => chosen.has(it.id));
    const slotCount = Math.max(6, chosenItems.length);
    for (let i = 0; i < slotCount; i += 1) {
      const item = chosenItems[i];
      if (item) {
        s07WorkbenchTray.appendChild(
          createEl('div', { className: 's07-bench-card' }, [
            createHardwareIconSvg(item.id),
            createEl('strong', { text: item.name }),
            createEl('small', { text: item.category }),
          ])
        );
      } else {
        s07WorkbenchTray.appendChild(
          createEl('div', { className: 's07-bench-card is-empty' }, [
            createEl('strong', { text: `Slot Komponen #${i + 1}` }),
            createEl('small', { text: 'Pilih perangkat dari daftar kanan' }),
          ])
        );
      }
    }
  }
}

function renderS08Panel(s) {
  s08ComponentTray.replaceChildren();
  REQUIRED_COMPONENT_IDS.forEach((compId) => {
    const item = WORKSHOP_INVENTORY.find((i) => i.id === compId);
    const placedZoneId = s.hardware.placements[compId];
    const zoneObj = INSTALLATION_ZONES.find((z) => z.id === placedZoneId);
    const isSel = selectedInstallComponent === compId;
    const headRow = createEl('div', { className: 'hw-item-head' }, [
      createHardwareIconSvg(compId),
      createEl('div', { className: 'hw-item-text' }, [
        createEl('strong', { text: item?.name || compId }),
        createEl('small', { text: zoneObj ? `Terpasang: ${zoneObj.label}` : 'Belum dipasang' }),
      ]),
    ]);
    const btn = createEl(
      'button',
      {
        className: `tray-item-btn${isSel ? ' is-selected' : ''}${placedZoneId ? ' is-placed' : ''}`,
        attrs: {
          type: 'button',
          draggable: 'true',
          'aria-pressed': String(isSel),
          'data-hw-comp': compId,
        },
      },
      [headRow]
    );
    btn.addEventListener('dragstart', (ev) => {
      selectedInstallComponent = compId;
      ev.dataTransfer?.setData('text/plain', compId);
    });
    btn.addEventListener('click', () => {
      selectedInstallComponent = compId;
      s08Feedback.hidden = true;
      render();
    });
    s08ComponentTray.appendChild(btn);
  });

  s08SnapZones.replaceChildren();
  INSTALLATION_ZONES.forEach((zone) => {
    const occupantId = Object.entries(s.hardware.placements).find(([, z]) => z === zone.id)?.[0] || null;
    const occupant = occupantId ? WORKSHOP_INVENTORY.find((i) => i.id === occupantId) : null;
    const cls = occupantId
      ? zone.isTrapZone
        ? 'snap-zone-btn is-trap-placed'
        : 'snap-zone-btn is-valid-placed'
      : 'snap-zone-btn';
    const btn = createEl(
      'button',
      {
        className: cls,
        attrs: { type: 'button', 'data-snap-zone': zone.id },
      },
      [
        createEl('strong', { text: zone.label }),
        createEl('small', {
          text: occupant
            ? `Terisi: ${occupant.name}${zone.isTrapZone ? ' ⚠ (Zona Salah!)' : ' ✓'}`
            : zone.hint,
        }),
      ]
    );
    btn.addEventListener('dragover', (ev) => {
      ev.preventDefault();
      btn.classList.add('is-dragover');
    });
    btn.addEventListener('dragleave', () => btn.classList.remove('is-dragover'));
    btn.addEventListener('drop', (ev) => {
      ev.preventDefault();
      btn.classList.remove('is-dragover');
      const compId = ev.dataTransfer?.getData('text/plain') || selectedInstallComponent;
      const res = store.placeHardwareComponent(compId, zone.id);
      if (!res.ok) {
        s08Feedback.textContent = res.reason;
        s08Feedback.hidden = false;
      } else if (zone.isTrapZone) {
        s08Feedback.textContent = res.validation.issues[0] || 'Posisi perangkat salah!';
        s08Feedback.hidden = false;
      } else {
        s08Feedback.hidden = true;
      }
      render();
    });
    btn.addEventListener('click', () => {
      const compId = selectedInstallComponent;
      const res = store.placeHardwareComponent(compId, zone.id);
      if (!res.ok) {
        s08Feedback.textContent = res.reason;
        s08Feedback.hidden = false;
      } else if (zone.isTrapZone) {
        s08Feedback.textContent = res.validation.issues[0] || 'Posisi perangkat salah!';
        s08Feedback.hidden = false;
      } else {
        s08Feedback.hidden = true;
        // Auto-select next unplaced required component for smooth keyboard/click workflow
        const nextUnplaced = REQUIRED_COMPONENT_IDS.find((id) => !store.state.hardware.placements[id]);
        if (nextUnplaced) selectedInstallComponent = nextUnplaced;
      }
      render();
    });
    s08SnapZones.appendChild(btn);
  });

  gotoS09Btn.disabled = !s.missions.M2.installationValid;
}

function renderS09Panel(s) {
  const diag = store.getWiringDiagnostics();
  s09SelectedPinPill.textContent = selectedWiringTerminal
    ? `Terminal aktif: ${selectedWiringTerminal} → klik tujuan`
    : `Kabel terpasang: ${s.wiring.connections.length} • Pilih terminal awal…`;

  renderWiringBoardSvg(s09WiringBoard, {
    wires: s.wiring.connections,
    selectedTerminal: selectedWiringTerminal,
    diag,
    onSelectTerminal: (termId) => {
      if (!selectedWiringTerminal) {
        selectedWiringTerminal = termId;
        s09Feedback.hidden = true;
      } else if (selectedWiringTerminal === termId) {
        selectedWiringTerminal = null;
      } else {
        const res = store.connectWire(selectedWiringTerminal, termId);
        selectedWiringTerminal = null;
        if (!res.ok) {
          s09Feedback.textContent = res.reason;
          s09Feedback.hidden = false;
        } else if (res.diag.hardwareFault) {
          s09Feedback.textContent = res.diag.issues[0] || `Kesalahan rangkaian: ${res.diag.hardwareFault}`;
          s09Feedback.hidden = false;
        } else {
          s09Feedback.hidden = true;
        }
      }
      render();
    },
    onRemoveWire: (wireId) => {
      store.disconnectWire(wireId);
      s09Feedback.hidden = true;
      render();
    },
  });

  s09DiagBox.replaceChildren();
  const diagItems = [
    [diag.esp32Powered, 'Daya ESP32 (PSU 5V+ → VIN & GND)'],
    [diag.commonGroundValid, 'Ground Referensi Bersama (PSU, ESP32, Sensor, MOSFET)'],
    [diag.sensorSignalValid, 'Sensor Kapasitif (3V3 → VCC, AOUT → GPIO34 ADC)'],
    [diag.driverSignalValid, 'Sinyal Kendali Driver (GPIO26 → MOSFET IN)'],
    [diag.driverPowerValid && diag.pumpOutputValid && !diag.directGpioPumpFault, 'Daya 12V MOSFET & Keluaran ke Pompa (bukan langsung GPIO)'],
  ];
  diagItems.forEach(([ok, label]) => {
    s09DiagBox.appendChild(
      createEl('div', { className: ok ? 'diag-ok' : 'diag-err', text: `${ok ? '✓' : '☐'} ${label}` })
    );
  });
  if (diag.hardwareFault) {
    s09DiagBox.appendChild(
      createEl('div', { className: 'diag-err', text: `⚠ FAULT AKTIF: ${diag.issues[0]}` })
    );
  }

  s09WireList.replaceChildren();
  if (s.wiring.connections.length === 0) {
    s09WireList.appendChild(createEl('span', { className: 'muted-copy', text: 'Belum ada kabel terpasang.' }));
  } else {
    s.wiring.connections.forEach((w) => {
      const chip = createEl('button', {
        className: 'wire-chip',
        text: `${w.from} ↔ ${w.to} ×`,
        attrs: { type: 'button', 'data-wire-id': w.id },
      });
      chip.addEventListener('click', () => {
        store.disconnectWire(w.id);
        s09Feedback.hidden = true;
        render();
      });
      s09WireList.appendChild(chip);
    });
  }

  gotoS10Btn.disabled = !diag.wiringValid;
}

function renderS10Panel(s) {
  const reading = store.getVirtualSensorReading();
  const vis = store.getStudentVisibleBedAStatus();
  const bedBIsolated = Math.abs(s.bedB.moistureIndex - s.missions.M2.bedBBaselineMoisture) < 0.001;

  s10RawAdc.textContent = reading.rawAdc !== null ? `${reading.rawAdc} / 4095` : 'Tidak Terbaca';
  s10CalPct.textContent = reading.calibratedPct !== null ? `${reading.calibratedPct}%` : 'Belum Dikalibrasi';
  s10DriverStatus.textContent =
    s.bedA.pump.on && s.wiring.driverAvailable && !s.wiring.hardwareFault
      ? `▶ HIGH (${vis.isFlowing ? 'Air Mengalir' : vis.flowReason})`
      : '⏹ LOW (OFF)';
  s10BedStatus.textContent = `A: ${vis.visual.label} • B: ${bedBIsolated ? 'Terisolasi ✓' : 'Berubah ⚠'}`;

  const dryStr = s.calibration.dryAdc !== null ? String(s.calibration.dryAdc) : '—';
  const wetStr = s.calibration.wetAdc !== null ? String(s.calibration.wetAdc) : '—';
  s10CalSummary.textContent = `Ref. Kering: ${dryStr} • Ref. Basah: ${wetStr}${
    s.calibration.valid ? ` • Rentang: ${s.calibration.dryAdc - s.calibration.wetAdc} ✓` : ''
  }`;

  btnS10DriverPump.setAttribute('aria-pressed', String(s.bedA.pump.on));
  btnS10DriverPump.textContent = s.bedA.pump.on
    ? 'Matikan Pompa via Driver MOSFET (GPIO26 LOW)'
    : 'Aktifkan Pompa via Driver MOSFET (GPIO26 HIGH)';

  const setChk = (id, ok, text) => {
    const node = el(id);
    node.textContent = `${ok ? '✓' : '☐'} ${text}`;
    node.classList.toggle('is-done', ok);
  };
  setChk('chk-m2-cal', s.missions.M2.calibrationValid, 'Kalibrasi sensor kapasitif valid (selisih ADC ≥ 400)');
  setChk('chk-m2-act', s.missions.M2.actuatorTestPassed, 'Pompa aktif via Driver MOSFET → air masuk Bed A saja');
  setChk('chk-m2-iso', bedBIsolated, 'Bed B tetap terisolasi (tidak ikut berubah)');

  const readyComplete = s.missions.M2.calibrationValid && s.missions.M2.actuatorTestPassed && bedBIsolated;
  btnCompleteM2.disabled = !readyComplete;

  s10CompleteBox.hidden = !s.missions.M2.reportGenerated;
  if (s.missions.M2.reportGenerated && s.journal.hardwareReport) {
    s10ScoreSummary.textContent = `Skor Otomatis Misi 2: ${s.journal.hardwareReport.autoScoreM2} • Misi 1 Review Guru (6 poin): REVIEW_REQUIRED • Misi 3 (CP05): AVAILABLE.`;
  }
}

// S05 -> S06 transition
gotoS06Btn.addEventListener('click', () => {
  if (store.proceedToS06()) {
    activeIpoSlot = 'input';
    s06Feedback.hidden = true;
    render();
    el('s06-heading').focus();
  }
});

// S06 IPO slot click & drag-drop handlers
IPO_SLOTS.forEach((slot) => {
  const slotBtn = el(`ipo-slot-${slot}`);
  slotBtn.addEventListener('click', () => {
    activeIpoSlot = slot;
    render();
  });
  slotBtn.addEventListener('dragover', (ev) => {
    ev.preventDefault();
    slotBtn.classList.add('is-dragover');
  });
  slotBtn.addEventListener('dragleave', () => slotBtn.classList.remove('is-dragover'));
  slotBtn.addEventListener('drop', (ev) => {
    ev.preventDefault();
    slotBtn.classList.remove('is-dragover');
    const cardId = ev.dataTransfer?.getData('text/plain');
    if (cardId) {
      store.setIpoSlot(slot, cardId);
      s06Feedback.hidden = true;
      render();
    }
  });
});

btnValidateS06.addEventListener('click', () => {
  const res = store.validateS06Architecture();
  if (!res.valid) {
    s06Feedback.textContent = res.issues[0];
    s06Feedback.hidden = false;
  } else {
    s06Feedback.hidden = true;
  }
  render();
});

gotoS07Btn.addEventListener('click', () => {
  const res = store.proceedToS07();
  if (!res.ok) {
    s06Feedback.textContent = res.issues[0];
    s06Feedback.hidden = false;
    return;
  }
  s07Feedback.hidden = true;
  render();
  el('s07-heading').focus();
});

btnValidateS07.addEventListener('click', () => {
  const res = store.validateS07Inventory();
  if (!res.valid) {
    s07Feedback.textContent = res.issues[0];
    s07Feedback.hidden = false;
  } else {
    s07Feedback.hidden = true;
  }
  render();
});

gotoS08Btn.addEventListener('click', () => {
  const res = store.proceedToS08();
  if (!res.ok) {
    s07Feedback.textContent = res.issues[0];
    s07Feedback.hidden = false;
    return;
  }
  selectedInstallComponent = 'sensor';
  s08Feedback.hidden = true;
  render();
  el('s08-heading').focus();
});

btnValidateS08.addEventListener('click', () => {
  const res = store.validateS08Installation();
  if (!res.valid) {
    s08Feedback.textContent = res.issues[0];
    s08Feedback.hidden = false;
  } else {
    s08Feedback.hidden = true;
  }
  render();
});

gotoS09Btn.addEventListener('click', () => {
  const res = store.proceedToS09();
  if (!res.ok) {
    s08Feedback.textContent = res.issues[0];
    s08Feedback.hidden = false;
    return;
  }
  selectedWiringTerminal = null;
  s09Feedback.hidden = true;
  render();
  el('s09-heading').focus();
});

btnClearWires.addEventListener('click', () => {
  selectedWiringTerminal = null;
  store.clearAllWires();
  s09Feedback.hidden = true;
  render();
});

btnValidateS09.addEventListener('click', () => {
  const diag = store.validateS09Wiring();
  if (!diag.wiringValid) {
    s09Feedback.textContent = diag.issues[0];
    s09Feedback.hidden = false;
  } else {
    s09Feedback.hidden = true;
  }
  render();
});

gotoS10Btn.addEventListener('click', () => {
  const res = store.proceedToS10();
  if (!res.ok) {
    s09Feedback.textContent = res.issues[0];
    s09Feedback.hidden = false;
    return;
  }
  s10Feedback.hidden = true;
  render();
  el('s10-heading').focus();
});

btnCalDry.addEventListener('click', () => {
  const res = store.captureDryCalibrationReference();
  if (!res.ok) {
    s10Feedback.textContent = res.reason;
    s10Feedback.hidden = false;
  } else {
    s10Feedback.hidden = true;
  }
  render();
});

btnCalWet.addEventListener('click', () => {
  const res = store.captureWetCalibrationReference();
  if (!res.ok) {
    s10Feedback.textContent = res.reason;
    s10Feedback.hidden = false;
  } else {
    s10Feedback.hidden = true;
  }
  render();
});

btnPrepDryS10.addEventListener('click', () => {
  store.prepareDryMediaSampleS10();
  s10Feedback.hidden = true;
  render();
});

btnApplyCal.addEventListener('click', () => {
  const res = store.applySensorCalibration();
  if (!res.ok) {
    s10Feedback.textContent = res.reason;
    s10Feedback.hidden = false;
    audio.playChime('error');
  } else {
    s10Feedback.hidden = true;
    audio.playChime('success');
  }
  render();
});

btnS10DriverPump.addEventListener('click', () => {
  const next = !store.state.bedA.pump.on;
  const res = store.setVirtualDriverPump(next);
  if (!res.ok) {
    s10Feedback.textContent = res.message;
    s10Feedback.hidden = false;
  } else {
    s10Feedback.hidden = true;
  }
  render();
});

btnS10Adv10m.addEventListener('click', () => {
  store.advanceVirtualSeconds(600);
  render();
});

btnS10Refill.addEventListener('click', () => {
  store.refillTank();
  render();
});

btnCompleteM2.addEventListener('click', () => {
  const res = store.completeMission2HardwareReport();
  if (!res.ok) {
    s10Feedback.textContent = res.reason;
    s10Feedback.hidden = false;
    audio.playChime('error');
  } else {
    s10Feedback.hidden = true;
    audio.playChime('complete');
  }
  render();
});

openJournalFromS10.addEventListener('click', showJournalModal);

// ============================================================================
// CP05 — MISI 3 RENDERERS & EVENT HANDLERS (S11 - S13, safe DOM-only!)
// ============================================================================

function renderS11Panel(s) {
  const netChk = el('chk-m3-net');
  const ok = s.missions.M3.networkConfigValid && s.network.connected;
  netChk.textContent = `${ok ? '✓' : '☐'} Perangkat bed-a terhubung ke mqtt://lab-broker (interval 2s)`;
  netChk.classList.toggle('is-done', ok);
  gotoS12Btn.disabled = !ok;
}

function renderS12Panel(s) {
  btnS12ToggleBroker.textContent = s.broker.connected ? 'Putus Broker' : 'Sambung Kembali Broker';
  const setChk = (id, ok, text) => {
    const node = el(id);
    node.textContent = `${ok ? '✓' : '☐'} ${text}`;
    node.classList.toggle('is-done', ok);
  };
  setChk('chk-m3-pub', s.missions.M3.publishVerified, 'Publish telemetry interval 2 detik (≥2 paket) pada topik benar');
  const wrongText = s.missions.M3.wrongTopicRecovered
    ? 'Skenario salah topik diamati (0 pesan) & diperbaiki hingga data masuk kembali'
    : s.missions.M3.wrongTopicObservedZeroDelivery
      ? '0 pesan saat salah topik teramati! Sekarang samakan topik subscribe ke greenhouse/bed-a/telemetry lalu +4 Detik'
      : 'Amati 0 pesan saat salah topik lalu perbaiki hingga data masuk lagi';
  setChk('chk-m3-wrong', s.missions.M3.wrongTopicRecovered, wrongText);
  gotoS13Btn.disabled = !(s.missions.M3.publishVerified && s.missions.M3.wrongTopicRecovered);
}

function renderS13Panel(s) {
  s13WidgetPalette.replaceChildren();
  const activeSet = new Set(s.dashboard.widgets);
  DASHBOARD_WIDGET_CATALOG.forEach((w) => {
    const isAdded = activeSet.has(w.id);
    const btn = createEl(
      'button',
      {
        className: `tray-item-btn${isAdded ? ' is-placed' : ''}`,
        attrs: {
          type: 'button',
          'aria-pressed': String(isAdded),
          'data-dash-widget': w.id,
        },
      },
      [
        createEl('strong', { text: `${isAdded ? '✓ ' : '+ '}${w.label}` }),
        createEl('small', { text: w.description }),
      ]
    );
    btn.addEventListener('click', () => {
      store.toggleDashboardWidget(w.id);
      s13Feedback.hidden = true;
      render();
    });
    s13WidgetPalette.appendChild(btn);
  });

  btnS13TogglePump.textContent = s.bedA.pump.on ? 'Pompa Driver: ON (Matikan)' : 'Pompa Driver: OFF (Nyalakan)';

  const setChk = (id, ok, text) => {
    const node = el(id);
    node.textContent = `${ok ? '✓' : '☐'} ${text}`;
    node.classList.toggle('is-done', ok);
  };
  const all4Widgets = s.dashboard.widgets.length === 4;
  const subOk =
    s.dashboard.connected &&
    s.dashboard.subscribedTopic === CANONICAL_TELEMETRY_TOPIC &&
    s.dashboard.receivedCount >= 2 &&
    Boolean(s.dashboard.lastMessage);
  setChk('chk-m3-widgets', all4Widgets, '4 widget monitoring terpasang pada dashboard');
  setChk('chk-m3-sub', subOk, 'Dashboard menerima ≥2 paket langsung dari broker virtual');
  btnCompleteM3.disabled = !(all4Widgets && subOk);

  s13CompleteBox.hidden = !s.missions.M3.reportGenerated;
  if (s.missions.M3.reportGenerated && s.journal.iotReport) {
    s13ScoreSummary.textContent = `Skor Otomatis Misi 3: ${s.journal.iotReport.autoScoreM3} • Total Otomatis M1–M3: ${
      s.assessment.autoScoreM1 + s.assessment.autoScoreM2 + s.assessment.autoScoreM3
    }/45 • Misi 4 (Algoritma & OOP): TERBUKA.`;
  }
}

// ============================================================================
// CP06 — MISI 4 RENDERERS & SANDBOX EVENT HANDLERS (S14 - S17)
// ============================================================================

function renderS14Scene(s) {
  renderS14FlowchartStage(s14S16CodingStageOverlay, {
    slots: s.coding.flowchartSlots,
    simInput: s14SimInput,
    onSimInputChange: (next) => {
      s14SimInput = next;
      render();
    },
    lastResult: s.coding.flowchartLastResult,
  });

  if (s14SlotControls.childElementCount === 0) {
    FLOWCHART_SLOTS.forEach((slot) => {
      const group = createEl('div', { className: 'cp06-select-group' });
      const label = createEl('label', {
        className: 'cp06-select-label',
        text: slot.stepLabel,
        attrs: { for: `s14-slot-${slot.id}` },
      });
      const sel = createEl('select', {
        className: 'cp06-select',
        attrs: { id: `s14-slot-${slot.id}`, 'data-fc-slot': slot.id },
      });
      sel.appendChild(createEl('option', { text: '— Pilih blok logika —', attrs: { value: '' } }));
      slot.options.forEach((opt) => {
        sel.appendChild(createEl('option', { text: opt.label, attrs: { value: opt.id } }));
      });
      sel.addEventListener('change', () => {
        store.setFlowchartSlot(slot.id, sel.value || null);
        s14Feedback.hidden = true;
        render();
      });
      group.append(label, sel);
      s14SlotControls.appendChild(group);
    });
  }

  FLOWCHART_SLOTS.forEach((slot) => {
    const sel = el(`s14-slot-${slot.id}`);
    if (sel) sel.value = s.coding.flowchartSlots[slot.id] || '';
  });
  gotoS15Btn.disabled = !s.missions.M4.flowchartValid;
}

function renderS15Scene(s) {
  renderS15OopStage(s14S16CodingStageOverlay, {
    selectedClassId: s15SelectedClassId,
    onSelectClass: (id) => {
      s15SelectedClassId = id;
      render();
    },
  });

  if (s15MappingControls.childElementCount === 0) {
    OOP_MAPPING_ITEMS.forEach((item) => {
      const group = createEl('div', { className: 'cp06-select-group', attrs: { id: `s15-grp-${item.id}` } });
      const label = createEl('label', {
        className: 'cp06-select-label',
        text: item.prompt,
        attrs: { for: `s15-map-${item.id}` },
      });
      const sel = createEl('select', {
        className: 'cp06-select',
        attrs: { id: `s15-map-${item.id}`, 'data-oop-map': item.id },
      });
      sel.appendChild(createEl('option', { text: '— Pilih jawaban —', attrs: { value: '' } }));
      item.options.forEach((opt) => {
        sel.appendChild(createEl('option', { text: opt.label, attrs: { value: opt.id } }));
      });
      sel.addEventListener('change', () => {
        store.setOopMapping(item.id, sel.value || null);
        s15Feedback.hidden = true;
        render();
      });
      group.append(label, sel);
      s15MappingControls.appendChild(group);
    });
  }

  const wrongSet = new Set(s.coding.oopLastResult?.wrongIds || []);
  OOP_MAPPING_ITEMS.forEach((item) => {
    const sel = el(`s15-map-${item.id}`);
    if (sel) sel.value = s.coding.oopAnswers[item.id] || '';
    const grp = el(`s15-grp-${item.id}`);
    if (grp) grp.classList.toggle('is-wrong', wrongSet.has(item.id));
  });
  gotoS16Btn.disabled = !s.missions.M4.oopMappingValid;
}

async function handleRunS16Code() {
  await sessionGuard.runGuarded(
    's16Run',
    () => runStudentTestSuite(sandboxRunner, store.state.coding.studentCode),
    (runResult) => {
      store.recordStudentCodeRun(runResult);
      audio.playChime(runResult.allPassed ? 'complete' : 'error');
    },
    () => render()
  );
}

function renderS16Scene(s) {
  if (!s16StageMounted || !s16IdeController) {
    s16IdeController = createS16CodingStageController(s14S16CodingStageOverlay, {
      onCodeChange: (code) => {
        store.updateStudentCode(code);
        gotoS17Btn.disabled = !store.state.missions.M4.allTestsPassed;
        persistProgress();
      },
      onRun: handleRunS16Code,
      onStop: () => {
        sessionGuard.cancelOp('s16Run');
        sandboxRunner.stop();
        render();
      },
      onReset: () => {
        sessionGuard.cancelOp('s16Run');
        sandboxRunner.stop();
        store.resetStudentCode();
        audio.playClick();
        render();
      },
      onHint: () => {
        store.requestCodingHint();
        audio.playClick();
        render();
      },
    });
    s16StageMounted = true;
  }

  s16IdeController.update({
    studentCode: s.coding.studentCode,
    running: sessionGuard.isRunning('s16Run'),
    lastRun: s.coding.lastRun,
    hintsUnlocked: s.coding.hintsUnlocked,
    unlockedHintsList: CODING_HINTS.slice(0, s.coding.hintsUnlocked),
  });

  renderS16TestRunnerList(s16TestRunnerList, s.coding.lastRun);
  if (s.coding.lastRun) {
    s16TestSummary.textContent = s.coding.lastRun.allPassed
      ? `✓ Semua ${s.coding.lastRun.passedCount}/${s.coding.lastRun.totalCount} uji T01–T10 LULUS (${s.coding.lastRun.elapsedMs} ms). Mode AUTO S17 kini terbuka!`
      : `Hasil Revisi #${s.coding.lastRun.revision}: ${s.coding.lastRun.passedCount}/${s.coding.lastRun.totalCount} lulus. Perbaiki logika sesuai pesan uji yang gagal lalu tekan Run kembali.`;
  } else {
    s16TestSummary.textContent =
      'Lengkapi IrrigationController.evaluate() di editor kiri lalu tekan Run & Uji T01–T10.';
  }
  gotoS17Btn.disabled = !s.missions.M4.allTestsPassed;
}

async function runLiveAutoCycleS17({ advanceMinutesAfter = 0 } = {}) {
  if (store.state.controller.mode !== 'STUDENT_OOP_AUTO') return;
  await sessionGuard.runGuarded(
    's17Auto',
    async (handle) => {
      const evalOnce = async () => {
        if (!handle.isCurrent() || store.state.controller.mode !== 'STUDENT_OOP_AUTO') return false;
        const reading = store.getVirtualSensorReading();
        const sensorValid = Boolean(reading.signalValid && reading.calibratedPct !== null);
        const tickRes = await evaluateStudentCodeTick(sandboxRunner, store.state.coding.studentCode, {
          moisture: reading.calibratedPct,
          sensorValid,
          prevPumpOn: store.state.bedA.pump.on,
        });
        if (!handle.isCurrent()) return false;
        store.applyStudentAutoDecision({
          ok: tickRes.ok,
          desiredPumpOn: tickRes.desiredPumpOn,
          moisturePct: reading.calibratedPct,
          sensorValid,
          effectiveLow: tickRes.effectiveLow,
          effectiveHigh: tickRes.effectiveHigh,
          elapsedMs: tickRes.elapsedMs,
          timedOut: tickRes.timedOut,
          error: tickRes.error,
        });
        return true;
      };

      const okFirst = await evalOnce();
      if (!okFirst || !handle.isCurrent()) return;
      if (advanceMinutesAfter > 0) {
        store.advanceVirtualSeconds(advanceMinutesAfter * 60);
        await evalOnce();
      }
    },
    () => {
      s17Feedback.hidden = true;
    },
    () => render()
  );
}

function renderS17Scene(s) {
  const autoActive = s.controller.mode === 'STUDENT_OOP_AUTO';
  const reading = store.getVirtualSensorReading();
  const dec = s.coding.lastAutoDecision;
  const effLow = dec?.effectiveLow ?? s.coding.lastRun?.defaultThresholds?.low;
  const effHigh = dec?.effectiveHigh ?? s.coding.lastRun?.defaultThresholds?.high;

  s17ControllerMode.textContent = autoActive
    ? 'AKTIF — STUDENT OOP AUTO (State 3)'
    : 'NONAKTIF (Siap Diaktifkan)';
  s17Thresholds.textContent =
    typeof effLow === 'number' && typeof effHigh === 'number' ? `< ${effLow}% ON / > ${effHigh}% OFF` : 'Sesuai constructor kodemu';
  s17MoisturePct.textContent =
    reading.calibratedPct !== null ? `${reading.calibratedPct.toFixed(1)}% (${s.bedA.visual.label})` : 'Tidak terbaca';
  s17TankPct.textContent = `${Math.round(s.tank.levelPct)}% • ${s.bedA.irrigation.isFlowing ? 'Air Mengalir' : 'Aliran Berhenti'}`;
  s17PumpStatus.textContent = s.bedA.pump.on ? '▶ ON (Dikendalikan Program Siswa)' : '⏹ OFF';
  s17LastDecision.textContent = dec
    ? dec.error
      ? `Error: ${dec.error}`
      : `m=${dec.moisturePct}% → ${dec.desiredPumpOn ? 'ON' : 'OFF'} (${dec.elapsedMs} ms)`
    : 'Belum dievaluasi';

  btnS17ToggleAuto.textContent = autoActive
    ? 'Matikan Mode AUTO'
    : 'Aktifkan Mode AUTO (Program Siswa)';
  btnS17EvalTick.disabled = !autoActive || sessionGuard.isRunning('s17Auto');
  btnS17StepAuto.disabled = !autoActive || sessionGuard.isRunning('s17Auto');

  const setChk = (id, ok, text) => {
    const node = el(id);
    if (!node) return;
    node.textContent = `${ok ? '✓' : '☐'} ${text}`;
    node.classList.toggle('is-done', ok);
  };
  setChk('chk-m4-auto', s.missions.M4.autoModeActivated && autoActive, 'Mode AUTO aktif (World State 3 — Automated)');
  setChk('chk-m4-on', s.coding.autoObservedPumpOn, 'Program siswa terbukti menyalakan pompa (ON) saat kering');
  setChk('chk-m4-off', s.coding.autoObservedPumpOffAfterOn, 'Program siswa terbukti mematikan pompa (OFF) di atas ambang atas');

  btnCompleteM4.disabled = !(autoActive && s.missions.M4.autoControlVerified);
  s17CompleteBox.hidden = !s.missions.M4.reportGenerated;
  if (s.missions.M4.reportGenerated && s.journal.automationReport) {
    const totalActive =
      s.assessment.autoScoreM1 +
      s.assessment.autoScoreM2 +
      s.assessment.autoScoreM3 +
      s.assessment.autoScoreM4;
    s17ScoreSummary.textContent = `Skor Otomatis Misi 4: ${s.journal.automationReport.autoScoreM4} • Total Aktif M1–M4: ${totalActive}/75 • World State 3 (Automated) Terverifikasi!`;
  }
}

gotoS11Btn.addEventListener('click', () => {
  if (store.proceedToS11()) {
    s11Feedback.hidden = true;
    render();
    el('s11-heading').focus();
  }
});

btnS11Connect.addEventListener('click', () => {
  const res = store.configureAndConnectDeviceNetwork({
    deviceId: s11DeviceIdInput.value,
    network: s11NetworkSelect.value,
    brokerUrl: s11BrokerUrlInput.value,
    intervalSec: Number(s11IntervalSecInput.value),
  });
  if (!res.ok) {
    s11Feedback.textContent = res.issues[0];
    s11Feedback.hidden = false;
    audio.playChime('error');
  } else {
    s11Feedback.hidden = true;
    audio.playChime('success');
  }
  render();
});

gotoS12Btn.addEventListener('click', () => {
  const res = store.proceedToS12();
  if (!res.ok) {
    s11Feedback.textContent = res.reason;
    s11Feedback.hidden = false;
    return;
  }
  s12Feedback.hidden = true;
  render();
  el('s12-heading').focus();
});

btnS12SetPub.addEventListener('click', () => {
  const res = store.setDevicePublishTopic(s12PubTopicInput.value);
  if (!res.ok) {
    s12Feedback.textContent = res.reason;
    s12Feedback.hidden = false;
  } else {
    s12Feedback.hidden = true;
  }
  render();
});

btnS12SetSub.addEventListener('click', () => {
  const res = store.setMonitorSubscribeTopic(s12SubTopicInput.value);
  if (!res.ok) {
    s12Feedback.textContent = res.reason;
    s12Feedback.hidden = false;
  } else if (res.mismatch) {
    s12Feedback.textContent = 'Topik subscribe tidak sama dengan publish topic — broker terhubung, tekan +4 Detik untuk mengamati 0 pesan masuk.';
    s12Feedback.hidden = false;
  } else {
    s12Feedback.hidden = true;
  }
  render();
});

btnS12WrongTopic.addEventListener('click', () => {
  const res = store.startWrongTopicGuidedTest();
  if (!res.ok) {
    s12Feedback.textContent = res.reason;
    s12Feedback.hidden = false;
  } else {
    s12SubTopicInput.value = res.topic;
    s12Feedback.textContent = `Uji Salah Topik aktif (${res.topic}): tekan "+4 Detik Simulasi" untuk melihat broker mengirim pesan tetapi subscriber menerima 0 pesan, lalu ubah kembali ke ${CANONICAL_TELEMETRY_TOPIC}.`;
    s12Feedback.hidden = false;
  }
  render();
});

btnS12Adv4s.addEventListener('click', () => {
  store.advanceVirtualSeconds(4);
  render();
});

btnS12ToggleBroker.addEventListener('click', () => {
  if (store.state.broker.connected) {
    store.disconnectDeviceBroker();
    s12Feedback.textContent = 'Broker diputus — perangkat berhenti mempublish pesan sampai disambungkan kembali.';
    s12Feedback.hidden = false;
  } else {
    const res = store.reconnectDeviceBroker();
    if (!res.ok) {
      s12Feedback.textContent = res.message;
      s12Feedback.hidden = false;
    } else {
      s12Feedback.hidden = true;
    }
  }
  render();
});

gotoS13Btn.addEventListener('click', () => {
  const res = store.proceedToS13();
  if (!res.ok) {
    s12Feedback.textContent = res.reason;
    s12Feedback.hidden = false;
    return;
  }
  s13DashBrokerInput.value = '';
  s13DashSubTopicInput.value = '';
  s13Feedback.hidden = true;
  render();
  el('s13-heading').focus();
});

btnS13ConnectDash.addEventListener('click', () => {
  const res = store.connectDashboardToBroker({
    brokerUrl: s13DashBrokerInput.value,
    subscribeTopic: s13DashSubTopicInput.value,
  });
  if (!res.ok) {
    s13Feedback.textContent = res.reason;
    s13Feedback.hidden = false;
  } else if (res.mismatch) {
    s13Feedback.textContent = 'Dashboard terhubung ke broker, namun topik subscribe tidak cocok dengan publish topic — 0 pesan akan masuk!';
    s13Feedback.hidden = false;
  } else {
    s13Feedback.hidden = true;
  }
  render();
});

btnS13TogglePump.addEventListener('click', () => {
  const res = store.setVirtualDriverPump(!store.state.bedA.pump.on);
  if (!res.ok) {
    s13Feedback.textContent = res.message;
    s13Feedback.hidden = false;
  } else {
    s13Feedback.hidden = true;
  }
  render();
});

btnS13Adv4s.addEventListener('click', () => {
  store.advanceVirtualSeconds(4);
  render();
});

btnCompleteM3.addEventListener('click', () => {
  const res = store.completeMission3IoTReport();
  if (!res.ok) {
    s13Feedback.textContent = res.reason;
    s13Feedback.hidden = false;
    audio.playChime('error');
  } else {
    s13Feedback.hidden = true;
    audio.playChime('complete');
  }
  render();
});

openJournalFromS13.addEventListener('click', showJournalModal);

// CP06 Misi 4 Event Listeners (S14 - S17)
gotoS14Btn.addEventListener('click', () => {
  if (store.proceedToS14()) {
    s14Feedback.hidden = true;
    audio.playClick();
    render();
    el('s14-heading').focus();
  }
});

btnValidateS14.addEventListener('click', () => {
  const res = store.runFlowchartTestSuite();
  s14Feedback.textContent = res.message;
  s14Feedback.hidden = false;
  audio.playChime(res.valid ? 'success' : 'error');
  render();
});

gotoS15Btn.addEventListener('click', () => {
  if (store.proceedToS15()) {
    s15Feedback.hidden = true;
    audio.playClick();
    render();
    el('s15-heading').focus();
  }
});

btnValidateS15.addEventListener('click', () => {
  const res = store.validateOopStation();
  s15Feedback.textContent = res.message;
  s15Feedback.hidden = false;
  audio.playChime(res.valid ? 'success' : 'error');
  render();
});

gotoS16Btn.addEventListener('click', () => {
  if (store.proceedToS16()) {
    audio.playClick();
    render();
    el('s16-heading').focus();
  }
});

gotoS17Btn.addEventListener('click', () => {
  if (store.proceedToS17()) {
    s17Feedback.hidden = true;
    audio.playClick();
    render();
    el('s17-heading').focus();
  }
});

btnS17ToggleAuto.addEventListener('click', async () => {
  if (store.state.controller.mode === 'STUDENT_OOP_AUTO') {
    store.deactivateAutoMode();
    s17Feedback.hidden = true;
    audio.playClick();
    render();
    return;
  }
  const res = store.activateAutoMode();
  if (!res.ok) {
    s17Feedback.textContent = res.reason;
    s17Feedback.hidden = false;
    audio.playChime('error');
    render();
    return;
  }
  s17Feedback.hidden = true;
  audio.playChime('success');
  await runLiveAutoCycleS17({ advanceMinutesAfter: 0 });
});

btnS17PrepDry.addEventListener('click', async () => {
  store.prepareDryConditionS17();
  s17Feedback.hidden = true;
  audio.playClick();
  if (store.state.controller.mode === 'STUDENT_OOP_AUTO') {
    await runLiveAutoCycleS17({ advanceMinutesAfter: 0 });
  } else {
    render();
  }
});

btnS17EvalTick.addEventListener('click', async () => {
  await runLiveAutoCycleS17({ advanceMinutesAfter: 0 });
});

btnS17StepAuto.addEventListener('click', async () => {
  await runLiveAutoCycleS17({ advanceMinutesAfter: 10 });
});

btnS17EditCode.addEventListener('click', () => {
  if (store.proceedToS16()) {
    audio.playClick();
    render();
    el('s16-heading').focus();
  }
});

btnCompleteM4.addEventListener('click', () => {
  const res = store.completeMission4AutomationReport();
  if (!res.ok) {
    s17Feedback.textContent = res.reason;
    s17Feedback.hidden = false;
    audio.playChime('error');
  } else {
    s17Feedback.hidden = true;
    audio.playChime('complete');
  }
  render();
});

openJournalFromS17.addEventListener('click', showJournalModal);

// ============================================================================
// CP07 — MISI 5 RENDERERS & EVENT HANDLERS (S18 - S22)
// ============================================================================

function renderS18Scene(s) {
  renderS18FaultStage(s18S22FaultStageOverlay, s, store.getVirtualSensorReading());

  if (s18AnalysisOptions.childElementCount === 0) {
    FLUCTUATION_ANALYSIS_OPTIONS.forEach((opt) => {
      const lbl = createEl('label', { className: 'cp07-choice-label' });
      const cb = createEl('input', {
        attrs: { type: 'checkbox', value: opt.id, 'data-fluc-opt': opt.id },
      });
      lbl.append(cb, createEl('span', { text: opt.label }));
      s18AnalysisOptions.appendChild(lbl);
    });
  }

  const selectedSet = new Set(s.missions.M5.selectedFluctuationIds || []);
  s18AnalysisOptions.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    if (s.missions.M5.fluctuationAnalysisValid) {
      cb.checked = selectedSet.has(cb.value);
    }
  });

  btnS18RecordBaseline.textContent = s.missions.M5.normalBaselineRecorded
    ? '✓ Baseline Tercatat'
    : 'Rekam Baseline';
  btnS18RunFluctuation.disabled = sessionGuard.isRunning('s18Fluc');
  btnS18RunFluctuation.textContent = sessionGuard.isRunning('s18Fluc')
    ? 'Menjalankan…'
    : s.missions.M5.fluctuationCompared
      ? '✓ Uji Fluktuasi'
      : 'Uji Fluktuasi';
  gotoS19Btn.disabled = !(
    s.missions.M5.normalBaselineRecorded &&
    s.missions.M5.fluctuationCompared &&
    s.missions.M5.fluctuationAnalysisValid
  );
}

function renderS19Scene(s) {
  renderS19FaultStage(s18S22FaultStageOverlay, s, store.getVirtualSensorReading());
  const flt = s.faults;
  const m5 = s.missions.M5;

  btnS19Pause.textContent = s.clock.paused ? 'Lanjut' : 'Jeda';
  btnS19InjectNet.disabled = flt.networkFaultActive;
  btnS19RecoverNet.disabled = !flt.networkFaultActive;
  btnS19RunLocalAuto.disabled = sessionGuard.isRunning('s19Auto') || s.clock.paused;

  const setChk = (id, ok, text) => {
    const node = el(id);
    if (!node) return;
    node.textContent = `${ok ? '✓' : '☐'} ${text}`;
    node.classList.toggle('is-done', ok);
  };
  setChk('chk-s19-inj', m5.networkFaultTested, 'Gangguan jaringan MQTT diinjeksi');
  setChk('chk-s19-stale', m5.dashboardStaleObserved, 'Dashboard menandai DATA LAMA (STALE > 6 dtk)');
  setChk('chk-s19-local', m5.localControlDuringNetFault, 'Kontrol lokal Bed A tetap menyalakan pompa saat offline');
  setChk('chk-s19-rec', m5.networkRecovered, 'Jaringan pulih & telemetri segar kembali diterima');

  gotoS20Btn.disabled = !(
    m5.networkFaultTested &&
    m5.dashboardStaleObserved &&
    m5.localControlDuringNetFault &&
    m5.networkRecovered
  );
}

function renderS20Scene(s) {
  renderS20FaultStage(s18S22FaultStageOverlay, s, store.getVirtualSensorReading());
  const flt = s.faults;
  const m5 = s.missions.M5;

  btnS20TestStartup.disabled = sessionGuard.isRunning('s20Probe');
  btnS20TestStartup.textContent = m5.startupProtectionObserved
    ? '✓ 1. Startup Protection Lulus (Uji Ulang)'
    : '1. Uji Startup Protection (sampledAt === null)';
  btnS20InjectSensor.disabled = flt.sensorFaultActive && !flt.sensorTimeoutTriggered;
  btnS20Adv5s.disabled = !flt.sensorFaultActive || s.clock.paused;
  btnS20Adv1s.disabled = !flt.sensorFaultActive || s.clock.paused;
  btnS20Pause.textContent = s.clock.paused ? 'Lanjut' : 'Jeda';
  btnS20ProbeTimeout.disabled = !flt.sensorTimeoutTriggered || sessionGuard.isRunning('s20Probe');

  const setChk = (id, ok, text) => {
    const node = el(id);
    if (!node) return;
    node.textContent = `${ok ? '✓' : '☐'} ${text}`;
    node.classList.toggle('is-done', ok);
  };
  setChk('chk-s20-startup', m5.startupProtectionObserved, 'Startup protection lulus (tanpa sampel → Pompa OFF)');
  setChk('chk-s20-timeout', m5.sensorTimeoutObserved, 'SENSOR_TIMEOUT ≥ 10 dtk diamati & program v1 dievaluasi');

  gotoS21Btn.disabled = !(m5.startupProtectionObserved && m5.sensorTimeoutObserved);
}

function setS21ActiveTab(tabId) {
  s21ActiveTab = tabId;
  document.querySelectorAll('[data-s21-tab]').forEach((btn) => {
    const active = btn.dataset.s21Tab === tabId;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  s21PaneDiag.hidden = tabId !== 'diag';
  s21PaneTests.hidden = tabId !== 'tests';
  s21PaneLatch.hidden = tabId !== 'latch';
}

async function handleRunS21PatchAndRetest() {
  if (!store.state.missions.M5.diagnosisValid) return;
  const codeToTest = s21DraftCode || store.state.coding.studentCode;
  await sessionGuard.runGuarded(
    's21Run',
    async (handle) => {
      setS21ActiveTab('tests');
      const tSuiteResult = await runStudentTestSuite(sandboxRunner, codeToTest);
      if (!handle.isCurrent()) return null;
      const fSuiteResult = await runFaultReliabilitySuite(sandboxRunner, codeToTest);
      if (!handle.isCurrent()) return null;
      return { codeToTest, tSuiteResult, fSuiteResult };
    },
    (payload) => {
      if (!payload) return;
      const { tSuiteResult, fSuiteResult } = payload;
      const rec = store.savePatchedCodeAndRecordRetestS21({
        code: payload.codeToTest,
        tSuiteResult,
        fSuiteResult,
      });
      if (!rec.ok) {
        s21Feedback.textContent =
          rec.reason ||
          `Retest: F01–F06 ${fSuiteResult.passedCount}/6, T01–T10 ${tSuiteResult.passedCount}/10. Perbaiki sesuai detail uji yang gagal.`;
        s21Feedback.hidden = false;
        audio.playChime('error');
      } else {
        s21Feedback.hidden = true;
        audio.playChime('complete');
        setS21ActiveTab('latch');
      }
    },
    () => render()
  );
}

function renderS21Scene(s) {
  const m5 = s.missions.M5;
  if (!s21StageMounted || !s21IdeController) {
    s21DraftCode = s.coding.studentCode;
    s21IdeController = createS21DebuggingStageController(s18S22FaultStageOverlay, {
      onCodeChange: (code) => {
        s21DraftCode = code;
      },
      onRun: handleRunS21PatchAndRetest,
      onStop: () => {
        sessionGuard.cancelOp('s21Run');
        sandboxRunner.stop();
        render();
      },
      onInsertScaffold: () => {
        const base = s21DraftCode || store.state.coding.studentCode;
        if (!base.includes('PANDUAN PATCH S21')) {
          s21DraftCode = `${S21_FAILSAFE_SCAFFOLD_COMMENT}\n\n${base}`;
        }
        render();
      },
      onHint: () => {
        if (s21HintsUnlocked < S21_DEBUGGING_HINTS.length) s21HintsUnlocked += 1;
        audio.playClick();
        render();
      },
    });
    s21StageMounted = true;
  }

  s21IdeController.update({
    studentCode: s21DraftCode || s.coding.studentCode,
    running: sessionGuard.isRunning('s21Run'),
    diagnosisValid: m5.diagnosisValid,
    lastRun: m5.faultLastRun,
    diffSummary: m5.codeDiffSummary,
    m5,
    hintsUnlocked: s21HintsUnlocked,
  });

  setS21ActiveTab(s21ActiveTab);

  // Build Diagnosis dropdowns once
  if (s21DiagControls.childElementCount === 0) {
    DEBUGGING_DIAGNOSIS_ITEMS.forEach((item) => {
      const grp = createEl('div', { className: 'cp06-select-group' });
      grp.append(
        createEl('label', {
          className: 'cp06-select-label',
          text: item.prompt,
          attrs: { for: `s21-diag-${item.id}` },
        })
      );
      const sel = createEl('select', {
        className: 'cp06-select',
        attrs: { id: `s21-diag-${item.id}`, 'data-diag-id': item.id },
      });
      sel.appendChild(createEl('option', { text: '— Pilih jawaban diagnosis —', attrs: { value: '' } }));
      item.options.forEach((opt) => {
        sel.appendChild(createEl('option', { text: opt.label, attrs: { value: opt.id } }));
      });
      sel.addEventListener('change', () => {
        store.setDiagnosisAnswerS21(item.id, sel.value || null);
        s21Feedback.hidden = true;
        render();
      });
      grp.appendChild(sel);
      s21DiagControls.appendChild(grp);
    });
  }

  DEBUGGING_DIAGNOSIS_ITEMS.forEach((item) => {
    const sel = el(`s21-diag-${item.id}`);
    if (sel) sel.value = m5.diagnosisAnswers?.[item.id] || '';
  });

  renderS21FaultTestList(s21FaultTestList, m5.faultLastRun);
  if (m5.faultLastRun) {
    s21TestSummary.textContent = m5.faultLastRun.allPassed && m5.faultLastRun.tSuiteAllPassed
      ? `✓ Revisi #${m5.faultLastRun.revision} LULUS 6/6 F01–F06 & 10/10 T01–T10! Lanjut ke tab "3. Fault Latch".`
      : `Revisi #${m5.faultLastRun.revision}: F01–F06 ${m5.faultLastRun.passedCount}/6 • T01–T10 ${m5.faultLastRun.tSuiteAllPassed ? 'LULUS' : 'BELUM LULUS'}.`;
  } else {
    s21TestSummary.textContent = 'Belum ada pengujian F01–F06 pada sesi ini.';
  }

  const sensorReading = store.getVirtualSensorReading();
  s21LatchSensor.textContent = sensorReading.signalValid
    ? `✓ VALID (${sensorReading.calibratedPct}%)`
    : '🔴 TERPUTUS (Invalid)';
  s21LatchState.textContent = s.faults.faultLatched ? '🔒 TERKUNCI (HOLD OFF)' : '🔓 TERBUKA (Siap)';
  s21LatchPump.textContent = s.bedA.pump.on ? '▶ ON' : '⏹ OFF (Aman)';
  s21LatchConfirm.textContent = m5.faultRecoveryConfirmed ? '✓ Dikonfirmasi Operator' : 'Menunggu Konfirmasi';

  btnS21RestoreSensor.disabled = !m5.faultTestsPassed || !s.faults.sensorFaultActive;
  btnS21ConfirmLatch.disabled = !m5.faultTestsPassed || s.faults.sensorFaultActive || !s.faults.faultLatched;

  gotoS22Btn.disabled = !(
    m5.diagnosisValid &&
    m5.codeRevisionRecorded &&
    m5.faultTestsPassed &&
    m5.faultLatchHoldObserved &&
    m5.faultRecoveryConfirmed
  );
}

function renderS22Scene(s) {
  renderS22CommissioningStage(s18S22FaultStageOverlay, s);
  const check = store.getCommissioningChecklistS22();
  const totalM1ToM5 =
    s.assessment.autoScoreM1 +
    s.assessment.autoScoreM2 +
    s.assessment.autoScoreM3 +
    s.assessment.autoScoreM4 +
    s.assessment.autoScoreM5;

  s22CheckCount.textContent = `${check.passedCount}/${check.totalCount}`;
  s22WorldState.textContent = `State ${s.worldState} (${s.worldState >= 4 ? 'Reliable Smart' : 'Automated'})`;
  s22M5Score.textContent = `${s.assessment.autoScoreM5}/${s.assessment.autoMaxM5}`;
  s22TotalScore.textContent = `${totalM1ToM5}/95`;

  btnCompleteM5.disabled = !check.allPassed || s.missions.M5.commissioningPassed;
  const s22ActionFooter = el('s22-action-footer');
  if (s22ActionFooter) s22ActionFooter.hidden = s.missions.M5.commissioningPassed;
  s22CompleteBox.hidden = !s.missions.M5.commissioningPassed;
  if (s.missions.M5.commissioningPassed && s.journal.commissioningCertificate) {
    s22ScoreSummary.textContent = `Skor Otomatis Misi 5: ${s.journal.debuggingReport?.autoScoreM5 || '20/20'} • Total M1–M5: ${s.journal.commissioningCertificate.totalScoreM1ToM5} • World State 4 (Reliable Smart) Terverifikasi!`;
  }
}

gotoS18Btn.addEventListener('click', () => {
  if (store.proceedToS18()) {
    s18Feedback.hidden = true;
    audio.playClick();
    render();
    el('s18-heading').focus();
  }
});

btnS18RecordBaseline.addEventListener('click', () => {
  const res = store.recordNormalOperationBaselineS18();
  if (!res.ok) {
    s18Feedback.textContent = res.reason;
    s18Feedback.hidden = false;
    audio.playChime('error');
  } else {
    s18Feedback.hidden = true;
    audio.playChime('success');
  }
  render();
});

btnS18RunFluctuation.addEventListener('click', async () => {
  await sessionGuard.runGuarded(
    's18Fluc',
    () => runFluctuationComparison(sandboxRunner, store.state.coding.studentCode),
    (flucRes) => {
      const saved = store.recordFluctuationComparisonS18(flucRes);
      if (!saved.ok) {
        s18Feedback.textContent = saved.reason || 'Simulasi fluktuasi gagal.';
        s18Feedback.hidden = false;
        audio.playChime('error');
      } else {
        s18Feedback.hidden = true;
        audio.playChime('success');
      }
    },
    () => render()
  );
});

btnS18SubmitAnalysis.addEventListener('click', () => {
  const checked = Array.from(s18AnalysisOptions.querySelectorAll('input[type="checkbox"]:checked')).map((c) => c.value);
  const res = store.submitFluctuationAnalysisS18(checked);
  if (!res.ok) {
    s18Feedback.textContent = res.reason;
    s18Feedback.hidden = false;
    audio.playChime('error');
  } else {
    s18Feedback.hidden = true;
    audio.playChime('complete');
  }
  render();
});

gotoS19Btn.addEventListener('click', () => {
  if (store.proceedToS19()) {
    s19Feedback.hidden = true;
    audio.playClick();
    render();
    el('s19-heading').focus();
  }
});

btnS19PrepDry.addEventListener('click', () => {
  store.prepareDryMediaS19();
  s19Feedback.hidden = true;
  audio.playClick();
  render();
});

btnS19Pause.addEventListener('click', () => {
  store.setPaused(!store.state.clock.paused);
  audio.playClick();
  render();
});

btnS19InjectNet.addEventListener('click', () => {
  const res = store.injectNetworkFaultS19();
  s19Feedback.hidden = res.ok;
  if (!res.ok) s19Feedback.textContent = res.reason;
  audio.playChime('error');
  render();
});

btnS19RecoverNet.addEventListener('click', () => {
  const res = store.recoverNetworkFaultS19();
  s19Feedback.hidden = res.ok;
  if (!res.ok) s19Feedback.textContent = res.reason;
  audio.playChime('success');
  render();
});

btnS19Adv4s.addEventListener('click', () => {
  if (store.state.clock.paused) {
    s19Feedback.textContent = 'Simulasi dijeda — tekan Lanjut terlebih dahulu.';
    s19Feedback.hidden = false;
    return;
  }
  s19Feedback.hidden = true;
  store.advanceVirtualSeconds(4);
  audio.playClick();
  render();
});

btnS19RunLocalAuto.addEventListener('click', async () => {
  if (store.state.clock.paused) return;
  const reading = store.getVirtualSensorReading();
  await sessionGuard.runGuarded(
    's19Auto',
    () =>
      evaluateStudentCodeTick(sandboxRunner, store.state.coding.studentCode, {
        moisture: reading.calibratedPct,
        sensorValid: reading.signalValid,
        prevPumpOn: store.state.bedA.pump.on,
      }),
    (tickRes) => {
      store.applyStudentAutoDecision({
        ...tickRes,
        moisturePct: reading.calibratedPct,
        sensorValid: reading.signalValid,
      });
      s19Feedback.hidden = true;
      audio.playChime('success');
    },
    () => render()
  );
});

gotoS20Btn.addEventListener('click', () => {
  if (store.proceedToS20()) {
    s20Feedback.hidden = true;
    audio.playClick();
    render();
    el('s20-heading').focus();
  }
});

btnS20TestStartup.addEventListener('click', async () => {
  await sessionGuard.runGuarded(
    's20Probe',
    () => runFaultReliabilitySuite(sandboxRunner, store.state.coding.studentCode),
    (suite) => {
      const f01Ok = Boolean(suite.results.find((r) => r.id === 'F01')?.passed);
      const res = store.verifyStartupProtectionS20(f01Ok);
      if (!res.ok) {
        s20Feedback.textContent = res.reason;
        s20Feedback.hidden = false;
        audio.playChime('error');
      } else {
        s20Feedback.hidden = true;
        audio.playChime('success');
      }
    },
    () => render()
  );
});

btnS20InjectSensor.addEventListener('click', () => {
  const res = store.injectSensorFaultS20();
  if (!res.ok) {
    s20Feedback.textContent = res.reason;
    s20Feedback.hidden = false;
  } else {
    s20Feedback.hidden = true;
    audio.playChime('error');
  }
  render();
});

btnS20Adv5s.addEventListener('click', () => {
  if (store.state.clock.paused) {
    s20Feedback.textContent = 'Simulasi dijeda — tekan Lanjut terlebih dahulu.';
    s20Feedback.hidden = false;
    return;
  }
  s20Feedback.hidden = true;
  store.advanceVirtualSeconds(5);
  audio.playClick();
  render();
});

btnS20Adv1s.addEventListener('click', () => {
  if (store.state.clock.paused) {
    s20Feedback.textContent = 'Simulasi dijeda — tekan Lanjut terlebih dahulu.';
    s20Feedback.hidden = false;
    return;
  }
  s20Feedback.hidden = true;
  store.advanceVirtualSeconds(1);
  audio.playClick();
  render();
});

btnS20Pause.addEventListener('click', () => {
  store.setPaused(!store.state.clock.paused);
  audio.playClick();
  render();
});

btnS20ProbeTimeout.addEventListener('click', async () => {
  await sessionGuard.runGuarded(
    's20Probe',
    () => probeStudentSensorSilenceAtTimeout(sandboxRunner, store.state.coding.studentCode),
    (probe) => {
      const res = store.recordSensorTimeoutProbeS20(probe);
      if (!res.ok) {
        s20Feedback.textContent = res.reason;
        s20Feedback.hidden = false;
        audio.playChime('error');
      } else {
        s20Feedback.hidden = true;
        audio.playChime('complete');
      }
    },
    () => render()
  );
});

gotoS21Btn.addEventListener('click', () => {
  if (store.proceedToS21()) {
    s21ActiveTab = 'diag';
    s21DraftCode = store.state.coding.studentCode;
    s21Feedback.hidden = true;
    audio.playClick();
    render();
    el('s21-heading').focus();
  }
});

document.querySelectorAll('[data-s21-tab]').forEach((btn) => {
  btn.addEventListener('click', () => {
    setS21ActiveTab(btn.dataset.s21Tab);
    audio.playClick();
  });
});

btnS21ValidateDiag.addEventListener('click', () => {
  const res = store.validateDebuggingDiagnosisS21();
  if (!res.valid) {
    s21Feedback.textContent = `Diagnosis masih keliru (${res.passedCount}/${res.totalCount} tepat). Periksa ulang penyebab timeout 10 detik, aturan startup, & kebijakan fault latch.`;
    s21Feedback.hidden = false;
    audio.playChime('error');
  } else {
    s21Feedback.hidden = true;
    audio.playChime('success');
    setS21ActiveTab('tests');
  }
  render();
});

btnS21RestoreSensor.addEventListener('click', () => {
  const res = store.restoreSensorS21();
  if (!res.ok) {
    s21Feedback.textContent = res.reason;
    s21Feedback.hidden = false;
    audio.playChime('error');
  } else {
    s21Feedback.hidden = true;
    audio.playClick();
  }
  render();
});

btnS21ConfirmLatch.addEventListener('click', () => {
  const res = store.confirmFaultRecoveryS21();
  if (!res.ok) {
    s21Feedback.textContent = res.reason;
    s21Feedback.hidden = false;
    audio.playChime('error');
  } else {
    s21Feedback.hidden = true;
    audio.playChime('complete');
  }
  render();
});

gotoS22Btn.addEventListener('click', () => {
  if (store.proceedToS22()) {
    s22Feedback.hidden = true;
    audio.playClick();
    render();
    el('s22-heading').focus();
  }
});

btnCompleteM5.addEventListener('click', () => {
  const res = store.completeFinalCommissioningS22();
  if (!res.ok) {
    s22Feedback.textContent = res.reason;
    s22Feedback.hidden = false;
    audio.playChime('error');
  } else {
    s22Feedback.hidden = true;
    audio.playChime('complete');
  }
  render();
});

openJournalFromS22.addEventListener('click', showJournalModal);

toggleLeftInstBtn.addEventListener('click', () => {
  leftInstCollapsed = !leftInstCollapsed;
  render();
});

dockMateriBtn.addEventListener('click', () => showMateriReviewModal(1));
dockMapBtn.addEventListener('click', showMapModal);
dockJournalBtn.addEventListener('click', showJournalModal);
dockGuideBtn.addEventListener('click', showGuideModal);
dockBibBtn.addEventListener('click', showBibliographyModal);
dockFullscreenBtn.addEventListener('click', toggleFullscreenMode);
document.addEventListener('fullscreenchange', () => syncAudioAndFullscreenButtons(store.state));
dockVoBtn.addEventListener('click', () => {
  store.toggleSubtitleVisible();
  audio.playClick();
  render();
});
dockResetBtn.addEventListener('click', showResetConfirmModal);
modalCloseBtn.addEventListener('click', () => closeModal());
modalBackdrop.addEventListener('click', (ev) => {
  if (ev.target === modalBackdrop) closeModal();
});
window.addEventListener('keydown', (ev) => {
  // Keyboard left/right presentation slide navigation on S02 Materi when modal is closed
  if (modalBackdrop.hidden && store.state.sceneId === SCENES.S02) {
    const tag = document.activeElement?.tagName;
    if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
      if (ev.key === 'ArrowRight' && store.nextMateriPage()) {
        ev.preventDefault();
        audio.playClick();
        render();
        return;
      }
      if (ev.key === 'ArrowLeft' && store.prevMateriPage()) {
        ev.preventDefault();
        audio.playClick();
        render();
        return;
      }
    }
  }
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

toggleAudioBtn.addEventListener('click', toggleGlobalMute);

window.addEventListener('resize', () => {
  if (scene3d) scene3d.resize();
  syncS03HotspotPins();
});

function teardownApp() {
  cancelTimers();
  sandboxRunner.destroy();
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
