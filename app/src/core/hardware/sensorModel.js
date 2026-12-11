/**
 * CP04 Virtual Capacitive Soil Moisture Sensor & Calibration Model (Blueprint v1.0, S10, QA09, QA12).
 * Realistic capacitive behavior: DRY = high 12-bit ADC (~3260), WET = low 12-bit ADC (~1280).
 * Wrong sensor placement (`sensorPlacement !== 'root-zone-bed-a'`) causes real functional failure:
 * raw ADC stays stuck at dry ambient reading (~3380) regardless of Bed A moisture!
 */

export const SENSOR_ADC_MAX = 4095;
export const SENSOR_DRY_ADC_AT_0 = 3260;
export const SENSOR_WET_ADC_AT_100 = 1280;
export const SENSOR_OUT_OF_ROOT_ADC = 3380;
export const MIN_CALIBRATION_SPAN = 400;

export function moistureToRawAdc(moistureIndex) {
  const m = Math.max(0, Math.min(100, Number.isFinite(moistureIndex) ? moistureIndex : 0));
  return Math.round(SENSOR_DRY_ADC_AT_0 - (m / 100) * (SENSOR_DRY_ADC_AT_0 - SENSOR_WET_ADC_AT_100));
}

export function validateCalibration(dryAdc, wetAdc) {
  if (!Number.isInteger(dryAdc) || !Number.isInteger(wetAdc)) {
    return {
      valid: false,
      span: 0,
      reason: 'Ambil kedua nilai referensi ADC (Kering dan Basah) terlebih dahulu.',
    };
  }
  if (dryAdc < 0 || dryAdc > SENSOR_ADC_MAX || wetAdc < 0 || wetAdc > SENSOR_ADC_MAX) {
    return {
      valid: false,
      span: 0,
      reason: 'Nilai referensi ADC berada di luar rentang 12-bit (0–4095).',
    };
  }
  if (dryAdc <= wetAdc) {
    return {
      valid: false,
      span: dryAdc - wetAdc,
      reason:
        'Kalibrasi tidak valid: pada sensor kapasitif, nilai ADC Kering harus lebih tinggi daripada ADC Basah.',
    };
  }
  const span = dryAdc - wetAdc;
  if (span < MIN_CALIBRATION_SPAN) {
    return {
      valid: false,
      span,
      reason: `Selisih referensi kering dan basah terlalu kecil (${span} < ${MIN_CALIBRATION_SPAN}). Siram media terlebih dahulu sebelum mengambil referensi basah.`,
    };
  }
  return {
    valid: true,
    span,
    reason: `Kalibrasi valid (ADC Kering=${dryAdc}, ADC Basah=${wetAdc}, rentang=${span}).`,
  };
}

export function computeCalibratedMoisturePct(rawAdc, dryAdc, wetAdc) {
  const check = validateCalibration(dryAdc, wetAdc);
  if (!check.valid || !Number.isInteger(rawAdc)) return null;
  const pct = ((dryAdc - rawAdc) / (dryAdc - wetAdc)) * 100;
  return Math.max(0, Math.min(100, Math.round(pct)));
}

/**
 * Produces the live virtual sensor reading strictly from physical media, placement, wiring, & calibration.
 */
export function readVirtualSoilSensor({
  bedAMoistureIndex = 24,
  sensorPlacement = null,
  wiringDiag = null,
  calibration = null,
} = {}) {
  if (!wiringDiag || !wiringDiag.esp32Powered || wiringDiag.hardwareFault === 'POWER_SHORT') {
    return {
      powered: false,
      signalValid: false,
      inRootZone: sensorPlacement === 'root-zone-bed-a',
      rawAdc: null,
      calibratedPct: null,
      fault: 'NO_POWER',
      statusText: 'Sensor tidak aktif (ESP32 belum mendapat daya).',
    };
  }
  if (wiringDiag.sensorWrongPinFault) {
    return {
      powered: true,
      signalValid: false,
      inRootZone: sensorPlacement === 'root-zone-bed-a',
      rawAdc: null,
      calibratedPct: null,
      fault: 'SENSOR_WRONG_PIN',
      statusText: 'Sinyal ADC gagal: sensor tersambung ke pin salah (bukan GPIO34).',
    };
  }
  if (!wiringDiag.commonGroundValid) {
    return {
      powered: true,
      signalValid: false,
      inRootZone: sensorPlacement === 'root-zone-bed-a',
      rawAdc: SENSOR_ADC_MAX,
      calibratedPct: null,
      fault: 'FLOATING_GROUND',
      statusText: 'Pembacaan melayang (4095): ground referensi belum tersambung.',
    };
  }
  if (!wiringDiag.sensorSignalValid) {
    return {
      powered: true,
      signalValid: false,
      inRootZone: sensorPlacement === 'root-zone-bed-a',
      rawAdc: null,
      calibratedPct: null,
      fault: 'SENSOR_DISCONNECTED',
      statusText: 'Sinyal sensor tidak terbaca: periksa sambungan VCC, GND, dan AOUT → GPIO34.',
    };
  }
  if (sensorPlacement !== 'root-zone-bed-a') {
    return {
      powered: true,
      signalValid: true,
      inRootZone: false,
      rawAdc: SENSOR_OUT_OF_ROOT_ADC,
      calibratedPct: null,
      fault: 'SENSOR_OUT_OF_ROOT_ZONE',
      statusText: 'Sensor di luar zona akar Bed A: nilai ADC mentok kering (3380) dan tidak merespons air!',
    };
  }

  const rawAdc = moistureToRawAdc(bedAMoistureIndex);
  const calibratedPct =
    calibration && calibration.valid
      ? computeCalibratedMoisturePct(rawAdc, calibration.dryAdc, calibration.wetAdc)
      : null;

  return {
    powered: true,
    signalValid: true,
    inRootZone: true,
    rawAdc,
    calibratedPct,
    fault: null,
    statusText:
      calibratedPct === null
        ? `ADC mentah terbaca (${rawAdc}) — lakukan kalibrasi kering & basah untuk indeks %.`
        : `Sensor terkalibrasi aktif: ${calibratedPct}% (ADC ${rawAdc}).`,
  };
}
