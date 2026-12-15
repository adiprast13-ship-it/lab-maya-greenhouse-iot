/**
 * CP09 Final Asset Catalog & Pure Visual/FX Derivations (Zero-DOM, Unit-Testable).
 *
 * Centralizes:
 *  - 4 Indonesian Greenhouse Supervisor portraits (CHR-001 / CHR-002)
 *  - 4 Architectural Station Backdrops (BG-008..BG-011)
 *  - Deterministic expression resolver driven strictly by engine state
 *  - Deterministic 3D Control Box OLED/LED status badge (WCAG non-color-only!)
 *  - Deterministic 3D FX animation guard honoring pause & reducedMotion (GHS-SUP-005 §12)
 */

export const SUPERVISOR_AVATAR_MAP = Object.freeze({
  neutral: './assets/characters/chr_supervisor_neutral.webp',
  explaining: './assets/characters/chr_supervisor_explaining.webp',
  concerned: './assets/characters/chr_supervisor_concerned.webp',
  approving: './assets/characters/chr_supervisor_approving.webp',
});

export const STATION_BACKDROP_MAP = Object.freeze({
  workshop: './assets/backdrops/bg_workshop_station_v001.webp',
  wiring: './assets/backdrops/bg_control_box_wiring_v001.webp',
  controlRoom: './assets/backdrops/bg_control_room_v001.webp',
  testing: './assets/backdrops/bg_testing_station_v001.webp',
});

export function resolveSupervisorExpression(state, { hasActiveError = false } = {}) {
  if (!state) return 'neutral';
  const flt = state.faults || {};
  const m = state.missions || {};
  const sceneId = state.sceneId;

  // 1. Concerned on active fault, hardware warning, over-watered S04, or visible error feedback
  if (
    hasActiveError ||
    flt.faultLatched ||
    flt.sensorFaultActive ||
    flt.dashboardStale ||
    flt.networkFaultActive ||
    state.wiring?.hardwareFault ||
    (sceneId === 'S04' && state.bedA?.visual?.band === 'WET')
  ) {
    return 'concerned';
  }

  // 2. Approving on completed mission report / final commissioning State 4
  if (
    (sceneId === 'S05' && m.M1?.status === 'PASSED') ||
    (sceneId === 'S10' && m.M2?.status === 'PASSED') ||
    (sceneId === 'S13' && m.M3?.status === 'PASSED') ||
    (sceneId === 'S17' && m.M4?.status === 'PASSED') ||
    (sceneId === 'S22' && m.M5?.status === 'PASSED')
  ) {
    return 'approving';
  }

  // 3. Explaining during instructional/design/build/config/coding/debugging scenes
  if (
    sceneId === 'S02' ||
    sceneId === 'S06' ||
    sceneId === 'S07' ||
    sceneId === 'S08' ||
    sceneId === 'S09' ||
    sceneId === 'S11' ||
    sceneId === 'S12' ||
    sceneId === 'S14' ||
    sceneId === 'S15' ||
    sceneId === 'S16' ||
    sceneId === 'S21'
  ) {
    return 'explaining';
  }

  return 'neutral';
}

export function deriveControlPanel3DStatus(state) {
  if (!state) {
    return { code: 'STANDBY', text: '○ PANEL SIAGA', colorHex: 0x94a3b8, badgeBg: '#1e293b' };
  }
  if (state.faults?.faultLatched) {
    return { code: 'FAULT_LATCH', text: '⛔ FAULT LATCH', colorHex: 0xef4444, badgeBg: '#7f1d1d' };
  }
  if (state.faults?.dashboardStale) {
    return { code: 'STALE', text: '⚠ MQTT STALE', colorHex: 0xf59e0b, badgeBg: '#78350f' };
  }
  if ((state.worldState || 0) >= 4) {
    return { code: 'STATE4_RELIABLE', text: '✓ STATE 4 • ANDAL', colorHex: 0x10b981, badgeBg: '#064e3b' };
  }
  if (state.controller?.mode === 'STUDENT_OOP_AUTO') {
    return { code: 'STATE3_AUTO', text: '▶ STATE 3 • AUTO', colorHex: 0x22d3ee, badgeBg: '#164e63' };
  }
  if (state.broker?.connected) {
    return { code: 'STATE2_MQTT', text: '● STATE 2 • MQTT', colorHex: 0x38bdf8, badgeBg: '#0c4a6e' };
  }
  if (state.wiring?.valid) {
    return { code: 'STATE1_HW', text: '✓ STATE 1 • HW OK', colorHex: 0x34d399, badgeBg: '#065f46' };
  }
  return { code: 'STANDBY', text: '○ PANEL SIAGA', colorHex: 0x94a3b8, badgeBg: '#1e293b' };
}

export function derive3DFxState({ isFlowing = false, pumpOn = false, paused = false, reducedMotion = false } = {}) {
  const flowing = Boolean(isFlowing);
  const running = Boolean(pumpOn);
  const frozen = Boolean(paused);
  const reduced = Boolean(reducedMotion);
  return {
    dropletsVisible: flowing,
    dropletsAnimated: flowing && !frozen && !reduced,
    pumpVibrating: running && flowing && !frozen && !reduced,
    ledBlinking: !frozen && !reduced,
  };
}
