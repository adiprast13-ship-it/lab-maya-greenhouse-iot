## Delta Re-Audit CP05-R1

**Keputusan gate: `APPROVE_WITH_NOTES`**

### Temuan terbuka

- S0: **0**
- S1: **0**
- S2: **0**
- S3 baru dari delta audit: **1**
- Limitasi S3 yang sudah terdaftar: **3 OPEN**, ditambah 1 timing jitter berstatus `OBSERVED / PASSED`

Temuan S3 baru: judul kolom masih menyebut revisi `85a2559`, sedangkan isi dan bukti sudah menggunakan `1ce941d`: [OFFLINE_DISTRIBUTION.md:36](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/OFFLINE_DISTRIBUTION.md:36). Ini kesalahan dokumentasi minor, tidak memengaruhi artefak aplikasi.

### Hasil independen

- Diff `85a2559..1ce941d`: tepat **4 file**, 130 insertions/15 deletions; diaudit baris demi baris.
- Diff `1ce941d..HEAD -- app/`: **0**.
- Arsip evidence CP00, CP01, CP02, CP03, CP03-R1, CP04, CP05: **0 diff**.
- `git diff --check`: bersih.
- Unit rerun: **30/30 PASS**, exit 0, durasi lokal **113.126917 ms**. Angka arsip **112.512583 ms** cocok persis dengan log 01.
- Build rerun: **PASS**, 26 modul, **642 ms** lokal. Bundle tetap **741.50 kB / 200.98 kB gzip**; angka arsip build **639 ms** cocok dengan log 04.
- `dist/index.html`: **2.0M**; seluruh `dist/`: **4.7M**.

### Verifikasi keamanan dan single-file

- Tepat 1 tag `<script>`.
- SHA-256 dihitung langsung dari byte isi script:  
  `sha256-IeiODDfpZz1tyZREgiTWvUBLrgISj6ViAElc40kfp+A=`
- Nilai tersebut cocok **100% byte-for-byte** dengan meta CSP.
- `unsafe-inline` pada `script-src`: **0**
- `type="module"`: **0**
- `crossorigin`: **0**
- `__GHS_CP03__` di `dist/`: **0**
- `innerHTML` di `src/`: **0**
- “distraktor” di distribusi: **0**
- Ketiga WebP Opsi D terverifikasi melalui kecocokan SHA-256 payload data URI dengan file asal; **3 payload unik**, semuanya tertanam.

### Konsistensi bukti

- Seluruh **12 JSON tracked valid**.
- Angka utama dalam laporan cocok dengan logs 01–10: `112.512583 ms`, `639 ms`, `741.50/200.98 kB`, `2.0M/4.7M`, reduced-motion `233 ms`, dan `loneStandaloneHtmlVerified: true`.
- VO terverifikasi: **34** baris register, **20** cue katalog kode, **0/34** rekaman Owner.
- Status E2E builder dari log tetap PASS, tetapi **E2E independen audit ini `NOT_RUN / BLOCKED_SANDBOX_EPERM`**. Percobaan `test:e2e:offline-file` gagal sebelum test berjalan karena Chrome abort dan sandbox menolak kill dengan `EPERM`; hasil itu tidak dinyatakan sebagai PASS.
- Safari/Firefox/Windows/perangkat fisik tetap jujur berstatus `NOT_RUN`.

Tidak ada file proyek yang saya edit dan tidak ada commit dibuat. Build hanya meregenerasi artefak ignored; status tracked tetap bersih.