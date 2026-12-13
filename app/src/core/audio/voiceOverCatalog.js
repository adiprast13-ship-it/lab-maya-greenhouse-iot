/**
 * CP05-R1 Scene Voice-Over Cue & Subtitle Catalog (GHS-SUP-005 §8 & §45–§49).
 *
 * Audio Governance Policy:
 * - Final dubbing MUST use Owner's original recorded voice (CP10).
 * - ZERO TTS synthesis or AI voice cloning is used.
 * - While Owner recordings are pending, cues render synchronized Bahasa Indonesia
 *   subtitles cleanly per scene without overlap and report status PENDING_OWNER_RECORDING.
 */

export const VOICE_OVER_CUES = Object.freeze({
  S00: {
    cueId: 'DUB-S00',
    sceneId: 'S00',
    title: 'Sampul Lab Maya',
    subtitle:
      'Selamat datang di Lab Maya Smart Greenhouse IoT. Kita akan membangun sistem irigasi otomatis dari greenhouse konvensional langkah demi langkah.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S01: {
    cueId: 'DUB-S01',
    sceneId: 'S01',
    title: 'Identitas Peserta',
    subtitle:
      'Masukkan nama siswa atau kelompokmu. Data tersimpan lokal di perangkat ini untuk mencatat Engineering Journal praktikum.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  'S02-M1': {
    cueId: 'DUB-S02-M1',
    sceneId: 'S02',
    subsceneId: 'S02-M1',
    title: 'Materi 1/6 — Greenhouse Konvensional',
    subtitle:
      'Greenhouse melon sekolah kita masih manual. Mari pahami mengapa penyiraman bergantung petugas sering membuat tanaman kekeringan atau boros air.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  'S02-M2': {
    cueId: 'DUB-S02-M2',
    sceneId: 'S02',
    subsceneId: 'S02-M2',
    title: 'Materi 2/6 — Kelembapan & IPO',
    subtitle:
      'Sistem kendali selalu mengikuti pola Input, Process, dan Output. Sensor membaca kondisi media tanam agar mikrokontroler bisa memutuskan kapan pompa bekerja.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  'S02-M3': {
    cueId: 'DUB-S02-M3',
    sceneId: 'S02',
    subsceneId: 'S02-M3',
    title: 'Materi 3/6 — Sensor, ESP32 & MOSFET',
    subtitle:
      'Kenali peran tiap perangkat: Sensor Kapasitif ke GPIO34, ESP32 sebagai pemroses, dan Driver MOSFET wajib sebagai perantara aman ke pompa DC 12 volt.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  'S02-M4': {
    cueId: 'DUB-S02-M4',
    sceneId: 'S02',
    subsceneId: 'S02-M4',
    title: 'Materi 4/6 — Jaringan, MQTT & Dashboard',
    subtitle:
      'Pada tahap IoT, ESP32 mempublish data JSON setiap 2 detik ke broker MQTT. Dashboard hanya menerima data bila topik subscribe-nya persis sama.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  'S02-M5': {
    cueId: 'DUB-S02-M5',
    sceneId: 'S02',
    subsceneId: 'S02-M5',
    title: 'Materi 5/6 — Histeresis & OOP',
    subtitle:
      'Histeresis menjaga pompa tidak hidup-mati terlalu cepat di satu batas, sedangkan OOP merapikan perangkat menjadi class SoilSensor, WaterPump, dan IrrigationController.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  'S02-M6': {
    cueId: 'DUB-S02-M6',
    sceneId: 'S02',
    subsceneId: 'S02-M6',
    title: 'Materi 6/6 — Keandalan & Briefing Tugas',
    subtitle:
      'Sistem andal harus aman saat jaringan putus atau sensor gagal. Materi pengantar selesai—terima tugas dan mari masuk ke greenhouse State 0!',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S03_LOBBY: {
    cueId: 'DUB-S03-LOBBY',
    sceneId: 'S03',
    title: 'Lobi Greenhouse State 0',
    subtitle:
      'Perhatikan tampak luar greenhouse kaca dengan dua bedeng melon di dalamnya. Tekan tombol START merah untuk membuka pintu dan melangkah masuk.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S03_EXPLORE: {
    cueId: 'DUB-S03',
    sceneId: 'S03',
    title: 'Eksplorasi Greenhouse Konvensional',
    subtitle:
      'Kita berada di State 0 Konvensional—belum ada sensor atau dashboard. Periksa ketiga zona: Bed A, Tangki Air, serta Pompa dan Sakelar Manual.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S04: {
    cueId: 'DUB-S04',
    sceneId: 'S04',
    title: 'Praktik Penyiraman Manual',
    subtitle:
      'Inspeksi media Bed A, nyalakan lalu matikan sakelar pompa manual setelah media berubah, kemudian uji skenario petugas pergi dan pompa lupa dimatikan.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S05: {
    cueId: 'DUB-S05',
    sceneId: 'S05',
    title: 'Identifikasi Masalah Manual',
    subtitle:
      'Catat hasil observasimu, pilih minimal dua kelemahan sistem manual, dan tulis usulan otomatisasi untuk menyusun Problem Identification Report.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S06: {
    cueId: 'DUB-S06',
    sceneId: 'S06',
    title: 'Misi 2 — Arsitektur IPO',
    subtitle:
      'Susun rancangan solusi dengan menempatkan komponen yang tepat ke slot Input, Process, dan Output. Ingat batas aman pin GPIO terhadap beban pompa.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S07: {
    cueId: 'DUB-S07',
    sceneId: 'S07',
    title: 'Misi 2 — Engineering Workshop',
    subtitle:
      'Bandingkan spesifikasi teknis setiap perangkat di meja kerja. Pilih tepat enam komponen wajib yang benar-benar dibutuhkan sistem irigasi Bed A.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S08: {
    cueId: 'DUB-S08',
    sceneId: 'S08',
    title: 'Misi 2 — Instalasi Perangkat',
    subtitle:
      'Pasang keenam perangkat ke zona yang tepat. Pastikan sensor berada di zona akar Bed A, modul kontrol di kotak panel, dan selang mengarah ke Bed A.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S09: {
    cueId: 'DUB-S09',
    sceneId: 'S09',
    title: 'Misi 2 — Wiring Station',
    subtitle:
      'Rangkai kabel sinyal Sensor ke GPIO34, kendali GPIO26 ke Driver MOSFET lalu Pompa 12V, catu daya 5V/12V/3V3, serta Common Ground bersama.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S10: {
    cueId: 'DUB-S10',
    sceneId: 'S10',
    title: 'Misi 2 — Kalibrasi & Uji Aktuator',
    subtitle:
      'Ambil referensi ADC kering dan basah untuk mengkalibrasi sensor, lalu uji pompa lewat Driver MOSFET dan pastikan hanya Bed A yang terairi.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S11: {
    cueId: 'DUB-S11',
    sceneId: 'S11',
    title: 'Misi 3 — Konfigurasi Jaringan',
    subtitle:
      'Hubungkan perangkat bed-a ke jaringan virtual Greenhouse-Lab dan broker mqtt://lab-broker dengan interval pengiriman telemetri 2 detik.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S12: {
    cueId: 'DUB-S12',
    sceneId: 'S12',
    title: 'Misi 3 — Komunikasi MQTT & Uji Salah Topik',
    subtitle:
      'Atur publish topic greenhouse/bed-a/telemetry, amati paket JSON tiap 2 detik, lalu uji skenario salah topik hingga kamu bisa memperbaikinya kembali.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S13: {
    cueId: 'DUB-S13',
    sceneId: 'S13',
    title: 'Misi 3 — Dashboard Builder',
    subtitle:
      'Tambahkan empat widget pada dashboard kosong, hubungkan ke broker melalui subscribe topic yang tepat, dan verifikasi data live masuk lewat MQTT.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
});

export function getActiveVoiceOverCue(state) {
  if (!state) return VOICE_OVER_CUES.S00;
  if (state.sceneId === 'S02') {
    const page = state.learning?.materiPage || 1;
    return VOICE_OVER_CUES[`S02-M${page}`] || VOICE_OVER_CUES['S02-M1'];
  }
  if (state.sceneId === 'S03') {
    return state.s03Phase === 'EXPLORE' ? VOICE_OVER_CUES.S03_EXPLORE : VOICE_OVER_CUES.S03_LOBBY;
  }
  return VOICE_OVER_CUES[state.sceneId] || VOICE_OVER_CUES.S00;
}
