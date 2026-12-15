# CP08 Independent Final Delta Re-Audit

## Final Gate Decision

**APPROVE_WITH_NOTES**

All prior Audit #1 findings are independently verified **CLOSED**. No S0, S1, S2, or S3 findings remain.

Independent browser E2E is **NOT_RUN / BLOCKED_SANDBOX_EPERM**, never PASS. This is an environmental audit note consistent with CP07 governance and does not outweigh the clean code, unit, build, packaging, snapshot, fixture, security, scope-lock, and cross-document results.

## Metadata and Guardrails

| Item | Independently verified result |
|---|---|
| Branch | `pilot/ghs-001` |
| Hardened code SHA | `1b2af99a1c7650411cea83174401b47cea2819e1` |
| Evidence/HEAD SHA | `5842811001e6847cf37d994ccd6c2b5fb47bffb9` |
| `git diff 1b2af99..HEAD -- app/` | **0 lines** |
| Working-tree tracked diff under `app/` | **0 lines** |
| CP00–CP07 archive dirty check | **ARCHIVE_DIRTY=0** |
| `/Volumes/ADI/Lab_Maya_HACCP_K3` | **Clean** |
| CP09–CP15 | **LOCKED** |
| M6 / S23–S27 | **LOCKED** |
| Bed B / S24 | **ISOLATED_AND_LOCKED** |
| Repository changes made by auditor | **None; no tracked files edited or committed** |

The repository root contains pre-existing untracked source/reference assets, but none is inside the CP00–CP07 archive guardrail and no tracked application delta exists.

## Audit #1 Closure Table

| Finding | Result | Independent verification |
|---|---|---|
| **S2-01 — VS-07 second-student zero leakage** | **CLOSED** | Reset Sesi clears identity/network inputs, S05/S18 checkboxes, feedback, S03/S16/S21 DOM containers, IDE overlays, `s21TestSummary`, local UI state, IDE controllers, S21 tab/draft/hints, store, sandbox and local storage. VS-07 actually executes student #2 from S01 through S21: 18 Materi slides, Journal inspection, S04 `attemptId=1`, S05/S18 checkboxes, S11–S13 inputs, S14/S15/S21 selects, clean S16 starter IDE/hints, and clean S21 diagnosis tab/IDE/hints/feedback. It then resets during a live S21 `while (true) {}` run, waits beyond the watchdog, and starts clean student session #3. See [main.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/main.js:927) and [cp08_vertical_slice.test.mjs](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/tests/e2e/cp08_vertical_slice.test.mjs:592). |
| **S2-02 — Async Reset Isolation** | **CLOSED** | `sessionGuard` implements generation invalidation, named running flags, stale-resolution/rejection discard, and cancellation. All six handlers are guarded: `s16Run`, `s17Auto`, `s18Fluc`, `s19Auto`, `s20Probe`, `s21Run`. Reset Sesi and Resume invalidate all generations and destroy the sandbox; S16/S21 Stop and starter reset cancel the relevant operation. All three new isolation tests passed. See [sessionGuard.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/sessionGuard.js:1) and [cp08_reset_isolation.test.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/tests/unit/cp08_reset_isolation.test.js:16). |
| **S3-01 — Premature Codex outcome statements** | **CLOSED** | `KNOWN_LIMITATIONS`, `REPORT`, `TEST_RESULTS`, `CURRENT_STATUS`, and `QA_REGISTRY` distinguish Builder results from independent results. Before this audit they consistently stated `RE-AUDIT PENDING` / `READY_FOR_INDEPENDENT_CODEX_REAUDIT`; no fabricated final Codex verdict was found. |
| **S3-02 — Overstated CP08 gate completion** | **CLOSED** | `SCENE_LEARNING_CONTRACTS`, `ASSESSMENT_MATRIX`, `PRODUCT_COMPARISON_MATRIX`, and `LEARNING_ALIGNMENT_MATRIX` consistently label CP08 results as Builder VS PASS while retaining the Codex/Owner STOP gate. S23–S27, M6, Bed B and CP09–CP15 remain explicitly locked. |

## Independent Command Results

| Command/check | Exit | Status | Result |
|---|---:|---|---|
| `npm run test:unit` | 0 | **PASS** | **43/43**, including all **3/3** CP08 reset-isolation tests |
| `npm run build` | 0 | **PASS** | Vite 6.4.6; **35 modules**; CSS **51.45 kB / 10.51 kB gzip**; JS **950.54 kB / 262.15 kB gzip** |
| `npm run package:offline`, run 1 | 0 | **PASS** | HTML **2,718,317 B**; ZIP **1,531,790 B** |
| `npm run package:offline`, run 2 | 0 | **PASS** | Same sizes and hashes; **EXACT_BYTE_IDENTICAL** |
| Snapshot schema plus adversarial tampering | 0 | **PASS** | Authentic snapshot accepted; M6 `AVAILABLE`, forged score, and forged certificate all rejected |
| `python3 .../validate_fixture.py --all` | 0 | **PASS** | **14/14** independent fixture cases |
| `ffprobe` and screenshot inventory | 0 | **PASS** | MP4 and all **21/21** PNGs match archived evidence |
| Static/security inspection | 0 | **PASS** | Dual CSP exact, zero production QA hook, zero executable `.innerHTML`, zero `distraktor`, 19 unique WebPs |
| `npm run test:e2e:cp08` | 1 | **NOT_RUN / BLOCKED_SANDBOX_EPERM** | Bind to `127.0.0.1:4195` denied with `listen EPERM` |
| `npm run test:e2e:offline-file` | 1 | **NOT_RUN / BLOCKED_SANDBOX_EPERM** | Chrome aborted; sandbox also denied process kill with `EPERM` |

## Packaging and Security Verification

Two consecutive packaging executions produced:

| Artifact | Bytes | SHA-256 |
|---|---:|---|
| `Smart_Greenhouse_IoT_Premium_Offline.html` | **2,718,317** | `bcbf79d2c408ae615e8c8545a64792de5f7a2209691744bb460747152d389496` |
| `Smart_Greenhouse_IoT_Premium_Offline.zip` | **1,531,790** | `ffe9c12e0fd0f87a083854dcbce013660813cacf35255259c873fcd3b07cce8a` |

Additional independent results:

- Reproducibility: **EXACT_BYTE_IDENTICAL**
- Production `__GHS_CP03__`: **0**
- Guarded source occurrence: **1**
- Executable source `.innerHTML` assignments: **0**
- `distraktor`: **0**
- Embedded WebP occurrences: **22**
- Unique WebP payloads: **19**
- Inline production scripts: **1**
- Host CSP: `sha256-KaPo6d1QTK0UIwaolZlM9NFMEEMDsTcz0jX2bOPtX1s=`
- Sandbox CSP: `sha256-uJyBcrso2nZD1mgnMMVMF8WnzUXjOwMMMdkLjXPZgv4=`
- Both CSP hashes exactly match independently calculated content hashes.

## Snapshot and Media Evidence

`SAMPLE_ENGINEERING_JOURNAL.json`:

- Authentic snapshot: **accepted**
- `M6.status = AVAILABLE`: **rejected**
- `assessment.autoScoreM5 = 999`: **rejected**
- Forged certificate score `100/95`: **rejected**

`CP08_vertical_slice_S00_S22.mp4`:

- Bytes: **5,695,870**
- Duration: **90.680000 s**
- Codec: **H.264**
- Resolution: **1280×720**
- Frame rate: **25 fps**

Screenshots:

- Count: **21/21**
- Dimensions: all **1366×768**
- Names and inventory align with `REPORT.md` and `TEST_RESULTS.json`.

## Cross-Document Consistency

The archived CP08 deliverables and production documents consistently report:

- Code SHA `1b2af99`
- Evidence state awaiting this re-audit and Owner gate
- Unit result `43/43`
- Build metrics of 35 modules and the exact CSS/JS sizes
- Exact package byte counts and hashes
- Video size/duration/codec
- 21 screenshots
- Active M1–M5 score of `95/100`, with M6’s remaining 5 points locked
- `0/46` Owner recordings, correctly pending CP10
- CP09–CP15 locked
- Builder browser PASS clearly separated from independent browser status

No material contradiction or gate overstatement was found.

## Remaining Findings by Severity

- **S0:** 0 findings
- **S1:** 0 findings
- **S2:** 0 findings
- **S3:** 0 findings

Audit note only: independent CP08 and direct `file://` browser E2E remain **NOT_RUN / BLOCKED_SANDBOX_EPERM**. They must not be represented as independently passing.

**Final decision: APPROVE_WITH_NOTES.** CP08 may proceed to the explicit Owner STOP-gate decision; CP09–CP15 remain locked until that approval.