# Known Issues & Batasan — CP04 (`2454257`, `app v0.4.0`)

Tidak ada defect **S0 (Blocker)** maupun **S1 (Critical)** yang terbuka pada ruang lingkup CP03-R1 (`S00`–`S05`) maupun CP04 (`S06`–`S10`).

| ID | Severity | Kategori | Status | Deskripsi & Rencana Tindak Lanjut |
|---|---|---|---|---|
| **KI-CP04-01** | S3 (Test Scope) | Perangkat & OS | `NOT_RUN` | E2E diverifikasi pada macOS arm64 Chrome v159 (`1366×768`, `1920×1080`, `1280×720`, touch `360×800`). Linux runner, perangkat fisik Intel Core i3 8 GB, Firefox, dan iPhone/Safari fisik masih `NOT_RUN` (dijadwalkan sebelum CP08/CP13). |
| **KI-CP04-02** | S3 (Performance) | Chunk Three.js | `MONITORED` | Chunk `three` terkompresi `508.26 kB` (`128.46 kB` gzip), total `dist/` `3.4M`. Rencana lazy `import()` Three.js pasca `S00` pada optimasi CP09/CP13. |
| **KI-CP04-03** | S4 (Planned Scope) | Misi 3–6 (`CP05`–`CP11`) | `LOCKED` | Virtual Network/MQTT Broker & Dashboard Builder (`CP05`), Flowchart & OOP JS Sandbox (`CP06`), Fault Debugging (`CP07`), serta audio dubbing Owner (`CP10`) belum dimulai karena berada di luar gate CP04. |
| **KI-CP04-04** | S3 (Design Boundary) | Simulasi Edukasi Offline | `ACCEPTED` | Rangkaian virtual ESP32 + MOSFET bersifat edukatif (bukan petunjuk instalasi listrik nyata) dan snapshot v4 tidak mengklaim anti-cheat absolut terhadap payload DevTools yang dibuat konsisten penuh (`docs/production/SNAPSHOT_POLICY.md`). |
