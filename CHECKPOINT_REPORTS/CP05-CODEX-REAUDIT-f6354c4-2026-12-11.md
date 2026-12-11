# LAPORAN DELTA RE-AUDIT GATE CP05

**Project:** Lab Maya Smart Greenhouse IoT (GHS-001)  
**Checkpoint:** CP05 — IoT, Virtual MQTT Broker & Dashboard Builder  
**Jenis audit:** Delta Re-Audit independen dan adversarial  
**Temuan yang ditinjau:** `AUD-CP05-01` — S1  
**Tanggal:** 11 Desember 2026, Asia/Jakarta  
**Auditor:** Codex Independen  
**Keputusan akhir:** **APPROVE_WITH_NOTES**

## 1. Identitas Revisi

| Atribut | Hasil |
|---|---|
| Branch | `pilot/ghs-001` |
| HEAD | `b5e989e` |
| HEAD penuh | `b5e989ee0118188ed8d13e72f3db65edf6b745bd` |
| Revisi kode CP05 yang diaudit | `f6354c4` |
| Revisi kode penuh | `f6354c4f98bbee19e53e35c28a0d6713e3baf789` |
| Audit sebelumnya | `evidence/checkpoints/CP05/CODEX_CP05_AUDIT_34dc5ed.md` |
| Status `AUD-CP05-01` | **CLOSED / VERIFIED** |

HEAD `b5e989e` merupakan commit evidence setelah revisi kode `f6354c4`. Tidak ada perubahan aplikasi antara kedua revisi:

```text
git diff f6354c4..HEAD -- app/ | wc -l
0
```

Working tree memang memuat sejumlah file/direktori untracked milik pengguna sejak sebelum audit. Seluruhnya tidak disentuh. Pemeriksaan akhir memastikan tidak ada perubahan working-tree pada `app/`, evidence CP00–CP05, atau registry akibat audit ini.

## 2. Integritas Revisi dan Arsip

| Pemeriksaan | Exit | Hasil |
|---|---:|---|
| `git rev-parse --short HEAD` | 0 | `b5e989e` |
| `git branch --show-current` | 0 | `pilot/ghs-001` |
| `git diff f6354c4..HEAD -- app/` | 0 | **0 baris** |
| Diff CP00–CP04, termasuk CP03-R1 | 0 | **0 file berubah** |
| Status tracked setelah pengujian | 0 | Tidak ada perubahan oleh auditor |

Delta `f6354c4..b5e989e` hanya berisi pembaruan laporan/evidence CP05 dan dokumentasi produksi terkait.

### Konsistensi metadata CP05

- `REPORT.md` menunjuk `f6354c4` dan SHA penuh yang benar.
- `TEST_RESULTS.json` valid dan memuat:
  - `testedCodeRevisionShort = f6354c4`
  - `testedCodeRevisionFull = f6354c4f98bbee19e53e35c28a0d6713e3baf789`
- Delapan file `logs/*.meta.txt` seluruhnya memuat:
  - `code_sha=f6354c4`
  - `exit_code=0`
- Tidak ditemukan metadata CP05 yang mengklaim kode aplikasi `b5e989e`; pemisahan antara HEAD evidence dan revisi kode yang diuji konsisten.

**Kesimpulan integritas:** PASS.

## 3. Hasil Perintah Independen

| Pemeriksaan | Exit | Hasil aktual |
|---|---:|---|
| `cd app && npm run test:unit` | 0 | **26/26 PASS**, fail 0, skipped 0 |
| `cd app && npm run build` | 0 | **PASS**, Vite 24 modul |
| Pencarian `__GHS_CP03__` pada `dist/` | 0 | **0 match** |
| Pencarian `innerHTML` pada `src/` | 0 | **0 match** |
| `python3 Greenhouse_IoT_Starter_v0.1/qa/validate_fixture.py` | 0 | **14/14 PASS** |
| Parse `evidence/checkpoints/CP05/TEST_RESULTS.json` | 0 | JSON valid |
| Parse `docs/production/CHECKPOINT_REGISTRY.json` | 0 | JSON valid |

Fixture turut melaporkan threshold comparison, independensi Bed B, silence/recovery, dan telemetry snapshots lulus. Pengujian browser/perangkat fisik tetap dinyatakan `NOT_RUN` oleh fixture, sesuai ruang lingkupnya.

Build mengeluarkan warning non-blocking bahwa chunk Three.js berukuran 508,26 kB setelah minifikasi. Tidak ada kegagalan build atau pelanggaran kriteria CP05.

## 4. Matriks Uji Adversarial `AUD-CP05-01`

Harness dijalankan langsung terhadap:

```text
app/src/core/simulation/greenhouseStore.js
```

menggunakan `node --input-type=module -e '...'`.

Setiap serangan diperiksa melalui dua jalur:

1. `validateSnapshotSchema()` harus mengembalikan `ok: false`.
2. `restoreSnapshot()` harus menolak snapshot.

### Hasil serangan

| ID | Skenario | `validateSnapshotSchema()` | `restoreSnapshot()` | Status |
|---|---|---|---|---|
| A1 | Fresh snapshot; forged `publishVerified=true`, topik kanonis, count=2, sequence=2, score=3, `broker.messages=[]` | Ditolak | Ditolak | **PASS** |
| A2 | Fresh snapshot; forged zero-delivery/recovery flags dan score=3 | Ditolak | Ditolak | **PASS** |
| A3 | S12 sah setelah S11; forged publish claim/count/sequence/score dengan log kosong | Ditolak | Ditolak | **PASS** |
| A4 | S12 sah dengan dua paket kanonis; forged recovery dan score=10 tanpa jurnal/paket zero-delivery | Ditolak | Ditolak | **PASS** |
| A5a | Broker message dengan cadence kurang dari 2 detik | Ditolak | Ditolak | **PASS** |
| A5b | Payload broker kehilangan salah satu dari tujuh field wajib | Ditolak | Ditolak | **PASS** |
| A5c | Sequence broker melompat | Ditolak | Ditolak | **PASS** |
| A6a | S13 PASSED; hapus `dashboard-monitor` dari `deliveredTo` | Ditolak | Ditolak | **PASS** |
| A6b | Ubah `dashboard.lastMessage.device_id` | Ditolak | Ditolak | **PASS** |
| A6c | Ubah `moisture_index` | Ditolak | Ditolak | **PASS** |
| A6d | Ubah `pump` | Ditolak | Ditolak | **PASS** |
| A6e | Ubah `sensor_valid` | Ditolak | Ditolak | **PASS** |
| A6f | Ubah `sample_time_s` | Ditolak | Ditolak | **PASS** |
| A6g | Ubah `publish_time_s` | Ditolak | Ditolak | **PASS** |
| A6h | Ubah `sequence` | Ditolak | Ditolak | **PASS** |

Alasan penolakan mencakup:

- aktivitas M3 sebelum M2 PASSED;
- jumlah `broker.messages` tidak konsisten dengan counter;
- klaim recovery tanpa jurnal salah-topik dan paket zero-delivery;
- cadence kurang dari dua detik;
- payload bukan tepat tujuh field kanonis;
- sequence tidak bertambah satu;
- dashboard claim tidak memiliki envelope yang benar-benar dikirim ke `dashboard-monitor`;
- `lastMessage` tidak cocok dengan envelope broker.

### Kontrol positif: snapshot sah

| Skenario sah | Validasi | Restore | Status |
|---|---|---|---|
| S11 dengan konfigurasi jaringan sah | Diterima | Diterima | **PASS** |
| S12 dengan publish kanonis sah | Diterima | Diterima | **PASS** |
| S12 dengan salah-topik, zero-delivery, lalu recovery sah | Diterima | Diterima | **PASS** |
| S13 PASSED dengan dashboard broker sah | Diterima | Diterima | **PASS** |
| Restore S13 lalu lanjut delivery | Tidak ada delivery pada +1 detik; satu delivery baru tepat pada +2 detik | — | **PASS** |

**Ringkasan harness:** **20/20 PASS**.

Validator kini mengikat klaim M3 kepada:

- prasyarat M2 dan World State;
- jumlah dan schema lengkap log broker;
- tujuh field payload kanonis;
- cadence minimal dua detik;
- sequence monotonik `+1`;
- jurnal salah-topik;
- urutan zero-delivery kemudian recovery;
- penerima `dashboard-monitor`;
- kecocokan seluruh field `dashboard.lastMessage` dengan envelope broker.

Dengan demikian, akar masalah audit sebelumnya tidak lagi dapat direproduksi.

## 5. Uji E2E Independen

Perintah dijalankan dengan port yang diminta; direktori output diarahkan ke `/tmp` agar tidak menulis ulang evidence tracked:

```text
TEST_PORT=4174 EVIDENCE_DIR=<temporary-directory> npm run test:e2e:cp05
```

Hasil:

```text
CP05 E2E TEST FAILED:
Cannot bind 127.0.0.1:4174:
listen EPERM: operation not permitted 127.0.0.1:4174
```

Status formal: **BLOCKED_SANDBOX_EPERM**.

Browser tidak sempat dimulai. Laporan ini tidak mengklaim E2E independen PASS. Bundle CP05 memang menyimpan hasil E2E builder dengan exit 0 pada revisi `f6354c4`, tetapi hasil tersebut diperlakukan sebagai evidence arsip, bukan pengganti eksekusi independen.

## 6. Temuan

### S0 — Blocker

Tidak ada.

### S1 — Critical

Tidak ada temuan terbuka.

`AUD-CP05-01` dinyatakan **CLOSED** berdasarkan penolakan seluruh pemalsuan koheren dan diterimanya seluruh kontrol positif.

### S2 — Major

Tidak ada.

### S3 — Minor

Tidak ada temuan fungsional baru.

Catatan non-finding:

- E2E independen terblokir kebijakan sandbox saat bind loopback.
- Build memberi warning optimasi chunk Three.js 508,26 kB. Warning ini tidak memengaruhi correctness atau acceptance CP05.

## 7. Keputusan Gate

# **APPROVE_WITH_NOTES**

Dasar keputusan:

1. Integritas revisi dan arsip terverifikasi.
2. Metadata CP05 konsisten menunjuk revisi kode immutable `f6354c4`.
3. Unit test **26/26 PASS**.
4. Build production dan pemeriksaan statis PASS.
5. Fixture **14/14 PASS**.
6. Kedua JSON valid.
7. Seluruh serangan wajib terhadap penutupan `AUD-CP05-01` ditolak.
8. Snapshot sah tetap diterima dan delivery pasca-restore berjalan tepat pada cadence dua detik.
9. Tidak ada S0, S1, S2, ataupun S3 baru.
10. Catatan hanya berupa keterbatasan lingkungan E2E independen dan warning ukuran chunk.

Gate tidak diberikan `APPROVE` tanpa catatan karena E2E independen tidak dapat dieksekusi di sandbox ini. Namun kondisi tersebut merupakan pembatas lingkungan, bukan kegagalan kode, dan evidence builder yang konsisten tetap tersedia pada bundle CP05.

**Status akhir `AUD-CP05-01`: CLOSED.**  
**Gate CP05: APPROVE_WITH_NOTES.**