/**
 * CP04 Virtual Hardware Catalog & Validators (Blueprint v1.0 Bab IV Misi 2, S06-S08).
 * Pure data & deterministic validation logic — zero DOM dependencies.
 */

export const IPO_SLOTS = Object.freeze(['input', 'process', 'output']);

export const IPO_CARDS = Object.freeze([
  {
    id: 'capacitive-sensor',
    label: 'Sensor Kelembapan Kapasitif',
    role: 'input',
    summary: 'Mengukur kondisi kelembapan media tanam Bed A menjadi sinyal analog.',
  },
  {
    id: 'esp32-mcu',
    label: 'Mikrokontroler ESP32',
    role: 'process',
    summary: 'Membaca sinyal ADC sensor (GPIO34) dan mengendalikan output logika (GPIO26).',
  },
  {
    id: 'mosfet-pump-actuator',
    label: 'Driver MOSFET + Pompa Air DC',
    role: 'output',
    summary: 'Menguatkan sinyal logika ESP32 secara aman untuk menggerakkan pompa DC.',
  },
  // Educational distractors (reject with functional pedagogical explanation)
  {
    id: 'direct-gpio-pump',
    label: 'Pompa DC Langsung ke Pin GPIO',
    role: 'distractor',
    summary: 'Menghubungkan pompa langsung ke pin GPIO tanpa driver daya.',
    rejectReason: 'Pin GPIO ESP32 tidak mampu menyuplai arus pompa DC langsung — wajib melalui Driver MOSFET.',
  },
  {
    id: 'manual-switch-only',
    label: 'Sakelar Manual Saja',
    role: 'distractor',
    summary: 'Mengandalkan petugas menghidupkan dan mematikan pompa secara manual.',
    rejectReason: 'Sakelar manual tidak menjawab kelemahan ketergantungan petugas dari Misi 1.',
  },
  {
    id: 'water-tank-only',
    label: 'Tangki Air Statis',
    role: 'distractor',
    summary: 'Penampung air pasif tanpa pemrosesan sinyal.',
    rejectReason: 'Tangki adalah sumber air pasif, bukan unit pemroses (Process) atau sensor.',
  },
]);

export const REQUIRED_IPO_MAP = Object.freeze({
  input: 'capacitive-sensor',
  process: 'esp32-mcu',
  output: 'mosfet-pump-actuator',
});

export const WORKSHOP_INVENTORY = Object.freeze([
  {
    id: 'sensor',
    assetId: 'OBJ-011',
    name: 'Sensor Kelembapan Kapasitif',
    category: 'Input',
    required: true,
    spec: '3.3V Analog (AOUT → GPIO34), tahan korosi untuk zona akar Bed A.',
  },
  {
    id: 'esp32',
    assetId: 'OBJ-010',
    name: 'ESP32 DevKit (Klasik)',
    category: 'Process',
    required: true,
    spec: 'ADC1 GPIO34 (sensor), GPIO26 (kendali driver), 3V3/VIN/GND.',
  },
  {
    id: 'mosfet',
    assetId: 'OBJ-012',
    name: 'Driver MOSFET + Dioda Flyback',
    category: 'Driver Daya',
    required: true,
    spec: 'Antarmuka daya 12V dengan proteksi beban induktif untuk pompa DC.',
  },
  {
    id: 'psu',
    assetId: 'OBJ-013',
    name: 'Power Supply 12V / 5V',
    category: 'Sumber Daya',
    required: true,
    spec: 'Rel 5V (ESP32), rel 12V (pompa via MOSFET), dan Common GND.',
  },
  {
    id: 'pump',
    assetId: 'OBJ-007',
    name: 'Pompa Air DC 12V',
    category: 'Aktuator',
    required: true,
    spec: 'Memompa air dari tangki ke jalur tetes Bed A melalui driver MOSFET.',
  },
  {
    id: 'hose',
    assetId: 'OBJ-008',
    name: 'Selang Distribusi Bed A',
    category: 'Hidrolik',
    required: true,
    spec: 'Menyalurkan air dari keluaran pompa tepat ke bedeng melon Bed A.',
  },
  // Non-essential workshop items (neutral labels — zero answer spoilers for S07!)
  {
    id: 'rgb-lamp',
    assetId: 'OPT-DIST-01',
    name: 'Lampu LED RGB Dekorasi',
    category: 'Pencahayaan',
    required: false,
    spec: 'Modul LED RGB 5V untuk penerangan hias atau indikator warna visual pada greenhouse.',
  },
  {
    id: 'decor-buzzer',
    assetId: 'OPT-DIST-02',
    name: 'Buzzer Musik Pengingat',
    category: 'Audio',
    required: false,
    spec: 'Modul buzzer piezo 5V untuk membunyikan nada peringatan suara lokal.',
  },
]);

export const REQUIRED_COMPONENT_IDS = Object.freeze(
  WORKSHOP_INVENTORY.filter((item) => item.required).map((item) => item.id)
);

export const VALID_INVENTORY_IDS = Object.freeze(WORKSHOP_INVENTORY.map((item) => item.id));

/**
 * Installation snap zones (S08):
 * Includes intentional engineering mistake zones (`walkway-dry-tile` & `hose-target-bed-b`)
 * so wrong placements are genuinely placeable and trigger functional consequences (QA09).
 */
export const INSTALLATION_ZONES = Object.freeze([
  {
    id: 'root-zone-bed-a',
    label: 'Zona Akar Bed A (Tanah Melon)',
    accepts: ['sensor'],
    expectedComponent: 'sensor',
    isTrapZone: false,
    hint: 'Media tanam tepat di sekitar akar tanaman melon Bed A.',
  },
  {
    id: 'walkway-dry-tile',
    label: 'Lantai Lorong Kering (Luar Zona Akar)',
    accepts: ['sensor'],
    expectedComponent: null,
    isTrapZone: true,
    hint: 'Permukaan keramik kering di luar bedeng tanam.',
  },
  {
    id: 'control-box-mcu',
    label: 'Kotak Kontrol — Slot Mikrokontroler',
    accepts: ['esp32'],
    expectedComponent: 'esp32',
    isTrapZone: false,
    hint: 'Slot rel DIN atas di dalam kotak panel IP65.',
  },
  {
    id: 'control-box-driver',
    label: 'Kotak Kontrol — Slot Driver Daya',
    accepts: ['mosfet'],
    expectedComponent: 'mosfet',
    isTrapZone: false,
    hint: 'Slot modul driver MOSFET berpendingin di samping ESP32.',
  },
  {
    id: 'control-box-psu',
    label: 'Kotak Kontrol — Slot Power Supply',
    accepts: ['psu'],
    expectedComponent: 'psu',
    isTrapZone: false,
    hint: 'Slot bawah kotak panel untuk catu daya 12V / 5V.',
  },
  {
    id: 'pump-bay-bed-a',
    label: 'Dudukan Pompa Stasiun Air',
    accepts: ['pump'],
    expectedComponent: 'pump',
    isTrapZone: false,
    hint: 'Basis pompa di sebelah tangki air untuk dorongan ke jalur irigasi.',
  },
  {
    id: 'hose-target-bed-a',
    label: 'Jalur Selang → Bed A (Target Utama)',
    accepts: ['hose'],
    expectedComponent: 'hose',
    isTrapZone: false,
    hint: 'Menghubungkan keluaran pompa langsung ke emitter tetes Bed A.',
  },
  {
    id: 'hose-target-bed-b',
    label: 'Jalur Selang → Bed B (Zona Salah)',
    accepts: ['hose'],
    expectedComponent: null,
    isTrapZone: true,
    hint: 'Menyalurkan air ke Bed B; Bed A tidak akan menerima aliran.',
  },
]);

export const VALID_ZONE_IDS = Object.freeze(INSTALLATION_ZONES.map((z) => z.id));

export const EXPECTED_PLACEMENTS = Object.freeze({
  sensor: 'root-zone-bed-a',
  esp32: 'control-box-mcu',
  mosfet: 'control-box-driver',
  psu: 'control-box-psu',
  pump: 'pump-bay-bed-a',
  hose: 'hose-target-bed-a',
});

export function getIpoCardById(cardId) {
  return IPO_CARDS.find((c) => c.id === cardId) || null;
}

export function getZoneById(zoneId) {
  return INSTALLATION_ZONES.find((z) => z.id === zoneId) || null;
}

export function validateIpoArchitecture(slots) {
  const issues = [];
  if (!slots || typeof slots !== 'object') {
    return { valid: false, issues: ['Slot arsitektur IPO belum diisi.'] };
  }
  for (const slot of IPO_SLOTS) {
    const chosen = slots[slot];
    if (!chosen) {
      issues.push(`Slot ${slot.toUpperCase()} masih kosong.`);
      continue;
    }
    if (chosen !== REQUIRED_IPO_MAP[slot]) {
      const card = getIpoCardById(chosen);
      issues.push(
        card?.rejectReason
          ? `Slot ${slot.toUpperCase()}: ${card.rejectReason}`
          : `Slot ${slot.toUpperCase()} tidak sesuai (seharusnya ${getIpoCardById(REQUIRED_IPO_MAP[slot]).label}).`
      );
    }
  }
  return { valid: issues.length === 0, issues };
}

export function validateInventorySelection(selectedIds) {
  const list = Array.isArray(selectedIds) ? [...new Set(selectedIds)] : [];
  const missing = REQUIRED_COMPONENT_IDS.filter((id) => !list.includes(id));
  const distractors = list.filter((id) => !REQUIRED_COMPONENT_IDS.includes(id));
  const issues = [];

  if (missing.includes('mosfet')) {
    issues.push('Driver MOSFET wajib dipilih! Pompa DC tidak boleh dikendalikan langsung dari GPIO ESP32.');
  }
  const otherMissing = missing.filter((id) => id !== 'mosfet');
  if (otherMissing.length > 0) {
    const names = otherMissing
      .map((id) => WORKSHOP_INVENTORY.find((i) => i.id === id)?.name || id)
      .join(', ');
    issues.push(`Komponen wajib belum dipilih: ${names}.`);
  }
  if (distractors.length > 0) {
    const names = distractors
      .map((id) => WORKSHOP_INVENTORY.find((i) => i.id === id)?.name || id)
      .join(', ');
    issues.push(`Komponen non-esensial terpilih (${names}). Hapus agar rancangan tepat guna.`);
  }

  return {
    valid: missing.length === 0 && distractors.length === 0,
    missing,
    distractors,
    issues,
  };
}

export function validateHardwareInstallation(placements) {
  const map = placements && typeof placements === 'object' ? placements : {};
  const issues = [];
  const faultCodes = [];

  for (const compId of REQUIRED_COMPONENT_IDS) {
    const placedZone = map[compId];
    if (!placedZone) {
      const name = WORKSHOP_INVENTORY.find((i) => i.id === compId)?.name || compId;
      issues.push(`${name} belum dipasang pada greenhouse.`);
      faultCodes.push(`MISSING_${compId.toUpperCase()}`);
      continue;
    }
    if (compId === 'sensor' && placedZone !== 'root-zone-bed-a') {
      issues.push(
        'Konsekuensi Fungsional: Sensor dipasang di luar zona akar Bed A! Pembacaan sensor akan mentok kering dan tidak merespons penyiraman Bed A.'
      );
      faultCodes.push('SENSOR_OUT_OF_ROOT_ZONE');
    } else if (compId === 'hose' && placedZone !== 'hose-target-bed-a') {
      issues.push(
        'Konsekuensi Fungsional: Selang diarahkan ke Bed B (zona salah)! Air pompa tidak akan masuk ke Bed A.'
      );
      faultCodes.push('HOSE_WRONG_ZONE');
    } else if (placedZone !== EXPECTED_PLACEMENTS[compId]) {
      const name = WORKSHOP_INVENTORY.find((i) => i.id === compId)?.name || compId;
      issues.push(`${name} terpasang pada posisi yang tidak sesuai.`);
      faultCodes.push(`MISPLACED_${compId.toUpperCase()}`);
    }
  }

  const allPlaced = REQUIRED_COMPONENT_IDS.every((id) => Boolean(map[id]));
  return {
    valid: issues.length === 0,
    allPlaced,
    sensorInRootZone: map.sensor === 'root-zone-bed-a',
    hoseToBedA: map.hose === 'hose-target-bed-a',
    hoseToBedB: map.hose === 'hose-target-bed-b',
    faultCodes,
    issues,
  };
}
