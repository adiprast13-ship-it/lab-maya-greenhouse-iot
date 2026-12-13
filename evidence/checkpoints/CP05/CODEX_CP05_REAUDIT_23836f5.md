# LAPORAN DELTA AUDIT PENUTUP GATE CP05

**Proyek:** Lab Maya Smart Greenhouse IoT — GHS-001  
**Checkpoint:** CP05 — IoT, Virtual MQTT Broker & Dashboard Builder  
**Jenis audit:** Delta audit independen dan adversarial  
**Rentang kode:** `f6354c4..23836f5`  
**Tanggal audit:** 13 Desember 2026, Asia/Jakarta  
**Auditor:** Codex Independen  
**Keputusan akhir:** **APPROVE_WITH_NOTES**

## 1. Identitas Revisi

| Atribut | Hasil |
|---|---|
| Branch | `pilot/ghs-001` |
| HEAD pendek | `b53b39f` |
| HEAD penuh | `b53b39f7a050202d225b46144208955d3d508d5e` |
| Revisi kode CP05 | `23836f5` |
| Revisi kode penuh | `23836f59d2386fa0544a4745b291689ced9f13bd` |
| Baseline audit sebelumnya | `f6354c4f98bbee19e53e35c28a0d6713e3baf789` |
| Audit sebelumnya | `evidence/checkpoints/CP05/CODEX_CP05_REAUDIT_f6354c4.md` |

HEAD `b53b39f` adalah commit dokumentasi/evidence setelah revisi kode `23836f5`. Pemeriksaan:

```text
git diff 23836f5..HEAD -- app/
0 baris
```

Kedua relasi ancestry valid:

- `f6354c4` adalah ancestor `23836f5`.
- `23836f5` adalah ancestor HEAD `b53b39f`.

Working tree sudah memuat file dan direktori untracked milik pengguna sebelum audit. Tidak ada file tersebut yang disentuh. Status tracked setelah seluruh pengujian tetap bersih.

## 2. Integritas Revisi dan Arsip

| Pemeriksaan | Hasil |
|---|---|
| `git rev-parse --short HEAD` | `b53b39f` |
| `git branch --show-current` | `pilot/ghs-001` |
| Diff aplikasi `23836f5..HEAD` | **0 baris** |
| Perubahan arsip CP00–CP04, termasuk CP03-R1 | **0 file** |
| Jumlah metadata `CP05/logs/*.meta.txt` | **8 file** |
| Metadata tanpa `code_sha=23836f5` | **0** |
| Metadata tanpa `exit_code=0` | **0** |
| Perubahan tracked akibat audit | **0** |

Kedua JSON valid dan konsisten:

- `TEST_RESULTS.json` menunjuk `testedCodeRevisionShort=23836f5` dan SHA penuh yang benar.
- Registry CP05 menunjuk revisi yang sama, berstatus `READY_FOR_OWNER_APPROVAL`.
- CP06 sampai CP15 tetap `LOCKED`.

## 3. Audit Delta `f6354c4..23836f5`

Delta aplikasi terdiri atas delapan file:

- `app/src/config/denah3d.json`
- `app/src/core/simulation/greenhouseStore.js`
- `app/src/main.js`
- `app/src/scene/GreenhouseScene.js`
- `app/src/state/pilotState.js`
- `app/src/styles.css`
- `app/tests/e2e/cp03.test.mjs`
- `app/tests/unit/pilotState.test.js`

Perubahan utama:

1. Durasi transisi pintu diperpanjang menjadi 2400 ms.
2. Kamera berangkat dari posisi aktual—termasuk offset idle orbit—kemudian mengikuti lintasan berparameter panjang busur.
3. Pintu mencapai 95° sebelum kamera melintasi `z=0`.
4. Transisi dipindahkan ke loop RAF tunggal `GreenhouseScene`.
5. Evidence E2E ditambah untuk rentang kamera aktual, kedalaman interior, dan konsistensi `stageMode=ENTERING`.
6. `ResizeObserver` ditambahkan beserta pembersihan saat disposal.
7. `finishDoorEntry()` diselaraskan dengan durasi baru.
8. Animasi panel menghormati `prefers-reduced-motion`.

Tidak ditemukan penambahan `innerHTML`, `eval`, `new Function`, koneksi jaringan eksternal, QA hook produksi, atau aktivasi controller CP06 dalam delta sumber.

Perubahan satu baris pada `greenhouseStore.js` hanya menyelaraskan `entryElapsedMs` menjadi 2400 ms; tidak mengendurkan validator snapshot maupun batas CP05/CP06.

**Kesimpulan audit delta:** tidak ditemukan regresi keamanan, snapshot integrity, atau scope CP06.

## 4. Hasil Perintah Independen

| Pemeriksaan | Exit | Hasil aktual |
|---|---:|---|
| `cd app && npm run test:unit` | 0 | **26/26 PASS**, fail 0, skipped 0 |
| `cd app && npm run build` | 0 | **PASS**, 24 modul |
| `__GHS_CP03__` pada `app/dist/` | 0 | **0 match** |
| `innerHTML` pada `app/src/` | 0 | **0 match** |
| `validate_fixture.py` | 0 | **14 kasus independen PASS** |
| Parse `CP05/TEST_RESULTS.json` | 0 | **JSON valid** |
| Parse `CHECKPOINT_REGISTRY.json` | 0 | **JSON valid** |

Build menghasilkan warning non-blocking untuk chunk Three.js sebesar 508,26 kB setelah minifikasi. Tidak ada kegagalan build.

Fixture juga mengonfirmasi threshold comparison, independensi Bed B, silence/recovery, dan telemetry snapshots. Pengujian browser/perangkat fisik tetap `NOT_RUN` dalam fixture, sesuai ruang lingkupnya.

## 5. Uji Adversarial Kurva Kamera

Probe dijalankan melalui `node --input-type=module -e` untuk `t=0..2400 ms` dengan interval 10 ms.

### Posisi awal standar

| Metrik | Hasil |
|---|---:|
| Sampel | 241 |
| Kamera pertama melewati `z=0` | 1730 ms |
| Posisi saat sampel crossing pertama | `[0, 1.54, -0.023224...]` |
| Sudut pintu saat crossing | **95°** |
| Sudut pintu minimum setelah crossing | **95°** |
| `max(abs(x))` ketika `z <= 0` | **0** |
| Kecepatan maksimum | 13,5893 m/s |
| Perubahan kecepatan maksimum/10 ms | 0,17435 m/s |
| Kecepatan sampel awal | 0,00125 m/s |
| Kecepatan sampel akhir | 0,00125 m/s |
| Posisi akhir | `[0, 1.54, -2.4]` |
| `done` pada 2400 ms | `true` |

### Posisi awal dengan offset lobi

Posisi awal probe: `[8.37, 4.79, 11.43]`.

| Metrik | Hasil |
|---|---:|
| Kamera pertama melewati `z=0` | 1740 ms |
| Posisi saat sampel crossing pertama | `[0, 1.54, -0.047519...]` |
| Sudut pintu saat crossing | **95°** |
| Sudut pintu minimum setelah crossing | **95°** |
| `max(abs(x))` ketika `z <= 0` | **0** |
| Kecepatan maksimum | 13,9630 m/s |
| Perubahan kecepatan maksimum/10 ms | 0,17914 m/s |
| Kecepatan sampel awal | 0,00128 m/s |
| Kecepatan sampel akhir | 0,00128 m/s |
| Posisi akhir | `[0, 1.54, -2.4]` |
| `done` pada 2400 ms | `true` |

Pada resolusi acceptance 10 ms, tidak ditemukan lonjakan posisi, diskontinuitas kecepatan, patahan arah di pintu, atau crossing di luar pusat bukaan. Kamera melewati pintu 1,8 m tepat pada `x=0`.

## 6. Audit Statis Kamera dan Lifecycle

### Perlindungan `stageMode=ENTERING`

**PASS.**

- `render()` menetapkan mode yang diinginkan dari `s03Phase`.
- `startEntryTransition()` memaksa `stageMode='ENTERING'`.
- Cabang transisi dijalankan sebelum cabang idle orbit dalam `_startLoop()`.
- Idle orbit hanya aktif ketika `stageMode==='LOBBY_READY'`.
- `resize()` tidak menimpa FOV selama mode `ENTERING`.

Dengan demikian idle orbit tidak dapat menimpa kamera saat transisi START.

### Loop RAF

**PASS.**

Animasi entry tidak lagi membuat loop RAF terpisah di `main.js`. Posisi transisi dihitung di loop RAF tunggal milik `GreenhouseScene` tepat sebelum render. Variabel `entryRafId` lama masih tersedia untuk cleanup defensif, tetapi tidak dijadwalkan oleh jalur entry baru.

Pemanggilan RAF lain di `main.js` hanya menjadwalkan inisialisasi/reinisialisasi renderer, bukan loop render paralel.

### `ResizeObserver`

**PASS.**

Observer disimpan dalam `this.resizeObserver`, kemudian pada `dispose()`:

```text
resizeObserver.disconnect()
resizeObserver = null
```

RAF juga dibatalkan dan `entryAnim` dikosongkan. Tidak ditemukan kebocoran observer baru.

## 7. Regresi `AUD-CP05-01` dan QA14–QA19

Probe pemalsuan langsung melalui `node --input-type=module -e` menghasilkan:

| Serangan | Validator | Restore | Status |
|---|---|---|---|
| Forged `publishVerified` | Ditolak | Ditolak | **PASS** |
| Forged `wrongTopicRecovered` | Ditolak | Ditolak | **PASS** |
| Forged `dashboard.lastMessage` | Ditolak | Ditolak | **PASS** |
| CP06 `controller.mode='AUTO'` | Ditolak | Ditolak | **PASS** |
| Fresh controller state | `NONE` | — | **PASS** |

Unit suite juga menjalankan regresi lengkap yang mencakup:

- QA14: konfigurasi device, jaringan, broker dan interval;
- QA15: publish telemetry kanonis;
- QA16: dashboard dimulai kosong dan dibangun melalui widget;
- QA17: salah topik menghasilkan zero delivery dan recovery;
- QA18: cadence dua detik, tujuh field, sequence monotonik;
- QA19: dashboard hanya berubah dari envelope broker;
- forged broker cadence;
- forged dashboard tanpa `dashboard-monitor`;
- restore snapshot sah dan kelanjutan delivery dua detik.

Hasil suite terkait tetap masuk dalam **26/26 PASS**.

**Status `AUD-CP05-01`: CLOSED / VERIFIED.**

## 8. Uji E2E Independen

Perintah yang diminta dijalankan dengan output diarahkan ke `/tmp`:

```text
TEST_PORT=4174 EVIDENCE_DIR=/tmp/codex_e2e_check npm run test:e2e:cp05
```

Hasil:

```text
CP05 E2E TEST FAILED:
Cannot bind 127.0.0.1:4174:
listen EPERM: operation not permitted 127.0.0.1:4174
```

Status formal: **BLOCKED_SANDBOX_EPERM**.

Browser tidak sempat dimulai. Audit ini tidak mengklaim E2E independen PASS. Evidence builder pada revisi `23836f5` mencatat E2E CP05, CP04, dan CP03 dengan exit 0, tetapi evidence tersebut diperlakukan sebagai arsip pendukung, bukan pengganti eksekusi independen.

## 9. Temuan

### S0 — Blocker

Tidak ada.

### S1 — Critical

Tidak ada temuan terbuka.

`AUD-CP05-01` tetap tertutup dan tidak teregresi.

### S2 — Major

Tidak ada.

### S3 — Minor

Tidak ada temuan fungsional baru.

Catatan non-finding:

- E2E independen terblokir kebijakan sandbox saat bind loopback.
- Build masih memberi warning optimasi chunk Three.js 508,26 kB.
- Registry masih menunjuk laporan Codex sebelumnya `f6354c4`; hal ini wajar karena audit diminta tidak menulis atau memperbarui evidence tracked.

## 10. Keputusan Gate Akhir

# **APPROVE_WITH_NOTES**

Dasar keputusan:

1. Revisi kode `23836f5` terikat secara benar pada HEAD evidence `b53b39f`.
2. Tidak ada perubahan aplikasi setelah revisi kode tersebut.
3. Arsip CP00–CP04 tidak berubah.
4. Delapan metadata CP05 seluruhnya memuat SHA dan exit code yang benar.
5. Unit test **26/26 PASS**.
6. Build produksi dan pemeriksaan statis PASS.
7. Fixture **14 kasus independen PASS**.
8. Kedua dokumen JSON valid dan konsisten.
9. Lintasan kamera memenuhi seluruh acceptance adversarial 10 ms, termasuk start offset.
10. Tidak ada idle-orbit overwrite, loop RAF entry ganda, atau kebocoran `ResizeObserver`.
11. Penutupan `AUD-CP05-01` dan QA14–QA19 tetap terverifikasi.
12. Scope lock CP06 tetap utuh dengan `controller.mode==='NONE'`.
13. Tidak ditemukan S0, S1, S2, ataupun S3 baru.

Catatan diberikan semata-mata karena E2E independen tidak dapat dijalankan akibat `BLOCKED_SANDBOX_EPERM`, bukan karena kegagalan kode.

**Status akhir Gate CP05: APPROVE_WITH_NOTES.**