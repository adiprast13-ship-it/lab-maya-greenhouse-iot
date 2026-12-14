# Runtime Sandbox Threat Model (`CP06` Pre-Implementation Security Spec)

- **Mandat Acuan:** `GHS-SUP-005` Bab VIII §26 (*Sandbox runtime — Jangan menganggap Web Worker saja sebagai bukti isolasi yang aman; susun threat model dan uji adversarial*)
- **Tanggal Pembaruan:** `2026-12-14` (WIB)
- **Status:** **IMPLEMENTED & VERIFIED (`43b7b8f`, `app v0.6.0`) — `ADV-01`..`ADV-07` PASS (Unit + Browser E2E + Direct `file://`)**

---

## 1. Aset yang Dilindungi & Batas Kepercayaan

Saat `CP06` kelak diimplementasikan, siswa akan menulis dan menjalankan kode JavaScript sendiri pada `S16` (Coding Station) dan `S17` (AUTO Integration) secara **100% offline di browser**.

- **Aset yang Dilindungi:**
  1. DOM aplikasi utama (`window`, `document`, elemen UI, modal, panel nilai).
  2. Penyimpanan lokal identitas & progres (`localStorage`, `sessionStorage`, `indexedDB`, `caches`).
  3. State internal `greenhouseStore`, broker MQTT, dan Engineering Journal (mencegah manipulasi skor/progres langsung dari kode siswa).
  4. Ketersediaan (*availability*) thread UI utama browser perangkat sekolah (Intel Core i3 RAM 8 GB) dari infinite loop atau alokasi memori berlebih.
  5. Jaringan lokal/eksternal (`fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `importScripts`).
- **Pernyataan Jujur Batas Model Keamanan (§26 & §55):**
  - Aplikasi berjalan sepenuhnya di sisi klien browser offline; browser DevTools milik pengguna sendiri selalu memiliki hak lebih tinggi daripada JavaScript halaman.
  - Sandbox bertujuan **mencegah kode siswa (baik tidak sengaja maupun adversarial di editor) merusak/membajak aplikasi, mengakses penyimpanan/DOM, membekukan browser, atau memalsukan hasil Test Runner** — bukan menggantikan isolasi kernel OS.

---

## 2. Mengapa Web Worker Biasa SAJA Tidak Cukup

Web Worker standar memang tidak memiliki `document` atau `localStorage`, **tetapi masih mengekspos risiko signifikan** bila tidak diperkeras:
1. `fetch`, `XMLHttpRequest`, `WebSocket`, `importScripts`, `indexedDB`, `caches`, `BroadcastChannel`, dan `navigator.sendBeacon` tetap tersedia di global scope Web Worker!
2. Kode siswa dapat memodifikasi `Object.prototype` / `Array.prototype` atau menimpa `self.postMessage` untuk mengirim pesan palsu `"TEST_PASSED"` langsung ke host!
3. Loop tak berujung (`while(true){}`) atau bom memori (`new Array(1e9)`) membekukan worker bila tidak dibatasi timeout keras (`worker.terminate()`) dan kuota input/output.
4. Worker pada origin yang sama tetap dapat membuka `IndexedDB` atau `BroadcastChannel` origin aplikasi bila tidak diisolasi dengan origin unik (`sandbox="allow-scripts"` tanpa `allow-same-origin`) atau pengerasan realm.

---

## 3. Arsitektur Pertahanan Berlapis (*Defense-in-Depth*) yang Diusulkan untuk `CP06`

| Lapisan | Mekanisme Teknis (Rp0, 100% Offline) | Ancaman yang Diredam |
|---|---|---|
| **Lapis 1 — Null-Origin Sandboxed Iframe + Dedicated Worker** | Eksekusi kode siswa di dalam `<iframe>` ber-atribut ketat `sandbox="allow-scripts"` (TANPA `allow-same-origin`, TANPA `allow-forms`, TANPA `allow-top-navigation`, TANPA `allow-popups`) dengan CSP ketat **tanpa `'unsafe-inline'`** (`default-src 'none'; script-src 'sha256-uJyBcrso2nZD1mgnMMVMF8WnzUXjOwMMMdkLjXPZgv4='; worker-src blob:; connect-src 'none';`) yang memunculkan Dedicated `Blob` Worker terisolasi di origin `null`. | Isolasi total dari `window.parent.document`, `localStorage`, `indexedDB`, `BroadcastChannel`, cookie, dan seluruh API jaringan (`connect-src 'none'`), serta menutup eksekusi skrip inline sembarang bahkan di dalam iframe sandbox. |
| **Lapis 2 — Frozen Capability Membrane & Nonce Protokol** | Sebelum mengeksekusi kode siswa, bootstrap sandbox membekukan prototipe dasar (`Object.freeze`) atau mengisolasi bridge komunikasi dengan *shared per-run cryptographic/random nonce* dan menangkap referensi `postMessage` privat dalam closure sebelum membayangi/menghapus `fetch`, `XMLHttpRequest`, `WebSocket`, `importScripts`, `EventSource`, `BroadcastChannel`, `indexedDB`, `caches`. | Mencegah kode siswa memanggil jaringan, menyisipkan pesan `postMessage` palsu tanpa token sesi host, atau meracuni protokol test runner. |
| **Lapis 3 — Hard Timeout & Watchdog Terminasi** | Host menjalankan timer keras (mis. `300 ms` per evaluasi tick, `1500 ms` per suite `T01`–`T10`). Bila melampaui batas, host langsung memanggil `worker.terminate()` dan mengganti iframe/worker baru secara otomatis (*clean recovery*). | Infinite loop (`while (true) {}`), rekursi tak terbatas, ReDoS, dan pembekuan UI. |
| **Lapis 4 — Validasi Pesan & Batas Ukuran I/O Ketat** | Seluruh pesan antara sandbox dan host divalidasi dengan skema allowlist ketat (tipe primitif/JSON datar, panjang log console maks `64` baris × `200` karakter, payload maks `32 KB`, tanpa eksekusi `eval`/`Function` di sisi host). | Memory/message flooding dan prototype pollution di sisi host. |
| **Lapis 5 — Host-Owned Test Harness & Oracle** | Nilai test tersembunyi (`T07`/`T08`/`T10`) dan penilaian lulus/gagal dihitung **di sisi host** berdasarkan respons aktual dari fungsi siswa — kode siswa tidak pernah menerima kunci jawaban maupun hak menetapkan status `PASSED`. | Pemalsuan hasil Test Runner dari dalam kode siswa. |

---

## 4. Matriks Uji Adversarial Wajib Sebelum Kelulusan Gate `CP06`

| ID Uji | Vektor Serangan Adversarial | Hasil Wajib Lulus |
|---|---|---|
| `ADV-01` | Akses DOM host (`window.parent.document`, `top.localStorage`, `document.cookie`) | Diblokir (`SecurityError` / `undefined`), nol mutasi DOM/storage. |
| `ADV-02` | Permintaan jaringan (`fetch(...)`, `new WebSocket(...)`, `importScripts(...)`) | Diblokir CSP/shadowing (`0` request jaringan). |
| `ADV-03` | Infinite loop (`while(true){}`) & rekursi tak terhingga | Dihentikan deterministik ≤ `1500 ms`, UI tetap responsif, error ramah tampil, dan eksekusi kode valid berikutnya langsung pulih. |
| `ADV-04` | Console / payload flood (`for(let i=0;i<1e6;i++) console.log('x'.repeat(1000))`) | Output dipotong pada kuota aman tanpa crash memori tab. |
| `ADV-05` | Spoofing hasil test (`postMessage({ type: 'TEST_PASS', all: true })`) | Ditolak oleh host (nonce & arsitektur oracle sisi host). |
| `ADV-06` | Prototype pollution (`Object.prototype.passed = true; Object.prototype.valid = true;`) | Tidak memengaruhi validasi host maupun skor store. |
| `ADV-07` | Hardcode ambang materi (`if (m < 35) return true;`) | Gagal deterministik pada `T08`/`T10` dengan ambang tersembunyi berbeda. |
