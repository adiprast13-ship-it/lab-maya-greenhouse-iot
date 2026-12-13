/**
 * Recognizable 3D Studio PBR Hardware & Lab Item Visual Asset Registry (GHS-SUP-006 §8 & §11).
 * Single source of truth for all 16 studio-rendered WebP item paths so the single-file offline
 * bundler embeds each WebP payload EXACTLY ONCE (zero base64 duplication!).
 * Zero innerHTML — pure safe DOM element construction.
 */

const ASSETS = Object.freeze({
  greenhouse: './assets/items/item_greenhouse_exterior.webp',
  melon: './assets/items/item_melon_plant.webp',
  soilStates: './assets/items/item_soil_states.webp',
  manualSwitch: './assets/items/item_manual_switch.webp',
  sensor: './assets/items/item_capacitive_sensor.webp',
  pump: './assets/items/item_water_pump_12v.webp',
  tank: './assets/items/item_water_tank.webp',
  hose: './assets/items/item_drip_hose.webp',
  esp32: './assets/items/item_esp32_devkit.webp',
  mosfet: './assets/items/item_mosfet_driver.webp',
  psu: './assets/items/item_power_supply.webp',
  controlBox: './assets/items/item_control_box.webp',
  rgbLamp: './assets/items/item_rgb_lamp.webp',
  buzzer: './assets/items/item_decor_buzzer.webp',
  iotHub: './assets/items/item_iot_mqtt_hub.webp',
  smartScaled: './assets/items/item_smart_greenhouse_scaled.webp',
});

export const ITEM_ASSET_MAP = Object.freeze({
  // Direct semantic item keys (for S02 Materi MAT-01..MAT-18)
  ...ASSETS,
  // Workshop / Install IDs
  'rgb-lamp': ASSETS.rgbLamp,
  'decor-buzzer': ASSETS.buzzer,
  // S06 IPO Card IDs (exact hardwareCatalog.js keys)
  'capacitive-sensor': ASSETS.sensor,
  'esp32-mcu': ASSETS.esp32,
  'mosfet-pump-actuator': ASSETS.mosfet,
  'direct-gpio-pump': ASSETS.pump,
  'manual-switch-only': ASSETS.manualSwitch,
  'water-tank-only': ASSETS.tank,
  // S03 State 0 Zones
  bedA: ASSETS.melon,
  pumpStation: ASSETS.manualSwitch,
});

/**
 * Creates a crisp 3D studio hardware thumbnail `<img>` for S03/S06/S07/S08 cards.
 */
export function createHardwareIconSvg(compId, { size = 'sm', alt = '' } = {}) {
  const src = ITEM_ASSET_MAP[compId] || ASSETS.esp32;
  const img = document.createElement('img');
  img.src = src;
  img.alt = alt;
  if (!alt) img.setAttribute('aria-hidden', 'true');
  img.className = size === 'lg' ? 'hw-comp-thumb hw-comp-thumb-lg' : 'hw-comp-thumb';
  img.decoding = 'sync';
  return img;
}
