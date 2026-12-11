# CHECKPOINT AUDIT REPORT

Project: Lab Maya Smart Greenhouse IoT (GHS-001)  
Checkpoint: CP05 — IoT, Virtual MQTT Broker & Dashboard Builder (Misi 3 S11–S13)  
Auditor: Codex Independen  
Tanggal audit: 2026-12-11 (Asia/Jakarta)  
Status: **REJECT**

## OBJECTIVE

Audit independen dan adversarial terhadap CP05 berdasarkan `docs/MASTER_PRODUCTION_BLUEPRINT_v1.0.md` Bab III, IV, VI §6.6, XVI QA14–QA19, dan XIX. Audit ini tidak mengubah source code atau dokumentasi tracked.

## IDENTITAS REVISI

- Branch aktual: `pilot/ghs-001`.
- HEAD aktual: `8a4a6a3` (`8a4a6a3f5a638d6f60b1b7c30ff4a317c1a600fe`).
- Revisi kode target: `34dc5ed` (`34dc5ed862b86ee3f0e26d66ca706896fae69f04`).
- `git diff 34dc5ed..HEAD -- app/ | wc -l`: exit 0, aktual **0 baris**.
- Delta target→HEAD hanya bundle dokumentasi/evidence CP05; tidak ada perubahan source aplikasi.
- Diff arsip `evidence/checkpoints/CP00` sampai `CP04`: exit 0, aktual **0 file**.
- Working tree tracked sebelum dan sesudah pengujian: bersih. Terdapat file/direktori untracked milik pengguna yang tidak disentuh.

## HASIL PERINTAH INDEPENDEN

| Pemeriksaan | Exit | Hasil aktual |
|---|---:|---|
| `git rev-parse --short HEAD` | 0 | `8a4a6a3` |
| `git diff 34dc5ed..HEAD -- app/` | 0 | 0 baris |
| Audit diff arsip CP00–CP04 | 0 | 0 file berubah |
| `cd app && npm run test:unit` | 0 | **26/26 PASS**, fail 0, skipped 0 |
| `cd app && npm run build` | 0 | Vite sukses, 24 modul; warning chunk Three.js 508.26 kB |
| `grep -rn '__GHS_CP03__' app/dist/` | 1 | 0 match (hasil yang diharapkan) |
| `grep -rn 'innerHTML' app/src/` | 1 | 0 match (hasil yang diharapkan) |
| `python3 Greenhouse_IoT_Starter_v0.1/qa/validate_fixture.py` | 0 | **14 independent cases PASS**; acceptance browser/perangkat fisik dinyatakan NOT_RUN oleh fixture |
| Parse `evidence/checkpoints/CP05/TEST_RESULTS.json` | 0 | JSON valid |
| Parse `docs/production/CHECKPOINT_REGISTRY.json` | 0 | JSON valid |
| `TEST_PORT=4174 npm run test:e2e:cp05` | 1 | **NOT_RUN / BLOCKED_SANDBOX_EPERM**: `listen EPERM: operation not permitted 127.0.0.1:4174` |

Catatan E2E: laporan ini tidak mengklaim PASS. Bukti self-test builder di arsip menyatakan E2E PASS pada lingkungan pembuat, tetapi eksekusi independen Codex tidak dapat dimulai karena sandbox macOS Seatbelt menolak bind loopback.

## HASIL UJI ADVERSARIAL

### QA14 — Device configuration

- Wrong `device_id=bed-b`: PASS, ditolak.
- Network `Guest-School`: PASS, ditolak.
- Network `Offline-Local`: PASS, ditolak.
- Broker `mqtt://wrong`: PASS, ditolak.
- Interval `1`, `5`, `0`, dan `NaN`: PASS, seluruhnya ditolak.

### QA15 dan QA18 — Publish dan cadence

- Cadence: PASS; tidak ada publish pada +1 detik dan jarak publish aktual selalu tepat 2 detik.
- Payload: PASS; tepat tujuh field kanonis (`device_id`, `moisture_index`, `pump`, `sensor_valid`, `sample_time_s`, `publish_time_s`, `sequence`).
- Sequence: PASS; monotonik bertambah satu.
- Deep-clone: PASS; mutasi payload sumber maupun envelope subscriber tidak mengubah salinan broker/log.
- Publish pada topik salah: PASS; tidak memberi `publishVerified`; credit baru muncul setelah topik publish kanonis menghasilkan minimal dua paket.

### QA17 — Wrong-topic recovery

- Broker tetap `CONNECTED` saat subscriber memakai topik salah: PASS.
- Delivery tetap 0 selama mismatch: PASS.
- Setelah subscribe diperbaiki ke topik kanonis, delivery kembali pada tick 2 detik berikutnya: PASS.

### QA16 dan QA19 — Dashboard dan provenance

- Dashboard awal `widgets=[]`, `active=false`, `lastMessage=null`: PASS.
- Dashboard topik salah menerima 0 pesan walau pompa/kelembapan berubah: PASS.
- Setelah pompa berubah, nilai dashboard tetap stale sampai envelope broker berikutnya: PASS.
- Reconnect dashboard ke broker salah memutus koneksi/subscription lama; tidak ada pesan lanjutan: PASS.
- Disconnect ESP32 membuat `completeMission3IoTReport()` gagal: PASS.
- Audit statis `iotMonitorStage.js`: 0 pembacaan langsung `state.bedA.moistureIndex` atau `state.bedA.pump`: PASS.

### Snapshot v5

- Forged `dashboard.lastMessage.provenance`: PASS, ditolak.
- Forged `dashboard.active` pada S12: PASS, ditolak.
- Forged `controller.mode='AUTO'`: PASS, ditolak.
- Forged boolean string `'false'`: PASS, ditolak.
- Valid restore: PASS; 1 detik belum delivery, detik ke-2 menghasilkan satu delivery baru.
- **Forged `publishVerified`: FAIL**; snapshot fresh diterima setelah auditor mengubah flag, topik, counter/sequence, dan skor, tanpa broker-message evidence.
- **Forged `wrongTopicRecovered`: FAIL**; snapshot fresh diterima setelah auditor mengubah flag observasi/recovery dan skor, tanpa riwayat salah-topik atau delivery evidence.

### Scope lock

- CP06 runtime: PASS; `controller={installed:false, mode:'NONE'}`.
- CP07 faults: PASS; state runtime fault CP07 belum hadir.
- Bed B aktif: PASS; sensor false, hose false, flow false, pump false.

## TEMUAN

### S0 — Blocker

Tidak ada.

### S1 — Critical

**AUD-CP05-01 — Snapshot v5 menerima evidence M3 dan skor hasil pemalsuan.**

- Lokasi utama: `app/src/core/simulation/greenhouseStore.js:593` dan `app/src/core/simulation/greenhouseStore.js:596`.
- Dampak: integritas evidence dan nilai Misi 3 dapat dipalsukan melalui snapshot. Validator hanya mengikat `publishVerified` ke string topik dan `publishedCount >= 2`, bukan ke log broker dengan payload kanonis/cadence/sequence. Untuk recovery, validator hanya mengikat `wrongTopicRecovered` ke boolean `wrongTopicObservedZeroDelivery`; kedua boolean dan skor dapat dipalsukan bersama-sama.
- Reproduksi aktual:
  1. Export snapshot fresh.
  2. Untuk publish: set `missions.M3.publishVerified=true`, topik kanonis, `publishedCount=2`, `sequence=2`, dan `assessment.autoScoreM3=3`; biarkan `broker.messages=[]`.
  3. `validateSnapshotSchema()` mengembalikan `ok: true`.
  4. Untuk recovery: set `wrongTopicObservedZeroDelivery=true`, `wrongTopicRecovered=true`, dan skor M3 menjadi 3 tanpa log salah-topik.
  5. `validateSnapshotSchema()` kembali mengembalikan `ok: true`.
- Expected: kedua snapshot ditolak karena klaim tidak memiliki evidence broker yang dapat diverifikasi.
- Rekomendasi: derivasi ulang kedua flag dari log/evidence immutable yang divalidasi ketat (topik, tujuh field, cadence 2 detik, sequence, delivery 0 lalu delivery pulih), atau jangan persist flag kredit sebagai sumber kebenaran. Tambahkan regression test untuk pemalsuan koheren flag+counter+score, bukan hanya pemalsuan satu field.

### S2 — Major

Tidak ada.

### S3 — Minor

Tidak ada temuan fungsional. Build mengeluarkan warning chunk `three` 508.26 kB; ini catatan optimasi, bukan kegagalan CP05.

## TEST RESULTS

- PASS: revision/app integrity, archive integrity, 26 unit, production build, 2 static grep, fixture 14 kasus, JSON parse, QA14–QA19 runtime cases selain dua forgery snapshot, valid resume, scope lock.
- FAIL: 2 kasus snapshot evidence forgery (AUD-CP05-01).
- BLOCKED: E2E CP05 independen, sandbox EPERM pada bind `127.0.0.1:4174`.
- NOT RUN: browser E2E aktual karena server test tidak dapat listen; pengujian perangkat fisik/kelas di luar scope lingkungan audit.

## KEPUTUSAN GATE

**REJECT**.

Alasan: QA snapshot yang diminta eksplisit gagal dan menyentuh integritas evidence/nilai, sehingga masuk S1. Baseline 26/26, build, fixture, dan mayoritas uji adversarial yang PASS tidak menutup kegagalan ini. Gate dapat diaudit ulang setelah AUD-CP05-01 diperbaiki dan regression test forgery koheren ditambahkan. E2E independen tetap harus dicatat `BLOCKED_SANDBOX_EPERM` kecuali dijalankan pada lingkungan yang mengizinkan loopback listener.

## CHANGED FILES

- `CODEX_CP05_INDEPENDENT_AUDIT.md` — laporan output auditor (file baru, untracked sebelum diserahkan).

## NEXT ACTION

1. Perbaiki validator snapshot agar evidence M3 diturunkan/diverifikasi dari broker log yang sah.
2. Tambahkan test pemalsuan koheren untuk publish dan wrong-topic recovery.
3. Jalankan ulang unit, build, harness adversarial, dan E2E pada lingkungan non-Seatbelt.
4. Ajukan re-audit Gate CP05.
