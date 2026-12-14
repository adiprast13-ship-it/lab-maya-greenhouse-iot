# Known Issues & Honest Limitations (`CP06`, `5fc3dd0`)

- **Open S0 (Blocker):** `0`
- **Open S1 (Critical):** `0`
- **Open S2 (Major):** `0`

## Open S3 / Honest Scope Limitations (Non-Blocking for Gate `CP06`)

| ID | Severity | Kategori | Deskripsi Jujur & Rencana Penanganan |
|---|---|---|---|
| `GHS-REV-007` | S3 | Cross-Device `NOT_RUN` | Pengujian otomatis baru dijalankan pada Chrome macOS arm64. Pengujian fisik perangkat sekolah Windows (Intel Core i3 / RAM 8 GB), Linux, Firefox, Safari otomatis macOS/iOS, Android/iPhone, dan uji kelas siswa nyata masih berstatus `NOT_RUN` (dijadwalkan di `CP08` / `CP13`). |
| `CP10-VO-PENDING` | S3 | Audio `PENDING_OWNER_RECORDING` | `0 / 46` rekaman suara asli Owner terintegrasi (`36` cue runtime aktif menampilkan subtitel sinkron Bahasa Indonesia + tombol ulangi/lewati/mute; nol TTS atau voice clone). Integrasi dubbing asli dijadwalkan pada `CP10`. |
| `OFFLINE-CLIENT-TRUST` | Info | Security Model | Aplikasi berjalan 100% offline di sisi klien browser tanpa server autentikasi. Sandbox 5 lapis & validasi snapshot `v8` melindungi aplikasi dari bug, manipulasi naif, dan kode siswa adversarial, tetapi tidak mengklaim anti-cheat absolut terhadap pengguna dengan akses penuh DevTools lokal. |
| `SCOPE-LOCK-CP07-CP15` | Info | Governance Lock | `M5` (`CP07`: Fault & Debugging `S18`–`S22`), `M6` (`CP11`: Evaluasi & Laporan `S23`–`S27`), dan `CP12` Bed B tetap sengaja `LOCKED` sampai Owner menyetujui Gate `CP06`. |
