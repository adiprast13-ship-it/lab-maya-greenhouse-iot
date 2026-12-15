# Independent Audit Report — CP07 GHS-001

## Metadata

| Item | Nilai |
|---|---|
| Proyek | Lab Maya Smart Greenhouse IoT (`GHS-001`) |
| Checkpoint | `CP07` — Misi 5 `S18–S22` |
| Branch | `pilot/ghs-001` |
| Code SHA | `18964d6` |
| Evidence SHA / HEAD | `00dddd452451d9cbf401e160a3f803b20bef6e9d` |
| Tanggal audit | 14 Desember 2026, WIB |
| Auditor | Independent Auditor — Codex |
| Modifikasi tracked files | Tidak ada |

## Independent Verification Matrix

| Pemeriksaan | Hasil | Bukti aktual |
|---|---|---|
| HEAD dan branch | PASS | HEAD `00dddd4`, branch `pilot/ghs-001` |
| Diff `18964d6..HEAD -- app/` | PASS | Kosong |
| Arsip CP00–CP06 | PASS | `ARCHIVE_DIRTY=0` |
| Repo HACCP/K3 | PASS | `/Volumes/ADI/Lab_Maya_HACCP_K3` bersih |
| Tracked worktree setelah audit | PASS | Tidak ada perubahan tracked |
| `npm run test:unit` | PASS | 40/40, 0 gagal, 1036.62 ms |
| `npm run build` | PASS | 34 modul; CSS 51.39 kB; JS 943.89 kB |
| Packaging offline run 1 | PASS | HTML dan ZIP cocok dengan evidence |
| Packaging offline run 2 | PASS | Byte-identical dengan run 1 dan evidence |
| HTML SHA-256 | PASS | `bec34a48b6a881fd5b0679d227cfeeaa24010106169fcd5d3c9f2eaeba9609c5` |
| ZIP SHA-256 | PASS | `50e7ad9c9ff3de238fec83ced79746b5591a855d867312467c1298b2c56ea9e8` |
| Fixture Python | PASS | 14 kasus independen PASS |
| CSP host | PASS | Computed = declared `Zn03nvp...JJRdc=` |
| CSP sandbox iframe | PASS | Computed = declared `uJyBcr...PZgv4=` |
| Executable `.innerHTML=` | PASS | 0 pada HTML dan `app/src/` |
| `distraktor` | PASS | 0 pada HTML dan `app/src/` |
| `'unsafe-inline'` dalam `script-src` | PASS | 0 |
| WebP | PASS | 19/19 aset unik tertanam; 22 referensi data URL |
| M6 dan CP08–CP15 | PASS | Tetap `LOCKED` |
| `__GHS_CP03__` pada HTML produksi | PASS | 0 |
| `__GHS_CP03__` pada `app/src/` | FAIL | 1 kemunculan |
| Browser E2E independen | NOT_RUN / BLOCKED | `listen EPERM` pada `127.0.0.1:4181` |

## Adversarial Probes Executed & Results

### Fault timing dan store

- Stale pada umur 6 detik: tidak stale — PASS.
- Stale pada umur 7 detik: stale — PASS.
- Sensor umur 9 detik: belum timeout — PASS.
- Sensor umur 10 detik: timeout — PASS.
- Startup tanpa sampel: `no_data`, pompa aman — PASS.
- Pause lalu `+30s`: jam tetap `0` — PASS.
- Akselerasi tunggal `+15s`: boundary tidak terlewati, `timeoutAtSec=10` — PASS.
- Fault latch memaksa pompa OFF — PASS.
- API M5 out-of-order ditolak — PASS.
- Dashboard terputus mempertahankan pesan broker lama dan tidak mengambil live state — PASS.
- Mid-fault restore v9 juga terlewati dalam unit suite resmi yang dijalankan ulang — PASS.

### Oracle F01–F06

| Implementasi adversarial | Hasil |
|---|---|
| Solusi benar | 6/6 PASS |
| Hardcoded `timeout=10` | Ditolak, 5/6 |
| Hardcoded ambang `35/45` | Ditolak, 5/6 |
| Selalu `false` | Ditolak, 1/6 |
| Selalu `true` | Ditolak, 1/6 |
| Mengabaikan latch pada `evaluate()` | Ditolak, 4/6 |
| Infinite loop | Ditolak, `TimeoutError` |
| Akses host `process.exit()` | Ditolak |
| Menerima recovery saat sampel stale | **Keliru diluluskan, 6/6** |
| `confirmRecovery()` selalu membuka latch | **Keliru diluluskan, 6/6** |

### Snapshot v9

Berhasil ditolak:

- legacy v8;
- forged `worldState=4`;
- M5 `PASSED` tanpa prasyarat;
- forged `autoScoreM5`;
- `faultLatched=true` dengan pompa ON;
- diagnosis answer tidak sah;
- forged M6 `AVAILABLE`.

Keliru diterima:

- forged `missions.M5.fluctuationResult`;
- forged `journal.debuggingReport`;
- forged `journal.commissioningCertificate`.

## Findings

### S0 — Critical

Tidak ada.

### S1 — High

1. Oracle F01–F06 dapat dibypass oleh `confirmRecovery()` yang tidak memvalidasi sensor.

   Skenario hanya melakukan konfirmasi ketika sensor lama masih berstatus valid tetapi stale, lalu menilai output pompa/latch tanpa memeriksa return value atau validitas sensor pada saat konfirmasi. Tidak ada skenario `sensor.valid=false` sebelum `confirmRecovery()`.

   Akibatnya, implementasi berikut tetap memperoleh 6/6 dan dapat memenuhi evidence M5:

   - menerima recovery pada sampel timeout;
   - `confirmRecovery()` selalu menghapus latch dan mengembalikan `true`.

   Lokasi: [faultTestRunner.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/coding/faultTestRunner.js:87), khususnya evaluasi F05/F06 di [faultTestRunner.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/coding/faultTestRunner.js:193).

### S2 — Medium

1. Validator snapshot tidak memvalidasi struktur/provenance `fluctuationResult`.

   Objek forged diterima dan kemudian disalin ke state saat restore di [greenhouseStore.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:4723). Bagian validasi M5 hanya memeriksa boolean, pilihan analisis, dan diagnosis di [greenhouseStore.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:980).

2. `debuggingReport` dan `commissioningCertificate` tidak diverifikasi oleh schema.

   Validator menerima objek forged. Bahkan untuk status akhir, kode hanya memeriksa flag/checklist dan tidak memeriksa isi serta provenance kedua artefak di [greenhouseStore.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:1639). Ini bertentangan dengan klaim “mensyaratkan keberadaan” pada [SNAPSHOT_POLICY.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/SNAPSHOT_POLICY.md:24).

3. Kriteria statis “0 `__GHS_CP03__` pada HTML dan `app/src/`” tidak terpenuhi.

   HTML produksi aman dan memiliki nol hook, tetapi source masih memuat satu hook QA di [main.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/main.js:3581). Evidence melaporkan `qaHookCount: 0` tanpa memperjelas bahwa hitungan hanya pada artefak produksi: [TEST_RESULTS.json](/Volumes/ADI/Lab%20Maya%20Greenhouse/evidence/checkpoints/CP07/TEST_RESULTS.json:55).

### S3 — Low / Dokumentasi

1. Sejumlah dokumen produksi belum diselaraskan dengan CP07:

   - [QA_REGISTRY.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/QA_REGISTRY.md:33) masih menyatakan QA20–QA35 `LOCKED/NOT_RUN`.
   - [SCENE_LEARNING_CONTRACTS.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/SCENE_LEARNING_CONTRACTS.md:265) masih menyatakan S14–S22 terkunci.
   - Dokumen lain seperti `LEARNING_ALIGNMENT_MATRIX.md` dan `PRODUCT_COMPARISON_MATRIX.md` juga masih memakai scope lock CP05-R1 lama.

2. [REPORT.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/evidence/checkpoints/CP07/REPORT.md:40) mencatat ukuran JS `943.81/260.18 kB`, sedangkan log build yang diarsipkan dan build independen menghasilkan `943.89/260.21 kB`. Ini perbedaan dokumentasi, bukan perbedaan artefak—hash HTML/ZIP tetap identik.

## Honest NOT_RUN / BLOCKED Scope

- Browser E2E independen: **NOT_RUN / BLOCKED_SANDBOX_EPERM**. Harness gagal bind `127.0.0.1:4181` dengan `listen EPERM`. Tidak diklaim PASS.
- Perangkat fisik Windows Core i3/8 GB, Linux, Firefox, Safari fisik, iOS, Android/iPhone: NOT_RUN.
- UAT kelas nyata: NOT_RUN.
- Rekaman suara asli Owner: `0/46`, masih pending.

## Final Gate Verdict

# **HOLD — REWORK REQUIRED**

Alasan gate: oracle F01–F06 dapat memberikan status lulus kepada implementasi recovery yang membuka fault latch tanpa sensor valid/fresh. Ini menyentuh inti safety-learning dan dapat mengalir sampai M5 `PASSED` serta World State 4. Validator snapshot dan dokumentasi evidence juga perlu diperketat sebelum CP07 layak disetujui.