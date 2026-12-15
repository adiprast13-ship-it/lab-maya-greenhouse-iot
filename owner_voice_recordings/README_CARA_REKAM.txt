====================================================================
FOLDER MASUK REKAMAN SUARA ASLI OWNER — LAB MAYA SMART GREENHOUSE IoT
====================================================================

Folder ini khusus untuk menaruh berkas rekaman suara asli Owner
(format .wav, .m4a, .mp3, .ogg, atau .webm — misalnya dari:
  1. Alat rekam offline: tools/Studio_Rekam_Suara_Owner.html, ATAU
  2. Voice Memos iPhone / MacBook).

KEAMANAN PRIVASI:
Berkas audio di dalam folder ini otomatis diabaikan oleh Git (.gitignore)
agar rekaman mentah pribadi Owner tidak pernah terunggah ke repositori publik
tanpa persetujuan eksplisit Owner.

PENAMAAN BERKAS (PILIH SALAH SATU YANG PALING MUDAH):
- Gunakan ID cue dari naskah:
  DUB-S00.m4a, DUB-S01.m4a, DUB-MAT-01.m4a ... DUB-MAT-18.m4a,
  DUB-S03-LOBBY.m4a, DUB-S03.m4a ... DUB-S27.m4a
- Atau dengan nomor urut di depan (tetap dikenali otomatis):
  01_DUB-S00.wav, 02_DUB-S01.wav, 03_DUB-MAT-01.wav ... dst.

LANGKAH PEMROSESAN OTOMATIS (SETELAH BERKAS DITARUH DI SINI):
Cukup beri tahu Builder (AGY) bahwa rekaman sudah ditaruh di folder ini,
atau jalankan dari folder app/:
  npm run audio:master

Pipeline FFmpeg lokal (biaya Rp0) akan otomatis melakukan:
- pembersihan noise ringan & filter 75 Hz - 14,5 kHz tanpa mengubah karakter suara asli,
- pemotongan jeda hening berlebihan tanpa memotong awal/akhir kata,
- normalisasi kenyaringan seragam (-16 LUFS, puncak maks <= -1,5 dBTP, nol clipping),
- fade-in & fade-out lembut, konversi MP3 mono 44,1 kHz yang ringan untuk laptop sekolah,
- pemasangan otomatis ke aplikasi offline & uji verifikasi sinkronisasi subtitel.
