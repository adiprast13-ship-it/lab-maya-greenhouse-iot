## Delta Re-Audit CP05-R1 — `85a2559`

**Keputusan akhir: `APPROVE_WITH_NOTES`**

### Temuan

- **S0 terbuka:** 0
- **S1 terbuka:** 0
- **S2 terbuka:** 0
- **S3 terbuka:** 3 catatan non-blocking yang sudah terdaftar:
  - Pengujian lintas perangkat/OS belum dijalankan.
  - Benchmark Ruang Murid dibatasi akses.
  - Evaluasi performa bundel IIFE pada Core i3 belum dijalankan.

Tambahan catatan dokumentasi ringan:

- [KNOWN_ISSUES.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/evidence/checkpoints/CP05-R1/KNOWN_ISSUES.md:1) masih memberi label revisi `4080e0b`, bukan `85a2559`.
- [DEVICE_COMPATIBILITY.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/DEVICE_COMPATIBILITY.md:26) masih menyebut nilai terukur pada `4080e0b`, padahal angka IIFE tersebut berasal dari build `85a2559`.

### Hasil verifikasi independen

- Delta `4080e0b..85a2559`: tepat **5 file aplikasi**, 289 tambahan/4 penghapusan; audit baris demi baris tidak menemukan regresi correctness/security yang memblokir.
- `git diff 85a2559..HEAD -- app/`: **0 diff**.
- Arsip CP00–CP05: **0 diff** pada `4080e0b..85a2559` dan `85a2559..HEAD`.
- Unit mandiri: **30/30 PASS**, durasi lokal `119.855458 ms`. Angka arsip `105.734833 ms` cocok persis dengan log 01.
- Build mandiri: **PASS**, 26 modul, `741.34 kB / 200.95 kB gzip`; waktu lokal `648 ms`. Angka arsip `642 ms` cocok dengan log 04.
- `dist/index.html` benar memuat:
  - `<script defer src="./assets/greenhouse-app-*.js">`
  - `<link rel="stylesheet" href="./assets/style-*.css">`
- Hasil statis: `type="module"` 0, `crossorigin` 0, `__GHS_CP03__` 0, `innerHTML` di `src/` 0, distraktor 0.
- CSP tetap ketat: `script-src 'self'`, tanpa `unsafe-inline` untuk skrip.
- Seluruh **12 JSON tracked valid**.
- Angka tujuh dokumen cocok dengan log 01–10: termasuk `229 ms`, log 10 berstatus PASS, dan VO **34 register / 20 katalog / 0 rekaman**.
- Worktree tracked tetap bersih; tidak ada file proyek yang diedit dan tidak ada commit dibuat.

### Status E2E independen

`offline_file_launch.test.mjs` yang saya jalankan sendiri berstatus **`BLOCKED_SANDBOX_EPERM / NOT_RUN`**: Chrome abort saat launch dan sandbox menolak kill proses dengan `EPERM`.

Karena itu saya **tidak mengklaim PASS independen**. PASS direct `file://` tetap didukung oleh bukti arsip log 10 pada `85a2559`, tetapi belum direproduksi dalam lingkungan audit ini. Catatan tersebut, bersama dua label revisi dokumentasi yang tertinggal, membuat keputusan tetap **`APPROVE_WITH_NOTES`**, bukan `APPROVE`.