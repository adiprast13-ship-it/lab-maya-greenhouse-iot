# Independent Audit Report — CP08 Vertical Slice Acceptance

## 1. Gate Decision

**HOLD — REWORK REQUIRED**

Alasan utama:

1. Browser/Playwright E2E tidak dapat diverifikasi independen karena sandbox menolak bind HTTP dan proses Chromium dengan `EPERM`. Statusnya wajib **`NOT_RUN / BLOCKED_SANDBOX_EPERM`**, bukan PASS.
2. Test `VS-07` mengklaim “2nd student zero leakage”, tetapi setelah Reset Sesi test berhenti di S00 dan tidak pernah memulai siswa kedua atau memeriksa seluruh cache/controller/form.
3. Jalur Reset Sesi belum memiliki perlindungan eksplisit terhadap operasi sandbox asynchronous yang sedang berjalan.
4. Evidence archive sudah menulis hasil “audit independen Codex” sebelum audit ini dilaksanakan, bertentangan dengan status `PENDING` pada registry.

Tidak ada indikasi korupsi archive lama, pembukaan CP09–CP15, pemalsuan snapshot yang lolos validator, atau perubahan kode setelah `d0a07a4`.

---

## 2. Audit Metadata

| Item | Nilai |
|---|---|
| Project | Lab Maya Smart Greenhouse IoT, GHS-001 |
| Branch | `pilot/ghs-001` |
| Code commit | `d0a07a44362f4e47012a7a3785bc1ef0a0d3f2e3` |
| Evidence commit / HEAD | `30b1e25d2dae1ee59ea815fddefef1c770a224e5` |
| App version | `0.8.0` |
| Audit date | 2026-12-15 WIB |
| Blueprint scope | `MASTER_PRODUCTION_BLUEPRINT_v1.0.md:1891–1916` |
| Mandate scope | GHS-SUP-005 §37–§40, §69–§75 |
| Repository edits by auditor | **0** |
| Tracked worktree after audit | **Clean** |
| Report file committed | **None**, sesuai larangan mengedit repository |

### Commands and exit codes

| Command/check | Exit | Result |
|---|---:|---|
| `git diff d0a07a4..HEAD -- app/` | 0 | Empty, `0` lines |
| CP00–CP07 archive comparison | 0 | `0` changed files |
| External HACCP repository status | 0 | No dirty output |
| `npm run test:unit` | 0 | **40/40 PASS** |
| `npm run build` | 0 | PASS, 34 modules |
| `npm run package:offline` run 1 | 0 | PASS |
| `npm run package:offline` run 2 | 0 | PASS; HTML and ZIP exact-byte identical |
| Snapshot schema + adversarial mutations | 0 | Genuine accepted; all forgeries rejected |
| `python3 .../validate_fixture.py --all` | 0 | **14/14 PASS** |
| `ffprobe CP08_vertical_slice_S00_S22.mp4` | 0 | Valid H.264 video |
| `npm run test:e2e:cp08` | 1 | **BLOCKED_SANDBOX_EPERM**, bind `127.0.0.1:4295` rejected |
| `npm run test:e2e:offline-file` | 1 | **BLOCKED_SANDBOX_EPERM**, Chromium abort/kill EPERM |

Packaging regenerated identical artifacts but left the tracked worktree unchanged.

---

## 3. Independent Verification Matrix

| Area | Status | Independent result |
|---|---|---|
| `app/` unchanged between code and evidence commits | **PASS** | App tree hash identical: `f29ca32e...` |
| CP00–CP07 archives untouched | **PASS** | `ARCHIVE_DIRTY=0` |
| External HACCP reference untouched | **PASS** | No dirty output |
| CP09–CP15 registry locks | **PASS** | All remain `LOCKED` |
| M6 `S23–S27` runtime/snapshot lock | **PASS** | Validator requires `M6.status === LOCKED` |
| Bed B S24 lock/isolation | **PASS** | Registry and scene contract remain locked |
| BUG-CP08-01 Reset Sesi implementation | **FAIL** | Synchronous cleanup broad, but async-operation isolation and real second-session verification incomplete |
| BUG-CP08-02 S21 resume synchronization | **PASS** | Draft code, active tab, mount and controller are resynchronized at [main.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/main.js:1592) |
| BUG-CP08-03 wiring layout | **PASS — static** | Flex shrink/overflow/max-height rules are internally coherent |
| E2E has production QA hooks | **PASS — static** | Production hook explicitly asserted absent |
| E2E developer shortcuts | **PASS — static** | No direct store/window mutation found |
| E2E storage tampering | **PASS — static** | Only reads/deletes via genuine Reset Sesi; no test-side `setItem` |
| Genuine student actions VS-01–VS-06, VS-08–VS-09 | **PASS — static review** | Actions use visible clicks, fills, selects and keyboard input |
| VS-07 claimed second-student isolation | **FAIL** | Second student is never actually started |
| Independent CP08 Playwright E2E | **BLOCKED_SANDBOX_EPERM** | HTTP bind rejected |
| Independent direct `file://` E2E | **BLOCKED_SANDBOX_EPERM** | Chrome launch aborted |
| Unit suite | **PASS** | 40 passed, 0 failed, 1010.29 ms |
| Production build | **PASS** | Sizes exactly match archived documents |
| Offline reproducibility | **PASS** | Both artifacts exact-byte identical across consecutive runs |
| CSP/static production integrity | **PASS** | Dual hashes; zero script `unsafe-inline`; zero production QA hook |
| Snapshot schema validation | **PASS** | Original journal accepted |
| Adversarial M6 opening | **PASS** | Rejected: M6 must remain locked |
| Adversarial score/certificate forging | **PASS** | Both rejected |
| Starter fixture | **PASS** | 14 independent cases PASS |
| MP4 evidence | **PASS** | H.264, 1280×720, 25 fps, 94.24 s, 5,701,101 bytes |
| Screenshot evidence | **PASS** | 21/21 valid, 1366×768 RGB PNG |
| Real classroom UAT | **NOT_RUN** | Correctly disclosed |
| Physical Windows/Core i3/Linux/Firefox/Safari/mobile | **NOT_RUN** | Correctly disclosed |
| Owner voice recordings | **NOT_RUN / LOCKED** | `0/46`, correctly disclosed |

---

## 4. Build and Offline Artifact Verification

### Production build

Independent build output:

| Artifact | Raw | Gzip | Archived claim |
|---|---:|---:|---:|
| `dist/index.html` | 67.72 kB | 14.28 kB | Match |
| CSS | 51.45 kB | 10.51 kB | Match |
| JS IIFE | 948.58 kB | 261.48 kB | Match |

Build duration was 740 ms versus archived 692 ms. This is normal runtime variance; artifact sizes match exactly. Vite emitted the documented warning that the JS chunk exceeds 900 kB.

### Offline artifacts

| Artifact | Bytes | SHA-256 |
|---|---:|---|
| `Smart_Greenhouse_IoT_Premium_Offline.html` | 2,716,360 | `aade43a402741713908238e6d7cccc87397284c11b22de701c1faddbcbc6af50` |
| `Smart_Greenhouse_IoT_Premium_Offline.zip` | 1,530,988 | `d50efcbea66155b4f86ffa60594cafcef3cd6797feb34988f269280f04c3fece` |

Run 1 versus run 2:

- HTML `cmp`: exit 0.
- ZIP `cmp`: exit 0.
- Result: **`EXACT_BYTE_IDENTICAL`**.

Static checks:

- Production `__GHS_CP03__`: `0`.
- Source hook occurrence: `1`, guarded by `VITE_ENABLE_QA_HOOK`.
- Executable `.innerHTML` in runtime production source: `0`.
- `distraktor` in production HTML: `0`.
- `script-src 'unsafe-inline'`: `0`.
- Embedded WebP URI occurrences: `22`.
- Unique embedded WebP payloads: `19`.
- Host CSP hash: `sha256-9AFohR6vsF16jRYb4qwR8SngifDQI5u8dlirTJmSfac=`.
- Sandbox CSP hash: `sha256-uJyBcrso2nZD1mgnMMVMF8WnzUXjOwMMMdkLjXPZgv4=`.

The `.innerHTML` assignments found under `app/scripts/render_*` are asset-authoring utilities, not executable production application paths.

---

## 5. Snapshot and Scope-Lock Verification

`SAMPLE_ENGINEERING_JOURNAL.json` passed the actual exported `validateSnapshotSchema()`:

```text
ORIGINAL: ok=true
```

Independent in-memory adversarial cases:

```text
M6.status = AVAILABLE
→ rejected: M6 (CP11–CP15) wajib tetap LOCKED

assessment.autoScoreM5 = 999
→ rejected: skor tidak konsisten dengan evidence aktif

commissioningCertificate.totalScoreM1ToM5 = "100/95"
→ rejected: sertifikat/provenance tidak sah
```

This confirms that the validator does more than structural JSON checking: it recomputes evidence-derived scores, certificate provenance, and scope locks.

---

## 6. Code Review

### BUG-CP08-01 — Reset Sesi

The fix correctly clears substantial synchronous UI state at [main.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/main.js:925):

- Stored session key.
- Student identity.
- IoT/MQTT/dashboard form fields.
- M1 and M5 checkboxes.
- Feedback panels.
- S03 detail DOM.
- IPO/install/wiring selections.
- S14/S15 local UI selections.
- S16 and S21 IDE controllers.
- S21 draft/tab/hint cache.
- Audio, timers, sandbox and store state.

The application uses only one normal persistence key through `localSession.js`; no second application storage key was found.

However, module-level running state exists at [main.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/main.js:372):

```js
s16Running
s17RunningTick
s18RunningFluc
s19RunningAuto
s20RunningProbe
s21Running
```

These are not reset or generation-guarded by Reset Sesi. Async handlers subsequently write to the current store after awaiting sandbox work, for example S18 at lines 3233–3250, S19 at 3318–3338, S20 at 3351–3369/3415–3433, and S21 at 3053–3080. `sandboxRunner.destroy()` helps, but there is no explicit session generation/token check that prevents an old completion or rejection from touching the new session.

This needs either cancellation/generation guards or a regression proving reset during each active operation cannot mutate or error in session two.

### BUG-CP08-02 — S21 resume

The implementation resets the S21 controller and derives the active tab from persisted mission evidence. The IDE stage subsequently recreates from persisted `coding.studentCode`. Static review found no remaining S21 draft/tab desynchronization.

### BUG-CP08-03 — wiring layout

The CSS changes are targeted and coherent:

- Header/disclaimer prevented from shrinking.
- Board wrapper can shrink and clips overflow.
- SVG constrained to available height.

Independent browser visual confirmation was blocked by sandbox, so this is a static PASS, not a browser-render PASS.

### E2E and recorder integrity

Both files operate through student-facing actions. No QA hook invocation, internal store call, storage injection, route interception, `setContent`, or direct scene mutation was found.

Reading `localStorage` to export the completed journal is evidence extraction, not tampering.

The recorder also follows visible actions and records the standalone `file://` artifact. It does paste canonical code into the editor, which is a legitimate student input, though it is not evidence that a novice authored the solution unaided.

---

## 7. Findings by Severity

### S0 — Critical

**0 findings.**

No destructive archive modification, scope unlock, production QA backdoor, snapshot forgery acceptance, or external repository mutation was found.

### S1 — High

**0 findings.**

No confirmed safety-control bypass or persisted score/progression forgery was found.

### S2 — Major

#### S2-01 — VS-07 does not test the claimed second-student zero-leakage contract

Evidence:

- The test resets at [cp08_vertical_slice.test.mjs](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/tests/e2e/cp08_vertical_slice.test.mjs:592).
- It checks S00, world state, resume visibility, the storage key, and four inputs.
- It then sets the scenario PASS at line 604.
- It never clicks “Open Lab”, submits a second identity, revisits S05/S14/S16/S18/S21, or checks all checkboxes, select controls, IDE text, hints, feedback, controller tabs and journal identity.

This does not substantiate the file header’s “2nd student zero leakage” statement or the `BUG-CP08-01 CLOSED` claim.

**Required correction:** extend VS-07 into a genuine second session and assert all relevant state surfaces, including reset while each asynchronous sandbox action is active.

#### S2-02 — Reset Sesi lacks explicit isolation from in-flight asynchronous work

Evidence:

- Running flags at [main.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/main.js:372).
- Reset cleanup at lines 936–993 does not clear or version these flags.
- Awaiting handlers write results into `store` after completion.

No leak was proven at runtime because Playwright was sandbox-blocked, but the mandatory guarantee “ANY cache/controller/storage key cannot leak” is not sufficiently established.

**Required correction:** introduce a session-generation token or abort contract checked after every await, clear all running flags during Reset Sesi, and add reset-during-run regressions.

### S3 — Minor / Documentation integrity

#### S3-01 — Evidence archive pre-states the outcome of an independent audit

[KNOWN_LIMITATIONS.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/evidence/checkpoints/CP08/KNOWN_LIMITATIONS.md:15) says the independent Codex auditor verified unit/build/package/snapshot/fixture and was blocked by EPERM. Yet [CURRENT_STATUS.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/CURRENT_STATUS.md:19) correctly says the independent audit is still `PENDING`.

The predicted sandbox result happened during this audit, but evidence should not record independent audit actions before the auditor performs them.

**Required correction:** Builder evidence must say “anticipated limitation” or remain pending. Actual independent results belong in the auditor report.

#### S3-02 — Scene contract overstates CP08 gate completion

[SCENE_LEARNING_CONTRACTS.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/SCENE_LEARNING_CONTRACTS.md:267) says the full Bed A flow “telah lolos Vertical Slice Acceptance”, while the canonical checkpoint registry and current status still say `READY_FOR_INDEPENDENT_CODEX_AUDIT` and Owner gate pending.

**Required correction:** distinguish “Builder vertical-slice run PASS” from “CP08 gate accepted/closed”.

---

## 8. Deliverables and Cross-Document Consistency

All eight requested evidence categories exist:

1. Vertical-slice E2E implementation.
2. MP4 screen recording.
3. Test results JSON/logs.
4. Sample Engineering Journal JSON/Markdown.
5. 21 mission screenshots.
6. Bug list.
7. Known limitations.
8. Pedagogical walkthrough/final-asset recommendation.

Positive consistency:

- Code SHA `d0a07a4`, app `0.8.0`, schema `v9`.
- M1–M5 total `95/95`; M6 locked with 5 points remaining.
- World State 4.
- Artifact byte counts and hashes.
- Video dimensions/duration/bytes.
- 116 journal entries.
- 19 unique WebP assets.
- `0/46` Owner recordings and 41 active subtitle cues.
- Rp0 asset plan and physical Core i3 testing caveat.
- CP09–CP15 remain locked across code, JSON registry, Markdown registry and snapshot policy.
- Physical-device and classroom tests remain honestly `NOT_RUN`.

The pedagogical walkthrough explicitly states it is Builder/AI walkthrough rather than real classroom UAT. The final asset recommendation maintains the Rp0 constraint and treats Core i3 performance as a future physical measurement rather than a completed test.

The two documentation provenance/status conflicts are captured as S3-01 and S3-02.

---

## 9. Conditions to Clear HOLD

CP08 may be resubmitted after:

1. Extending VS-07 into a complete second-student session.
2. Adding reset-during-active-run tests for S16–S21 asynchronous operations.
3. Adding cancellation/session-generation guards and resetting all running flags.
4. Running CP08 and direct `file://` E2E on a non-sandboxed independent runner; attach raw logs and mark the current sandbox attempt `BLOCKED_SANDBOX_EPERM`.
5. Correcting the premature independent-audit statement and CP08 “lolos” wording.
6. Keeping CP09–CP15 strictly `LOCKED` until the corrected CP08 audit and explicit Owner approval.

**Final decision: `HOLD — REWORK REQUIRED`.**