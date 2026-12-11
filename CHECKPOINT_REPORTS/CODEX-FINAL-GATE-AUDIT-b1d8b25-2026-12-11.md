# LAPORAN MANDAT AUDIT FINAL GATE CP03 → CP04

**Proyek:** Lab Maya Smart Greenhouse IoT (`GHS-001`)  
**Repo publik:** https://github.com/adiprast13-ship-it/lab-maya-greenhouse-iot  
**Cabang:** `pilot/ghs-001`  
**Revisi kode/aset:** `1cc8703`  
**HEAD dokumentasi/audit:** `b1d8b25`  
**Tanggal audit:** 11 Desember 2026 WIB  
**Reviewer:** Codex — GHS-TECH-REVIEW independen

## 1. Integritas revisi

| Pemeriksaan | Hasil aktual | Status |
|---|---|---|
| `git remote -v` | Fetch/push menunjuk ke repo publik resmi | PASS |
| `git branch --show-current` | `pilot/ghs-001` | PASS |
| `git rev-parse --short HEAD` | `b1d8b25` | PASS |
| Remote-tracking `origin/pilot/ghs-001` | `b1d8b25`, sama dengan HEAD lokal | PASS |
| `git diff 1cc8703..HEAD -- app/` | Kosong | PASS |
| `TEST_RESULTS.json` | 15 record; 15/15 memakai `app v0.2.2 (1cc8703)`; mismatch 0 | PASS |
| Status record JSON | 14 `PASS`, 1 `NOT RUN` untuk perangkat fisik eksternal | PASS |
| `git diff --name-only -- app/src app/index.html app/tests` setelah audit | Kosong | PASS |

Workspace memang mempunyai sejumlah berkas/direktori untracked yang telah ada di luar ruang source aplikasi. Tidak ada perubahan pada `app/src`, `app/index.html`, atau `app/tests` akibat audit ini.

## 2. Eksekusi independen

| Command | Output aktual | Status |
|---|---|---|
| `cd app && npm run test:unit` | 11 test; pass 11; fail 0; skipped 0; durasi 77.80 ms | **PASS** |
| `cd app && npm run build` | Vite 6.4.6; 16 modul; build 553 ms | **PASS** |
| `cd app && TEST_PORT=4174 npm run test:e2e` | Preview gagal bind: `listen EPERM: operation not permitted 127.0.0.1:4174`; harness kemudian timeout | **NOT_RUN** |
| `python3 Greenhouse_IoT_Starter_v0.1/qa/validate_fixture.py` | `PASS: 14 independent cases + threshold comparison + bed independence + silence/recovery + telemetry snapshots` | **PASS** |
| Validator fixture—cakupan eksternal | Aplikasi/browser/perangkat fisik/classroom acceptance dilaporkan validator sebagai `NOT_RUN` | Catatan |
| Pemeriksaan source pasca-test | Tidak ada diff pada source, HTML, atau test | **PASS** |

E2E diklasifikasikan `NOT_RUN`, bukan `FAIL`, karena kegagalan terjadi sebelum aplikasi/browser dapat diuji: sandbox menolak pembukaan port lokal.

### Artefak build aktual

- Alokasi direktori `dist/`: **3,368 KiB**, sekitar **3.29 MiB**.
- Jumlah byte seluruh file: **2,593,978 byte**, sekitar **2.47 MiB**.
- Chunk aplikasi: `index-DgsChyh2.js` — **81,223 byte / 81.22 kB**, gzip **28.33 kB**.
- Chunk Three.js: `three-DlVd2uYm.js` — **505,170 byte / 505.17 kB**, gzip **127.86 kB**.
- Vite mengeluarkan warning non-fatal karena chunk Three.js sedikit di atas ambang 500 kB. Build tetap berhasil.

## 3. Status final temuan

| ID | Status final | Dasar penilaian |
|---|---|---|
| **GHS-REV-001** — Stored DOM XSS | **CLOSED** | Tidak ditemukan `innerHTML` di `app/src`; sanitasi/DOM-safe rendering dan regression test tersedia. E2E independen kali ini `NOT_RUN`. |
| **GHS-REV-002** — Modal focus trap/restoration | **CLOSED** | Implementasi dan regression test tersedia; validasi browser independen kali ini `NOT_RUN`. |
| **GHS-REV-003** — GPU disposal | **CLOSED** | Teardown/disposal dan regression test tersedia; pengukuran runtime browser independen kali ini `NOT_RUN`. |
| **GHS-REV-004** — Full reset S04 | **PARTIAL** | State fisik, misi, skor, dan laporan ter-reset serta unit test lulus. Namun journal aktivitas lama masih dipertahankan sementara pesan menyatakan “bukti praktik dibersihkan”. |
| **GHS-REV-005** — Snapshot validation | **CLOSED** | Schema v2, allowlist, clamping, invariant, anti-forged score, dan unit regression lulus. |
| **GHS-REV-006** — Legacy asset hygiene | **CLOSED** | Build aktif berukuran kecil; aset legacy tidak ikut menjadi bundle runtime. |
| **GHS-REV-007** — Performa/browser target | **NOT_RUN** | Core i3 8 GB, Firefox, dan Safari/iPhone fisik tidak tersedia. |
| **GHS-DELTA-001** — Journal S04 bertahan setelah reset | **OPEN / NON-BLOCKING (S3)** | Kode masih tidak membersihkan `journal.entries`; unit reset hanya memeriksa `problemReport`, bukan entries. |
| **GHS-DELTA-002** — Metadata versi test | **CLOSED** | Seluruh 15 record sudah dinormalisasi ke `app v0.2.2 (1cc8703)`. |

## 4. Keputusan resmi Gate

**Keputusan: `APPROVE_WITH_NOTES` — CP03 disetujui bertransisi ke CP04.**

Dasar keputusan:

- Revisi aplikasi terkunci pada `1cc8703`; perubahan sampai HEAD `b1d8b25` tidak menyentuh `app/`.
- Unit test independen 11/11 dan production build lulus.
- Fixture validator lulus.
- Tidak terdapat temuan terbuka severity S0–S2.
- GHS-DELTA-002 telah ditutup.
- GHS-DELTA-001 bersifat minor/non-blocking.
- E2E independen dan target perangkat fisik belum dapat dijalankan, sehingga keputusan belum layak dinaikkan menjadi `PASS` tanpa catatan.

### Syarat/catatan transisi CP04

1. CP04 boleh dimulai pada Virtual Hardware/Misi 2 tanpa membuka kembali baseline CP03 yang tidak terkait.
2. Pertahankan seluruh regression test CP03 sebagai gate setiap perubahan CP04.
3. Tentukan kontrak reset S04 untuk GHS-DELTA-001: hapus/filter journal lama, atau ubah pesan agar secara eksplisit menyatakan audit trail dipertahankan; tambahkan assertion journal pada unit test.
4. Ulangi E2E port 4174 pada lingkungan yang mengizinkan bind localhost sebelum gate berikutnya.
5. Uji Core i3 8 GB, Firefox, dan Safari/iPhone fisik tetap menjadi syarat gate kompatibilitas/performa berikutnya.
6. Warning chunk Three.js dicatat sebagai peluang optimasi, bukan blocker CP04.

Referensi lokal: [Laporan CP03](/Volumes/ADI/Lab%20Maya%20Greenhouse/evidence/checkpoints/CP03/REPORT.md), [TEST_RESULTS.json](/Volumes/ADI/Lab%20Maya%20Greenhouse/evidence/checkpoints/CP03/TEST_RESULTS.json), dan [audit delta sebelumnya](/Volumes/ADI/Lab%20Maya%20Greenhouse/evidence/checkpoints/CP03/CODEX_DELTA_AUDIT_1cc8703.md).

Tidak ada berkas proyek yang diubah, serta tidak dilakukan commit, push, atau deploy.