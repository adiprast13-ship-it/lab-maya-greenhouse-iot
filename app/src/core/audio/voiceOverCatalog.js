/**
 * CP05-R1 / GHS-SUP-006 Scene Voice-Over Cue & Subtitle Catalog.
 *
 * Audio Governance Policy (GHS-SUP-005 §47 & Owner Authorization 2026-12-16 00:37 WIB):
 * - ZERO unauthorized TTS synthesis or unapproved AI voice cloning is used.
 * - Active CP10 runtime playback provenance is tracked in `ownerDubbingManifest.js`
 *   (`OWNER_AUTHORIZED_LOCAL_OMNIVOICE_CLONE`, generated locally offline from Owner's own voice sample
 *   `ref_9s.wav`, replaceable at any time with direct Owner microphone recordings).
 * - Active runtime covers 41 scene/subscene cues:
 *   S00 (1) + S01 (1) + MAT-01..MAT-18 (18) + S03_LOBBY (1) + S03_EXPLORE (1) + S04..S22 (19) = 41.
 * - Full reconciled register (including S23..S27 locked for CP11–CP12) = 46 cues in docs/production/AUDIO_CUE_REGISTER.md & ownerDubbingManifest.js.
 * - Categorized strictly into: MATERI | INSTRUKSI_PRAKTIK | FEEDBACK | EVALUASI.
 */

export const AUDIO_CATEGORIES = Object.freeze({
  MATERI: 'MATERI',
  INSTRUKSI_PRAKTIK: 'INSTRUKSI_PRAKTIK',
  FEEDBACK: 'FEEDBACK',
  EVALUASI: 'EVALUASI',
});

export const VOICE_OVER_CUES = Object.freeze({
  S00: {
    cueId: 'DUB-S00',
    sceneId: 'S00',
    category: AUDIO_CATEGORIES.MATERI,
    trigger: 'Masuk sampul atau klik Ulangi Narasi',
    title: 'Sampul Lab Maya Smart Greenhouse IoT',
    subtitle:
      'Selamat datang di Lab Maya Smart Greenhouse IoT. Dari pertanian manual menuju pertanian cerdas—mari bangun sistem irigasi otomatis langkah demi langkah.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S01: {
    cueId: 'DUB-S01',
    sceneId: 'S01',
    category: AUDIO_CATEGORIES.INSTRUKSI_PRAKTIK,
    trigger: 'Masuk halaman identitas peserta',
    title: 'Identitas Sesi Lokal',
    subtitle:
      'Masukkan nama siswa atau kelompokmu. Data tersimpan lokal di perangkat ini untuk mencatat Engineering Journal praktikum tanpa login server luar.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },

  // ===== MATERI VISUAL MAT-01 .. MAT-18 (S02-M1 .. S02-M18) =====
  'S02-M1': {
    cueId: 'DUB-MAT-01',
    sceneId: 'S02',
    subsceneId: 'S02-M1',
    matId: 'MAT-01',
    category: AUDIO_CATEGORIES.MATERI,
    trigger: 'Buka MAT-01',
    title: 'MAT-01 — Pengenalan Smart Greenhouse',
    subtitle:
      'Di Lab Maya ini kamu memulai dari greenhouse melon konvensional State 0, lalu secara bertahap membangunnya menjadi sistem IoT otomatis yang andal.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  'S02-M2': {
    cueId: 'DUB-MAT-02',
    sceneId: 'S02',
    subsceneId: 'S02-M2',
    matId: 'MAT-02',
    category: AUDIO_CATEGORIES.MATERI,
    trigger: 'Buka MAT-02',
    title: 'MAT-02 — Permasalahan Pengairan Konvensional',
    subtitle:
      'Saat pengairan bergantung pada sakelar manual, petugas pergi terlalu lama membuat media kering, sedangkan lupa mematikan pompa membuat boros air.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  'S02-M3': {
    cueId: 'DUB-MAT-03',
    sceneId: 'S02',
    subsceneId: 'S02-M3',
    matId: 'MAT-03',
    category: AUDIO_CATEGORIES.MATERI,
    trigger: 'Buka MAT-03',
    title: 'MAT-03 — Input, Process, Output & Feedback',
    subtitle:
      'Sistem kendali bekerja dalam siklus Input membaca sensor, Process mengambil keputusan di ESP32, Output menggerakkan pompa, dan Feedback membaca hasil siram.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  'S02-M4': {
    cueId: 'DUB-MAT-04',
    sceneId: 'S02',
    subsceneId: 'S02-M4',
    matId: 'MAT-04',
    category: AUDIO_CATEGORIES.MATERI,
    trigger: 'Buka MAT-04',
    title: 'MAT-04 — Sensor Kelembapan Media Tanam',
    subtitle:
      'Sensor kapasitif harus dipasang tepat di zona akar Bed A agar pembacaan Kering di bawah 35 persen, Ideal 35 sampai 65 persen, dan Basah di atas 65 persen akurat.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  'S02-M5': {
    cueId: 'DUB-MAT-05',
    sceneId: 'S02',
    subsceneId: 'S02-M5',
    matId: 'MAT-05',
    category: AUDIO_CATEGORIES.MATERI,
    trigger: 'Buka MAT-05',
    title: 'MAT-05 — Aktuator & Pompa Air DC 12V',
    subtitle:
      'Pompa DC 12 volt mengalirkan air dari tangki ke selang Bed A hanya jika pompa aktif, tangki berisi air, dan jalur selang terpasang—sementara Bed B tetap terisolasi.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  'S02-M6': {
    cueId: 'DUB-MAT-06',
    sceneId: 'S02',
    subsceneId: 'S02-M6',
    matId: 'MAT-06',
    category: AUDIO_CATEGORIES.MATERI,
    trigger: 'Buka MAT-06',
    title: 'MAT-06 — ESP32 & Driver MOSFET',
    subtitle:
      'Pin GPIO ESP32 hanya memberi sinyal kecil 3,3 volt. Gunakan Driver MOSFET dan dioda flyback sebagai perantara aman—jangan sambungkan pompa 12 volt langsung ke GPIO.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  'S02-M7': {
    cueId: 'DUB-MAT-07',
    sceneId: 'S02',
    subsceneId: 'S02-M7',
    matId: 'MAT-07',
    category: AUDIO_CATEGORIES.MATERI,
    trigger: 'Buka MAT-07',
    title: 'MAT-07 — Instalasi & Wiring Aman',
    subtitle:
      'Rangkaian aman terdiri dari 10 kabel wajib: jalur daya 5V, 12V, dan 3V3, sinyal GPIO34 dan GPIO26, keluaran MOSFET ke pompa, serta Common Ground bersama.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  'S02-M8': {
    cueId: 'DUB-MAT-08',
    sceneId: 'S02',
    subsceneId: 'S02-M8',
    matId: 'MAT-08',
    category: AUDIO_CATEGORIES.MATERI,
    trigger: 'Buka MAT-08',
    title: 'MAT-08 — Kalibrasi Perangkat Sensor',
    subtitle:
      'ESP32 membaca sensor sebagai angka mentah ADC. Kalibrasi titik kering dan basah dengan rentang minimal 400 mengubah ADC mentah menjadi persen kelembapan.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  'S02-M9': {
    cueId: 'DUB-MAT-09',
    sceneId: 'S02',
    subsceneId: 'S02-M9',
    matId: 'MAT-09',
    category: AUDIO_CATEGORIES.MATERI,
    trigger: 'Buka MAT-09',
    title: 'MAT-09 — Jaringan Lokal & IoT',
    subtitle:
      'Setiap perangkat IoT membutuhkan identitas unik bed-a, segmen jaringan lokal Greenhouse-Lab, alamat broker internal, dan interval telemetri 2 detik.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  'S02-M10': {
    cueId: 'DUB-MAT-10',
    sceneId: 'S02',
    subsceneId: 'S02-M10',
    matId: 'MAT-10',
    category: AUDIO_CATEGORIES.MATERI,
    trigger: 'Buka MAT-10',
    title: 'MAT-10 — Publish, Subscribe & MQTT Broker',
    subtitle:
      'Pada protokol MQTT, perangkat mempublish paket JSON ke broker pada topik greenhouse/bed-a/telemetry. Subscriber hanya menerima pesan jika topiknya persis cocok.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  'S02-M11': {
    cueId: 'DUB-MAT-11',
    sceneId: 'S02',
    subsceneId: 'S02-M11',
    matId: 'MAT-11',
    category: AUDIO_CATEGORIES.MATERI,
    trigger: 'Buka MAT-11',
    title: 'MAT-11 — Dashboard Monitoring Berbasis Broker',
    subtitle:
      'Dashboard dimulai kosong. Kamu menyusun empat widget pemantauan lalu menghubungkannya melalui subscribe topic agar seluruh nilai berasal asli dari broker.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  'S02-M12': {
    cueId: 'DUB-MAT-12',
    sceneId: 'S02',
    subsceneId: 'S02-M12',
    matId: 'MAT-12',
    category: AUDIO_CATEGORIES.MATERI,
    trigger: 'Buka MAT-12',
    title: 'MAT-12 — Algoritma Otomatisasi',
    subtitle:
      'Algoritma mengubah aturan penyiraman menjadi langkah keputusan flowchart yang jelas—memeriksa kelembapan dan validitas sensor sebelum menyalakan atau mematikan pompa.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  'S02-M13': {
    cueId: 'DUB-MAT-13',
    sceneId: 'S02',
    subsceneId: 'S02-M13',
    matId: 'MAT-13',
    category: AUDIO_CATEGORIES.MATERI,
    trigger: 'Buka MAT-13',
    title: 'MAT-13 — Histeresis Pengendali Pompa',
    subtitle:
      'Histeresis memakai dua ambang, 35 dan 45 persen, agar pompa tidak hidup-mati cepat di satu angka. Coba geser simulator interaktif untuk melihat zona tahannya.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  'S02-M14': {
    cueId: 'DUB-MAT-14',
    sceneId: 'S02',
    subsceneId: 'S02-M14',
    matId: 'MAT-14',
    category: AUDIO_CATEGORIES.MATERI,
    trigger: 'Buka MAT-14',
    title: 'MAT-14 — Class & Object pada Greenhouse',
    subtitle:
      'Dalam pemrograman berorientasi objek, Class adalah cetak biru perangkat seperti SoilSensor dan WaterPump, sedangkan Object adalah perangkat nyata yang bekerja di Bed A.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  'S02-M15': {
    cueId: 'DUB-MAT-15',
    sceneId: 'S02',
    subsceneId: 'S02-M15',
    matId: 'MAT-15',
    category: AUDIO_CATEGORIES.MATERI,
    trigger: 'Buka MAT-15',
    title: 'MAT-15 — Property, Method & Constructor',
    subtitle:
      'Constructor menyiapkan konfigurasi awal objek, Property menyimpan data statusnya, dan Method menjalankan aksi seperti membaca kelembapan atau menyalakan pompa.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  'S02-M16': {
    cueId: 'DUB-MAT-16',
    sceneId: 'S02',
    subsceneId: 'S02-M16',
    matId: 'MAT-16',
    category: AUDIO_CATEGORIES.MATERI,
    trigger: 'Buka MAT-16',
    title: 'MAT-16 — Komposisi Program OOP',
    subtitle:
      'Class IrrigationController menyatukan sensor dan pompa untuk diuji pada Test Runner T01 hingga T10 di Coding Station—hanya kode lulus uji yang boleh mengendalikan mode AUTO.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  'S02-M17': {
    cueId: 'DUB-MAT-17',
    sceneId: 'S02',
    subsceneId: 'S02-M17',
    matId: 'MAT-17',
    category: AUDIO_CATEGORIES.MATERI,
    trigger: 'Buka MAT-17',
    title: 'MAT-17 — Fault, Debugging & Fail-Safe',
    subtitle:
      'Sistem andal menandai data jaringan putus lebih dari 6 detik sebagai stale dan mematikan pompa secara aman jika sensor gagal selama 10 detik.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  'S02-M18': {
    cueId: 'DUB-MAT-18',
    sceneId: 'S02',
    subsceneId: 'S02-M18',
    matId: 'MAT-18',
    category: AUDIO_CATEGORIES.MATERI,
    trigger: 'Buka MAT-18',
    title: 'MAT-18 — Evaluasi, Skalabilitas & Penugasan Misi 1',
    subtitle:
      'Materi pengantar tuntas! Arsitektur OOP kelak memudahkan ekspansi ke Bed B. Sekarang terima tugasmu dan mari melangkah masuk ke greenhouse State 0.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },

  // ===== PRAKTIK MISI 1–3 (S03–S13) =====
  S03_LOBBY: {
    cueId: 'DUB-S03-LOBBY',
    sceneId: 'S03',
    category: AUDIO_CATEGORIES.INSTRUKSI_PRAKTIK,
    trigger: 'Masuk lobi tampak luar greenhouse State 0',
    title: 'Lobi Greenhouse State 0',
    subtitle:
      'Hari ini kamu menjaga greenhouse melon sekolah. Amati dua bedeng di balik kaca, lalu tekan tombol START merah untuk membuka pintu dan masuk.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S03_EXPLORE: {
    cueId: 'DUB-S03',
    sceneId: 'S03',
    category: AUDIO_CATEGORIES.INSTRUKSI_PRAKTIK,
    trigger: 'Kamera berhenti di lorong interior State 0',
    title: 'Eksplorasi Greenhouse Konvensional',
    subtitle:
      'Kita sudah di dalam State 0 Konvensional—belum ada sensor digital maupun dashboard. Periksa ketiga zona: Bed A, Tangki Air, serta Pompa dan Sakelar Manual.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S04: {
    cueId: 'DUB-S04',
    sceneId: 'S04',
    category: AUDIO_CATEGORIES.INSTRUKSI_PRAKTIK,
    trigger: 'Masuk scene S04 Penyiraman Manual',
    title: 'Praktik Penyiraman Manual',
    subtitle:
      'Inspeksi media Bed A, nyalakan lalu matikan sakelar pompa manual setelah media berubah, kemudian uji skenario petugas pergi 4 jam dan pompa lupa dimatikan.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S05: {
    cueId: 'DUB-S05',
    sceneId: 'S05',
    category: AUDIO_CATEGORIES.EVALUASI,
    trigger: 'Masuk scene S05 Identifikasi Masalah',
    title: 'Identifikasi Masalah Manual',
    subtitle:
      'Pilih temuan observasimu, minimal dua kelemahan pengairan manual, dan kebutuhan otomatisasi yang tepat untuk melengkapi Problem Identification Report.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S06: {
    cueId: 'DUB-S06',
    sceneId: 'S06',
    category: AUDIO_CATEGORIES.INSTRUKSI_PRAKTIK,
    trigger: 'Masuk scene S06 Design Solution',
    title: 'Misi 2 — Arsitektur IPO',
    subtitle:
      'Susun rancangan solusi dengan menempatkan komponen tepat ke slot Input, Process, dan Output. Ingat batas aman arus pin GPIO terhadap beban pompa.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S07: {
    cueId: 'DUB-S07',
    sceneId: 'S07',
    category: AUDIO_CATEGORIES.INSTRUKSI_PRAKTIK,
    trigger: 'Masuk scene S07 Engineering Workshop',
    title: 'Misi 2 — Engineering Workshop',
    subtitle:
      'Bandingkan spesifikasi teknis setiap perangkat di meja kerja. Pilih tepat enam komponen wajib yang benar-benar diperlukan sistem irigasi Bed A.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S08: {
    cueId: 'DUB-S08',
    sceneId: 'S08',
    category: AUDIO_CATEGORIES.INSTRUKSI_PRAKTIK,
    trigger: 'Masuk scene S08 Instalasi Perangkat',
    title: 'Misi 2 — Instalasi Perangkat',
    subtitle:
      'Pasang keenam perangkat ke zona snap yang tepat. Pastikan sensor berada di zona akar Bed A, modul kontrol di kotak panel, dan selang mengarah ke Bed A.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S09: {
    cueId: 'DUB-S09',
    sceneId: 'S09',
    category: AUDIO_CATEGORIES.INSTRUKSI_PRAKTIK,
    trigger: 'Masuk scene S09 Wiring Station',
    title: 'Misi 2 — Wiring Station',
    subtitle:
      'Rangkai 10 kabel wajib: Sensor ke GPIO34, kendali GPIO26 ke Driver MOSFET lalu Pompa 12V, daya 5V/12V/3V3, serta Common Ground bersama.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S10: {
    cueId: 'DUB-S10',
    sceneId: 'S10',
    category: AUDIO_CATEGORIES.INSTRUKSI_PRAKTIK,
    trigger: 'Masuk scene S10 Hardware Testing',
    title: 'Misi 2 — Kalibrasi & Uji Aktuator',
    subtitle:
      'Ambil referensi ADC kering dan basah untuk mengkalibrasi sensor, lalu uji pompa lewat Driver MOSFET dan pastikan hanya Bed A yang terairi.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S11: {
    cueId: 'DUB-S11',
    sceneId: 'S11',
    category: AUDIO_CATEGORIES.INSTRUKSI_PRAKTIK,
    trigger: 'Masuk scene S11 Network Configuration',
    title: 'Misi 3 — Konfigurasi Jaringan',
    subtitle:
      'Hubungkan perangkat bed-a ke jaringan lokal Greenhouse-Lab dan broker mqtt://lab-broker dengan interval pengiriman telemetri 2 detik.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S12: {
    cueId: 'DUB-S12',
    sceneId: 'S12',
    category: AUDIO_CATEGORIES.INSTRUKSI_PRAKTIK,
    trigger: 'Masuk scene S12 MQTT Communication',
    title: 'Misi 3 — Komunikasi MQTT & Uji Salah Topik',
    subtitle:
      'Atur publish topic greenhouse/bed-a/telemetry, amati paket JSON tiap 2 detik, lalu uji skenario salah topik hingga kamu bisa memperbaikinya kembali.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S13: {
    cueId: 'DUB-S13',
    sceneId: 'S13',
    category: AUDIO_CATEGORIES.EVALUASI,
    trigger: 'Masuk scene S13 Dashboard Builder',
    title: 'Misi 3 — Dashboard Builder',
    subtitle:
      'Tambahkan empat widget pada dashboard kosong, hubungkan ke broker melalui subscribe topic yang tepat, dan verifikasi data live masuk lewat MQTT.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S14: {
    cueId: 'DUB-S14',
    sceneId: 'S14',
    category: AUDIO_CATEGORIES.INSTRUKSI_PRAKTIK,
    trigger: 'Masuk scene S14 Algorithm Design (Flowchart Builder)',
    title: 'Misi 4 — Perancangan Algoritma & Flowchart',
    subtitle:
      'Sistem yang terhubung belum tentu otomatis. Susun blok flowchart pengendali histeresis dan uji langsung pada nilai ambang 35% hingga 45%.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S15: {
    cueId: 'DUB-S15',
    sceneId: 'S15',
    category: AUDIO_CATEGORIES.MATERI,
    trigger: 'Masuk scene S15 OOP Learning',
    title: 'Misi 4 — Pemrograman Berorientasi Objek (OOP)',
    subtitle:
      'Petakan perangkat virtual greenhouse menjadi tiga class nyata: SoilSensor, WaterPump, dan IrrigationController lengkap dengan property, method, dan constructor.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S16: {
    cueId: 'DUB-S16',
    sceneId: 'S16',
    category: AUDIO_CATEGORIES.INSTRUKSI_PRAKTIK,
    trigger: 'Masuk scene S16 Coding Station',
    title: 'Misi 4 — Coding Station & Sandbox Test Runner',
    subtitle:
      'Lengkapi starter code IrrigationController.evaluate(), jalankan pada sandbox terisolasi, perbaiki error bila muncul, dan tuntaskan seluruh uji T01 hingga T10.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S17: {
    cueId: 'DUB-S17',
    sceneId: 'S17',
    category: AUDIO_CATEGORIES.EVALUASI,
    trigger: 'Masuk scene S17 System Integration (Mode AUTO)',
    title: 'Misi 4 — Integrasi Sistem & Mode AUTO',
    subtitle:
      'Programmu kini mengendalikan mikrokontroler virtual Bed A. Aktifkan mode AUTO dan amati bagaimana logika kodemu menyalakan dan mematikan pompa secara nyata.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S18: {
    cueId: 'DUB-S18',
    sceneId: 'S18',
    category: AUDIO_CATEGORIES.INSTRUKSI_PRAKTIK,
    trigger: 'Masuk scene S18 Normal Operation & Fluctuation Test',
    title: 'Misi 5 — Operasi Normal & Uji Kestabilan Fluktuasi',
    subtitle:
      'Catat baseline operasi normal terlebih dahulu, lalu uji nilai kelembapan yang berfluktuasi di sekitar ambang batas untuk membuktikan keunggulan histeresis dibanding kendali satu ambang.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S19: {
    cueId: 'DUB-S19',
    sceneId: 'S19',
    category: AUDIO_CATEGORIES.INSTRUKSI_PRAKTIK,
    trigger: 'Masuk scene S19 Network Failure',
    title: 'Misi 5 — Simulasi Gangguan Jaringan MQTT',
    subtitle:
      'Putuskan jaringan komunikasi MQTT. Amati apakah kontrol lokal tetap bekerja sementara dashboard menandai data lama setelah enam detik, lalu pulihkan kembali koneksi.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S20: {
    cueId: 'DUB-S20',
    sceneId: 'S20',
    category: AUDIO_CATEGORIES.INSTRUKSI_PRAKTIK,
    trigger: 'Masuk scene S20 Sensor Failure',
    title: 'Misi 5 — Simulasi Gangguan & Timeout Sensor 10 Detik',
    subtitle:
      'Uji perlindungan startup dan hentikan sampel sensor ketika pompa sedang menyala. Tanpa data valid selama sepuluh detik, sistem tidak boleh terus menyiram tanpa batas.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S21: {
    cueId: 'DUB-S21',
    sceneId: 'S21',
    category: AUDIO_CATEGORIES.INSTRUKSI_PRAKTIK,
    trigger: 'Masuk scene S21 Debugging Station',
    title: 'Misi 5 — Debugging Station & Kebijakan Fault Latch',
    subtitle:
      'Baca log kesalahan, diagnosis penyebabnya, perbaiki kode pengendali agar menerapkan timeout 10 detik dan fault latch, lalu uji ulang dan konfirmasi pemulihan sistem.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
  S22: {
    cueId: 'DUB-S22',
    sceneId: 'S22',
    category: AUDIO_CATEGORIES.EVALUASI,
    trigger: 'Masuk scene S22 Final Commissioning',
    title: 'Misi 5 — Final Commissioning (World State 4 Reliable)',
    subtitle:
      'Periksa seluruh dua belas syarat keandalan dari perangkat keras hingga pemulihan fault latch. Selesaikan commissioning untuk mencapai status Reliable Smart Greenhouse.',
    audioStatus: 'PENDING_OWNER_RECORDING',
  },
});

export const FEEDBACK_AUDIO_CUES = Object.freeze({
  SUCCESS: {
    cueId: 'FB-SUCCESS',
    category: AUDIO_CATEGORIES.FEEDBACK,
    chimeType: 'success',
    subtitle: 'Langkah tepat! Bukti tindakanmu telah dicatat di Engineering Journal.',
    audioStatus: 'WEBAUDIO_CHIME_READY',
  },
  ERROR: {
    cueId: 'FB-ERROR',
    category: AUDIO_CATEGORIES.FEEDBACK,
    chimeType: 'error',
    subtitle: 'Periksa kembali konfigurasi atau sambunganmu sesuai umpan balik sistem.',
    audioStatus: 'WEBAUDIO_CHIME_READY',
  },
  MISSION_COMPLETE: {
    cueId: 'FB-MISSION-COMPLETE',
    category: AUDIO_CATEGORIES.FEEDBACK,
    chimeType: 'complete',
    subtitle: 'Misi tuntas! Laporan praktikum dan bukti telah tersimpan.',
    audioStatus: 'WEBAUDIO_CHIME_READY',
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
