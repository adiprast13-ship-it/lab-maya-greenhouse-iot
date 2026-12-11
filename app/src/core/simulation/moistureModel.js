import { deriveWaterFlowState } from './flowModel.js';

/**
 * Pure deterministic soil moisture & water model (Blueprint v1.0 Bab VI §6.3 + CP03-R1 GHS-SUP-004).
 * Moisture index is strictly clamped to [0, 100].
 * Visual states separate qualitative inspection (State 0) from digital numbers (State 1+).
 */

export const DEFAULT_MOISTURE_PARAMS = Object.freeze({
  initialMoistureBedA: 28,
  initialMoistureBedB: 48,
  initialTankLevelPct: 100,
  dryingPerSec: 0.0022, // ~7.92 index/hour natural evaporation
  irrigationPerSec: 0.045, // ~2.7 index/min when pump ON & water available
  tankDrainPerSec: 0.011, // ~39.6% tank/hour when pumping
  litersPerSec: 0.035, // ~2.1 L/min estimated flow for evaluation metrics
  dryBelow: 35,
  wetAbove: 75,
});

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function classifySoilVisual(moistureIndex, params = DEFAULT_MOISTURE_PARAMS) {
  if (moistureIndex < params.dryBelow) {
    return {
      band: 'DRY',
      label: 'Kering',
      icon: '☀',
      description: 'Media tampak pucat, kering, dan mulai retak. Tanaman melon membutuhkan penyiraman.',
      soilHex: '#8C6B4A',
    };
  }
  if (moistureIndex > params.wetAbove) {
    return {
      band: 'WET',
      label: 'Terlalu Basah',
      icon: '⚠',
      description: 'Media tergenang dan jenuh air. Penyiraman berlebih berisiko merusak akar melon.',
      soilHex: '#332216',
    };
  }
  return {
    band: 'MOIST',
    label: 'Lembap Cukup',
    icon: '✓',
    description: 'Media tampak gelap merata dan gembur. Kelembapan berada pada kondisi baik.',
    soilHex: '#5D4532',
  };
}

export function stepMoisture(
  {
    moistureIndex,
    tankLevelPct,
    pumpOn,
    hoseConnected = true,
    paused = false,
    sunlightFactor = 1.0,
    controlMode = 'MANUAL',
    wiringValid = true,
    driverAvailable = true,
    hardwareFault = false,
  },
  dtSec = 1,
  params = DEFAULT_MOISTURE_PARAMS
) {
  const dt = Math.max(0, dtSec);
  const preFlow = deriveWaterFlowState({
    paused,
    pumpOn,
    hoseConnected,
    tankLevelPct,
    controlMode,
    wiringValid,
    driverAvailable,
    hardwareFault,
  });

  if (paused || dt === 0) {
    const safeM = clamp(moistureIndex, 0, 100);
    const safeT = clamp(tankLevelPct, 0, 100);
    return {
      moistureIndex: safeM,
      tankLevelPct: safeT,
      isFlowing: preFlow.isFlowing,
      flowReason: preFlow.reason,
      waterDepleted: preFlow.waterDepleted,
      waterUsedLiters: 0,
      visual: classifySoilVisual(safeM, params),
    };
  }

  const irrigationEffect = preFlow.canPumpWater ? params.irrigationPerSec * dt : 0;
  const dryingEffect = params.dryingPerSec * sunlightFactor * dt;

  const nextMoisture = clamp(moistureIndex + irrigationEffect - dryingEffect, 0, 100);
  const nextTank = preFlow.canPumpWater
    ? clamp(tankLevelPct - params.tankDrainPerSec * dt, 0, 100)
    : clamp(tankLevelPct, 0, 100);
  const waterUsedLiters = preFlow.canPumpWater ? params.litersPerSec * dt : 0;

  const postFlow = deriveWaterFlowState({
    paused,
    pumpOn,
    hoseConnected,
    tankLevelPct: nextTank,
    controlMode,
    wiringValid,
    driverAvailable,
    hardwareFault,
  });

  return {
    moistureIndex: nextMoisture,
    tankLevelPct: nextTank,
    isFlowing: postFlow.isFlowing,
    flowReason: postFlow.reason,
    waterDepleted: postFlow.waterDepleted,
    waterUsedLiters,
    visual: classifySoilVisual(nextMoisture, params),
  };
}
