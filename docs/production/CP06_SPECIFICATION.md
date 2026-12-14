# Spesifikasi Teknis & Pedagogis `CP06` — Algorithm & OOP Runtime (Misi 4: `S14`–`S17`)

- **Mandat Acuan:** `GHS-SUP-005` Bab VII §21 & Bab VIII §22–§29 + Persetujuan Eksplisit Owner (`2026-12-13 23:57 WIB`)
- **Status Implementasi:** **`IMPLEMENTED & VERIFIED (READY_FOR_OWNER_APPROVAL)` — Revisi Kode `5fc3dd0` (`app v0.6.0`, Codex `APPROVE_WITH_NOTES`, `0` S0–S3)**
- **Target Misi:** Misi 4 (`S14`–`S17`) — Bobot **30 poin otomatis** (`S14`: `6`, `S15`: `4`, `S16` `T01`–`T10`: `16`, `S17` AUTO: `4`, selaras penuh `ASSESSMENT_RUBRIC.md`: Flowchart `6`, OOP `8`, Logika `8`, Histeresis/Uji `8`) — Target **World State 3 (`Automated`)**
- **Runtime Terpilih:** **JavaScript ES Sandbox 5 Lapis 100% offline di browser** (`app/src/core/coding/studentSandbox.js`, Rp0, berjalan pada `http://` maupun langsung via `file://`).

---

## 1. Kontrak Aturan Batas Histeresis (Eksplisit — §23)

Untuk mencegah ambiguitas pada nilai tepat di batas (*boundary values*), ditetapkan aturan deterministik kanonis dengan parameter konfigurabel `(lowThreshold, highThreshold)` (syarat `0 < lowThreshold < highThreshold < 100`, contoh materi `35` & `45`, sedangkan kasus uji tersembunyi `T08`/`T10` memakai pasangan nilai berbeda mis. `(28, 42)`, `(40, 58)`, `(22, 34)`, dan `(52, 68)`):

| Kondisi Input (`moisture`) | Status Pompa Sebelumnya (`prevPumpOn`) | Keputusan Algoritma Wajib | Alasan Rekayasa |
|---|---|---|---|
| `sensorValid === false` atau `moisture === null` / `!Number.isFinite(moisture)` | `false` atau `true` | **`OFF` (`false`)** | Fail-safe dasar: data sensor tak valid tidak pernah dianggap `0%`. |
| `moisture < lowThreshold` *(strictly less than)* | `false` atau `true` | **`ON` (`true`)** | Media terlalu kering di bawah ambang bawah → aktifkan penyiraman. |
| `moisture > highThreshold` *(strictly greater than)* | `false` atau `true` | **`OFF` (`false`)** | Media sudah cukup lembap di atas ambang atas → hentikan penyiraman. |
| `lowThreshold <= moisture <= highThreshold` *(inklusif tepat di batas `35` dan `45`)* | `false` | **Tetap `OFF` (`false`)** | Pita histeresis (*deadband*): bertahan pada status sebelumnya. |
| `lowThreshold <= moisture <= highThreshold` *(inklusif tepat di batas `35` dan `45`)* | `true` | **Tetap `ON` (`true`)** | Mencegah pompa bergetar *chatter* ON/OFF cepat di sekitar satu titik batas. |

---

## 2. Spesifikasi Empat Scene Misi 4 (`S14`–`S17`)

### A. `S14` — Algorithm Design (`6` poin)
- **Aktivitas:** *Interactive Flowchart Builder* (node Mulai, Baca Sensor, Cek Validitas Sensor, Percabangan `< lowThreshold`, Percabangan `> highThreshold`, Aksi `Pompa ON`, Aksi `Pompa OFF`, Pertahankan Status).
- **Simulator Uji Flowchart:** Siswa menggeser/menginput berbagai nilai kelembapan (mis. `30%`, `35%`, `40%`, `45%`, `50%`) dengan status pompa sebelumnya `OFF` maupun `ON` untuk melihat alur cabang menyala dan keputusan pompa secara visual.
- **Anti-Pass Palsu:** Flowchart dengan arah perbandingan terbalik, ambang tertukar, atau tanpa pita tahan histeresis **wajib gagal** saat diuji dengan serangkaian vektor uji batas.

### B. `S15` — OOP Learning (`4` poin pemetaan + `4` poin instansiasi `T01`–`T04` di S16 = `8` poin OOP)
- **Pendekatan Konkret (bukan definisi abstrak semata):** Memetakan langsung 3 perangkat virtual dari greenhouse Bed A menjadi 3 class OOP:
  1. `SoilSensor` — properti: `id`, `zone`, `lastMoisture`, `valid`; method: `readMoisture()`, `isValid()`.
  2. `WaterPump` — properti: `id`, `isOn`, `cycles`; method: `turnOn()`, `turnOff()`, `getState()`.
  3. `IrrigationController` — constructor `(sensor, pump, lowThreshold, highThreshold)`; method: `evaluate()` (menerapkan aturan histeresis).
- **Visualisasi Interaktif:** Diagram relasi class & objek (*composition*) yang menyorot perangkat 3D/skematik di greenhouse saat siswa menelusuri properti, method, constructor, dan instansiasi (`new IrrigationController(...)`) serta latihan pemetaan komponen OOP.

### C. `S16` — Coding Station (`16` poin Test Runner `T01`–`T10`: `T01`–`T04` = `4`, `T05`–`T06` = `4`, `T07`–`T10` = `8`)
- **Fitur Antarmuka:** Editor kode dengan *syntax highlighting* lokal (ringan tanpa CDN), nomor baris, tombol **Run**, **Stop**, **Reset**, panel **Console Output**, penjelas error edukatif (menjelaskan baris & jenis kesalahan tanpa langsung menuliskan jawaban), **Test Runner `T01`–`T10`**, riwayat revisi kode siswa di Engineering Journal, dan bantuan bertahap (3 tingkat petunjuk konseptual).
- **Starter Code Non-Solusi:** Menyediakan kerangka class `SoilSensor`, `WaterPump`, dan `IrrigationController` dengan `TODO` pada logika `evaluate()` sehingga klik **Run** pertama kali tanpa perubahan **wajib gagal** pada `T05`–`T10`.
- **Kesalahan Nyata:** Syntax error, runtime exception, dan `while (true) {}` (*infinite loop*) harus benar-benar dapat terjadi, terdeteksi/dihentikan oleh sandbox, ditampilkan ramah kepada siswa, lalu dapat diperbaiki dan diuji ulang.

### D. `S17` — System Integration (`4` poin kontrol nyata → total Logika `8` poin & World State 3 `Automated`)
- **Prasyarat Ketat:** Mode `AUTO` (`controller.mode = 'STUDENT_OOP_AUTO'`) **hanya terbuka** setelah `S14`, `S15`, dan `10/10` Test Runner `T01`–`T10` lulus pada kode aktif siswa.
- **Eksekusi Nyata Program Siswa:** Pada tiap tick/interval kontrol otomatis, engine memanggil kode terisolasi siswa (`controller.evaluate()`) dengan pembacaan sensor aktual Bed A dan meneruskan perintah hasil program siswa ke Driver MOSFET pompa.
- **Pemisahan Safety Layer:** Engine menerapkan lapis keselamatan terpisah (mis. tangki kosong `0%`, wiring fault, atau hardware fault menghentikan aliran fisik), tetapi **tidak pernah diam-diam mengganti logika program siswa** agar tampak benar; jika siswa mengubah ambang kode mereka, perilaku pompa di greenhouse berubah sesuai perubahan kode tersebut.

---

## 3. Matriks Test Runner `T01`–`T10` (`§27` — Eksekusi Aktual, Anti-Hardcoding)

| ID Test | Fokus Pengujian | Metode Validasi Aktual (Bukan Regex String Kode) |
|---|---|---|
| `T01` | Validitas sintaks & pemuatan modul | Parse & eksekusi di sandbox tanpa `SyntaxError` / `ReferenceError`. |
| `T02` | Instansiasi 3 Class OOP | Verifikasi `new SoilSensor(...)`, `new WaterPump(...)`, `new IrrigationController(...)` menghasilkan instance valid dengan properti/method kontrak. |
| `T03` | Pembacaan sensor valid & invalid | Memastikan `sensor.readMoisture()` & `sensor.isValid()` meneruskan nilai aktual dan menangani `valid = false` / `null` tanpa mengubahnya jadi `0`. |
| `T04` | Pengendalian aktuator pompa | Memanggil `pump.turnOn()` & `pump.turnOff()` memutasi status pompa virtual melalui API terbatas secara akurat. |
| `T05` | Ambang bawah (`< low`) menyalakan pompa | Kondisi awal `OFF`, kelembapan di bawah ambang bawah → pompa menjadi `ON`. |
| `T06` | Ambang atas (`> high`) mematikan pompa | Kondisi awal `ON`, kelembapan di atas ambang atas → pompa menjadi `OFF`. |
| `T07` | Pita histeresis (`[low, high]` inklusif) | Uji titik tepat di `low`, tengah pita, dan tepat di `high` baik dari state awal `OFF` (tetap `OFF`) maupun `ON` (tetap `ON`). |
| `T08` | Variasi konfigurasi tersembunyi | Instansiasi controller dengan ambang tersembunyi berbeda dari contoh materi (mis. `(28, 42)` dan `(40, 58)`) dan verifikasi seluruh transisi. |
| `T09` | Ketahanan & penghentian runtime bermasalah | Verifikasi infinite loop / timeout / exception / batas output dihentikan bersih oleh sandbox dalam batas waktu tanpa membekukan UI aplikasi. |
| `T10` | Anti-hardcoding & multi-instance independence | Menjalankan 2 instance independen secara bersamaan (prasyarat Bed A & Bed B) dengan urutan input dinamis berbeda untuk memastikan tidak ada state global bersama atau jawaban hardcode. |

---

## 4. Kriteria Kelulusan Gate `CP06` (§29)

Implementasi `CP06` pada revisi `app v0.6.0` menyerahkan seluruh bukti wajib §29: demo flowchart `S14`, demo OOP `S15`, demo starter code gagal, demo syntax error, demo runtime error, demo penghentian infinite loop, demo perbaikan kode, hasil `10/10` `T01`–`T10`, bukti kode siswa mengendalikan pompa nyata di `S17`, audit keamanan sandbox sesuai `RUNTIME_THREAT_MODEL.md`, screenshot & video (`evidence/checkpoints/CP06/CP06_demo_S14_S17.mp4`), serta regresi `CP03-R1`–`CP05-R1` PASS untuk audit independen Codex dan persetujuan Gate `CP06` Owner sebelum `CP07`.
