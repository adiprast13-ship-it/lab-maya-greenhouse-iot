/**
 * CP06 — S15 OOP Learning: Concrete Mapping from Greenhouse Hardware to 3 OOP Classes.
 *
 * Classes (GHS-SUP-005 §24 & CP06_SPECIFICATION.md §2B & MAT-14..16):
 * 1. SoilSensor           — properties: id, zone, lastMoisture, valid; methods: readMoisture(), isValid()
 * 2. WaterPump            — properties: id, isOn, cycles; methods: turnOn(), turnOff(), getState()
 * 3. IrrigationController — constructor(sensor, pump, lowThreshold, highThreshold); method: evaluate()
 */

export const OOP_CLASSES = Object.freeze([
  {
    id: 'SoilSensor',
    title: 'class SoilSensor',
    hardwareDevice: 'Sensor Kelembapan Kapasitif (Bed A • GPIO34)',
    itemAssetKey: 'sensor',
    role: 'INPUT — Membaca kelembapan media & memvalidasi kualitas sampel',
    constructorSig: 'constructor(id, zone)',
    properties: ['id', 'zone', 'lastMoisture', 'valid'],
    methods: ['readMoisture()', 'isValid()'],
    snippet: 'const sensorA = new SoilSensor("sensor-bed-a", "Bed A");',
  },
  {
    id: 'WaterPump',
    title: 'class WaterPump',
    hardwareDevice: 'Pompa Air DC 12V + Driver MOSFET (GPIO26)',
    itemAssetKey: 'pump',
    role: 'OUTPUT — Menyalakan / mematikan aliran irigasi & mencatat siklus',
    constructorSig: 'constructor(id)',
    properties: ['id', 'isOn', 'cycles'],
    methods: ['turnOn()', 'turnOff()', 'getState()'],
    snippet: 'const pumpA = new WaterPump("pump-bed-a");',
  },
  {
    id: 'IrrigationController',
    title: 'class IrrigationController',
    hardwareDevice: 'Mikrokontroler ESP32 DevKit (Otak Kendali Otomatis)',
    itemAssetKey: 'esp32',
    role: 'PROCESS — Menggabungkan objek sensor & pompa dengan logika histeresis',
    constructorSig: 'constructor(sensor, pump, lowThreshold, highThreshold)',
    properties: ['sensor', 'pump', 'lowThreshold', 'highThreshold'],
    methods: ['evaluate()'],
    snippet: 'const ctrlA = new IrrigationController(sensorA, pumpA, 35, 45);',
  },
]);

export const OOP_MAPPING_ITEMS = Object.freeze([
  {
    id: 'map-class-vs-object',
    prompt: '1. Cetak biru kode untuk mendefinisikan struktur semua sensor kelembapan disebut…',
    expected: 'class',
    options: [
      { id: 'class', label: 'Class (mis. class SoilSensor)' },
      { id: 'object', label: 'Object / Instance (mis. sensorA)' },
      { id: 'method', label: 'Method (mis. readMoisture())' },
    ],
  },
  {
    id: 'map-instance',
    prompt: '2. Perintah new WaterPump("pump-bed-a") menciptakan…',
    expected: 'object',
    options: [
      { id: 'object', label: 'Object / Instance nyata pompa untuk Bed A' },
      { id: 'property', label: 'Property statis global' },
      { id: 'flowchart', label: 'Diagram alir jaringan MQTT' },
    ],
  },
  {
    id: 'map-property',
    prompt: '3. Data internal seperti isOn, cycles, lowThreshold, dan highThreshold termasuk…',
    expected: 'property',
    options: [
      { id: 'property', label: 'Property / Atribut penyimpan keadaan objek' },
      { id: 'method', label: 'Method aksi pengendali' },
      { id: 'broker', label: 'Topik Broker MQTT' },
    ],
  },
  {
    id: 'map-method',
    prompt: '4. Perilaku objek seperti readMoisture(), turnOn(), dan evaluate() termasuk…',
    expected: 'method',
    options: [
      { id: 'method', label: 'Method (fungsi di dalam class)' },
      { id: 'property', label: 'Property pasif' },
      { id: 'pin', label: 'Terminal daya 12V' },
    ],
  },
  {
    id: 'map-constructor',
    prompt: '5. Bagian class yang berjalan otomatis saat new IrrigationController(sensorA, pumpA, 35, 45) dipanggil adalah…',
    expected: 'constructor',
    options: [
      { id: 'constructor', label: 'Constructor (inisialisasi property objek)' },
      { id: 'loop', label: 'Infinite loop' },
      { id: 'reset', label: 'Fungsi hapus sesi' },
    ],
  },
  {
    id: 'map-composition',
    prompt: '6. Agar kode bisa dipakai ulang untuk Bed A dan Bed B tanpa menulis ulang logika, IrrigationController menerima objek SoilSensor & WaterPump melalui…',
    expected: 'composition',
    options: [
      { id: 'composition', label: 'Komposisi objek lewat parameter constructor' },
      { id: 'hardcode', label: 'Variabel global tunggal yang di-hardcode' },
      { id: 'copy', label: 'Menyalin seluruh file kode dua kali' },
    ],
  },
]);

export const OOP_MAPPING_IDS = Object.freeze(OOP_MAPPING_ITEMS.map((item) => item.id));

const VALID_OOP_OPT = new Map(
  OOP_MAPPING_ITEMS.map((item) => [item.id, new Set(item.options.map((o) => o.id))])
);

export function createEmptyOopAnswers() {
  return {
    'map-class-vs-object': null,
    'map-instance': null,
    'map-property': null,
    'map-method': null,
    'map-constructor': null,
    'map-composition': null,
  };
}

export function isValidOopOption(itemId, optionId) {
  if (optionId === null) return true;
  const set = VALID_OOP_OPT.get(itemId);
  return Boolean(set && set.has(optionId));
}

export function validateOopMapping(answers) {
  const a = answers || {};
  const missing = OOP_MAPPING_ITEMS.filter((it) => !a[it.id]);
  if (missing.length > 0) {
    return {
      valid: false,
      correctCount: 0,
      totalCount: OOP_MAPPING_ITEMS.length,
      wrongIds: [],
      message: `Masih ada ${missing.length} pemetaan OOP yang belum dipilih. Tinjau diagram 3 class di panggung lalu lengkapi semua pilihan.`,
    };
  }

  const wrong = OOP_MAPPING_ITEMS.filter((it) => a[it.id] !== it.expected);
  const correctCount = OOP_MAPPING_ITEMS.length - wrong.length;
  const valid = wrong.length === 0;

  return {
    valid,
    correctCount,
    totalCount: OOP_MAPPING_ITEMS.length,
    wrongIds: wrong.map((w) => w.id),
    message: valid
      ? `Pemetaan OOP terverifikasi (${correctCount}/${OOP_MAPPING_ITEMS.length}). Kamu siap menulis 3 class nyata di Coding Station (S16)!`
      : `${correctCount}/${OOP_MAPPING_ITEMS.length} tepat. Periksa kembali perbedaan Class, Object, Property, Method, Constructor, dan Komposisi pada diagram 3 perangkat di kiri.`,
  };
}
