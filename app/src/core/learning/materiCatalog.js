/**
 * CP05-R1 / GHS-SUP-006 Visual Learning Presentation Deck (MAT-01..MAT-18 / S02-M1..S02-M18).
 *
 * Design principles (Coffeepreneur + HACCP + Ruang Murid + Owner Visual Quality Standard):
 * - One core concept per visual slide (18 concise slides across 5 chapters).
 * - Every slide showcases real studio-rendered 3D PBR WebP assets of the actual physical items
 *   (greenhouse, melon vine, 3 soil states, manual switch, capacitive sensor, 12V pump, water tank,
 *   drip hose, ESP32 DevKit, Driver MOSFET, dual-rail PSU, IP65 control box, MQTT hub, State 5 greenhouse)
 *   paired with crisp safe-DOM SVG connectors & technical charts (ZERO innerHTML).
 * - Interactive mini-explorers on MAT-08 (ADC Calibration) & MAT-13 (Hysteresis).
 */

import { ITEM_ASSET_MAP } from '../../ui/componentIcons.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

export const MATERI_CHAPTERS = Object.freeze([
  { id: 'bab-1', shortLabel: '1. Pengairan', fullLabel: 'Bab 1 • Fondasi & Pengairan', pages: [1, 2, 3] },
  { id: 'bab-2', shortLabel: '2. Hardware', fullLabel: 'Bab 2 • Perangkat Keras IoT', pages: [4, 5, 6, 7, 8] },
  { id: 'bab-3', shortLabel: '3. IoT & MQTT', fullLabel: 'Bab 3 • Jaringan & MQTT', pages: [9, 10, 11] },
  { id: 'bab-4', shortLabel: '4. OOP & Logika', fullLabel: 'Bab 4 • Algoritma & OOP', pages: [12, 13, 14, 15, 16] },
  { id: 'bab-5', shortLabel: '5. Keandalan', fullLabel: 'Bab 5 • Fail-Safe & Tugas', pages: [17, 18] },
]);

export const MATERI_PAGE_COUNT = 18;

export const MATERI_PAGES = Object.freeze([
  {
    page: 1,
    matId: 'MAT-01',
    subsceneId: 'S02-M1',
    cueId: 'DUB-MAT-01',
    chapterId: 'bab-1',
    missionTag: 'MAT-01 • BAB 1: PENGENALAN SMART GREENHOUSE',
    title: 'Pengenalan Smart Greenhouse IoT',
    topics: ['Pengantar Smart Greenhouse', 'From Manual to Smart Farming'],
    bullets: [
      'Smart Greenhouse memanfaatkan sensor, mikrokontroler, jaringan, dan program untuk menjaga kondisi tumbuh tanaman secara terukur.',
      'Di Lab Maya ini kamu tidak memakai sistem jadi—kamu memulai dari greenhouse konvensional (State 0) lalu membangunnya hingga State 5.',
      'Setiap perangkat yang dipasang selalu menjawab masalah nyata yang kamu alami lebih dulu di lapangan.',
    ],
    example: 'Greenhouse melon sekolah (5,8 m × 8,4 m) awalnya hanya memiliki 2 bedeng, tangki air, selang drip, dan sakelar manual merah.',
    takeaway: 'Teknologi IoT dibangun bertahap sebagai solusi masalah nyata, bukan sekadar memasang gadget canggih.',
    diagramLabel: 'Transformasi visual Greenhouse Konvensional State 0 menjadi Smart Greenhouse IoT State 1 hingga 5.',
  },
  {
    page: 2,
    matId: 'MAT-02',
    subsceneId: 'S02-M2',
    cueId: 'DUB-MAT-02',
    chapterId: 'bab-1',
    missionTag: 'MAT-02 • BAB 1: PENGAIRAN KONVENSIONAL',
    title: 'Permasalahan Pengairan Konvensional',
    topics: ['Permasalahan Pertanian Konvensional'],
    bullets: [
      'Pada sistem manual, penyiraman bergantung sepenuhnya pada kehadiran petugas untuk mengecek media dan menekan sakelar.',
      'Jika petugas pergi berjam-jam, media cepat mengering sehingga tanaman melon stres kekurangan air.',
      'Sebaliknya, jika pompa lupa dimatikan, media menjadi terlalu basah/jenuh dan air tangki terbuang percuma.',
    ],
    example: 'Pada Misi 1 (S04), kamu akan menguji langsung skenario petugas pergi 4 jam dan pompa lupa mati 45 menit.',
    takeaway: 'Kelemahan utama sistem manual adalah ketiadaan pemantauan berkelanjutan dan ketiadaan penghentian otomatis.',
    diagramLabel: 'Visualisasi sakelar manual dan tiga kondisi nyata media tanam kering, ideal, dan terlalu basah.',
  },
  {
    page: 3,
    matId: 'MAT-03',
    subsceneId: 'S02-M3',
    cueId: 'DUB-MAT-03',
    chapterId: 'bab-1',
    missionTag: 'MAT-03 • BAB 1: ARSITEKTUR SISTEM',
    title: 'Input, Process, Output & Feedback Loop',
    topics: ['Input–Process–Output (IPO)', 'Feedback Loop'],
    bullets: [
      'Input: sensor membaca besaran fisik lingkungan (kadar air media tanam Bed A) menjadi sinyal listrik.',
      'Process: mikrokontroler (ESP32) membandingkan pembacaan terhadap aturan logika untuk mengambil keputusan.',
      'Output & Feedback: aktuator menyalakan pompa; air yang mengalir mengubah media tanam lalu dibaca kembali oleh sensor.',
    ],
    example: 'Air dari selang drip membasahi zona akar Bed A → nilai sensor naik → pengendali mengetahui kapan harus menghentikan pompa.',
    takeaway: 'Sistem otomatis membentuk lingkaran tertutup (feedback loop): perubahan hasil aksi selalu dibaca kembali oleh input.',
    diagramLabel: 'Rantai perangkat 3D Input Sensor Kapasitif, Process ESP32, Output Pompa DC 12V, dan Feedback Media Bed A.',
  },
  {
    page: 4,
    matId: 'MAT-04',
    subsceneId: 'S02-M4',
    cueId: 'DUB-MAT-04',
    chapterId: 'bab-2',
    missionTag: 'MAT-04 • BAB 2: SENSOR KELEMBAPAN',
    title: 'Sensor Kelembapan Media Tanam (Kapasitif)',
    topics: ['Kelembapan Tanah & Pengairan', 'Sensor & Aktuator'],
    bullets: [
      'Sensor kapasitif mengukur perubahan konstanta dielektrik media tanam tanpa elektroda terbuka sehingga lebih tahan korosi.',
      'Posisi pemasangan sangat menentukan: probe harus ditancapkan di zona akar Bed A, bukan di lantai lorong kering.',
      'Tiga zona kelembapan melon: Kering (<35%), Lembap Ideal (35%–65%), dan Terlalu Basah (>65%).',
    ],
    example: 'Jika sensor dipasang di lantai lorong, pembacaan selalu terbaca kering meskipun Bed A sudah tergenang air!',
    takeaway: 'Sensor hanya akurat jika jenisnya tepat dan diletakkan tepat pada zona yang ingin diukur.',
    diagramLabel: 'Studio 3D Sensor Kapasitif pada zona akar dan perbandingan tiga zona kelembapan media tanam.',
  },
  {
    page: 5,
    matId: 'MAT-05',
    subsceneId: 'S02-M5',
    cueId: 'DUB-MAT-05',
    chapterId: 'bab-2',
    missionTag: 'MAT-05 • BAB 2: AKTUATOR & POMPA',
    title: 'Aktuator, Pompa Air DC 12V & Jalur Distribusi',
    topics: ['Sensor & Aktuator'],
    bullets: [
      'Aktuator mengubah sinyal keputusan elektronik menjadi kerja fisik nyata—di greenhouse ini berupa Pompa Air DC 12V.',
      'Air mengalir hanya jika seluruh syarat terpenuhi: simulasi berjalan, pompa ON, tangki tidak kosong, dan selang terhubung ke Bed A.',
      'Isolasi zona penting: pompa & selang Bed A tidak boleh membasahi Bed B secara tidak sengaja.',
    ],
    example: 'Pada Misi 2 (S10), kamu memverifikasi bahwa saat pompa aktif, hanya media Bed A yang bertambah lembap sementara Bed B tetap stabil.',
    takeaway: 'Aliran air adalah akibat fisik dari rantai lengkap: tangki, pompa, daya, driver, dan jalur selang yang valid.',
    diagramLabel: 'Rantai hidraulik 3D: Tangki HDPE menuju Pompa Air DC 12V lalu Selang Drip Bed A.',
  },
  {
    page: 6,
    matId: 'MAT-06',
    subsceneId: 'S02-M6',
    cueId: 'DUB-MAT-06',
    chapterId: 'bab-2',
    missionTag: 'MAT-06 • BAB 2: PENGENDALI & DRIVER',
    title: 'Mikrokontroler ESP32 & Driver MOSFET',
    topics: ['Mikrokontroler ESP32', 'Isolasi Daya MOSFET'],
    bullets: [
      'ESP32 DevKit membaca sinyal analog sensor pada ADC1 (GPIO34), mengirim logika 3,3V via GPIO26, dan memiliki Wi-Fi bawaan.',
      'Pin GPIO ESP32 hanya sanggup arus kecil (~12–40 mA), sedangkan Pompa DC 12V butuh arus jauh lebih besar.',
      'Driver MOSFET + Dioda Flyback berfungsi sebagai sakelar elektronik aman yang mengisolasi daya 12V pompa dari pin 3,3V ESP32.',
    ],
    example: 'Menghubungkan pompa 12V langsung ke pin GPIO26 akan memicu peringatan bahaya arus berlebih di Wiring Station (S09).',
    takeaway: 'Aturan emas elektronika kendali: mikrokontroler mengirim sinyal logika, Driver MOSFET menangani beban daya.',
    diagramLabel: 'Visual 3D ESP32 DevKit mengirim sinyal 3.3V melalui Driver MOSFET dan Dioda Flyback menuju Pompa DC 12V.',
  },
  {
    page: 7,
    matId: 'MAT-07',
    subsceneId: 'S02-M7',
    cueId: 'DUB-MAT-07',
    chapterId: 'bab-2',
    missionTag: 'MAT-07 • BAB 2: INSTALASI & WIRING',
    title: 'Instalasi Perangkat & Topologi Wiring Aman',
    topics: ['Instalasi Perangkat', 'Common Ground'],
    bullets: [
      'Setiap perangkat ditempatkan pada zonanya: Sensor di akar Bed A, ESP32 + MOSFET + PSU di kotak panel IP65, Pompa & Selang di jalur Bed A.',
      'Topologi kabel memiliki 3 jalur utama: jalur daya (5V/12V/3V3), jalur sinyal (GPIO34 & GPIO26), dan jalur referensi Common GND.',
      'Tanpa Common GND yang menyatukan PSU, ESP32, Sensor, dan MOSFET, sinyal tegangan tidak memiliki titik acuan 0V yang sama.',
    ],
    example: 'Di S09 Wiring Station, rangkaian baru dinyatakan sah setelah seluruh 10 sambungan daya, sinyal, driver, dan Common GND benar.',
    takeaway: 'Common Ground menyamakan referensi tegangan seluruh modul agar sinyal sensor dan driver bekerja stabil.',
    diagramLabel: 'Kotak panel kontrol IP65 terpasang dan Power Supply Dual-Rail 12V/5V dengan Common Ground.',
  },
  {
    page: 8,
    matId: 'MAT-08',
    subsceneId: 'S02-M8',
    cueId: 'DUB-MAT-08',
    chapterId: 'bab-2',
    missionTag: 'MAT-08 • BAB 2: KALIBRASI PERANGKAT',
    title: 'Kalibrasi ADC Sensor ke Persentase Kelembapan',
    topics: ['Kalibrasi Sensor'],
    bullets: [
      'ESP32 membaca sensor analog sebagai bilangan mentah ADC 12-bit (0–4095), bukan langsung persen kelembapan.',
      'Pada sensor kapasitif, media kering menghasilkan ADC tinggi (mis. ~3100), sedangkan media basah menghasilkan ADC rendah (mis. ~1400).',
      'Kalibrasi memetakan titik referensi Kering dan Basah (selisih minimal ≥ 400 ADC) menjadi rentang 0%–100% yang bermakna.',
    ],
    example: 'Coba geser nilai ADC pada pratinjau interaktif di kiri untuk melihat bagaimana angka ADC mentah dikonversi menjadi %!',
    takeaway: 'Tanpa kalibrasi kering–basah yang valid, angka sensor hanyalah bilangan mentah yang belum dapat dipakai mengambil keputusan.',
    diagramLabel: 'Sensor kapasitif 3D dan kurva konversi linier dari ADC mentah menuju persentase kelembapan.',
    interactiveKind: 'calibration',
  },
  {
    page: 9,
    matId: 'MAT-09',
    subsceneId: 'S02-M9',
    cueId: 'DUB-MAT-09',
    chapterId: 'bab-3',
    missionTag: 'MAT-09 • BAB 3: JARINGAN & IoT',
    title: 'Konfigurasi Jaringan Lokal & Identitas Perangkat IoT',
    topics: ['Dasar Jaringan'],
    bullets: [
      'Setiap perangkat IoT memerlukan Device ID unik (mis. bed-a) agar data dari beberapa bedeng tidak saling tertukar.',
      'Perangkat terhubung ke jaringan lokal yang tepat (Greenhouse-Lab), bukan VLAN tamu terisolasi atau mode offline tanpa jaringan.',
      'Interval pengiriman telemetri ditetapkan berkala (2 detik simulasi) agar pemantauan responsif tanpa membanjiri broker.',
    ],
    example: 'Di Misi 3 (S11), memilih jaringan Guest-School akan gagal menjangkau broker mqtt://lab-broker.',
    takeaway: 'Konektivitas IoT menuntut identitas perangkat unik, segmen jaringan tepat, alamat broker benar, dan interval terukur.',
    diagramLabel: 'Node ESP32 bed-a terhubung melalui LAN lokal Greenhouse-Lab ke Virtual Broker internal.',
  },
  {
    page: 10,
    matId: 'MAT-10',
    subsceneId: 'S02-M10',
    cueId: 'DUB-MAT-10',
    chapterId: 'bab-3',
    missionTag: 'MAT-10 • BAB 3: PROTOKOL MQTT',
    title: 'Publish, Subscribe & Virtual MQTT Broker',
    topics: ['Protokol MQTT'],
    bullets: [
      'MQTT memakai arsitektur Publish/Subscribe: Publisher (ESP32) mengirim pesan JSON ke Broker berdasarkan nama topik.',
      'Subscriber (Monitor/Dashboard) hanya menerima pesan apabila nama topik yang dilanggani persis cocok dengan topik publish.',
      'Topik kanonis Bed A adalah greenhouse/bed-a/telemetry dengan 7 field JSON (device_id, moisture_index, pump, sensor_valid, sample_time_s, publish_time_s, sequence).',
    ],
    example: 'Jika monitor salah berlangganan ke greenhouse/bed-b/telemetry, broker tetap CONNECTED tetapi monitor menerima 0 pesan!',
    takeaway: 'Broker MQTT memisahkan pengirim dan penerima melalui pencocokan topik yang eksak.',
    diagramLabel: 'Visual 3D arsitektur Publish Subscribe MQTT dari ESP32 melalui Broker ke Dashboard beserta payload JSON.',
  },
  {
    page: 11,
    matId: 'MAT-11',
    subsceneId: 'S02-M11',
    cueId: 'DUB-MAT-11',
    chapterId: 'bab-3',
    missionTag: 'MAT-11 • BAB 3: DASHBOARD MONITORING',
    title: 'Dashboard Monitoring Berbasis Provenance Broker',
    topics: ['Dashboard Monitoring'],
    bullets: [
      'Dashboard pemantauan dimulai dari kanvas kosong—kamu menyusun sendiri 4 widget wajib: Kelembapan, Pompa, Koneksi, dan Waktu Kirim.',
      'Dashboard TIDAK membaca variabel engine simulasi secara langsung; seluruh nilai wajib berasal dari paket yang dikirim Virtual Broker.',
      'Pemisahan ini membuktikan peran nyata lapisan komunikasi: jika broker putus atau topik salah, dashboard berhenti menerima pembaruan.',
    ],
    example: 'Pada S13, setiap kartu widget menampilkan nomor envelope & sequence paket asli dari broker MQTT.',
    takeaway: 'Dashboard monitoring yang jujur hanya menampilkan data aktual yang benar-benar tiba melalui jalur komunikasi.',
    diagramLabel: 'Hub IoT MQTT 3D dan 4 widget monitoring dashboard yang diisi langsung dari amplop broker.',
  },
  {
    page: 12,
    matId: 'MAT-12',
    subsceneId: 'S02-M12',
    cueId: 'DUB-MAT-12',
    chapterId: 'bab-4',
    missionTag: 'MAT-12 • BAB 4: ALGORITMA OTOMATISASI',
    title: 'Algoritma & Flowchart Pengendali Otomatis',
    topics: ['Algoritma', 'Otomatisasi'],
    bullets: [
      'Algoritma mengubah pengetahuan agronomi menjadi langkah keputusan yang tegas dan dapat dieksekusi komputer.',
      'Alur dasar pengendali: Baca Kelembapan → Cek Validitas Sensor → Bandingkan Ambang → Tentukan Aksi Pompa (ON/OFF/Tahan).',
      'Flowchart membantu memverifikasi setiap cabang keputusan—termasuk nilai tepat pada batas ambang—sebelum menulis kode.',
    ],
    example: 'Di Misi 4 (CP06 — dibuka setelah Misi 1–3 disetujui), kamu menyusun flowchart interaktif dan mengujinya pada berbagai nilai input.',
    takeaway: 'Logika kendali harus diuji di tingkat algoritma sebelum diterjemahkan ke baris kode program.',
    diagramLabel: 'Perangkat ESP32 dan Pompa 3D terhubung ke flowchart keputusan otomatisasi irigasi.',
  },
  {
    page: 13,
    matId: 'MAT-13',
    subsceneId: 'S02-M13',
    cueId: 'DUB-MAT-13',
    chapterId: 'bab-4',
    missionTag: 'MAT-13 • BAB 4: HISTERESIS',
    title: 'Histeresis: Mencegah Pompa Hidup-Mati Berulang',
    topics: ['Histeresis'],
    bullets: [
      'Jika memakai satu ambang saja (mis. 40%), fluktuasi kecil 39%↔41% membuat pompa menyala-mati sangat cepat (chattering) dan cepat rusak.',
      'Histeresis menetapkan dua batas: Pompa ON saat kelembapan < 35%, dan baru OFF saat kelembapan > 45%.',
      'Di zona tengah (35%–45%), sistem mempertahankan status pompa sebelumnya (HOLD)—coba uji langsung lewat slider di kiri!',
    ],
    example: 'Pada kelembapan 40%, jika pompa sedang ON maka tetap menyiram hingga >45%; jika sedang OFF maka tetap mati hingga <35%.',
    takeaway: 'Histeresis memerlukan ingatan status sebelumnya agar aktuator bekerja tenang, hemat daya, dan awet.',
    diagramLabel: 'Grafik pita histeresis 35 hingga 45 persen lengkap dengan perangkat 3D dan simulator interaktif.',
    interactiveKind: 'hysteresis',
  },
  {
    page: 14,
    matId: 'MAT-14',
    subsceneId: 'S02-M14',
    cueId: 'DUB-MAT-14',
    chapterId: 'bab-4',
    missionTag: 'MAT-14 • BAB 4: CLASS & OBJECT',
    title: 'Object-Oriented Programming: Class & Object',
    topics: ['Object-Oriented Programming'],
    bullets: [
      'Class adalah cetak biru (blueprint) yang mendefinisikan struktur dan perilaku suatu jenis perangkat atau entitas.',
      'Object adalah wujud nyata (instance) yang dibuat dari class tersebut—misalnya sensorBedA dan pumpBedA.',
      'Dengan memetakan perangkat greenhouse ke objek kode, program mudah dipahami karena mencerminkan benda fisik sebenarnya.',
    ],
    example: 'Satu class SoilSensor dapat dipakai membuat objek sensorBedA (GPIO34) sekaligus sensorBedB tanpa menyalin seluruh kode.',
    takeaway: 'Class adalah cetak biru konsep; Object adalah perangkat virtual nyata yang bekerja di dalam program.',
    diagramLabel: 'Pemetaan visual perangkat 3D Sensor Kapasitif, Pompa DC, dan ESP32 ke Object OOP di kode.',
  },
  {
    page: 15,
    matId: 'MAT-15',
    subsceneId: 'S02-M15',
    cueId: 'DUB-MAT-15',
    chapterId: 'bab-4',
    missionTag: 'MAT-15 • BAB 4: ANATOMI CLASS',
    title: 'Property, Method & Constructor dalam Class',
    topics: ['Object-Oriented Programming'],
    bullets: [
      'Property (atribut) menyimpan keadaan internal objek—misalnya pin, lowThreshold, highThreshold, dan isOn.',
      'Constructor berjalan otomatis saat objek dibuat (new ...) untuk mengatur nilai awal konfigurasi setiap perangkat.',
      'Method adalah tindakan yang dapat dilakukan objek—seperti readMoisture(), turnOn(), turnOff(), dan evaluate().',
    ],
    example: 'new IrrigationController(sensorA, pumpA, 35, 45) menyiapkan satu pengendali lengkap untuk Bed A dalam satu baris.',
    takeaway: 'Constructor menginisialisasi objek, Property menyimpan statusnya, dan Method menjalankan perilakunya.',
    diagramLabel: 'Kotak kontrol 3D Bed A disandingkan dengan anatomi Constructor, Property, dan Method class.',
  },
  {
    page: 16,
    matId: 'MAT-16',
    subsceneId: 'S02-M16',
    cueId: 'DUB-MAT-16',
    chapterId: 'bab-4',
    missionTag: 'MAT-16 • BAB 4: PROGRAM OOP TERPADU',
    title: 'Komposisi Program OOP: Menghubungkan Tiga Class',
    topics: ['Object-Oriented Programming', 'Otomatisasi'],
    bullets: [
      'IrrigationController berkolaborasi dengan objek SoilSensor (untuk membaca data) dan WaterPump (untuk mengeksekusi aksi).',
      'Saat program dijalankan di Coding Station (Misi 4 / CP06), kode siswa diuji otomatis dengan Test Runner T01–T10 di sandbox terisolasi.',
      'Mode AUTO baru aktif jika seluruh uji lulus—perubahan logika kode siswa benar-benar mengubah perilaku pompa di greenhouse.',
    ],
    example: 'Di CP06, pengujian mencakup ambang acak tersembunyi dan perlindungan anti-infinite-loop agar kode benar-benar tangguh.',
    takeaway: 'Komposisi OOP memisahkan tanggung jawab tiap perangkat sehingga program mudah diuji, diperbaiki, dan dikembangkan.',
    diagramLabel: 'Komposisi 3D objek SoilSensor, WaterPump, dan ESP32 IrrigationController menuju Test Runner T01 sampai T10.',
  },
  {
    page: 17,
    matId: 'MAT-17',
    subsceneId: 'S02-M17',
    cueId: 'DUB-MAT-17',
    chapterId: 'bab-5',
    missionTag: 'MAT-17 • BAB 5: KEANDALAN & FAIL-SAFE',
    title: 'Fault, Debugging & Mekanisme Fail-Safe',
    topics: ['Debugging', 'Fail-Safe'],
    bullets: [
      'Sistem yang berjalan saat normal belum tentu andal—gangguan jaringan atau sensor gagal pasti bisa terjadi di lapangan.',
      'Kontrak keandalan: jika jaringan putus > 6 detik, dashboard menandai data STALE (basi); jika sensor timeout 10 detik, pompa wajib aman OFF.',
      'Alur debugging rekayasa yang benar: FAILED → DIAGNOSIS LOG → REVISION → RETEST → PASSED.',
    ],
    example: 'Data sensor tidak valid tidak boleh dianggap 0%—jika dianggap 0%, pompa bisa menyala terus dan membanjiri bedeng!',
    takeaway: 'Fail-safe memastikan saat perangkat gagal, sistem selalu jatuh ke kondisi paling aman (pompa OFF + alarm jelas).',
    diagramLabel: 'Visual 3D gangguan jaringan STALE 6 detik, fail-safe sensor timeout 10 detik, dan siklus debugging 5 langkah.',
  },
  {
    page: 18,
    matId: 'MAT-18',
    subsceneId: 'S02-M18',
    cueId: 'DUB-MAT-18',
    chapterId: 'bab-5',
    missionTag: 'MAT-18 • BAB 5: EVALUASI, SKALABILITAS & BRIEFING',
    title: 'Evaluasi Data, Skalabilitas Bed B & Penugasan Misi 1',
    topics: ['Skalabilitas Sistem', 'Evaluasi Berbasis Data'],
    bullets: [
      'Evaluasi membandingkan pengairan manual vs otomatis berdasarkan data aktualmu: penggunaan air, siklus pompa, dan kestabilan kelembapan.',
      'Berkat arsitektur OOP & topik MQTT unik, satu rancangan dapat diperluas dari Bed A ke Bed B tanpa menulis ulang program dari nol.',
      'Penugasan Dimulai: Klik Terima Tugas untuk masuk ke Greenhouse State 0 Konvensional—selesaikan Misi 1 (Manual), Misi 2 (Hardware), dan Misi 3 (IoT/MQTT)!',
    ],
    example: 'Setiap langkah praktikmu tercatat otomatis di Engineering Journal sebagai bukti penilaian autentik.',
    takeaway: 'Seluruh 18 materi pengantar tuntas! Sekarang saatnya praktik langsung membangun Smart Greenhouse dari State 0.',
    diagramLabel: 'Visual 3D Smart Greenhouse State 5 dengan Bed A dan Bed B skalabel serta peta 6 Misi.',
  },
]);

function domEl(tag, { className, text, attrs } = {}, children = []) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  if (text !== undefined) n.textContent = String(text);
  if (attrs) Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, String(v)));
  children.forEach((c) => {
    if (typeof c === 'string') n.appendChild(document.createTextNode(c));
    else if (c) n.appendChild(c);
  });
  return n;
}

function svgEl(tag, attrs = {}, text = null) {
  const node = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
  if (text !== null) node.textContent = String(text);
  return node;
}

function makeAnimatedArrowSvg(label = '', color = '#6ee7b7', vertical = false) {
  const svg = svgEl('svg', {
    viewBox: vertical ? '0 0 28 36' : '0 0 46 28',
    class: `studio-arrow-svg${vertical ? ' is-vert' : ''}`,
    'aria-hidden': 'true',
  });
  if (vertical) {
    svg.appendChild(svgEl('line', { x1: 14, y1: 2, x2: 14, y2: 26, stroke: color, 'stroke-width': 3, 'stroke-dasharray': '5 4', class: 'svg-flow-dash' }));
    svg.appendChild(svgEl('polygon', { points: '14,34 8,24 20,24', fill: color }));
  } else {
    svg.appendChild(svgEl('line', { x1: 2, y1: 14, x2: 34, y2: 14, stroke: color, 'stroke-width': 3, 'stroke-dasharray': '6 4', class: 'svg-flow-dash' }));
    svg.appendChild(svgEl('polygon', { points: '44,14 33,8 33,20', fill: color }));
    if (label) {
      svg.appendChild(svgEl('text', { x: 20, y: 9, fill: color, 'font-size': 8.5, 'font-weight': 800, 'text-anchor': 'middle', 'font-family': 'system-ui, sans-serif' }, label));
    }
  }
  return svg;
}

function makeAssetCard({ src, alt, tag, title, sub, tone = 'teal', compact = false }) {
  return domEl('figure', { className: `studio-asset-card tone-${tone}${compact ? ' is-compact' : ''}` }, [
    domEl('div', { className: 'studio-asset-media' }, [
      domEl('img', { attrs: { src, alt: alt || title, decoding: 'sync' }, className: 'studio-asset-img' }),
      tag ? domEl('span', { className: `studio-asset-tag tone-${tone}`, text: tag }) : null,
    ]),
    domEl('figcaption', { className: 'studio-asset-cap' }, [
      domEl('strong', { text: title }),
      sub ? domEl('span', { text: sub }) : null,
    ]),
  ]);
}

function buildCalibrationChartSvg() {
  const svg = svgEl('svg', { viewBox: '0 0 320 210', class: 'studio-tech-svg', role: 'img', 'aria-label': 'Kurva kalibrasi ADC kering dan basah ke persentase kelembapan' });
  svg.appendChild(svgEl('rect', { x: 2, y: 2, width: 316, height: 206, rx: 10, fill: '#0b1714', stroke: '#2c4c44', 'stroke-width': 1.5 }));
  svg.appendChild(svgEl('text', { x: 160, y: 24, fill: '#7dd3fc', 'font-size': 11, 'font-weight': 800, 'text-anchor': 'middle' }, 'KURVA KONVERSI ADC → %'));
  svg.appendChild(svgEl('line', { x1: 42, y1: 166, x2: 294, y2: 166, stroke: '#94a3b8', 'stroke-width': 1.8 }));
  svg.appendChild(svgEl('line', { x1: 42, y1: 42, x2: 42, y2: 166, stroke: '#94a3b8', 'stroke-width': 1.8 }));
  svg.appendChild(svgEl('line', { x1: 72, y1: 56, x2: 266, y2: 154, stroke: '#34d399', 'stroke-width': 3.2 }));
  svg.appendChild(svgEl('circle', { cx: 72, cy: 56, r: 5.5, fill: '#38bdf8', stroke: '#ffffff', 'stroke-width': 1.5 }));
  svg.appendChild(svgEl('circle', { cx: 266, cy: 154, r: 5.5, fill: '#f59e0b', stroke: '#ffffff', 'stroke-width': 1.5 }));
  svg.appendChild(svgEl('text', { x: 36, y: 58, fill: '#6ee7b7', 'font-size': 9.5, 'text-anchor': 'end' }, '100%'));
  svg.appendChild(svgEl('text', { x: 36, y: 168, fill: '#fca5a5', 'font-size': 9.5, 'text-anchor': 'end' }, '0%'));
  svg.appendChild(svgEl('text', { x: 112, y: 48, fill: '#7dd3fc', 'font-size': 9.5, 'font-weight': 700 }, 'Basah (~1400)'));
  svg.appendChild(svgEl('text', { x: 256, y: 142, fill: '#fde68a', 'font-size': 9.5, 'font-weight': 700, 'text-anchor': 'end' }, 'Kering (~3100)'));
  svg.appendChild(svgEl('text', { x: 168, y: 186, fill: '#cbd5e1', 'font-size': 9.2, 'text-anchor': 'middle' }, 'Syarat S10: selisih dryAdc − wetAdc ≥ 400'));
  svg.appendChild(svgEl('text', { x: 168, y: 200, fill: '#6ee7b7', 'font-size': 9.2, 'font-weight': 700, 'text-anchor': 'middle' }, '% = (dry − raw) / (dry − wet) × 100'));
  return svg;
}

function buildFlowchartSvg() {
  const svg = svgEl('svg', { viewBox: '0 0 360 220', class: 'studio-tech-svg', role: 'img', 'aria-label': 'Flowchart keputusan otomatisasi irigasi' });
  svg.appendChild(svgEl('rect', { x: 2, y: 2, width: 356, height: 216, rx: 10, fill: '#0b1714', stroke: '#2c4c44', 'stroke-width': 1.5 }));
  const box = (x, y, w, h, fill, stroke, rx, txt, tc) => {
    svg.appendChild(svgEl('rect', { x, y, width: w, height: h, rx, fill, stroke, 'stroke-width': 1.8 }));
    svg.appendChild(svgEl('text', { x: x + w / 2, y: y + h / 2 + 4, fill: tc, 'font-size': 10, 'font-weight': 700, 'text-anchor': 'middle' }, txt));
  };
  box(106, 12, 148, 28, '#102c38', '#38bdf8', 14, 'Baca moisture & valid', '#ffffff');
  svg.appendChild(svgEl('line', { x1: 180, y1: 40, x2: 180, y2: 58, stroke: '#38bdf8', 'stroke-width': 2.2, 'stroke-dasharray': '4 3', class: 'svg-flow-dash' }));
  svg.appendChild(svgEl('polygon', { points: '180,60 242,88 180,116 118,88', fill: '#1e293b', stroke: '#fbbf24', 'stroke-width': 1.8 }));
  svg.appendChild(svgEl('text', { x: 180, y: 92, fill: '#fde68a', 'font-size': 10, 'font-weight': 700, 'text-anchor': 'middle' }, '< 35% ?'));
  svg.appendChild(svgEl('line', { x1: 118, y1: 88, x2: 92, y2: 88, stroke: '#4ade80', 'stroke-width': 2.2 }));
  box(14, 70, 76, 36, '#14532d', '#4ade80', 8, 'POMPA ON', '#ffffff');
  svg.appendChild(svgEl('line', { x1: 242, y1: 88, x2: 266, y2: 88, stroke: '#60a5fa', 'stroke-width': 2.2 }));
  svg.appendChild(svgEl('polygon', { points: '308,60 350,88 308,116 266,88', fill: '#1e293b', stroke: '#60a5fa', 'stroke-width': 1.8 }));
  svg.appendChild(svgEl('text', { x: 308, y: 92, fill: '#93c5fd', 'font-size': 9.8, 'font-weight': 700, 'text-anchor': 'middle' }, '> 45%?'));
  svg.appendChild(svgEl('line', { x1: 308, y1: 116, x2: 308, y2: 146, stroke: '#60a5fa', 'stroke-width': 2.2 }));
  box(264, 148, 86, 34, '#1e3a8a', '#60a5fa', 8, 'POMPA OFF', '#ffffff');
  svg.appendChild(svgEl('line', { x1: 266, y1: 102, x2: 174, y2: 148, stroke: '#fbbf24', 'stroke-width': 2 }));
  box(76, 148, 174, 34, '#2c2013', '#fbbf24', 8, 'TAHAN STATUS (35–45%)', '#fde68a');
  svg.appendChild(svgEl('text', { x: 180, y: 204, fill: '#94a3b8', 'font-size': 9.5, 'text-anchor': 'middle' }, 'Batas tepat 35% & 45% tetap di zona tahan (deadband)'));
  return svg;
}

function buildHysteresisChartSvg() {
  const svg = svgEl('svg', { viewBox: '0 0 360 192', class: 'studio-tech-svg', role: 'img', 'aria-label': 'Grafik pita histeresis 35 sampai 45 persen' });
  svg.appendChild(svgEl('rect', { x: 2, y: 2, width: 356, height: 188, rx: 10, fill: '#0b1714', stroke: '#2c4c44', 'stroke-width': 1.5 }));
  svg.appendChild(svgEl('text', { x: 180, y: 22, fill: '#6ee7b7', 'font-size': 10.5, 'font-weight': 800, 'text-anchor': 'middle' }, 'GRAFIK PITA HISTERESIS (35% – 45%)'));
  svg.appendChild(svgEl('line', { x1: 44, y1: 158, x2: 342, y2: 158, stroke: '#94a3b8', 'stroke-width': 1.6 }));
  svg.appendChild(svgEl('line', { x1: 44, y1: 36, x2: 44, y2: 158, stroke: '#94a3b8', 'stroke-width': 1.6 }));
  svg.appendChild(svgEl('rect', { x: 45, y: 78, width: 296, height: 36, fill: 'rgba(251, 191, 36, 0.18)' }));
  svg.appendChild(svgEl('line', { x1: 44, y1: 78, x2: 342, y2: 78, stroke: '#60a5fa', 'stroke-dasharray': '4 3', 'stroke-width': 1.5 }));
  svg.appendChild(svgEl('line', { x1: 44, y1: 114, x2: 342, y2: 114, stroke: '#f87171', 'stroke-dasharray': '4 3', 'stroke-width': 1.5 }));
  svg.appendChild(svgEl('text', { x: 38, y: 82, fill: '#93c5fd', 'font-size': 9, 'text-anchor': 'end' }, '45%'));
  svg.appendChild(svgEl('text', { x: 38, y: 118, fill: '#fca5a5', 'font-size': 9, 'text-anchor': 'end' }, '35%'));
  svg.appendChild(svgEl('path', { d: 'M54 96 L108 136 L174 136 L226 56 L286 56 L334 96', fill: 'none', stroke: '#34d399', 'stroke-width': 2.8 }));
  svg.appendChild(svgEl('circle', { cx: 108, cy: 136, r: 5, fill: '#f87171', class: 'svg-pulse' }));
  svg.appendChild(svgEl('circle', { cx: 226, cy: 56, r: 5, fill: '#60a5fa', class: 'svg-pulse' }));
  svg.appendChild(svgEl('text', { x: 142, y: 151, fill: '#fca5a5', 'font-size': 9.2, 'font-weight': 700, 'text-anchor': 'middle' }, '< 35% → ON'));
  svg.appendChild(svgEl('text', { x: 194, y: 100, fill: '#fde68a', 'font-size': 9.2, 'font-weight': 700, 'text-anchor': 'middle' }, 'DEADBAND (TAHAN STATUS)'));
  svg.appendChild(svgEl('text', { x: 256, y: 48, fill: '#93c5fd', 'font-size': 9.2, 'font-weight': 700, 'text-anchor': 'middle' }, '> 45% → OFF'));
  svg.appendChild(svgEl('text', { x: 190, y: 178, fill: '#cbd5e1', 'font-size': 9, 'text-anchor': 'middle' }, 'Uji langsung menggunakan slider interaktif di bawah ini'));
  return svg;
}

/**
 * Renders the Studio 3D PBR Visual Asset Showcase + animated SVG connectors/charts for MAT-01..MAT-18.
 * Pure safe DOM (ZERO innerHTML). Always includes an SVG connector or technical diagram.
 */
export function renderMateriDiagramSvg(container, pageNum) {
  if (!container) return;
  const meta = MATERI_PAGES.find((p) => p.page === pageNum) || MATERI_PAGES[0];
  container.replaceChildren();

  const stage = domEl('div', {
    className: 'studio-showcase',
    attrs: { role: 'region', 'aria-label': meta.diagramLabel },
  });

  switch (pageNum) {
    case 1: {
      // MAT-01: State 0 Greenhouse -> Smart Greenhouse State 5 + Melon Vine
      const row = domEl('div', { className: 'studio-row-pair-arrow' }, [
        makeAssetCard({
          src: ITEM_ASSET_MAP.greenhouse,
          tag: 'STATE 0 • AWAL',
          title: 'Greenhouse Konvensional',
          sub: 'Sakelar manual • Belum ada sensor',
          tone: 'amber',
        }),
        makeAnimatedArrowSvg('6 MISI', '#6ee7b7'),
        makeAssetCard({
          src: ITEM_ASSET_MAP.smartScaled,
          tag: 'STATE 1–5 • TARGET',
          title: 'Smart Greenhouse IoT',
          sub: 'Sensor + ESP32 + MQTT + OOP',
          tone: 'teal',
        }),
      ]);
      const foot = domEl('div', { className: 'studio-strip-meta' }, [
        domEl('img', { attrs: { src: ITEM_ASSET_MAP.melon, alt: 'Tanaman melon Bed A' }, className: 'studio-mini-thumb' }),
        domEl('span', { text: 'Objek Budidaya: Tanaman Melon Sekolah (Bed A & Bed B) — dibangun bertahap M1 → M6' }),
      ]);
      stage.append(row, foot);
      break;
    }

    case 2: {
      // MAT-02: Manual Switch + 3 Soil States
      const row = domEl('div', { className: 'studio-row-pair-arrow' }, [
        makeAssetCard({
          src: ITEM_ASSET_MAP.manualSwitch,
          tag: 'SAKELAR MANUAL',
          title: 'Kontrol Tangan Petugas',
          sub: 'Harus datang menekan ON / OFF',
          tone: 'amber',
        }),
        makeAnimatedArrowSvg('DAMPAK', '#fbbf24'),
        makeAssetCard({
          src: ITEM_ASSET_MAP.soilStates,
          tag: '3 KONDISI MEDIA',
          title: 'Kering • Ideal • Terlalu Basah',
          sub: 'Pergi 4 jam → kering | Lupa mati → jenuh',
          tone: 'blue',
        }),
      ]);
      const foot = domEl('div', { className: 'studio-pill-row' }, [
        domEl('span', { className: 'studio-chip tone-amber', text: '☀ Pergi 4 Jam: Media Kering' }),
        domEl('span', { className: 'studio-chip tone-blue', text: '🌊 Lupa Mati 45 Mnt: Jenuh & Boros' }),
      ]);
      stage.append(row, foot);
      break;
    }

    case 3: {
      // MAT-03: IPO 3-Item Hardware Chain + Feedback Strip
      const row = domEl('div', { className: 'studio-row-trio' }, [
        makeAssetCard({
          src: ITEM_ASSET_MAP.sensor,
          tag: '1. INPUT',
          title: 'Sensor Kapasitif',
          sub: 'Baca kadar air akar',
          tone: 'blue',
          compact: true,
        }),
        makeAnimatedArrowSvg('', '#38bdf8'),
        makeAssetCard({
          src: ITEM_ASSET_MAP.esp32,
          tag: '2. PROCESS',
          title: 'ESP32 Controller',
          sub: 'Olah data & putuskan',
          tone: 'teal',
          compact: true,
        }),
        makeAnimatedArrowSvg('', '#34d399'),
        makeAssetCard({
          src: ITEM_ASSET_MAP.pump,
          tag: '3. OUTPUT',
          title: 'Pompa DC 12V',
          sub: 'Alirkan air ke Bed A',
          tone: 'amber',
          compact: true,
        }),
      ]);
      const foot = domEl('div', { className: 'studio-strip-meta tone-teal' }, [
        domEl('span', { text: '↺ 4. FEEDBACK LOOP: Air dari Output membasahi media Bed A → dibaca ulang oleh Sensor Input' }),
      ]);
      stage.append(row, foot);
      break;
    }

    case 4: {
      // MAT-04: Capacitive Soil Sensor + 3 Soil Bands
      const row = domEl('div', { className: 'studio-row-pair-arrow' }, [
        makeAssetCard({
          src: ITEM_ASSET_MAP.sensor,
          tag: 'ZONA AKAR BED A',
          title: 'Sensor Kapasitif v1.2',
          sub: 'Tahan korosi • Pin VCC / GND / AOUT',
          tone: 'blue',
        }),
        makeAnimatedArrowSvg('BACA', '#38bdf8'),
        makeAssetCard({
          src: ITEM_ASSET_MAP.soilStates,
          tag: 'RENTANG MEDIA',
          title: '<35% | 35–65% | >65%',
          sub: 'Kering • Lembap Ideal • Terlalu Basah',
          tone: 'teal',
        }),
      ]);
      const foot = domEl('div', { className: 'studio-pill-row' }, [
        domEl('span', { className: 'studio-chip tone-teal', text: '✓ Tancap di Zona Akar Bed A' }),
        domEl('span', { className: 'studio-chip tone-red', text: '✕ Jangan di Lantai Lorong Kering' }),
      ]);
      stage.append(row, foot);
      break;
    }

    case 5: {
      // MAT-05: Water Tank -> 12V Pump -> Drip Hose Bed A
      const row = domEl('div', { className: 'studio-row-trio' }, [
        makeAssetCard({
          src: ITEM_ASSET_MAP.tank,
          tag: 'SUPLAI AIR',
          title: 'Tangki HDPE',
          sub: 'Level > 0% + indikator',
          tone: 'blue',
          compact: true,
        }),
        makeAnimatedArrowSvg('', '#38bdf8'),
        makeAssetCard({
          src: ITEM_ASSET_MAP.pump,
          tag: 'AKTUATOR',
          title: 'Pompa DC 12V',
          sub: 'Dorong air via driver',
          tone: 'teal',
          compact: true,
        }),
        makeAnimatedArrowSvg('', '#34d399'),
        makeAssetCard({
          src: ITEM_ASSET_MAP.hose,
          tag: 'DISTRIBUSI',
          title: 'Selang Drip Bed A',
          sub: 'Tetes tepat di akar',
          tone: 'teal',
          compact: true,
        }),
      ]);
      const foot = domEl('div', { className: 'studio-strip-meta' }, [
        domEl('span', { text: 'Isolasi Zona: Pompa & selang Bed A hanya mengairi Bed A (Bed B tetap terisolasi stabil).' }),
      ]);
      stage.append(row, foot);
      break;
    }

    case 6: {
      // MAT-06: ESP32 -> MOSFET Driver -> Pump 12V Safety Isolation
      const row = domEl('div', { className: 'studio-row-trio' }, [
        makeAssetCard({
          src: ITEM_ASSET_MAP.esp32,
          tag: 'SINYAL 3.3V',
          title: 'ESP32 DevKit',
          sub: 'GPIO34 ADC • GPIO26 OUT',
          tone: 'blue',
          compact: true,
        }),
        makeAnimatedArrowSvg('3.3V', '#fbbf24'),
        makeAssetCard({
          src: ITEM_ASSET_MAP.mosfet,
          tag: 'ISOLASI DAYA',
          title: 'Driver MOSFET',
          sub: '+ Dioda Flyback 12V',
          tone: 'teal',
          compact: true,
        }),
        makeAnimatedArrowSvg('12V', '#34d399'),
        makeAssetCard({
          src: ITEM_ASSET_MAP.pump,
          tag: 'BEBAN DAYA',
          title: 'Pompa DC 12V',
          sub: 'Aman terisolasi',
          tone: 'amber',
          compact: true,
        }),
      ]);
      const foot = domEl('div', { className: 'studio-strip-meta tone-red' }, [
        domEl('span', { text: '⚠ DILARANG menghubungkan Pompa 12V langsung ke pin GPIO ESP32!' }),
      ]);
      stage.append(row, foot);
      break;
    }

    case 7: {
      // MAT-07: IP65 Control Box + Dual PSU 12V/5V + 10-Wire Summary
      const row = domEl('div', { className: 'studio-row-pair-arrow' }, [
        makeAssetCard({
          src: ITEM_ASSET_MAP.controlBox,
          tag: 'PANEL IP65',
          title: 'Kotak Kontrol Terpasang',
          sub: 'ESP32 + MOSFET + PSU di rel DIN',
          tone: 'teal',
        }),
        makeAnimatedArrowSvg('GND', '#94a3b8'),
        makeAssetCard({
          src: ITEM_ASSET_MAP.psu,
          tag: 'CATU DAYA',
          title: 'PSU Dual-Rail 12V / 5V',
          sub: '5V → ESP32 • 12V → MOSFET • Common GND',
          tone: 'amber',
        }),
      ]);
      const foot = domEl('div', { className: 'studio-pill-row' }, [
        domEl('span', { className: 'studio-chip tone-amber', text: '3 Jalur Daya (5V/12V/3V3)' }),
        domEl('span', { className: 'studio-chip tone-blue', text: '4 Sinyal & Beban' }),
        domEl('span', { className: 'studio-chip tone-teal', text: '3 Common GND = 10 Kabel' }),
      ]);
      stage.append(row, foot);
      break;
    }

    case 8: {
      // MAT-08: Capacitive Sensor 3D + ADC Calibration Curve SVG (plus live slider underneath!)
      const row = domEl('div', { className: 'studio-row-split-tech' }, [
        makeAssetCard({
          src: ITEM_ASSET_MAP.sensor,
          tag: 'PROBE ADC1',
          title: 'Sensor Kapasitif',
          sub: 'Kering ~3100 • Basah ~1400',
          tone: 'blue',
          compact: true,
        }),
        buildCalibrationChartSvg(),
      ]);
      stage.append(row);
      break;
    }

    case 9: {
      // MAT-09: ESP32 Node -> Local Virtual Network & MQTT Broker Hub
      const row = domEl('div', { className: 'studio-row-pair-arrow' }, [
        makeAssetCard({
          src: ITEM_ASSET_MAP.esp32,
          tag: 'DEVICE: bed-a',
          title: 'Node ESP32 Wi-Fi',
          sub: 'Interval telemetri: 2 detik',
          tone: 'teal',
        }),
        makeAnimatedArrowSvg('LAN', '#38bdf8'),
        makeAssetCard({
          src: ITEM_ASSET_MAP.iotHub,
          tag: 'GREENHOUSE-LAB',
          title: 'Broker mqtt://lab-broker',
          sub: 'Jaringan lokal offline lab IoT',
          tone: 'blue',
        }),
      ]);
      const foot = domEl('div', { className: 'studio-pill-row' }, [
        domEl('span', { className: 'studio-chip tone-teal', text: '✓ Greenhouse-Lab (Terhubung)' }),
        domEl('span', { className: 'studio-chip tone-red', text: '✕ Guest-School / Offline-Local' }),
      ]);
      stage.append(row, foot);
      break;
    }

    case 10: {
      // MAT-10: Hero 3D MQTT Pub/Sub Hub + Animated Pipe & 7-Field JSON
      const hero = makeAssetCard({
        src: ITEM_ASSET_MAP.iotHub,
        tag: 'PUBLISH / SUBSCRIBE MQTT',
        title: 'ESP32 (Pub) → mqtt://lab-broker → Monitor & Dashboard (Sub)',
        sub: 'Topik kanonis: greenhouse/bed-a/telemetry • Topik salah → 0 pesan masuk',
        tone: 'blue',
      });
      const strip = domEl('div', { className: 'studio-strip-meta tone-teal' }, [
        makeAnimatedArrowSvg('JSON', '#6ee7b7'),
        domEl('code', {
          className: 'studio-code-line',
          text: '{"device_id":"bed-a","moisture_index":42,"pump":"OFF","sensor_valid":true,"sequence":6}',
        }),
      ]);
      stage.append(hero, strip);
      break;
    }

    case 11: {
      // MAT-11: IoT Hub 3D + 4 Provenance Widget Preview
      const widgetsBox = domEl('div', { className: 'studio-widget-mini-grid' }, [
        domEl('div', { className: 'studio-wcard tone-teal' }, [domEl('span', { text: '1. KELEMBAPAN' }), domEl('strong', { text: '46%' })]),
        domEl('div', { className: 'studio-wcard tone-amber' }, [domEl('span', { text: '2. POMPA' }), domEl('strong', { text: 'OFF' })]),
        domEl('div', { className: 'studio-wcard tone-blue' }, [domEl('span', { text: '3. KONEKSI' }), domEl('strong', { text: 'CONNECTED' })]),
        domEl('div', { className: 'studio-wcard tone-purple' }, [domEl('span', { text: '4. WAKTU & SEQ' }), domEl('strong', { text: 't=12s • #6' })]),
      ]);
      const row = domEl('div', { className: 'studio-row-pair-arrow' }, [
        makeAssetCard({
          src: ITEM_ASSET_MAP.iotHub,
          tag: 'SUMBER BROKER',
          title: 'Virtual MQTT Broker',
          sub: 'Mulai 0/4 widget kosong di S13',
          tone: 'blue',
          compact: true,
        }),
        makeAnimatedArrowSvg('SUB', '#a78bfa'),
        widgetsBox,
      ]);
      const foot = domEl('div', { className: 'studio-strip-meta tone-red' }, [
        domEl('span', { text: 'Provenance QA19: Dashboard hanya memperbarui angka dari paket broker (bukan baca engine langsung).' }),
      ]);
      stage.append(row, foot);
      break;
    }

    case 12: {
      // MAT-12: ESP32 + Pump visual anchors + Crisp Flowchart SVG
      const leftStack = domEl('div', { className: 'studio-mini-stack' }, [
        makeAssetCard({
          src: ITEM_ASSET_MAP.esp32,
          tag: 'LOGIKA',
          title: 'ESP32',
          tone: 'blue',
          compact: true,
        }),
        makeAssetCard({
          src: ITEM_ASSET_MAP.pump,
          tag: 'AKSI',
          title: 'Pompa DC',
          tone: 'teal',
          compact: true,
        }),
      ]);
      const row = domEl('div', { className: 'studio-row-split-tech' }, [leftStack, buildFlowchartSvg()]);
      stage.append(row);
      break;
    }

    case 13: {
      // MAT-13: Sensor + Pump anchors + Crisp Hysteresis Graph SVG (paired with interactive slider underneath!)
      const leftStack = domEl('div', { className: 'studio-mini-stack' }, [
        makeAssetCard({
          src: ITEM_ASSET_MAP.sensor,
          tag: 'INPUT %',
          title: 'Sensor',
          tone: 'blue',
          compact: true,
        }),
        makeAssetCard({
          src: ITEM_ASSET_MAP.pump,
          tag: 'ON / OFF',
          title: 'Pompa',
          tone: 'amber',
          compact: true,
        }),
      ]);
      const row = domEl('div', { className: 'studio-row-split-tech' }, [leftStack, buildHysteresisChartSvg()]);
      stage.append(row);
      break;
    }

    case 14: {
      // MAT-14: Class & Object mapped to real 3D Hardware Devices!
      const row = domEl('div', { className: 'studio-row-trio' }, [
        makeAssetCard({
          src: ITEM_ASSET_MAP.sensor,
          tag: 'class SoilSensor',
          title: 'Objek: sensorBedA',
          sub: 'readMoisture() • isValid()',
          tone: 'blue',
          compact: true,
        }),
        makeAnimatedArrowSvg('new()', '#6ee7b7'),
        makeAssetCard({
          src: ITEM_ASSET_MAP.pump,
          tag: 'class WaterPump',
          title: 'Objek: pumpBedA',
          sub: 'turnOn() • turnOff()',
          tone: 'amber',
          compact: true,
        }),
        makeAnimatedArrowSvg('new()', '#38bdf8'),
        makeAssetCard({
          src: ITEM_ASSET_MAP.esp32,
          tag: 'class Controller',
          title: 'Objek: ctrlBedA',
          sub: 'evaluate(35, 45)',
          tone: 'teal',
          compact: true,
        }),
      ]);
      const foot = domEl('div', { className: 'studio-strip-meta' }, [
        domEl('span', { text: '1 Class (Cetak Biru) dapat diinstansiasi menjadi banyak Object nyata (Bed A, Bed B, dst.).' }),
      ]);
      stage.append(row, foot);
      break;
    }

    case 15: {
      // MAT-15: Control Box 3D + Clean Class Anatomy Card
      const anatomy = domEl('div', { className: 'studio-anatomy-box' }, [
        domEl('div', { className: 'studio-anatomy-head', text: 'class IrrigationController' }),
        domEl('div', { className: 'studio-anatomy-row tone-teal' }, [
          domEl('strong', { text: 'CONSTRUCTOR' }),
          domEl('code', { text: 'constructor(sensor, pump, low=35, high=45)' }),
        ]),
        domEl('div', { className: 'studio-anatomy-row tone-amber' }, [
          domEl('strong', { text: 'PROPERTIES (STATUS)' }),
          domEl('code', { text: 'this.sensor, this.pump, this.low, this.high' }),
        ]),
        domEl('div', { className: 'studio-anatomy-row tone-purple' }, [
          domEl('strong', { text: 'METHODS (AKSI)' }),
          domEl('code', { text: 'evaluate() → baca → histeresis → pump.ON/OFF' }),
        ]),
      ]);
      const row = domEl('div', { className: 'studio-row-pair-arrow' }, [
        makeAssetCard({
          src: ITEM_ASSET_MAP.controlBox,
          tag: 'PERANGKAT NYATA',
          title: 'Panel Bed A',
          sub: 'Dimodelkan ke OOP',
          tone: 'blue',
          compact: true,
        }),
        makeAnimatedArrowSvg('OOP', '#a78bfa'),
        anatomy,
      ]);
      stage.append(row);
      break;
    }

    case 16: {
      // MAT-16: 3-Class Composition + Sandbox Test Runner T01-T10
      const row = domEl('div', { className: 'studio-row-trio' }, [
        makeAssetCard({
          src: ITEM_ASSET_MAP.sensor,
          tag: 'SoilSensor',
          title: 'Baca Media',
          sub: 'Input kelembapan',
          tone: 'blue',
          compact: true,
        }),
        makeAnimatedArrowSvg('+', '#38bdf8'),
        makeAssetCard({
          src: ITEM_ASSET_MAP.esp32,
          tag: 'Controller',
          title: 'evaluate()',
          sub: 'Uji Sandbox T01–T10',
          tone: 'teal',
          compact: true,
        }),
        makeAnimatedArrowSvg('→', '#34d399'),
        makeAssetCard({
          src: ITEM_ASSET_MAP.mosfet,
          tag: 'WaterPump',
          title: 'Mode AUTO',
          sub: 'Kendali kode siswa',
          tone: 'amber',
          compact: true,
        }),
      ]);
      const foot = domEl('div', { className: 'studio-pill-row' }, [
        domEl('span', { className: 'studio-chip tone-teal', text: '✓ T01–T07 Logika & Histeresis' }),
        domEl('span', { className: 'studio-chip tone-blue', text: '✓ T08–T10 Timeout & Anti-Hardcode' }),
        domEl('span', { className: 'studio-chip tone-amber', text: 'CP06 🔒 Menunggu Gate' }),
      ]);
      stage.append(row, foot);
      break;
    }

    case 17: {
      // MAT-17: Network Stale & Sensor Fail-Safe 3D Cards + 5-step Debugging Bar
      const row = domEl('div', { className: 'studio-row-pair-arrow' }, [
        makeAssetCard({
          src: ITEM_ASSET_MAP.iotHub,
          tag: 'JARINGAN PUTUS > 6 dtk',
          title: 'Dashboard Menandai STALE',
          sub: 'Kontrol lokal tetap jalan • Data basi ditandai',
          tone: 'amber',
        }),
        makeAnimatedArrowSvg('DEBUG', '#f87171'),
        makeAssetCard({
          src: ITEM_ASSET_MAP.sensor,
          tag: 'SENSOR TIMEOUT 10 dtk',
          title: 'Fail-Safe Pompa Aman OFF',
          sub: 'Data invalid ≠ 0% • Cegah banjir bedeng',
          tone: 'red',
        }),
      ]);
      const foot = domEl('div', { className: 'studio-pill-row' }, [
        domEl('span', { className: 'studio-chip tone-red', text: 'FAILED' }),
        domEl('span', { className: 'studio-chip tone-amber', text: '→ DIAGNOSIS' }),
        domEl('span', { className: 'studio-chip tone-blue', text: '→ REVISION' }),
        domEl('span', { className: 'studio-chip tone-purple', text: '→ RETEST' }),
        domEl('span', { className: 'studio-chip tone-teal', text: '→ PASSED ✓' }),
      ]);
      stage.append(row, foot);
      break;
    }

    default: {
      // MAT-18: Hero Smart Greenhouse State 5 (Bed A + Bed B) + Mission Roadmap
      const hero = makeAssetCard({
        src: ITEM_ASSET_MAP.smartScaled,
        tag: 'TARGET AKHIR • STATE 5 SKALABEL',
        title: 'Smart Greenhouse Bed A + Bed B — Terpantau, Otomatis & Andal',
        sub: 'Satu arsitektur OOP & topik MQTT unik siap diperluas tanpa menulis ulang dari nol',
        tone: 'teal',
      });
      const foot = domEl('div', { className: 'studio-strip-meta tone-teal' }, [
        makeAnimatedArrowSvg('MULAI', '#6ee7b7'),
        domEl('span', { text: 'M1 Manual (Mulai Sini) • M2 Hardware • M3 MQTT • M4 OOP 🔒 • M5 Debug 🔒 • M6 Evaluasi 🔒' }),
      ]);
      stage.append(hero, foot);
      break;
    }
  }

  container.appendChild(stage);
}

/**
 * Renders optional interactive variable explorers on MAT-08 (ADC Calibration) and MAT-13 (Hysteresis)
 * so students experience cause-and-effect directly in Materi (Ruang Murid standard) without touching simulation state.
 */
export function renderMateriInteractiveExplorer(container, pageNum) {
  if (!container) return;
  container.replaceChildren();
  const meta = MATERI_PAGES.find((p) => p.page === pageNum);
  if (!meta || !meta.interactiveKind) {
    container.hidden = true;
    return;
  }

  container.hidden = false;
  const wrap = document.createElement('div');
  wrap.className = 'materi-mini-sim';

  if (meta.interactiveKind === 'calibration') {
    const dryAdc = 3100;
    const wetAdc = 1400;
    const title = document.createElement('div');
    title.className = 'mini-sim-head';
    const label = document.createElement('strong');
    label.textContent = 'Uji Coba Interaktif: Konversi ADC → Persentase';
    const badge = document.createElement('span');
    badge.className = 'mini-sim-badge';
    title.append(label, badge);

    const row = document.createElement('div');
    row.className = 'mini-sim-controls';
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '1200';
    slider.max = '3400';
    slider.step = '25';
    slider.value = '2450';
    slider.className = 'mini-sim-slider';
    slider.setAttribute('aria-label', 'Geser nilai ADC mentah untuk simulasi kalibrasi');

    const update = () => {
      const raw = Number(slider.value);
      const pct = Math.max(0, Math.min(100, Math.round(((dryAdc - raw) / (dryAdc - wetAdc)) * 100)));
      const band = pct < 35 ? 'Kering' : pct > 65 ? 'Terlalu Basah' : 'Lembap Ideal';
      badge.textContent = `ADC ${raw} → ${pct}% (${band})`;
    };
    slider.addEventListener('input', update);
    update();
    row.append(slider);
    wrap.append(title, row);
  } else if (meta.interactiveKind === 'hysteresis') {
    let prevPumpOn = false;
    const title = document.createElement('div');
    title.className = 'mini-sim-head';
    const label = document.createElement('strong');
    label.textContent = 'Uji Coba Histeresis (35% / 45%)';
    const badge = document.createElement('span');
    badge.className = 'mini-sim-badge';
    title.append(label, badge);

    const row = document.createElement('div');
    row.className = 'mini-sim-controls';
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '15';
    slider.max = '75';
    slider.step = '1';
    slider.value = '40';
    slider.className = 'mini-sim-slider';
    slider.setAttribute('aria-label', 'Geser nilai kelembapan uji histeresis');

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'mini-sim-toggle';

    const update = () => {
      const m = Number(slider.value);
      let nextOn = prevPumpOn;
      let reason = 'HOLD (Zona Tahan 35%–45%)';
      if (m < 35) {
        nextOn = true;
        reason = '< 35% → NYALAKAN POMPA';
      } else if (m > 45) {
        nextOn = false;
        reason = '> 45% → MATIKAN POMPA';
      }
      prevBtn.textContent = `Awal: ${prevPumpOn ? 'ON' : 'OFF'}`;
      badge.textContent = `Input ${m}% → Hasil: ${nextOn ? 'ON' : 'OFF'} (${reason})`;
    };
    slider.addEventListener('input', update);
    prevBtn.addEventListener('click', () => {
      prevPumpOn = !prevPumpOn;
      update();
    });
    update();
    row.append(prevBtn, slider);
    wrap.append(title, row);
  }

  container.appendChild(wrap);
}
