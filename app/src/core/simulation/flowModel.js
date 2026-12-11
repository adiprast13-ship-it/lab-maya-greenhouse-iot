/**
 * Single authoritative water flow derivation (Mandate CP03-R1 / GHS-SUP-004).
 * Considers pause, pump state, hose connection, tank water availability,
 * and exposes an extensible hardware/wiring interface for CP04 without duplicating flow logic.
 */
export function deriveWaterFlowState({
  paused = false,
  pumpOn = false,
  hoseConnected = true,
  tankLevelPct = 0,
  // CP04 extension interface (default safe passthrough for State 0 manual mode)
  controlMode = 'MANUAL',
  wiringValid = true,
  driverAvailable = true,
  hardwareFault = false,
} = {}) {
  const hasWater = typeof tankLevelPct === 'number' && Number.isFinite(tankLevelPct) && tankLevelPct > 0;
  const electricalReady =
    controlMode === 'MANUAL' ? true : Boolean(wiringValid && driverAvailable && !hardwareFault);

  if (paused) {
    return { isFlowing: false, canPumpWater: false, waterDepleted: false, reason: 'PAUSED' };
  }
  if (!pumpOn) {
    return { isFlowing: false, canPumpWater: false, waterDepleted: false, reason: 'PUMP_OFF' };
  }
  if (!electricalReady) {
    return { isFlowing: false, canPumpWater: false, waterDepleted: false, reason: 'ELECTRICAL_BLOCKED' };
  }
  if (!hoseConnected) {
    return { isFlowing: false, canPumpWater: false, waterDepleted: false, reason: 'HOSE_DISCONNECTED' };
  }
  if (!hasWater) {
    return { isFlowing: false, canPumpWater: false, waterDepleted: true, reason: 'TANK_EMPTY' };
  }
  return { isFlowing: true, canPumpWater: true, waterDepleted: false, reason: 'FLOWING' };
}
