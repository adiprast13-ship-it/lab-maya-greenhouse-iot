# LAPORAN AUDIT DELTA INDEPENDEN GHS-TECH-REVIEW

**Proyek:** Lab Maya Smart Greenhouse IoT (`GHS-001`)  
**Cabang:** `pilot/ghs-001`  
**Delta audit:** `26392a9` → `1cc8703`  
**Tanggal:** 10 Desember 2026, WIB  
**Reviewer:** Codex — Reviewer Teknis Independen  
**Keputusan gate:** **APPROVE_WITH_NOTES**

## 1. Ruang lingkup dan batas sandbox

Audit dilakukan langsung pada worktree read-only. Tidak ada berkas yang diubah, serta tidak dilakukan push atau deploy.

Git mengeluarkan warning karena sandbox tidak mengizinkan pembuatan cache `xcrun` di `/tmp`; perintah baca Git tetap memberikan hasil valid.

Build Vite dan E2E Playwright tidak dapat dijalankan independen karena Vite mencoba menulis ke `app/node_modules/.vite-temp/`. Keduanya diklasifikasikan **NOT_RUN**, bukan kegagalan aplikasi.

## 2. Identitas revisi dan hasil command

`git log --oneline -n 5`:

```text
1cc8703 fix(security,a11y,sim): close Codex audit findings GHS-REV-001..006
f646251 docs(audit): archive independent Codex audit report...
f64b85e docs(audit): add production report...
26392a9 feat(visual): upgrade realistic botanical melons...
795b716 feat(simulation): complete CP03 core simulation...
```

`git diff 26392a9..1cc8703 --stat` menunjukkan 25 berkas berubah, termasuk seluruh berkas implementasi dan tes yang menjadi fokus audit.

| Pemeriksaan independen | Hasil |
|---|---|
| `rg "innerHTML" app/src` | **PASS — 0 temuan** |
| `cd app && npm run test:unit` | **PASS — 11/11**, fail 0 |
| `validate_fixture.py` | **PASS — 14 independent cases** |
| Parse registry JSON dan `TEST_RESULTS.json` | **PASS — 5/5 valid** |
| `app/public/assets/` | **PASS — tepat 6 aset aktif** |
| `docs/archive/legacy_pilot_public_assets/` | **PASS — 6 aset legacy diarsipkan** |
| `npm run build` | **NOT_RUN — EPERM `.vite-temp`** |
| `TEST_PORT=4174 npm run test:e2e` | **NOT_RUN — preview Vite terhalang EPERM** |
| Perangkat Core i3/Firefox/iPhone fisik | **NOT_RUN — tidak tersedia** |

Enam aset runtime aktif:

```text
bg_bed_a_closeup_v002.webp
bg_greenhouse_exterior_v002.webp
bg_greenhouse_master_v002.webp
bgm_exploration_kauffman_cc0.m4a
click_kenney_cc0.wav
warp_accent_artisticdude_cc0.wav
```

## 3. Status penutupan temuan lama

| Temuan | Status | Verifikasi delta |
|---|---|---|
| **GHS-REV-001 — Stored DOM XSS** | **CLOSED** | Seluruh penggunaan `innerHTML` dihapus. Modal kini menerima DOM node dan memakai `textContent`/`createTextNode`/`replaceChildren`. Nama siswa, journal, dan laporan ditampilkan sebagai teks. CSP membatasi `script-src` ke `'self'`, `object-src 'none'`, dan `base-uri 'self'`. Ada regresi E2E payload `<img onerror>` dan `<script>` sebelum/sesudah reload, tetapi eksekusi independennya **NOT_RUN** karena sandbox. |
| **GHS-REV-002 — Focus trap/restoration** | **CLOSED** | Fokus pemicu disimpan; Tab dan Shift+Tab dibungkus di dalam modal; layar latar diberi `inert` dan `aria-hidden`; Escape dan backdrop memulihkan fokus. Reset sesi sengaja memindahkan fokus ke `open-lab-btn`. Regresi E2E mencakup trap, Escape, backdrop, dan restoration. |
| **GHS-REV-003 — GPU disposal** | **CLOSED** | `dispose()` idempoten; RAF dibatalkan; geometry, material, texture, light shadow map, `envRT`, render lists, renderer dan canvas dilepas. `pagehide` memanggil teardown scene dan audio. E2E menilai `renderer.info.memory` sebelum/sesudah dan recreate; eksekusi independen browser **NOT_RUN**. |
| **GHS-REV-004 — Full reset S04** | **PARTIAL** | Kondisi fisik, clock, Bed A/B, tangki, pump cycles, seluruh flag praktik, jawaban, skor, status laporan, dan M2 direset. Unit test melakukan deep comparison terhadap fresh S04. Namun journal aktivitas praktik lama tetap disimpan walaupun pesan reset menyatakan “bukti praktik dibersihkan”; lihat temuan baru GHS-DELTA-001. |
| **GHS-REV-005 — Snapshot validation** | **CLOSED** | `schemaVersion=2`, inspeksi `EMPTY/VALID/CORRUPTED`, allowlist field, validasi scene/phase, pembatasan string, clamp angka, State 0 invariant, progression gate, serta recomputation skor/status laporan dari evidence. Snapshot rusak mendapat recovery UI. Unit regression mencakup JSON rusak, versi salah, nilai overflow, forged score/hardware/dashboard dan scene jump. |
| **GHS-REV-006 — Aset legacy** | **CLOSED** | `public/assets` hanya berisi enam aset runtime. Enam aset lama dipindahkan ke `docs/archive/legacy_pilot_public_assets/`. |
| **GHS-REV-007 — Performa/browser target** | **NOT_RUN** | Tidak ada perangkat Core i3 8 GB, Firefox, atau Safari/iPhone fisik dalam sandbox. Klaim performa/kompatibilitas target belum diverifikasi independen. |

## 4. Penilaian kecukupan regression test

- **XSS:** cakupan baik untuk identitas dan journal, termasuk persist/reload. Struktur rendering tanpa HTML string juga mengurangi kelas kerentanan secara menyeluruh.
- **Modal:** mencakup initial focus, Tab, Shift+Tab, Escape, backdrop, dan focus restoration.
- **GPU disposal:** mencakup dispose dan recreate, dengan pemeriksaan geometry/texture count. Belum ada pengukuran heap/GPU lintas banyak siklus.
- **Corrupted snapshot:** cakupan unit kuat untuk schema, clamping, State 0 dan forged score; E2E mencakup recovery notice.
- **Deep reset:** deep comparison state fisik/misi memadai, tetapi tidak membandingkan atau memurnikan journal evidence lama.
- **Build/E2E:** terdapat hasil PASS yang dicatat AGY dalam `TEST_RESULTS.json`, tetapi tidak dapat direproduksi reviewer dalam sandbox ini.

## 5. Temuan baru

### GHS-DELTA-001 — Journal evidence S04 lama bertahan setelah “reset penuh”

**Severity:** S3 — Minor  
**Status:** Terbuka/non-blocking

`resetManualSimulation()` menghapus seluruh flag dan hasil praktik, tetapi tidak menghapus journal entries yang dihasilkan oleh praktik sebelumnya. Fungsi kemudian menambahkan entri yang menyatakan “bukti praktik dibersihkan”.

Akibatnya, journal tetap menampilkan riwayat seperti pump ON/OFF dan kedua skenario, meskipun state praktik telah kembali bersih. Ini tidak menghidupkan kembali skor karena skor dihitung dari flag yang sudah direset, tetapi semantik UI dan pesan reset menjadi tidak konsisten.

**Aksi yang disarankan:**

- Pilih salah satu kontrak produk:
  - hapus/filter journal evidence S04 saat reset; atau
  - pertahankan audit trail, tetapi ubah label/pesan menjadi “progres dan skor praktik direset; riwayat aktivitas dipertahankan”.
- Tambahkan assertion terhadap journal entries pada deep-reset unit test.

### GHS-DELTA-002 — Metadata versi hasil tes tidak konsisten

**Severity:** S4 — Informational  
**Status:** Terbuka/non-blocking

Ringkasan `TEST_RESULTS.json` menyebut app `v0.2.2`, tetapi banyak record individual masih memiliki `testedVersion: "app v0.2.0"`.

Ini tidak menunjukkan cacat runtime, tetapi mengurangi ketepatan traceability evidence.

**Aksi:** normalisasi `testedVersion` setiap record ke revisi/app version yang benar, idealnya sertakan commit `1cc8703`.

## 6. Keputusan resmi Gate CP03 → CP04

**Keputusan: `APPROVE_WITH_NOTES`.**

Alasan:

- Temuan penghalang sebelumnya, **S1 Stored XSS**, telah ditutup secara meyakinkan pada kode.
- Focus management, disposal GPU, snapshot validation, dan bundle hygiene telah diperbaiki.
- Unit test independen **11/11 PASS**, fixture dan seluruh JSON target valid.
- Tidak ditemukan temuan baru severity S0–S2.
- Sisa masalah adalah inkonsistensi semantik journal reset tingkat S3 serta metadata evidence tingkat S4.
- Build dan E2E tetap **NOT_RUN secara independen**, sehingga keputusan ini bukan `PASS` tanpa catatan.

Aksi berikutnya:

1. Koreksi kontrak journal pada reset S04 dan tambahkan regression assertion.
2. Perbarui metadata versi `TEST_RESULTS.json`.
3. Re-run build dan E2E pada lingkungan writable.
4. Jalankan uji target Core i3 8 GB, Firefox, serta Safari/iPhone fisik sebelum gate performa/kompatibilitas final.
5. Simpan artefak hasil run yang menyertakan commit SHA `1cc8703`.