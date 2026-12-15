# CP09 Independent Codex Audit — GHS-001

## Header Metadata

| Item | Independent result |
|---|---|
| Project | Lab Maya Smart Greenhouse IoT — GHS-001 |
| Branch | `pilot/ghs-001` |
| Audit date | 2026-12-15 WIB |
| Immutable code/assets | `4d148d54722877c4b3682db636e79cdd1dbb142d` — app v0.9.0 |
| Evidence archive | `b54c7a62dafff98a181c925b0f320316c685e3ac` |
| Prior approved CP08 archive | `506de6693080323ce081adf6f6d16dc8b2a2f8ad` |
| Repository modifications by auditor | None |
| Final tracked working-tree delta | Clean |
| Regenerated ignored outputs | `app/dist/`, offline HTML/ZIP, `releases/CP09/` only |
| Independent browser E2E | **NOT_RUN / BLOCKED_SANDBOX_EPERM** |

## Gate Decision

**APPROVE_WITH_NOTES**

CP09 code, assets, license manifest, reproducible package, scope locks, fixtures, and archived evidence satisfy the checkpoint requirements. No S0, S1, or S2 finding was identified.

Two non-blocking notes remain:

1. Browser E2E cannot be independently awarded PASS because localhost binding was denied by the Codex sandbox.
2. Repository metadata contains an invalid `.git/refs/.DS_Store` ref, causing `git fsck` to report an error. Commit/tree comparisons and all requested governance diffs still pass.

CP10–CP15 must remain `LOCKED` until explicit Owner approval at the CP09 STOP gate.

## Findings Summary

| ID | Severity | Finding | Gate impact |
|---|---|---|---|
| F-01 | S3 | `git fsck --no-dangling --no-reflogs` reports `refs/.DS_Store: badRefName` and `badRefContent`. This is repository metadata hygiene, not an application or CP09 tree mutation. | Non-blocking; clean invalid ref before future integrity/archive operations. |
| N-01 | Note | Independent `npm run test:e2e:cp09` reached the harness but localhost bind failed with `listen EPERM 127.0.0.1:4196`. | Must remain `NOT_RUN / BLOCKED_SANDBOX_EPERM`; archived AGY browser PASS is not reclassified as independent PASS. |
| N-02 | Note | Repository root had numerous pre-existing untracked reference/starter files before audit. Tracked tree remained clean and protected archive paths were unaffected. | No CP09 gate impact. |

Severity totals:

- **S0:** 0
- **S1:** 0
- **S2:** 0
- **S3:** 1

## Independent Command Execution Log

| Command/check | Exit/result | Status | Independent observation |
|---|---:|---|---|
| `git diff 4d148d5..b54c7a6 -- app/` | 0 lines | PASS | Evidence commit did not alter application code/assets. |
| CP00–CP08 diff `506de66..b54c7a6` | empty | PASS | `ARCHIVE_DIRTY=0`. |
| `git -C /Volumes/ADI/Lab_Maya_HACCP_K3 status --short` | empty | PASS | `HACCP_DIRTY=0`. |
| Runtime/document lock inspection | — | PASS | M6, S23–S27, Bed B/S24, Owner audio, and CP10–CP15 remain locked. |
| `npm run test:unit` | 0 | PASS | **47/47**, 0 fail; independent duration 1042 ms. |
| `npm run build` | 0 | PASS | Vite 6.4.6; **36 modules**; classic IIFE output. |
| Offline package run 1 | 0 | PASS | Exact expected bytes and hashes. |
| Offline package run 2 | 0 | PASS | HTML and ZIP both byte-identical to run 1. |
| Independent CSP hashing | exact | PASS | Host and sandbox bootstrap hashes match CSP exactly. |
| Static source/package inspection | clean | PASS | Zero production QA hook, executable `.innerHTML`, `distraktor`, script `unsafe-inline`, or forbidden ZIP entry. |
| Asset disk/hash audit | exact | PASS | 30 files; 27 WebP + 3 audio; manifest **30/30**. |
| CP09 register audit | exact | PASS | All eight new assets match full SHA-256 and byte count. |
| Offline WebP audit | exact | PASS | 27/27 asset hashes embedded; 27 unique payloads across 33 reuse occurrences. |
| Fixture validator | 0 | PASS | **14/14** independent cases. |
| Proof sheet/screenshots | readable | PASS | Proof sheet 1600×880; six screenshots present and 1366×768. |
| `npm run test:e2e:cp09` | shell rc 1 | **NOT_RUN** | `BLOCKED_SANDBOX_EPERM` on localhost bind. |
| `git fsck --no-dangling --no-reflogs` | non-clean | S3 | Invalid internal ref `.git/refs/.DS_Store`. |
| Final tracked `git status` | empty | PASS | Audit introduced no tracked modification. |

One audit wrapper initially looked for packager output under `app/`; the packager correctly writes to repository root. Verification was repeated from the correct paths and both actual packaging executions matched.

## Reproducible Packaging and Security

| Artifact | Bytes | SHA-256 |
|---|---:|---|
| `Smart_Greenhouse_IoT_Premium_Offline.html` | **2,965,627** | `eba2864d6737fbcd5b56edcac7540e20bdb8779a9576b9bfd60123a2ee3b1890` |
| `Smart_Greenhouse_IoT_Premium_Offline.zip` | **1,705,428** | `b5fe2fa96e320cb1a969fdcc9ac63977619f927173b12dd777925e607dc4ff2c` |

Results:

- HTML is below the 4 MiB hard limit.
- Run 1 versus run 2: `EXACT_BYTE_IDENTICAL` for both artifacts.
- ZIP contains only five intended user-facing files.
- No `node_modules`, `.git`, `.DS_Store`, legacy assets, or loose application assets occur in the ZIP.
- Production `__GHS_CP03__`: **0**.
- Guarded source occurrence in `main.js`: **1**.
- Executable `.innerHTML` assignments in `app/src/`: **0**.
- `distraktor` in production sources/index: **0**.
- `script-src 'unsafe-inline'`: **0**.

Exact CSP hashes:

- Host IIFE: `sha256-g2cQpz75nYUa9gYoFV7AGz62hwESW2LvMXgEi1GVI2I=`
- Sandbox bootstrap: `sha256-uJyBcrso2nZD1mgnMMVMF8WnzUXjOwMMMdkLjXPZgv4=`

## Detailed Code and Asset Audit Notes

### GPU disposal and OLED plaque

The plaque creates a `CanvasTexture`, its own `BoxGeometry`, material, beacon geometry, and beacon material in [assetFactory.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/scene/assetFactory.js:1420).

The generic scene traversal in [GreenhouseScene.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/scene/GreenhouseScene.js:557):

- disposes every traversed geometry;
- disposes every material;
- disposes material maps, including the plaque `CanvasTexture`;
- de-duplicates shared resources;
- disposes the PMREM render target;
- clears background/environment and renderer lists;
- disposes the renderer and removes its canvas.

Therefore, the newly rendered plaque does not escape disposal merely because hardware has become visible. Archived AGY browser evidence reports GPU counters `478/20 → 0/0`; independent browser counter reproduction was blocked by sandbox EPERM, so that runtime result remains Builder evidence rather than an independent browser PASS.

### Non-color status and animation freeze

[finalAssetCatalog.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/assets/finalAssetCatalog.js:72) returns explicit icon-plus-text states such as:

- `⛔ FAULT LATCH`
- `⚠ MQTT STALE`
- `✓ STATE 4 • ANDAL`
- `▶ STATE 3 • AUTO`
- `✓ STATE 1 • HW OK`
- `○ PANEL SIAGA`

Status is therefore not communicated by color alone.

Pause and reduced-motion state suppress droplet animation, pump vibration, LED blinking, and beacon pulsing. Frozen branches also restore deterministic neutral positions/intensities rather than leaving transient oscillation offsets.

### S07 workbench and reset isolation

The S07 workbench uses `createElement`, `textContent`, `replaceChildren`, and local catalog values in [main.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/main.js:1944). No executable string HTML or student-controlled markup injection was found.

Reset Sesi:

- invalidates all asynchronous operations;
- destroys the sandbox;
- clears local persistence and store state;
- clears feedback and dynamically generated containers;
- explicitly empties the S07 workbench;
- resets IDE controllers, drafts, hints, and other CP08 isolation state.

No S07 state leakage or new XSS path was identified.

### Supervisor expression and Snapshot v9

`resolveSupervisorExpression` applies deterministic priority:

1. active error/fault/wet warning → `concerned`;
2. passed report/commissioning scenes → `approving`;
3. instructional/build/debug scenes → `explaining`;
4. otherwise → `neutral`.

The 47-test suite exercises all required expression categories. CP09 does not change `sessionGuard.js`; Snapshot v9 tests and M6-forgery rejection remain passing. Runtime state validation continues to force M6 to `LOCKED`.

### Assets and manifests

Disk inventory:

- 3 master WebPs
- 16 studio-item WebPs
- 4 supervisor WebPs
- 4 station backdrops
- 3 CC0 audio files
- **Total: 30**

Validation results:

- All WebPs have valid `RIFF/WEBP` signatures.
- Four portraits are 512×512.
- Four CP09 backdrops are 1280×720.
- All 30 SHA-256 prefixes match [ASSET_LICENSE_MANIFEST.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/ASSET_LICENSE_MANIFEST.md).
- All eight CP09 assets match full hash and bytes in [ASSET_REGISTER.json](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/ASSET_REGISTER.json:1431).
- All 27 WebP file hashes occur in the offline HTML.
- No orphan or legacy file was found under `app/public/assets/`.

### Visual evidence

[CP09_ASSETS_PROOF_SHEET.png](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/assets_cp09_v1/CP09_ASSETS_PROOF_SHEET.png) is readable and visually presents the four portraits and four backdrops coherently.

All six archived screenshots exist, decode as PNG, and are exactly 1366×768. The inspected S17 image visibly contains the in-world `STATE 3 AUTO` control-box plaque and active irrigation scene.

### Cross-document consistency

The requested reports and production registries consistently state:

- code SHA `4d148d5`;
- app v0.9.0;
- Builder unit result 47/47;
- 36-module build;
- exact HTML/ZIP sizes and hashes;
- 27/27 embedded WebPs and 30/30 manifest matches;
- Builder browser PASS separated from pending independent Codex audit;
- Owner recordings `0/46`;
- CP10–CP15 locked;
- M6/S23–S27 and Bed B/S24 locked.

No stale CP09 SHA, stale package size, premature Codex decision, or scope contradiction was found.

## Conditions and Next Action

1. Owner may review CP09 under an **APPROVE_WITH_NOTES** recommendation.
2. Do not open CP10–CP15 until explicit Owner approval is recorded.
3. Remove the invalid `.git/refs/.DS_Store` metadata entry using a controlled repository-maintenance action, then rerun `git fsck`. This audit did not remove it because the mandate prohibited modifications.
4. At CP13 or another environment permitting localhost/Chromium execution, rerun CP09 E2E and GPU-disposal checks. Until then, independent browser status remains **NOT_RUN / BLOCKED_SANDBOX_EPERM**, never PASS.