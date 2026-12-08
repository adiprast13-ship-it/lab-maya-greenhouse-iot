# Lab Maya Greenhouse IoT Sekolah (Pilot S01–S04)

Aplikasi simulasi lab maya interaktif untuk KKA SMA/MA Kelas XII (Fase F) — lingkup pilot S01–S04 (`GHS-001`).

## Menjalankan Secara Lokal (Tanpa Jaringan Luar)

```bash
cd app
npm install
npm run dev        # Server pengembangan localhost: http://127.0.0.1:5173
```

## Build Produksi dan Preview Lokal

```bash
cd app
npm run build      # Menghasilkan folder dist/
npm run preview    # Preview lokal: http://127.0.0.1:4173
```

## Pengujian

```bash
cd app
npm run test:unit  # Unit test deterministik (node --test)
npm run test:e2e   # Uji browser Playwright (Chrome lokal)
```

## Strategi Fallback
1. **Reduced Motion (`prefers-reduced-motion: reduce` atau toggle pengguna):** Melewati animasi warp 1,55 detik; transisi potong halus 150–200 ms dari depan pintu terbuka langsung ke posisi eksplorasi lorong S04 dengan target fokus dan state misi yang identik.
2. **WebGL Tidak Tersedia / Gagal Inisialisasi Renderer:** Menampilkan poster fallback 2D (`POSTER_FALLBACK_1920x1080.png`) dengan hotspot DOM interaktif dan kuis dua alur yang membawa siswa ke tujuan pilot S04 yang sama tanpa menggantung pada layar loading.
3. **Aset Ringan / Performa Ponsel:** Frame greenhouse menggunakan geometri prosedural atau mesh referensi ringan yang lulus uji gerbang CP02; musik latar (`bgm_exploration_kauffman_cc0.m4a`) tidak dimuat sebelum pengguna mengaktifkan audio secara eksplisit.
