CHECKPOINT REPORT

Project: Lab Maya Smart Greenhouse IoT
Checkpoint: CP02 — Master World Design Lock (Mockup & 3 Preview)
Version: pilot/ghs-001 (aligned to MASTER_PRODUCTION_BLUEPRINT_v1.0.md Bab III, VIII, IX, X)
Status: WAITING_SEPARATE_OWNER_APPROVAL

OBJECTIVE
Menyiapkan 3 preview visual environment dengan sudut kamera identik yang patuh Art Direction Bab VIII & X (natural Indonesian tropical greenhouse, tanpa neon/cyberpunk), memprioritaskan mockup Opsi B (Daylight Agritech Conservatory), serta menyajikan peta 11 lokasi & rute kamera melewati pintu.

COMPLETED
- Mengganti Opsi C lama (Cyber-Botanical neon grid) yang bertentangan dengan Bab VIII §8.1 & X §10.1 menjadi Opsi D (Bright School Practical Greenhouse) sehingga ketiga preview (Opsi B★, Opsi A, Opsi D) patuh natural greenhouse.
- Merender 3 preview kamera identik (Luar 3/4 State 0 + START merah glassy teks putih; Dalam Bed A, Jalur Selang + Drip, Sakelar Manual State 0 + pratinjau slot foreground terpisah Sensor A & Kotak ESP32):
  1. docs/production/concepts/concept_B_daylight_conservatory.png (Prioritas Mockup CP02)
  2. docs/production/concepts/concept_A_teal_glass_lab.png
  3. docs/production/concepts/concept_D_bright_school_lab.png
- Merender papan perbandingan 3 kolom kamera identik: docs/production/concepts/concept_ABC_same_camera_compare.png.
- Merender peta dunia 11 lokasi Blueprint v1.0 & rute kamera melewati pintu (pintu terbuka 95 deg pada 480ms sebelum crossing z=0 pada 700ms): docs/production/concepts/concept_B_map_and_camera_route.png.

TEST RESULTS
PASS: Render lokal 5 papan PNG 1280x720 (Rp0) terverifikasi visual; baseline app tests PASS.
FAIL: 0
BLOCKED: 0
NOT RUN: Produksi aset massal (CP09) & pembangunan dashboard final (sengaja ditahan menunggu approval CP02).

EVIDENCE
- docs/production/05_KONSEP_MASTER_GREENHOUSE_DAN_PETA_OBJEK.md
- docs/production/06_ALTERNATIF_KONSEP_ENVIRONMENT.md
- docs/production/concepts/concept_B_daylight_conservatory.png
- docs/production/concepts/concept_A_teal_glass_lab.png
- docs/production/concepts/concept_D_bright_school_lab.png
- docs/production/concepts/concept_ABC_same_camera_compare.png
- docs/production/concepts/concept_B_map_and_camera_route.png

CHANGED FILES
- app/scripts/render_concept_boards.mjs
- docs/production/06_ALTERNATIF_KONSEP_ENVIRONMENT.md
- docs/production/concepts/*.png

DECISIONS
- Memisahkan tegas State 0 konvensional (tampak luar & perlengkapan manual) dari slot foreground perangkat IoT (Misi 2) sesuai Bab III §3.3 & IX §9.2.
- Mempertahankan panel HUD gelap-kontras pada Opsi B & D agar teks & badge status tetap lolos WCAG AA di latar terang.

KNOWN ISSUES
- Opsi C lama (concept_C_cyber_botanical.png) masih berada di folder concepts/ sebagai jejak audit perubahan, tidak diajukan sebagai pilihan aktif karena melanggar larangan neon Bab X.

COST
Rp0

APPROVAL REQUIRED
Persetujuan terpisah Owner untuk mengunci CP02: memilih 1 dari 3 preview visual (prioritas mockup Opsi B, atau A / D) serta menyetujui peta 11 lokasi & rute kamera melewati pintu.

NEXT ACTION
Berhenti pada Gate CP02 hingga Owner memberikan persetujuan terpisah CP01 dan CP02. Jangan mulai CP03, produksi aset massal, dashboard final, atau deploy.
