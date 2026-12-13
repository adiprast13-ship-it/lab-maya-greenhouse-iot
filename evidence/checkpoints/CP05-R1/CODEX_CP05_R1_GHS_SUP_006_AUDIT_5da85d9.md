# Audit Independen CP05-R1 / GHS-SUP-006

## Metadata

| Item | Nilai |
|---|---|
| Auditor | Codex — Independent Auditor |
| Model / CLI | Codex berbasis GPT-5; deployment ID tidak diekspos / `codex-cli 0.162.1` |
| Tanggal | 13 Desember 2026, Asia/Jakarta |
| Branch / HEAD | `pilot/ghs-001` / `5da85d92e5b2e8e89ee5c40f90165021337a2e3a` |
| App code | `fb08c4014dd90ff187c2577f2ea34edfdba2ccf6` |
| Test helper | `b19a1572e3ae82b6bc3891daffc394b5177a062d` |
| Rentang audit | `1ce941d..5da85d9` |
| Perubahan repository | Tidak ada file tracked diedit; `git status --untracked-files=no` dan `git diff --stat` kosong setelah audit |

## Commands & Actual Results

| Verifikasi | Hasil aktual | Status |
|---|---|---|
| Branch dan HEAD | `pilot/ghs-001`; `5da85d9…` | PASS |
| `git diff --exit-code fb08c40..HEAD -- app/src/` | Exit `0`, tanpa diff | PASS |
| Arsip `evidence/checkpoints/CP00..CP05` | Nol nama file pada range audit; nol perubahan tracked lokal | `ARCHIVE_DIRTY=0` |
| Repo sibling `/Volumes/ADI/Lab_Maya_HACCP_K3` | Dapat dibaca; status kosong; HEAD `35537a7…` | `HACCP_DIRTY=0` |
| `npm run test:unit` | 31 test, 31 pass, 0 fail | PASS |
| `npm run build` | 26 modul; build 657 ms; exit `0` | PASS |
| `npm run package:offline` | `PACKAGED_VERIFIED`; 5 user files | PASS dengan temuan checksum ZIP |
| `validate_fixture.py --all` | 14 kasus + threshold/bed/recovery/telemetry PASS | PASS |
| Fixture application/device gate | Validator menyatakan application, WebGL, device, UAT `NOT_RUN` | NOT_RUN |
| E2E CP05-R1 | `listen EPERM` pada `127.0.0.1:4195` sebelum Chrome diluncurkan | `NOT_RUN / BLOCKED_SANDBOX_EPERM` |
| `ffprobe` walkthrough | H.264, 1280×720, 25 fps, 70,96 s, 3.428.775 byte | PASS |
| JSON parse | Ketiga JSON utama valid | PASS |

## Verifikasi Kriptografis dan Statis

- HTML aktual: `2.505.843` byte, SHA-256 `0125ff9366402e10b05edb5e554655a55b90100a19dc70e1e758e36a41a4bf8a`. Cocok dengan dokumentasi dan evidence.
- ZIP aktual setelah fresh packaging: `1.472.999` byte, SHA-256 `7352d52dbda81fe39143317dc465463ee405632f4067153563037546c6f951c6`. Ukuran cocok, checksum tidak cocok dengan nilai terdokumentasi `d5e93e22…`.
- Tepat satu inline `<script>`, panjang body `1.945.491` byte.
- Hash body dihitung langsung dari byte UTF-8: `sha256-xAT9rHtiqrLfCN5E3KvHkcxOvv5ixKr4AaYN3PzJrBk=`.
- Hash tersebut muncul tepat satu kali sebagai token CSP `script-src`; `unsafe-inline` pada `script-src` = 0.
- `type="module"` = 0; `crossorigin` = 0; `__GHS_CP03__` = 0.
- Assignment `.innerHTML`, `.outerHTML`, dan `insertAdjacentHTML` executable di `app/src/` = 0.
- Kata `distraktor` = 0, tetapi kata `spoiler` masih ada satu kali dalam komentar source.
- Keenam belas `item_*.webp`: SHA file cocok dengan register dan seluruhnya tertanam dalam HTML, masing-masing satu occurrence.
- Tiga master Opsi D tertanam; hash aktual:
  - BG-002: `8289ebf8…140ace`
  - BG-004: `22637962…a376739`
  - BG-005: `7e89c16c…22ac6`
- HTML mempunyai 19 hash WebP unik. BG-002 muncul empat kali, sehingga klaim semua master “di-inline 1× per aset” tidak sepenuhnya benar.
- ZIP berisi tepat lima file pengguna plus satu directory entry. `SHA256SUMS.txt` memverifikasi keempat payload lain sebagai `OK`.
- Nol `node_modules`, `.git`, `.DS_Store`, QA hook, nama secret/env, atau pola kredensial/private key terdeteksi.

## Verifikasi Adversarial dan Scope Lock

Inline Node check menghasilkan PASS untuk:

- `SNAPSHOT_SCHEMA_VERSION === 7`;
- menolak snapshot legacy v6;
- menolak `materiCompleted=true` dengan hanya 1/18 slide;
- menolak lompatan ke S03, S04, dan S13 dengan 1/18 slide;
- menolak `controller.mode='AUTO'`;
- CP06–CP15 seluruhnya `LOCKED`.

Audio:

- Tidak ditemukan `speechSynthesis`, TTS fallback, atau voice clone.
- `AudioManager.setSceneCue()` memanggil `stopVO()` saat cue berubah: [audioManager.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/audio/audioManager.js:62).
- Perubahan slide mengubah active cue melalui render dan `setSceneCue()`: [main.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/main.js:826).
- Status jujur tetap `0/46 PENDING_OWNER_RECORDING`: [AUDIO_CUE_REGISTER.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/AUDIO_CUE_REGISTER.md:6).

## Findings

### S0 — Blocker

Tidak ada.

### S1 — Critical

Tidak ada.

### S2 — Major

1. **Checksum ZIP fresh tidak cocok dengan seluruh catatan rilis.** ZIP aktual `7352d52d…`, sedangkan dokumen/evidence menyatakan `d5e93e22…`: [OFFLINE_DISTRIBUTION.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/OFFLINE_DISTRIBUTION.md:33), [TEST_RESULTS.json](/Volumes/ADI/Lab%20Maya%20Greenhouse/evidence/checkpoints/CP05-R1/TEST_RESULTS.json:39), [REPORT.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/evidence/checkpoints/CP05-R1/REPORT.md:20). Packager memakai ZIP biasa dengan timestamp filesystem sehingga paket tidak reproducible secara byte-identik: [package_offline.mjs](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/scripts/package_offline.mjs:143).

2. **Tiga master Opsi D tidak mempunyai SHA-256 dalam asset register.** Entri BG-002/BG-004/BG-005 hanya mencatat nama/version, sehingga persyaratan “match SHA-256 di ASSET_REGISTER.json” tidak dapat diverifikasi terhadap register: [ASSET_REGISTER.json](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/ASSET_REGISTER.json:35). Field SHA-256 baru tersedia pada item studio mulai bagian ITM: [ASSET_REGISTER.json](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/ASSET_REGISTER.json:1128).

3. **Dokumen known issues menyatakan open S2 = 0 meski dua masalah integritas di atas nyata.** [KNOWN_ISSUES.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/evidence/checkpoints/CP05-R1/KNOWN_ISSUES.md:5).

### S3 — Minor

1. Klaim “3 master … di-inline 1× per aset” tidak akurat untuk BG-002, yang muncul empat kali dalam HTML: [OFFLINE_DISTRIBUTION.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/OFFLINE_DISTRIBUTION.md:19).

2. Registry Markdown CP10 masih menyebut “26 Dubbing Owner”, sementara register kanonis dan dokumen lain menyebut 46 cue: [CHECKPOINT_REGISTRY.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/CHECKPOINT_REGISTRY.md:25).

3. Static requirement literal “0 spoiler di app/src” tidak terpenuhi karena satu komentar mengandung kata `spoilers`; tidak ada kebocoran pada label runtime: [hardwareCatalog.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/hardware/hardwareCatalog.js:106).

### Info

- CURRENT_STATUS, registry, report, dan TEST_RESULTS masih menandai audit ini `PENDING_INDEPENDENT_AUDIT`; sesuai mandat read-only, auditor tidak memperbaruinya: [CURRENT_STATUS.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/CURRENT_STATUS.md:19).
- Working tree root berisi banyak file untracked yang telah ada pada baseline. Tidak ada perubahan tracked terdeteksi.
- Owner acceptance tetap pending dan CP06–CP15 tetap terkunci.

## Honest Limitations

- E2E independen tidak berjalan karena macOS Seatbelt menolak socket listen (`EPERM`); tidak ada klaim browser PASS.
- Safari/iOS, Firefox, Windows/Core i3, Android, Linux, perangkat fisik, dan UAT siswa/guru tidak diuji.
- Audit statis secret menggunakan nama/path terlarang dan pola kredensial umum; bukan pemeriksaan forensik seluruh kemungkinan secret.
- Hash master dapat dihitung dan embedding dapat dibuktikan, tetapi tidak dapat “dicocokkan dengan register” karena register tidak menyediakan nilai pembanding.

# Verdict

## **HOLD_REWORK_REQUIRED**

Kode aplikasi, unit test, build, CSP, snapshot integrity, ZIP internal checksums, scope lock, dan audio governance lolos. Namun artefak distribusi fresh tidak cocok dengan checksum rilis yang dicatat, dan register aset tidak menyediakan checksum untuk tiga master yang diwajibkan. Sebelum approval: buat ZIP reproducible atau perbarui checksum untuk artefak final, tambahkan SHA-256 ketiga master ke asset register, lalu sinkronkan registry/known issues dan ulangi audit checksum.