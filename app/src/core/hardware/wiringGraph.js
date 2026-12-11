/**
 * CP04 Virtual Wiring Graph & Topology Validator (Blueprint v1.0 Bab IV Misi 2, S09).
 * Canonical ESP32 Classic pinout + MOSFET driver with flyback inductive protection.
 * Uses undirected BFS connected components so any valid common-ground topology works naturally,
 * while every wiring error triggers concrete functional hardware consequences (QA10, QA11).
 */

export const WIRING_TERMINALS = Object.freeze([
  // ESP32 DevKit Classic (center, wide clean header above pins)
  { id: 'esp32:3V3', component: 'esp32', pin: '3V3', kind: 'power3v3', x: 248, y: 102, label: '3V3 Out' },
  { id: 'esp32:VIN', component: 'esp32', pin: 'VIN', kind: 'power5v', x: 248, y: 136, label: 'VIN (5V)' },
  { id: 'esp32:GND', component: 'esp32', pin: 'GND', kind: 'gnd', x: 248, y: 170, label: 'GND' },
  { id: 'esp32:GPIO34', component: 'esp32', pin: 'GPIO34', kind: 'adc', x: 248, y: 204, label: 'GPIO34 (ADC)' },
  { id: 'esp32:GPIO26', component: 'esp32', pin: 'GPIO26', kind: 'gpioOut', x: 382, y: 136, label: 'GPIO26 (OUT)' },
  { id: 'esp32:GPIO25', component: 'esp32', pin: 'GPIO25', kind: 'gpioAlt', x: 382, y: 170, label: 'GPIO25' },

  // Capacitive Soil Moisture Sensor (top-left)
  { id: 'sensor:VCC', component: 'sensor', pin: 'VCC', kind: 'power3v3', x: 148, y: 86, label: 'VCC (3.3V)' },
  { id: 'sensor:GND', component: 'sensor', pin: 'GND', kind: 'gnd', x: 148, y: 118, label: 'GND' },
  { id: 'sensor:AOUT', component: 'sensor', pin: 'AOUT', kind: 'adc', x: 148, y: 150, label: 'AOUT' },

  // Dual-Rail Power Supply 12V / 5V (bottom-left)
  { id: 'psu:5V', component: 'psu', pin: '5V+', kind: 'power5v', x: 148, y: 256, label: '5V+' },
  { id: 'psu:12V', component: 'psu', pin: '12V+', kind: 'power12v', x: 148, y: 288, label: '12V+' },
  { id: 'psu:GND', component: 'psu', pin: 'GND', kind: 'gnd', x: 148, y: 320, label: 'GND' },

  // MOSFET Driver Module w/ Flyback Diode (top-right)
  { id: 'mosfet:IN', component: 'mosfet', pin: 'IN', kind: 'gpioOut', x: 468, y: 100, label: 'IN (Gate)' },
  { id: 'mosfet:GND', component: 'mosfet', pin: 'GND', kind: 'gnd', x: 468, y: 132, label: 'GND' },
  { id: 'mosfet:V+', component: 'mosfet', pin: 'V+ 12V', kind: 'power12v', x: 468, y: 164, label: 'V+ 12V' },
  { id: 'mosfet:OUT+', component: 'mosfet', pin: 'OUT+', kind: 'motorPos', x: 592, y: 114, label: 'OUT+' },
  { id: 'mosfet:OUT-', component: 'mosfet', pin: 'OUT-', kind: 'motorNeg', x: 592, y: 154, label: 'OUT-' },

  // DC Water Pump 12V (bottom-right)
  { id: 'pump:PUMP+', component: 'pump', pin: 'PUMP+', kind: 'motorPos', x: 592, y: 274, label: 'PUMP+' },
  { id: 'pump:PUMP-', component: 'pump', pin: 'PUMP-', kind: 'motorNeg', x: 592, y: 310, label: 'PUMP-' },
]);

export const TERMINAL_MAP = Object.freeze(
  Object.fromEntries(WIRING_TERMINALS.map((t) => [t.id, t]))
);

export const VALID_TERMINAL_IDS = Object.freeze(WIRING_TERMINALS.map((t) => t.id));

/**
 * Canonical educational reference wiring connections (used for validated wiring diagram export & tests).
 */
export const CANONICAL_WIRING_PAIRS = Object.freeze([
  ['psu:5V', 'esp32:VIN'],
  ['psu:GND', 'esp32:GND'],
  ['esp32:3V3', 'sensor:VCC'],
  ['sensor:GND', 'esp32:GND'],
  ['sensor:AOUT', 'esp32:GPIO34'],
  ['esp32:GPIO26', 'mosfet:IN'],
  ['mosfet:GND', 'psu:GND'],
  ['psu:12V', 'mosfet:V+'],
  ['mosfet:OUT+', 'pump:PUMP+'],
  ['mosfet:OUT-', 'pump:PUMP-'],
]);

export function wireColorForPair(fromId, toId) {
  const a = TERMINAL_MAP[fromId];
  const b = TERMINAL_MAP[toId];
  const kinds = new Set([a?.kind, b?.kind]);
  if (kinds.has('gnd')) return '#334155';
  if (kinds.has('power12v')) return '#dc2626';
  if (kinds.has('power5v') || kinds.has('power3v3')) return '#f97316';
  if (kinds.has('adc')) return '#eab308';
  if (kinds.has('gpioOut') || kinds.has('gpioAlt')) return '#06b6d4';
  if (kinds.has('motorPos')) return '#ef4444';
  if (kinds.has('motorNeg')) return '#3b82f6';
  return '#10b981';
}

export function normalizeWireEdge(from, to) {
  if (!TERMINAL_MAP[from] || !TERMINAL_MAP[to] || from === to) return null;
  const [a, b] = from < to ? [from, to] : [to, from];
  return {
    id: `${a}__${b}`,
    from: a,
    to: b,
    color: wireColorForPair(a, b),
  };
}

function buildAdjacency(wires) {
  const adj = new Map();
  for (const id of VALID_TERMINAL_IDS) adj.set(id, new Set());
  for (const w of wires) {
    if (!w || !adj.has(w.from) || !adj.has(w.to)) continue;
    adj.get(w.from).add(w.to);
    adj.get(w.to).add(w.from);
  }
  return adj;
}

function areConnected(adj, start, target) {
  if (start === target) return true;
  if (!adj.has(start) || !adj.has(target)) return false;
  const visited = new Set([start]);
  const queue = [start];
  while (queue.length > 0) {
    const curr = queue.shift();
    for (const nxt of adj.get(curr)) {
      if (nxt === target) return true;
      if (!visited.has(nxt)) {
        visited.add(nxt);
        queue.push(nxt);
      }
    }
  }
  return false;
}

function getConnectedComponent(adj, start) {
  if (!adj.has(start)) return new Set();
  const visited = new Set([start]);
  const queue = [start];
  while (queue.length > 0) {
    const curr = queue.shift();
    for (const nxt of adj.get(curr)) {
      if (!visited.has(nxt)) {
        visited.add(nxt);
        queue.push(nxt);
      }
    }
  }
  return visited;
}

const POWER_RAILS = ['psu:12V', 'psu:5V', 'esp32:3V3', 'esp32:VIN'];
const GND_TERMINALS = ['psu:GND', 'esp32:GND', 'sensor:GND', 'mosfet:GND'];
const ESP32_GPIO_PINS = ['esp32:GPIO26', 'esp32:GPIO25', 'esp32:GPIO34'];
const PUMP_TERMINALS = ['pump:PUMP+', 'pump:PUMP-'];

/**
 * Evaluates full electrical topology and derives concrete functional flags consumed directly
 * by `deriveWaterFlowState()` and `readVirtualSoilSensor()`.
 */
export function evaluateWiringGraph(wires = [], placements = {}) {
  const safeWires = Array.isArray(wires) ? wires : [];
  const adj = buildAdjacency(safeWires);
  const issues = [];
  const faultCodes = [];

  // 1. Detect severe safety faults FIRST (functional consequences!)
  let powerShortFault = false;
  for (const rail of POWER_RAILS) {
    const comp = getConnectedComponent(adj, rail);
    if (GND_TERMINALS.some((g) => comp.has(g))) {
      powerShortFault = true;
      break;
    }
  }
  // Also reject 12V shorted directly into ESP32 3V3 or 5V rails or GPIO!
  const net12v = getConnectedComponent(adj, 'psu:12V');
  const overvoltageEsp32Fault =
    net12v.has('esp32:3V3') ||
    net12v.has('esp32:VIN') ||
    ESP32_GPIO_PINS.some((p) => net12v.has(p)) ||
    net12v.has('sensor:VCC');

  if (powerShortFault) {
    faultCodes.push('POWER_SHORT');
    issues.push('BAHAYA HUBUNG SINGKAT: Jalur daya (+12V/+5V/+3V3) tersambung langsung ke GND! Proteksi memutus daya.');
  }
  if (overvoltageEsp32Fault) {
    faultCodes.push('ESP32_OVERVOLTAGE');
    issues.push('TEGANGAN BERLEBIH: Rel 12V tidak boleh terhubung langsung ke pin ESP32 atau sensor 3.3V!');
  }

  // 2. Detect direct Pump -> GPIO connection (QA11 mandatory fault!)
  let directGpioPumpFault = false;
  for (const gpio of ESP32_GPIO_PINS) {
    const comp = getConnectedComponent(adj, gpio);
    if (PUMP_TERMINALS.some((pt) => comp.has(pt))) {
      directGpioPumpFault = true;
      break;
    }
  }
  if (directGpioPumpFault) {
    faultCodes.push('DIRECT_GPIO_OVERCURRENT');
    issues.push(
      'PROTEKSI OVERCURRENT: Pompa air DC dicoba dihubungkan langsung ke pin GPIO ESP32! Pompa diblokir — wajib lewat Driver MOSFET.'
    );
  }

  // 3. Common Ground Reference check (all 4 electronic GND terminals on same net)
  const gndNet = getConnectedComponent(adj, 'psu:GND');
  const esp32HasGnd = gndNet.has('esp32:GND');
  const sensorHasGnd = gndNet.has('sensor:GND');
  const mosfetHasGnd = gndNet.has('mosfet:GND');
  const commonGroundValid = esp32HasGnd && sensorHasGnd && mosfetHasGnd;
  if (!commonGroundValid) {
    const missingGnd = [];
    if (!esp32HasGnd) missingGnd.push('ESP32 GND');
    if (!sensorHasGnd) missingGnd.push('Sensor GND');
    if (!mosfetHasGnd) missingGnd.push('Driver MOSFET GND');
    faultCodes.push('MISSING_COMMON_GROUND');
    issues.push(`Ground referensi belum menyatu ke PSU GND: ${missingGnd.join(', ')}.`);
  }

  // 4. ESP32 Power rail check (PSU 5V -> ESP32 VIN + GND)
  const esp32Powered =
    !powerShortFault &&
    !overvoltageEsp32Fault &&
    areConnected(adj, 'psu:5V', 'esp32:VIN') &&
    esp32HasGnd;
  if (!esp32Powered && !powerShortFault && !overvoltageEsp32Fault) {
    faultCodes.push('ESP32_NO_POWER');
    issues.push('ESP32 belum mendapat daya: hubungkan PSU 5V+ → ESP32 VIN dan GND bersama.');
  }

  // 5. Sensor Power & ADC Signal check (3V3 -> VCC, AOUT -> GPIO34)
  const sensorPowered =
    esp32Powered && areConnected(adj, 'esp32:3V3', 'sensor:VCC') && sensorHasGnd;
  const sensorToGpio34 = areConnected(adj, 'sensor:AOUT', 'esp32:GPIO34');
  const sensorWrongPinFault =
    areConnected(adj, 'sensor:AOUT', 'esp32:GPIO26') ||
    areConnected(adj, 'sensor:AOUT', 'esp32:GPIO25');
  const sensorSignalValid =
    sensorPowered && sensorToGpio34 && !sensorWrongPinFault && commonGroundValid;

  if (sensorWrongPinFault) {
    faultCodes.push('SENSOR_WRONG_PIN');
    issues.push('Pin sensor salah: AOUT sensor harus masuk ke pin input ADC GPIO34, bukan GPIO26/GPIO25.');
  } else if (!sensorToGpio34) {
    faultCodes.push('SENSOR_SIGNAL_DISCONNECTED');
    issues.push('Terminal sinyal sensor (AOUT) belum tersambung ke ESP32 GPIO34 (ADC).');
  }
  if (!sensorPowered && esp32Powered) {
    faultCodes.push('SENSOR_NO_POWER');
    issues.push('Sensor kelembapan belum mendapat catu daya: hubungkan ESP32 3V3 → Sensor VCC & GND.');
  }

  // 6. MOSFET Driver Control, Power, and Pump Output check (QA11)
  const mosfetInstalled = !placements || Object.keys(placements).length === 0 || placements.mosfet === 'control-box-driver';
  const driverSignalValid =
    mosfetInstalled &&
    esp32Powered &&
    commonGroundValid &&
    areConnected(adj, 'esp32:GPIO26', 'mosfet:IN') &&
    !areConnected(adj, 'esp32:GPIO26', 'sensor:AOUT');

  const driverPowerValid =
    mosfetInstalled &&
    !powerShortFault &&
    !overvoltageEsp32Fault &&
    areConnected(adj, 'psu:12V', 'mosfet:V+') &&
    mosfetHasGnd;

  const pumpOutputValid =
    mosfetInstalled &&
    areConnected(adj, 'mosfet:OUT+', 'pump:PUMP+') &&
    areConnected(adj, 'mosfet:OUT-', 'pump:PUMP-') &&
    !areConnected(adj, 'mosfet:OUT+', 'mosfet:OUT-');

  const driverAvailable =
    driverSignalValid &&
    driverPowerValid &&
    pumpOutputValid &&
    !directGpioPumpFault &&
    !powerShortFault &&
    !overvoltageEsp32Fault;

  if (!directGpioPumpFault) {
    if (!driverSignalValid) {
      faultCodes.push('DRIVER_SIGNAL_MISSING');
      issues.push('Sinyal kendali driver belum tersambung: hubungkan ESP32 GPIO26 → Driver MOSFET IN.');
    }
    if (!driverPowerValid) {
      faultCodes.push('DRIVER_POWER_MISSING');
      issues.push('Daya 12V untuk driver MOSFET belum lengkap: hubungkan PSU 12V+ → MOSFET V+ dan GND bersama.');
    }
    if (!pumpOutputValid) {
      faultCodes.push('PUMP_DRIVER_OUTPUT_MISSING');
      issues.push('Keluaran driver ke pompa belum lengkap: hubungkan MOSFET OUT+ → PUMP+ dan MOSFET OUT- → PUMP-.');
    }
  }

  const hardwareFault = powerShortFault
    ? 'POWER_SHORT'
    : overvoltageEsp32Fault
      ? 'ESP32_OVERVOLTAGE'
      : directGpioPumpFault
        ? 'DIRECT_GPIO_OVERCURRENT'
        : null;

  const wiringValid =
    esp32Powered &&
    commonGroundValid &&
    sensorSignalValid &&
    driverAvailable &&
    !hardwareFault;

  return {
    wiringValid,
    esp32Powered,
    commonGroundValid,
    sensorPowered,
    sensorSignalValid,
    sensorWrongPinFault,
    driverSignalValid,
    driverPowerValid,
    pumpOutputValid,
    driverAvailable,
    directGpioPumpFault,
    powerShortFault,
    overvoltageEsp32Fault,
    hardwareFault,
    wireCount: safeWires.length,
    faultCodes,
    issues,
  };
}
