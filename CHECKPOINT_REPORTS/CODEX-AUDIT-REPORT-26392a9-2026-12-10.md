# LAPORAN AUDIT TEKNIS INDEPENDEN GHS-TECH-REVIEW

**Proyek:** Lab Maya Smart Greenhouse IoT (`GHS-001`)  
**Cabang:** `pilot/ghs-001`  
**Revisi kode diaudit:** `26392a9dd770c6061c337803b65be3a3adb91e35`  
**Revisi laporan:** `f64b85e73a1b9d2153a772d3dc6e7c39b372a6ce`  
**Tanggal audit:** 10 Desember 2026, WIB  
**Reviewer:** Codex — Reviewer Teknis Independen  
**Keputusan gate:** **CHANGES_REQUIRED / FAIL**

## 1. Ringkasan eksekutif

Implementasi CP03 secara umum kuat pada model simulasi, virtual clock, State 0, pemisahan nilai otomatis, fallback 2D, dan mutu visual aset `v002`. Unit test independen lulus **10/10**, fixture lulus, kelima registry JSON valid, dan `app/` terbukti tidak berubah antara `26392a9` dan `f64b85e`.

Namun, audit kode menemukan:

- **S1 Critical:** Stored DOM XSS melalui nama siswa → journal entry → `innerHTML`.
- **S2 Major:** Dialog modal tidak menerapkan focus trap dan tidak mengembalikan fokus ke pemicu setelah ditutup.
- Beberapa risiko S3 terkait disposal WebGL, cakupan reset, validasi snapshot, performa perangkat sasaran, dan kebersihan bundel.

Karena terdapat **S1 terbuka**, revisi `26392a9` **belum layak melewati gate CP03 menuju CP04**. AGY wajib memperbaiki keamanan XSS dan menjalankan regresi penuh pada revisi baru.

## 2. Identitas lingkungan dan batas audit

| Komponen | Aktual |
|---|---|
| OS | macOS 26.6.2, build 25G83 |
| Node.js | `v26.13.0` |
| npm | `11.20.0` |
| Filesystem | Sandbox read-only |
| Network | Terbatas |
| Browser/runtime interaktif | Tidak dapat dijalankan karena Vite perlu menulis cache dan membuka preview server |
| Perubahan berkas | Tidak ada |
| Push/deploy | Tidak dilakukan |

Git mengeluarkan warning karena tidak dapat membuat cache `xcrun` di `/tmp`, tetapi perintah baca Git tetap menghasilkan output yang valid.

## 3. Hasil verifikasi command

| Verifikasi | Expected | Actual | Status |
|---|---|---|---|
| `git log --oneline -n 5` | HEAD laporan `f64b85e`, kode tetap `26392a9` | Sesuai; parent `f64b85e` adalah `26392a9` | **PASS** |
| `git diff 26392a9..HEAD -- app/` | Tidak ada perubahan | Kosong, exit `0` | **PASS** |
| `python3 Greenhouse_IoT_Starter_v0.1/qa/validate_fixture.py` | Fixture valid | `PASS: 14 independent cases...` | **PASS** |
| `cd app && npm run test:unit` | Semua unit test lulus | 10 test, 10 pass, 0 fail | **PASS** |
| Parse lima registry JSON | Seluruh JSON valid | Lima berkas `OK` | **PASS** |
| `npm run build` | Build produksi berhasil | Vite gagal menulis `node_modules/.vite-temp/...` dengan `EPERM` | **NOT_RUN** |
| `TEST_PORT=4174 npm run test:e2e` | E2E CP03 berhasil | Preview Vite tidak dapat dimulai karena `EPERM` pada `.vite-temp` | **NOT_RUN** |
| Pemeriksaan screenshot terlampir | Aset dan scene dapat dinilai visual | Empat screenshot diperiksa langsung | **PASS dengan catatan** |
| Intel Core i3 8 GB, Firefox, Safari/iPhone fisik | Pengujian pada target perangkat | Perangkat tidak tersedia | **NOT_RUN** |

Kegagalan build/E2E di atas diklasifikasikan **NOT_RUN**, bukan cacat aplikasi, karena penyebabnya adalah pembatasan write/bind sandbox.

## 4. Audit 10 fokus wajib

| No. | Kriteria | Hasil | Kesimpulan |
|---:|---|---|---|
| 1 | Reproduksibilitas build dan tes | **NOT_RUN parsial** | Unit 10/10 PASS; build dan E2E terhalang sandbox |
| 2 | State 0 purity | **PASS** | Sensor, hardware, dashboard, network dan broker dimulai nonaktif; angka kelembapan disembunyikan |
| 3 | Pintu dan double-click START | **PASS secara kode/unit; E2E NOT_RUN** | Guard phase membuat START idempoten; perhitungan pintu memenuhi `>=80°` sebelum `z<=0` |
| 4 | Moisture model dan virtual clock | **PASS dengan catatan** | Deterministik, clamp, pause, tank depletion, dan Bed B isolation teruji |
| 5 | Skor, privasi, save dan reset | **FAIL** | Pemisahan 4/4 vs 6 poin benar, tetapi jurnal memiliki stored XSS |
| 6 | Visual, performa, disposal aset | **PASS dengan catatan** | Visual baik; disposal GPU tidak lengkap dan performa target belum diukur |
| 7 | Fallback 2D dan reduced motion | **PASS secara kode; E2E NOT_RUN** | Alur tersedia tanpa ketergantungan pada WebGL; verifikasi browser independen terhalang |
| 8 | 360px, keyboard, modal, aksesibilitas | **FAIL** | Layout/focus indicator baik, tetapi modal tidak mengurung atau memulihkan fokus |
| 9 | Keamanan offline dan kebersihan dist | **FAIL** | Tidak ditemukan URL eksternal/eval, tetapi ada stored XSS; aset legacy ikut ke dist |
| 10 | Gate CP03 → CP04 | **CHANGES_REQUIRED** | S1 wajib ditutup sebelum CP04 |

## 5. Temuan terurut berdasarkan severity

### GHS-REV-001 — Stored DOM XSS pada Engineering Journal

**Severity:** **S1 — Critical**  
**Kategori:** Keamanan / privasi / integritas sesi  
**Status:** Terbuka

Rantai data:

1. Nama siswa diterima tanpa pembatasan karakter di [greenhouseStore.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:198).
2. Nama dimasukkan ke teks journal entry di [greenhouseStore.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:203).
3. Detail journal dirakit sebagai markup di [main.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/main.js:200).
4. Markup tersebut ditulis menggunakan `modalBody.innerHTML` di [main.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/main.js:143).

**Langkah reproduksi:**

1. Buka lab dan isi nama dengan payload seperti `<img src=x onerror=alert(document.domain)>`.
2. Lanjutkan hingga workspace.
3. Buka menu **Jurnal**.
4. Payload pada journal entry diparse sebagai HTML dan event handler dijalankan.
5. Payload tetap tersimpan di `localStorage`, sehingga dapat muncul lagi setelah resume.

**Dampak:**

- JavaScript arbitrer dapat berjalan dalam origin aplikasi.
- Data progres/nilai lokal dapat dibaca atau dimodifikasi.
- Jika aplikasi kelak di-host dengan origin bersama, cakupan dampak dapat membesar.
- Menyalahi kriteria QA48 dan gate keamanan.

**Perbaikan konkret untuk AGY:**

- Jangan menerima HTML string di `openModal`.
- Bangun isi Jurnal dengan `createElement()` dan `textContent`.
- Jika templating HTML tetap diperlukan untuk konten statis, pisahkan API `openStaticModal()` dari modal berisi data pengguna.
- Validasi snapshot yang dimuat dari `localStorage`; jangan percaya `journal.entries[*].detail`.
- Tambahkan regression test dengan nama, detail jurnal, catatan, dan proposal berisi `<`, `>`, `"`, `'`, `&`, serta payload `<img onerror=...>`.
- Pertimbangkan CSP ketat sebagai lapisan tambahan, bukan pengganti output encoding.

### GHS-REV-002 — Modal tidak mengelola fokus secara benar

**Severity:** **S2 — Major**  
**Kategori:** Aksesibilitas keyboard / QA46  
**Status:** Terbuka

**Bukti:**

- Modal hanya memindahkan fokus ke tombol tutup di [main.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/main.js:143).
- `closeModal()` hanya menyembunyikan backdrop di [main.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/main.js:159).
- Tidak ada focus trap, penyimpanan elemen pemicu, atau pemulihan fokus.
- Penutupan lewat `Escape` memanggil fungsi yang sama di [main.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/main.js:767).

**Langkah reproduksi:**

1. Dengan keyboard, fokus tombol **Jurnal** lalu tekan Enter.
2. Tekan Tab berulang kali.
3. Fokus dapat meninggalkan dialog dan bergerak ke kontrol di belakang modal.
4. Tutup dengan Escape.
5. Fokus tetap pada elemen modal yang kini tersembunyi, bukan kembali ke tombol Jurnal.

**Rekomendasi:**

- Simpan `document.activeElement` sebelum membuka modal.
- Trap Tab/Shift+Tab di antara elemen fokus pertama dan terakhir.
- Saat tutup, kembalikan fokus ke elemen pemicu yang masih tersedia.
- Gunakan `<dialog>` native atau implementasi pola WAI-ARIA Dialog yang lengkap.
- Tambahkan E2E untuk Tab cycle, Shift+Tab, Escape, klik backdrop, dan focus restoration.

### GHS-REV-003 — `dispose()` scene tidak melepaskan seluruh resource GPU

**Severity:** **S3 — Minor**  
**Kategori:** Memory/resource management  
**Status:** Terbuka

`dispose()` hanya membatalkan RAF, membuang environment render target dan renderer di [GreenhouseScene.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/scene/GreenhouseScene.js:421). Geometry, material, dan seluruh `CanvasTexture` prosedural tidak ditraverse dan tidak di-dispose.

Saat ini scene dibuat satu kali sehingga kebocoran tidak terus bertambah dalam alur normal. Namun kontrak `dispose()` tetap tidak lengkap dan akan bermasalah jika scene kelak dibangun ulang, hot reload, atau berpindah misi.

**Rekomendasi:**

- Traverse scene dan dispose setiap geometry.
- Dispose material unik serta texture map/bump/roughness/alpha map tanpa mendobel disposal shared resource.
- Dispose background/sky texture setelah `envRT`.
- Panggil disposal scene dan audio pada `pagehide`/teardown.
- Tambahkan tes siklus create → dispose → create dengan `renderer.info.memory`.

### GHS-REV-004 — “Reset Simulasi” tidak benar-benar mengembalikan seluruh state praktik awal

**Severity:** **S3 — Minor**  
**Kategori:** Correctness / test coverage  
**Status:** Terbuka

`resetManualSimulation()` memulihkan clock, moisture, tank, pump dan flow, tetapi mempertahankan:

- `pumpTurnedOn`
- `pumpTurnedOff`
- `mediaChangedByWatering`
- dua flag skenario
- `pumpCycles`
- `soilInspected`
- skor otomatis dan journal evidence

Lihat [greenhouseStore.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:395). Unit test reset hanya memeriksa sebagian state di [cp03_simulation.test.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/tests/unit/cp03_simulation.test.js:128).

**Risiko:** pengguna dapat menekan Reset Simulasi tetapi syarat praktik lama tetap dianggap terpenuhi. Ini tidak memengaruhi **Reset Sesi** penuh, yang terbukti membersihkan identitas dan jawaban.

**Rekomendasi:**

- Tetapkan definisi produk: reset kondisi fisik saja atau reset seluruh praktik.
- Jika dimaksud “kondisi awal yang sama”, bersihkan seluruh flag M1, skor, counters, dan evidence praktik.
- Jika progress sengaja dipertahankan, ubah label menjadi “Reset Kondisi Media” dan jelaskan bahwa bukti misi tetap tersimpan.
- Tambahkan deep comparison terhadap state awal yang relevan.

### GHS-REV-005 — Snapshot localStorage diterima tanpa schema validation

**Severity:** **S3 — Minor**  
**Kategori:** Robustness / scoring integrity  
**Status:** Terbuka

`loadLocalSession()` hanya memastikan hasil parse adalah object, kemudian `restoreSnapshot()` menggabungkannya langsung ke state melalui `Object.assign` di [localSession.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/storage/localSession.js:17) dan [greenhouseStore.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:505).

Snapshot rusak atau diedit manual dapat:

- Mengubah scene/status misi/skor.
- Menghilangkan struktur nested dan memicu runtime error.
- Menyuntikkan detail journal berbahaya yang kemudian mencapai temuan XSS.

**Rekomendasi:**

- Tambahkan `schemaVersion`.
- Allowlist field dan enum yang dapat dipulihkan.
- Clamp angka dan validasi nested object.
- Hitung ulang skor dari evidence, jangan mempercayai skor serialisasi.
- Tolak snapshot rusak dan tawarkan reset aman.

### GHS-REV-006 — Aset legacy memperbesar output produksi

**Severity:** **S3 — Minor**  
**Kategori:** Bundle hygiene/performa  
**Status:** Terbuka

`app/public/assets` masih berisi antara lain:

- `melon_cantaloupe_cc0.glb` — 2,3 MB
- `POSTER_FALLBACK_1920x1080.png` — 490 KB
- `THUMBNAIL_PROTOTIPE_1920x1080.png` — 352 KB
- master `v001`

`app/dist` saat ini berukuran sekitar **5,8 MB**, masih jauh di bawah batas 100 MB. Jadi ini bukan blocker, tetapi file yang tidak digunakan tetap disalin ke paket offline.

**Rekomendasi:** arsipkan aset legacy di luar `public/`, atau gunakan manifest/copy step yang hanya membawa aset runtime aktif.

### GHS-REV-007 — Pengujian performa dan browser target belum lengkap

**Severity:** **S3 — Minor / test gap**  
**Kategori:** Performa dan kompatibilitas  
**Status:** NOT_RUN

Kualitas screenshot menunjukkan:

- Geometri greenhouse, tanaman, tangki, pompa, switch, selang, dan tiga kondisi tanah terbaca jelas.
- Konsistensi warna dan UI baik.
- State basah/kering cukup mudah dibedakan.
- Visual tanaman dan perangkat masih tampak prosedural/stylized, tetapi memadai untuk tujuan pembelajaran CP03.
- Kontras lingkungan 3D agak pucat karena kabut/kaca, namun overlay teks tetap jelas.

Frame rate pada Intel Core i3, Firefox, GPU terintegrasi, dan Safari fisik belum dapat dibuktikan. Three.js dirender terus menerus bahkan saat scene statis, sehingga pengukuran FPS/power tetap diperlukan.

**Rekomendasi:** ukur FPS, frame time, peak memory, first render, dan performa mode 2D pada perangkat sasaran sebelum CP08/CP13.

## 6. Hal yang terverifikasi baik

- State awal benar-benar `worldState = 0`.
- Sensor Bed A, hardware, wiring, network, broker, telemetry, controller, dan dashboard dimulai nonaktif.
- Angka kelembapan tidak diberikan kepada siswa sebelum sensor tersedia.
- Model kelembapan deterministik dan di-clamp ke `[0,100]`.
- Virtual clock menjalankan tick satu detik, monotonik, serta berhenti saat pause.
- Bed B tidak berubah akibat penyiraman Bed A.
- Tangki kosong menghentikan aliran.
- START memiliki guard idempoten.
- Perhitungan jalur pintu membuka daun pintu sampai 95° sebelum kamera melintasi ambang.
- Validator praktik memerlukan empat bukti perubahan sistem.
- Skor praktik `4/4` terpisah dari enam poin jawaban terbuka `REVIEW_REQUIRED`.
- Reset Sesi penuh membersihkan localStorage, identitas, jawaban dan journal.
- Tidak ditemukan `eval`, `new Function`, atau URL runtime eksternal.
- Audio default muted dan BGM lazy-load.
- UI State 0 pada screenshot tidak menampilkan sensor IoT, ESP32, atau dashboard prematur.
- Fallback 2D dan reduced-motion mempunyai jalur implementasi yang lengkap secara kode.

## 7. Keputusan gate dan aksi wajib

**Keputusan resmi: `CHANGES_REQUIRED / FAIL`.**

Revisi `26392a9` **tidak layak langsung lanjut ke CP04** karena temuan **GHS-REV-001 (S1 Stored XSS)** masih terbuka.

Minimum syarat audit ulang:

1. Hilangkan seluruh penyisipan data pengguna/snapshot melalui `innerHTML`.
2. Tambahkan regression test XSS.
3. Perbaiki focus trap dan focus restoration modal.
4. Tambahkan validasi schema snapshot dan hitung ulang skor dari evidence.
5. Tegaskan serta uji semantik Reset Simulasi.
6. Jalankan kembali:
   - unit test,
   - production build,
   - E2E CP03 lengkap,
   - tes payload XSS,
   - keyboard/modal test,
   - fallback 2D/reduced-motion,
   - reset/resume.
7. Serahkan commit baru kepada Codex untuk audit delta.

Tidak ada berkas yang diubah, dan tidak ada push atau deploy yang dilakukan selama audit.