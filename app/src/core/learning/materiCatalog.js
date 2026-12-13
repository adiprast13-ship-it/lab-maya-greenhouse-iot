/**
 * CP05-R1 Visual Learning Deck Catalog (S02-M1..S02-M6).
 * Covers all 16 core curriculum topics (GHS-SUP-005 §6–§7) BEFORE practical missions S03–S13.
 * Pure safe-DOM SVG rendering via createElementNS (zero markup injection).
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

export const MATERI_PAGE_COUNT = 6;

export const MATERI_PAGES = Object.freeze([
  {
    page: 1,
    subsceneId: 'S02-M1',
    cueId: 'DUB-S02-M1',
    missionTag: 'MODUL 1/6 • KONTEKS & MASALAH',
    title: 'Smart Greenhouse & Masalah Pertanian Konvensional',
    topics: ['Pengantar Smart Greenhouse', 'Permasalahan Pertanian Konvensional'],
    bullets: [
      'Greenhouse melon sekolah dimulai dari State 0 (Konvensional): seluruh penyiraman masih bergantung pada sakelar manual petugas.',
      'Tanpa pemantauan otomatis, keterlambatan menyiram membuat media terlalu kering, sedangkan lupa mematikan pompa memboroskan air.',
      'Smart Greenhouse IoT dibangun bertahap sebagai solusi nyata: dari observasi manual hingga sistem otomatis yang andal.',
    ],
    takeaway: 'Teknologi IoT hadir untuk memecahkan masalah nyata di greenhouse, bukan sekadar memasang alat canggih.',
    diagramLabel: 'Diagram perbandingan Greenhouse Konvensional State 0 dan transformasi menuju Smart Greenhouse IoT.',
  },
  {
    page: 2,
    subsceneId: 'S02-M2',
    cueId: 'DUB-S02-M2',
    missionTag: 'MODUL 2/6 • DASAR SISTEM',
    title: 'Kelembapan Media Tanam & Konsep Input–Process–Output',
    topics: ['Kelembapan Tanah & Pengairan', 'Input–Process–Output (IPO)'],
    bullets: [
      'Media tanam melon memiliki tiga zona kondisi: Kering (<35%), Lembap Ideal (35%–65%), dan Terlalu Basah (>65%).',
      'Sistem kendali selalu bekerja dalam alur IPO: Input (sensor membaca kelembapan) → Process (mikrokontroler memutuskan) → Output (aktuator menyiram).',
      'Pada Misi 1 (State 0) belum ada angka digital; kamu melatih pengamatan visual sebelum memasang sensor pada Misi 2.',
    ],
    takeaway: 'Setiap komponen IoT harus jelas perannya sebagai Input, Process, atau Output.',
    diagramLabel: 'Diagram alur Input-Process-Output untuk penyiraman Bed A lengkap dengan rentang kelembapan media.',
  },
  {
    page: 3,
    subsceneId: 'S02-M3',
    cueId: 'DUB-S02-M3',
    missionTag: 'MODUL 3/6 • PERANGKAT KERAS',
    title: 'Sensor Kapasitif, ESP32, Driver MOSFET & Aktuator Pompa',
    topics: ['Sensor & Aktuator', 'Mikrokontroler ESP32'],
    bullets: [
      'Sensor Kelembapan Kapasitif mengukur media di zona akar Bed A lalu mengirim sinyal analog ke pin ADC1 GPIO34 ESP32.',
      'ESP32 berperan sebagai pusat pemroses dengan pin sinyal logika 3,3V (GPIO26) dan dukungan komunikasi jaringan.',
      'Pompa air DC 12V wajib dikendalikan melalui Driver MOSFET + Dioda Flyback + Common GND—dilarang dihubungkan langsung ke pin GPIO!',
    ],
    takeaway: 'Pin GPIO ESP32 hanya mengeluarkan sinyal kendali kecil; Driver MOSFET adalah perantara aman menuju daya 12V pompa.',
    diagramLabel: 'Skema blok perangkat keras: Sensor Kapasitif ke GPIO34 ESP32, GPIO26 ke Driver MOSFET 12V, lalu ke Pompa Air DC.',
  },
  {
    page: 4,
    subsceneId: 'S02-M4',
    cueId: 'DUB-S02-M4',
    missionTag: 'MODUL 4/6 • KOMUNIKASI IoT',
    title: 'Dasar Jaringan, MQTT Publish/Subscribe & Dashboard',
    topics: ['Dasar Jaringan', 'Protokol MQTT', 'Dashboard Monitoring'],
    bullets: [
      'ESP32 terhubung ke jaringan lokal virtual Greenhouse-Lab dan mengirim data JSON tiap 2 detik ke broker mqtt://lab-broker.',
      'MQTT memakai pola Publish/Subscribe berbasis topik (greenhouse/bed-a/telemetry): jika topik tidak cocok, pesan tidak diterima subscriber.',
      'Dashboard dimulai kosong—siswa menyusun 4 widget dan berlangganan topik broker agar seluruh angka berasal dari telemetri nyata.',
    ],
    takeaway: 'Broker MQTT memisahkan pengirim (perangkat) dan penerima (dashboard) sehingga data dapat dipantau rapi secara berkala.',
    diagramLabel: 'Topologi komunikasi MQTT virtual: ESP32 Publisher mengirim JSON tiap 2 detik ke Broker lalu ke Dashboard Subscriber.',
  },
  {
    page: 5,
    subsceneId: 'S02-M5',
    cueId: 'DUB-S02-M5',
    missionTag: 'MODUL 5/6 • PRATINJAU OTOMATISASI',
    title: 'Algoritma, Histeresis & Pemrograman Berorientasi Objek',
    topics: ['Algoritma', 'Histeresis', 'Object-Oriented Programming', 'Otomatisasi'],
    bullets: [
      'Histeresis menjaga pompa tidak hidup-mati cepat di satu titik: pompa ON saat kelembapan <35%, bertahan pada 35%–45%, dan OFF saat >45%.',
      'Konsep OOP memodelkan perangkat fisik menjadi class terstruktur: SoilSensor, WaterPump, dan IrrigationController.',
      'Materi ini menjadi bekal Misi 4 (CP06, dibuka setelah Misi 1–3 selesai dan disetujui) untuk menyusun flowchart dan menulis kode otomatis.',
    ],
    takeaway: 'Histeresis menstabilkan aktuator, sementara OOP membuat program kendali rapi dan mudah dipakai ulang.',
    diagramLabel: 'Grafik pita histeresis 35-45 persen dan diagram relasi tiga class OOP: SoilSensor, WaterPump, IrrigationController.',
  },
  {
    page: 6,
    subsceneId: 'S02-M6',
    cueId: 'DUB-S02-M6',
    missionTag: 'MODUL 6/6 • KEANDALAN & BRIEFING TUGAS',
    title: 'Debugging, Fail-Safe, Skalabilitas & Penugasan Misi 1',
    topics: ['Debugging', 'Fail-Safe', 'Skalabilitas Sistem'],
    bullets: [
      'Sistem andal tidak cukup berjalan saat normal: data telemetri >6 detik ditandai basi (stale) dan timeout sensor 10 detik memicu fail-safe pompa OFF.',
      'Struktur OOP + topik MQTT unik memungkinkan ekspansi skalabel dari Bed A ke Bed B tanpa menulis ulang program dari nol.',
      'Briefing Petugas Greenhouse: “Mulailah dari State 0 Konvensional di Misi 1—masuk lewat pintu, uji penyiraman manual, lalu buktikan kelemahannya!”',
    ],
    takeaway: 'Seluruh 6 modul materi tuntas! Sekarang klik Terima Tugas untuk memasuki greenhouse State 0 dan memulai Misi 1.',
    diagramLabel: 'Peta keandalan sistem fail-safe, alur debugging, ekspansi Bed A ke Bed B, dan perjalanan Misi 1 sampai Misi 6.',
  },
]);

function svgEl(tag, attrs = {}, text = null) {
  const node = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
  if (text !== null) node.textContent = String(text);
  return node;
}

function addBox(svg, { x, y, w, h, fill, stroke, rx = 10 }) {
  svg.appendChild(
    svgEl('rect', {
      x,
      y,
      width: w,
      height: h,
      rx,
      fill,
      stroke,
      'stroke-width': 2,
    })
  );
}

function addText(svg, x, y, text, { size = 13, fill = '#f7fafa', weight = '700', anchor = 'middle' } = {}) {
  svg.appendChild(
    svgEl(
      'text',
      {
        x,
        y,
        fill,
        'font-size': size,
        'font-weight': weight,
        'text-anchor': anchor,
        'font-family': 'system-ui, -apple-system, sans-serif',
      },
      text
    )
  );
}

function addArrow(svg, x1, y1, x2, y2, color = '#6ee7b7') {
  svg.appendChild(
    svgEl('line', {
      x1,
      y1,
      x2,
      y2,
      stroke: color,
      'stroke-width': 2.5,
      'stroke-linecap': 'round',
    })
  );
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = 8;
  const p1x = x2 - head * Math.cos(angle - Math.PI / 6);
  const p1y = y2 - head * Math.sin(angle - Math.PI / 6);
  const p2x = x2 - head * Math.cos(angle + Math.PI / 6);
  const p2y = y2 - head * Math.sin(angle + Math.PI / 6);
  svg.appendChild(
    svgEl('polygon', {
      points: `${x2},${y2} ${p1x.toFixed(1)},${p1y.toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)}`,
      fill: color,
    })
  );
}

/**
 * Renders a crisp vector educational diagram for S02-M1..S02-M6 using pure DOM SVG nodes.
 */
export function renderMateriDiagramSvg(container, pageNum) {
  if (!container) return;
  const meta = MATERI_PAGES.find((p) => p.page === pageNum) || MATERI_PAGES[0];
  container.replaceChildren();

  const svg = svgEl('svg', {
    viewBox: '0 0 560 270',
    class: 'materi-diagram-svg',
    role: 'img',
    'aria-label': meta.diagramLabel,
  });

  // Clean subtle engineering backdrop grid
  addBox(svg, { x: 4, y: 4, w: 552, h: 262, fill: '#0b1714', stroke: '#2c4c44', rx: 12 });

  if (pageNum === 1) {
    // State 0 Manual vs Smart Farming Progression
    addBox(svg, { x: 24, y: 26, w: 230, h: 170, fill: '#1a2420', stroke: '#f59e0b', rx: 12 });
    addText(svg, 139, 50, 'STATE 0 • MANUAL', { size: 13, fill: '#fde68a' });
    addText(svg, 139, 70, 'Petugas Cek & Tekan Sakelar', { size: 11, fill: '#d2e4db', weight: '600' });
    // Greenhouse outline inside left card
    svg.appendChild(svgEl('path', { d: 'M74 134 L139 92 L204 134 L204 176 L74 176 Z', fill: '#142622', stroke: '#94a3b8', 'stroke-width': 2 }));
    svg.appendChild(svgEl('rect', { x: 94, y: 152, width: 90, height: 18, rx: 4, fill: '#92400e' }));
    addText(svg, 139, 165, 'Bed A (Kering / Banjir)', { size: 10, fill: '#fef3c7', weight: '600' });
    addText(svg, 139, 224, 'Risiko: Lupa Siram • Lupa Matikan', { size: 11, fill: '#fca5a5', weight: '700' });

    addArrow(svg, 260, 112, 300, 112, '#6ee7b7');
    addText(svg, 280, 98, '6 Misi', { size: 11, fill: '#6ee7b7' });

    addBox(svg, { x: 306, y: 26, w: 230, h: 170, fill: '#102923', stroke: '#34d399', rx: 12 });
    addText(svg, 421, 50, 'STATE 1–5 • SMART IoT', { size: 13, fill: '#6ee7b7' });
    addText(svg, 421, 70, 'Sensor + ESP32 + MQTT + OOP', { size: 11, fill: '#d2e4db', weight: '600' });
    svg.appendChild(svgEl('path', { d: 'M356 134 L421 92 L486 134 L486 176 L356 176 Z', fill: '#12382e', stroke: '#6ee7b7', 'stroke-width': 2 }));
    svg.appendChild(svgEl('rect', { x: 376, y: 152, width: 90, height: 18, rx: 4, fill: '#15803d' }));
    addText(svg, 421, 165, 'Bed A (Terjaga Ideal)', { size: 10, fill: '#dcfce7', weight: '600' });
    svg.appendChild(svgEl('circle', { cx: 468, cy: 112, r: 9, fill: '#1d6fa5', stroke: '#7dd3fc', 'stroke-width': 2 }));
    addText(svg, 468, 116, 'IoT', { size: 8, fill: '#ffffff' });
    addText(svg, 421, 224, 'Terukur • Terpantau • Otomatis & Aman', { size: 11, fill: '#6ee7b7', weight: '700' });

    // Bottom progress strip
    addText(svg, 280, 250, 'Alur Proyek: M1 Manual → M2 Hardware → M3 MQTT → M4 OOP → M5 Debug → M6 Evaluasi', {
      size: 10.5,
      fill: '#94a3b8',
      weight: '600',
    });
  } else if (pageNum === 2) {
    // IPO Architecture + Moisture Bands
    addBox(svg, { x: 24, y: 32, w: 148, h: 92, fill: '#122c38', stroke: '#38bdf8', rx: 12 });
    addText(svg, 98, 56, '1. INPUT', { size: 13, fill: '#7dd3fc' });
    addText(svg, 98, 78, 'Sensor Kelembapan', { size: 12, fill: '#f7fafa' });
    addText(svg, 98, 98, 'Membaca kadar air', { size: 10.5, fill: '#cbd5e1', weight: '500' });
    addText(svg, 98, 113, 'zona akar Bed A', { size: 10.5, fill: '#cbd5e1', weight: '500' });

    addArrow(svg, 176, 78, 202, 78, '#7dd3fc');

    addBox(svg, { x: 206, y: 32, w: 148, h: 92, fill: '#142e28', stroke: '#34d399', rx: 12 });
    addText(svg, 280, 56, '2. PROCESS', { size: 13, fill: '#6ee7b7' });
    addText(svg, 280, 78, 'ESP32 Controller', { size: 12, fill: '#f7fafa' });
    addText(svg, 280, 98, 'Bandingkan nilai vs', { size: 10.5, fill: '#cbd5e1', weight: '500' });
    addText(svg, 280, 113, 'ambang & aturan logika', { size: 10.5, fill: '#cbd5e1', weight: '500' });

    addArrow(svg, 358, 78, 384, 78, '#6ee7b7');

    addBox(svg, { x: 388, y: 32, w: 148, h: 92, fill: '#2c1f14', stroke: '#fbbf24', rx: 12 });
    addText(svg, 462, 56, '3. OUTPUT', { size: 13, fill: '#fde68a' });
    addText(svg, 462, 78, 'MOSFET + Pompa DC', { size: 12, fill: '#f7fafa' });
    addText(svg, 462, 98, 'Alirkan air tangki', { size: 10.5, fill: '#cbd5e1', weight: '500' });
    addText(svg, 462, 113, 'melalui selang Bed A', { size: 10.5, fill: '#cbd5e1', weight: '500' });

    // Moisture scale bar
    addText(svg, 280, 162, 'RENTANG KELEMBAPAN MEDIA TANAM BED A', { size: 11.5, fill: '#d2e4db' });
    addBox(svg, { x: 36, y: 174, w: 158, h: 42, fill: '#78350f', stroke: '#fbbf24', rx: 8 });
    addText(svg, 115, 193, 'KERING (< 35%)', { size: 11.5, fill: '#fef3c7' });
    addText(svg, 115, 208, 'Perlu Penyiraman', { size: 10, fill: '#fde68a', weight: '500' });

    addBox(svg, { x: 202, y: 174, w: 156, h: 42, fill: '#14532d', stroke: '#4ade80', rx: 8 });
    addText(svg, 280, 193, 'IDEAL (35% – 65%)', { size: 11.5, fill: '#dcfce7' });
    addText(svg, 280, 208, 'Media Optimal Melon', { size: 10, fill: '#86efac', weight: '500' });

    addBox(svg, { x: 366, y: 174, w: 158, h: 42, fill: '#1e3a8a', stroke: '#60a5fa', rx: 8 });
    addText(svg, 445, 193, 'TERLALU BASAH (> 65%)', { size: 11, fill: '#dbeafe' });
    addText(svg, 445, 208, 'Risiko Jenuh & Boros Air', { size: 10, fill: '#93c5fd', weight: '500' });

    addText(svg, 280, 246, 'Feedback Loop: Air dari Output mengubah media Bed A → dibaca kembali oleh Input.', {
      size: 10.5,
      fill: '#94a3b8',
      weight: '600',
    });
  } else if (pageNum === 3) {
    // Hardware Wiring Safety Block Diagram
    addBox(svg, { x: 20, y: 40, w: 116, h: 100, fill: '#132a24', stroke: '#38bdf8', rx: 10 });
    addText(svg, 78, 66, 'Sensor', { size: 12.5, fill: '#7dd3fc' });
    addText(svg, 78, 84, 'Kapasitif', { size: 12.5, fill: '#f7fafa' });
    addText(svg, 78, 108, '3.3V • GND', { size: 10, fill: '#cbd5e1', weight: '600' });
    addText(svg, 78, 124, 'AOUT Analog', { size: 10, fill: '#7dd3fc', weight: '700' });

    addArrow(svg, 138, 90, 166, 90, '#38bdf8');
    addText(svg, 152, 78, 'GPIO34', { size: 9.5, fill: '#7dd3fc' });

    addBox(svg, { x: 170, y: 32, w: 126, h: 116, fill: '#102433', stroke: '#60a5fa', rx: 10 });
    addText(svg, 233, 58, 'ESP32 DevKit', { size: 13, fill: '#93c5fd' });
    addText(svg, 233, 78, 'ADC1: GPIO34', { size: 10.5, fill: '#e2e8f0', weight: '600' });
    addText(svg, 233, 96, 'OUT: GPIO26', { size: 10.5, fill: '#fde68a', weight: '700' });
    addText(svg, 233, 114, 'VIN 5V • 3V3', { size: 10, fill: '#cbd5e1', weight: '500' });
    addText(svg, 233, 132, 'Wi-Fi / MQTT', { size: 10, fill: '#6ee7b7', weight: '700' });

    addArrow(svg, 298, 90, 326, 90, '#fbbf24');
    addText(svg, 312, 78, 'GPIO26', { size: 9.5, fill: '#fde68a' });

    addBox(svg, { x: 330, y: 40, w: 104, h: 100, fill: '#2c2212', stroke: '#f59e0b', rx: 10 });
    addText(svg, 382, 66, 'Driver', { size: 12, fill: '#fde68a' });
    addText(svg, 382, 84, 'MOSFET', { size: 12.5, fill: '#ffffff' });
    addText(svg, 382, 106, '+ Flyback', { size: 10, fill: '#fcd34d', weight: '600' });
    addText(svg, 382, 124, 'Isolasi 12V', { size: 10, fill: '#e2e8f0', weight: '600' });

    addArrow(svg, 436, 90, 456, 90, '#34d399');

    addBox(svg, { x: 460, y: 48, w: 82, h: 84, fill: '#123124', stroke: '#34d399', rx: 10 });
    addText(svg, 501, 78, 'Pompa', { size: 12, fill: '#6ee7b7' });
    addText(svg, 501, 96, 'Air DC', { size: 12, fill: '#ffffff' });
    addText(svg, 501, 116, '12V', { size: 11, fill: '#a7f3d0' });

    // PSU + Common GND bus
    addBox(svg, { x: 52, y: 172, w: 456, h: 42, fill: '#1e293b', stroke: '#94a3b8', rx: 8 });
    addText(svg, 280, 191, 'Power Supply 12V / 5V + COMMON GND WAJIB', { size: 11.5, fill: '#f8fafc' });
    addText(svg, 280, 206, 'Rel 5V → ESP32 VIN  |  Rel 12V → Driver MOSFET  |  GND Terhubung Bersama', {
      size: 9.8,
      fill: '#cbd5e1',
      weight: '500',
    });

    // Safety warning bar
    addBox(svg, { x: 52, y: 224, w: 456, h: 30, fill: 'rgba(185, 28, 46, 0.25)', stroke: '#f87171', rx: 8 });
    addText(svg, 280, 243, '⚠ DILARANG menghubungkan Pompa 12V langsung ke pin GPIO ESP32!', {
      size: 11,
      fill: '#fecaca',
    });
  } else if (pageNum === 4) {
    // MQTT Pub/Sub Topology
    addBox(svg, { x: 22, y: 36, w: 148, h: 118, fill: '#102a24', stroke: '#34d399', rx: 12 });
    addText(svg, 96, 60, 'PUBLISHER', { size: 11.5, fill: '#6ee7b7' });
    addText(svg, 96, 80, 'ESP32 (bed-a)', { size: 12.5, fill: '#ffffff' });
    addText(svg, 96, 102, 'Wi-Fi: Greenhouse-Lab', { size: 9.8, fill: '#d2e4db', weight: '600' });
    addText(svg, 96, 120, 'Kirim JSON tiap 2 detik', { size: 9.8, fill: '#fde68a', weight: '600' });
    addText(svg, 96, 138, 'seq: 1, 2, 3, ...', { size: 9.5, fill: '#94a3b8', weight: '600' });

    addArrow(svg, 174, 94, 206, 94, '#6ee7b7');
    addText(svg, 190, 80, 'PUB', { size: 10, fill: '#6ee7b7' });

    addBox(svg, { x: 210, y: 28, w: 140, h: 134, fill: '#12293a', stroke: '#38bdf8', rx: 12 });
    addText(svg, 280, 52, 'BROKER VIRTUAL', { size: 11.5, fill: '#7dd3fc' });
    addText(svg, 280, 74, 'mqtt://lab-broker', { size: 11.5, fill: '#ffffff' });
    addBox(svg, { x: 222, y: 88, w: 116, h: 42, fill: '#0b1714', stroke: '#38bdf8', rx: 6 });
    addText(svg, 280, 105, 'Topik Kanonis:', { size: 9.5, fill: '#94a3b8', weight: '600' });
    addText(svg, 280, 120, 'greenhouse/bed-a/', { size: 9.2, fill: '#6ee7b7' });
    addText(svg, 280, 149, 'Cocokkan topik exact', { size: 9.5, fill: '#cbd5e1', weight: '500' });

    addArrow(svg, 354, 94, 386, 94, '#38bdf8');
    addText(svg, 370, 80, 'SUB', { size: 10, fill: '#7dd3fc' });

    addBox(svg, { x: 390, y: 36, w: 148, h: 118, fill: '#172536', stroke: '#a78bfa', rx: 12 });
    addText(svg, 464, 60, 'SUBSCRIBER', { size: 11.5, fill: '#c4b5fd' });
    addText(svg, 464, 80, 'Dashboard Siswa', { size: 12.5, fill: '#ffffff' });
    addText(svg, 464, 102, 'Mulai 0/4 Widget Kosong', { size: 9.8, fill: '#e2e8f0', weight: '600' });
    addText(svg, 464, 120, 'Data HANYA dari Broker', { size: 9.8, fill: '#6ee7b7', weight: '700' });
    addText(svg, 464, 138, '4 Widget Pemantauan', { size: 9.5, fill: '#cbd5e1', weight: '500' });

    // Topic mismatch callout
    addBox(svg, { x: 32, y: 184, w: 496, h: 62, fill: '#1a221d', stroke: '#fbbf24', rx: 10 });
    addText(svg, 280, 206, 'Aturan Topik MQTT: greenhouse/bed-a/telemetry  ≠  greenhouse/bed-b/telemetry', {
      size: 11,
      fill: '#fde68a',
    });
    addText(svg, 280, 226, 'Saat topik salah, broker tetap CONNECTED tetapi subscriber menerima 0 pesan (diuji di Misi 3).', {
      size: 10.2,
      fill: '#d2e4db',
      weight: '500',
    });
  } else if (pageNum === 5) {
    // Hysteresis Chart + 3-Class OOP Diagram
    // Left half: Hysteresis
    addBox(svg, { x: 20, y: 24, w: 256, h: 218, fill: '#11221e', stroke: '#34d399', rx: 10 });
    addText(svg, 148, 46, 'HISTERESIS KENDALI POMPA', { size: 11.5, fill: '#6ee7b7' });
    // Axes
    svg.appendChild(svgEl('line', { x1: 44, y1: 188, x2: 252, y2: 188, stroke: '#94a3b8', 'stroke-width': 1.5 }));
    svg.appendChild(svgEl('line', { x1: 44, y1: 64, x2: 44, y2: 188, stroke: '#94a3b8', 'stroke-width': 1.5 }));
    // Hysteresis deadband shading (35% - 45%)
    svg.appendChild(svgEl('rect', { x: 45, y: 106, width: 206, height: 34, fill: 'rgba(251, 191, 36, 0.18)' }));
    svg.appendChild(svgEl('line', { x1: 44, y1: 106, x2: 252, y2: 106, stroke: '#60a5fa', 'stroke-dasharray': '4,3', 'stroke-width': 1.5 }));
    svg.appendChild(svgEl('line', { x1: 44, y1: 140, x2: 252, y2: 140, stroke: '#f87171', 'stroke-dasharray': '4,3', 'stroke-width': 1.5 }));
    addText(svg, 38, 110, '45%', { size: 9, fill: '#93c5fd', anchor: 'end' });
    addText(svg, 38, 144, '35%', { size: 9, fill: '#fca5a5', anchor: 'end' });
    // Moisture curve going down -> ON -> up -> OFF
    svg.appendChild(
      svgEl('path', {
        d: 'M52 122 L92 158 L142 158 L178 92 L226 92 L248 124',
        fill: 'none',
        stroke: '#6ee7b7',
        'stroke-width': 2.6,
      })
    );
    addText(svg, 118, 174, 'Pompa ON (<35%)', { size: 9.5, fill: '#fca5a5' });
    addText(svg, 148, 126, 'Pita Tahan (35–45%)', { size: 9.5, fill: '#fde68a' });
    addText(svg, 200, 82, 'Pompa OFF (>45%)', { size: 9.5, fill: '#93c5fd' });
    addText(svg, 148, 224, 'Mencegah pompa ON/OFF berulang cepat', { size: 10, fill: '#cbd5e1', weight: '500' });

    // Right half: OOP 3-Class Diagram
    addBox(svg, { x: 288, y: 24, w: 252, h: 218, fill: '#122230', stroke: '#38bdf8', rx: 10 });
    addText(svg, 414, 46, 'ARSITEKTUR OOP (MISI 4)', { size: 11.5, fill: '#7dd3fc' });

    addBox(svg, { x: 302, y: 60, w: 106, h: 66, fill: '#0b1714', stroke: '#38bdf8', rx: 8 });
    addText(svg, 355, 78, 'SoilSensor', { size: 10.5, fill: '#7dd3fc' });
    addText(svg, 355, 96, '+ readMoisture()', { size: 9, fill: '#e2e8f0', weight: '500' });
    addText(svg, 355, 112, '+ isValid()', { size: 9, fill: '#e2e8f0', weight: '500' });

    addBox(svg, { x: 422, y: 60, w: 106, h: 66, fill: '#0b1714', stroke: '#fbbf24', rx: 8 });
    addText(svg, 475, 78, 'WaterPump', { size: 10.5, fill: '#fde68a' });
    addText(svg, 475, 96, '+ turnOn()', { size: 9, fill: '#e2e8f0', weight: '500' });
    addText(svg, 475, 112, '+ turnOff()', { size: 9, fill: '#e2e8f0', weight: '500' });

    addArrow(svg, 355, 128, 390, 152, '#7dd3fc');
    addArrow(svg, 475, 128, 438, 152, '#fbbf24');

    addBox(svg, { x: 318, y: 154, w: 192, h: 60, fill: '#112d25', stroke: '#34d399', rx: 8 });
    addText(svg, 414, 174, 'IrrigationController', { size: 11, fill: '#6ee7b7' });
    addText(svg, 414, 192, '+ evaluate(low, high)', { size: 9.5, fill: '#f7fafa', weight: '600' });
    addText(svg, 414, 206, 'Dipakai ulang untuk Bed A & Bed B', { size: 8.8, fill: '#cbd5e1', weight: '500' });

    addText(svg, 280, 258, 'Pratinjau Konsep: Praktik coding & runtime otomatis dibuka pada CP06 setelah Misi 1–3 lulus.', {
      size: 10,
      fill: '#94a3b8',
      weight: '600',
    });
  } else {
    // Page 6: Reliability, Fail-Safe, Scalability & Mission 1 Launch
    addBox(svg, { x: 22, y: 26, w: 162, h: 122, fill: '#2a1a1d', stroke: '#f87171', rx: 10 });
    addText(svg, 103, 50, 'FAIL-SAFE & DEBUG', { size: 11.5, fill: '#fca5a5' });
    addText(svg, 103, 74, 'Jaringan Putus (>6 dtk)', { size: 10.5, fill: '#f8fafc' });
    addText(svg, 103, 90, '→ Data ditandai STALE', { size: 9.8, fill: '#fde68a', weight: '600' });
    addText(svg, 103, 114, 'Sensor Timeout (10 dtk)', { size: 10.5, fill: '#f8fafc' });
    addText(svg, 103, 130, '→ Pompa Aman OFF', { size: 9.8, fill: '#6ee7b7', weight: '700' });

    addBox(svg, { x: 198, y: 26, w: 164, h: 122, fill: '#122c38', stroke: '#38bdf8', rx: 10 });
    addText(svg, 280, 50, 'SKALABILITAS OOP', { size: 11.5, fill: '#7dd3fc' });
    addBox(svg, { x: 214, y: 64, w: 60, h: 42, fill: '#14532d', stroke: '#4ade80', rx: 6 });
    addText(svg, 244, 88, 'Bed A', { size: 11, fill: '#ffffff' });
    addBox(svg, { x: 286, y: 64, w: 60, h: 42, fill: '#1e3a5f', stroke: '#60a5fa', rx: 6 });
    addText(svg, 316, 88, 'Bed B', { size: 11, fill: '#ffffff' });
    addText(svg, 280, 128, '1 Class → Banyak Zona', { size: 10, fill: '#e2e8f0', weight: '600' });

    addBox(svg, { x: 376, y: 26, w: 162, h: 122, fill: '#113026', stroke: '#34d399', rx: 10 });
    addText(svg, 457, 50, 'LANGKAH PERTAMA', { size: 11.5, fill: '#6ee7b7' });
    addText(svg, 457, 74, 'Misi 1 (S03–S05)', { size: 12, fill: '#ffffff' });
    addText(svg, 457, 96, '1. Masuk Pintu State 0', { size: 10, fill: '#d2e4db', weight: '600' });
    addText(svg, 457, 114, '2. Uji Pompa Manual', { size: 10, fill: '#d2e4db', weight: '600' });
    addText(svg, 457, 132, '3. Susun Laporan Masalah', { size: 10, fill: '#d2e4db', weight: '600' });

    // Mission progression bar
    const steps = ['M1 Manual', 'M2 Hardware', 'M3 MQTT', 'M4 OOP', 'M5 Debug', 'M6 Evaluasi'];
    steps.forEach((label, idx) => {
      const bx = 24 + idx * 86;
      const isCurrent = idx === 0;
      addBox(svg, {
        x: bx,
        y: 174,
        w: 78,
        h: 44,
        fill: isCurrent ? '#1d6fa5' : '#142622',
        stroke: isCurrent ? '#7dd3fc' : '#3d5c54',
        rx: 8,
      });
      addText(svg, bx + 39, 194, label, { size: 9.8, fill: isCurrent ? '#ffffff' : '#cbd5e1' });
      addText(svg, bx + 39, 209, isCurrent ? 'MULAI SINI' : idx < 3 ? 'Aktif CP05' : 'Terkunci', {
        size: 8.2,
        fill: isCurrent ? '#fde68a' : '#94a3b8',
        weight: '600',
      });
    });

    addText(svg, 280, 246, 'Petugas Greenhouse siap menyambutmu di pintu masuk State 0!', {
      size: 11,
      fill: '#6ee7b7',
    });
  }

  container.appendChild(svg);
}
