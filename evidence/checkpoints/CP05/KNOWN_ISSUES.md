# Known Issues & Scope Boundaries — CP05 (`c0b2600`)

## 1. Temuan S0 / S1 / S2 Terbuka

- **S0 (Blocker):** `0`
- **S1 (Critical):** `0` *(Temuan Codex `AUD-CP05-01` pada `34dc5ed` telah ditutup di `f6354c4` — validasi penuh `broker.messages` + jurnal salah-topik + 6 regresi pemalsuan koheren PASS)*
- **S2 (Major):** `0`

## 2. Catatan & Cakupan Terbuka (S3 / `NOT_RUN`)

| ID | Severity | Status | Deskripsi & Rencana Penanganan |
|---|---|---|---|
| **GHS-REV-007** | S3 | `OPEN (NOT_RUN)` | Pengujian perangkat fisik Intel Core i3 8 GB, Mozilla Firefox, iPhone/Safari fisik, dan Linux E2E runner belum dijalankan karena keterbatasan perangkat lokal / biaya Rp0. Dijadwalkan sebelum CP08/CP13 atau saat runner gratis tersedia. |
| **CP05-NOTE-01** | Info | `BY_DESIGN` | `mqtt://lab-broker` adalah simulasi broker MQTT virtual offline internal dalam memori browser (bukan broker TCP/WebSocket jaringan nyata). Penjelasan batas edukasi ditampilkan jelas pada overlay S12/S13 dan pada `IoT Configuration Report` di Engineering Journal. |
| **CP05-NOTE-02** | Info | `BY_DESIGN` | Kontrol pompa otomatis (Flowchart/OOP JS sandbox `controller.mode === 'AUTO'`), fault injection (`stale > 6s`, `timeout 10s`), dan ekspansi aktif Bed B tetap dikunci hingga CP06/CP07/CP12 sesuai Grandplan & Stop Rule. |
| **CP05-NOTE-03** | Info | `OFFLINE_LIMIT` | Sesuai `docs/production/SNAPSHOT_POLICY.md`, validasi schema v5 menolak manipulasi naif, ketidakkonsistenan evidence, dan provenance palsu, namun tidak mengklaim anti-cheat kriptografis absolut pada aplikasi klien 100% offline. |
