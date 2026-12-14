# Independent Audit Report — CP06

## Executive Verdict

**HOLD_REWORK_REQUIRED**

Branch `pilot/ghs-001`, application revision `43b7b8f`, and audit HEAD `50c368e` were independently checked. Build, unit tests, deterministic packaging, CSP integrity, embedded assets, fixture validation, and video metadata all passed.

However, the Snapshot v8 M3 ring-buffer rollover path contains a significant learning-integrity weakness: archived `mqttLogSample` entries are used as evidence for wrong-topic recovery without receiving the same strict schema, cadence, sequence, and provenance validation applied to live `broker.messages`. This conflicts with the documented anti-forgery guarantee and the requested AUD-CP05-01 rollover requirement.

Independent browser E2E was attempted and is honestly recorded as:

**`NOT_RUN / BLOCKED_SANDBOX_EPERM`**

No tracked files were modified.

### Severity summary

| Severity | Count |
|---|---:|
| S0 Critical | 0 |
| S1 High | 1 |
| S2 Medium | 0 |
| S3 Low/Documentation | 2 |

---

## Exact Command Results

| Verification | Command/result | Status |
|---|---|---|
| Branch | `git branch --show-current` → `pilot/ghs-001` | PASS |
| HEAD | `git rev-parse --short HEAD` → `50c368e` | PASS |
| Application immutability | `git diff --name-only 43b7b8f..HEAD -- app/` → 0 files | PASS |
| CP00–CP05-R1 archive | `git status --short -- evidence/checkpoints/CP00 ... CP05-R1` → `ARCHIVE_DIRTY=0` | PASS |
| HACCP sibling | `git -C /Volumes/ADI/Lab_Maya_HACCP_K3 status --short` → `HACCP_DIRTY=0` | PASS |
| Unit tests | `npm run test:unit` → 35 tests, 35 pass, 0 fail, 808.90 ms | PASS |
| Production build | `npm run build` → 31 modules, 703 ms; CSS 44.88 kB; JS 859.03 kB / 236.21 kB gzip | PASS |
| Package run 1 | `npm run package:offline` → `PACKAGED_VERIFIED` | PASS |
| Package run 2 after 2 s | `sleep 2; npm run package:offline` → `PACKAGED_VERIFIED` | PASS |
| ZIP reproducibility | `cmp -s run1.zip run2.zip` → exit 0 | PASS |
| HTML reproducibility | `cmp -s run1.html run2.html` → exit 0 | PASS |
| HTML size | Both runs `2,606,613` bytes | PASS |
| HTML SHA-256 | Both runs `d3ad740c60263eca3ff562fe3ef81b5561d5d540f60b3ef2e812dc5fc1214266` | PASS |
| ZIP size | Both runs `1,502,426` bytes | PASS |
| ZIP SHA-256 | Both runs `ba22522531787c9fd48c1d900f50815feea891573c98ede8beb6419373787bf1` | PASS |
| Evidence comparison | Sizes and hashes exactly match `TEST_RESULTS.json` and `OFFLINE_DISTRIBUTION.md` | PASS |
| Fixture | `validate_fixture.py --all` → 14 independent cases PASS | PASS |
| Demo MP4 | H.264, 1280×720, 25 fps, 2190 frames, 87.600 s, 4,237,561 bytes | PASS |
| Browser CP06 E2E | `npm run test:e2e:cp06` → `listen EPERM ... 127.0.0.1:4175` | **NOT_RUN / BLOCKED_SANDBOX_EPERM** |
| Final tracked state | `git diff --exit-code -- app/ docs/production evidence/...` → exit 0 | PASS |

---

## Cryptographic CSP and Asset Integrity

Raw-byte verification of `Smart_Greenhouse_IoT_Premium_Offline.html` produced:

| Property | Independent result |
|---|---:|
| `__GHS_CP03__` | 0 |
| `type="module"` | 0 |
| `crossorigin` | 0 |
| `'unsafe-inline'` in host `script-src` | 0 |
| Inline `<script>` elements | Exactly 1 |
| Host inline-script hash | `O4njvW/w7dQYn20OtsokFOPI7oR+NffExoAeSCHojvc=` |
| Host CSP first hash match | Exact |
| `IFRAME_BOOTSTRAP_SCRIPT` calculated hash | `uJyBcrso2nZD1mgnMMVMF8WnzUXjOwMMMdkLjXPZgv4=` |
| `IFRAME_BOOTSTRAP_SHA256` match | Exact |
| Host CSP second hash match | Exact |
| Executable `.innerHTML`/`outerHTML`/`insertAdjacentHTML` in `app/src` | 0 |
| `distraktor` in `app/src` | 0 |
| Embedded WebP references | 22 |
| Unique embedded WebP hashes | 19 |
| Registered active WebP hashes | 19 unique |
| Register ↔ HTML mismatches | 0 |
| Register ↔ disk mismatches | 0 |

The sandbox iframe CSP is generated without `'unsafe-inline'` at [studentSandbox.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/coding/studentSandbox.js:634), and the host validates source, nonce, channel token, response schema, and payload limits around [studentSandbox.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/coding/studentSandbox.js:432).

---

## Security and Adversarial Findings

### S1 — Archived M3 rollover evidence is trusted without equivalent strict validation

When `telemetry.publishedCount > 200`, Snapshot v8 changes the evidence pool from the fully validated `broker.messages` ring buffer to `journal.iotReport.mqttLogSample`.

The live broker messages are exhaustively validated for:

- exact schema and canonical seven-field payload;
- monotonic envelope IDs and sequence `+1`;
- publish cadence of at least two seconds;
- canonical publisher, topic, subscriber and delivery provenance.

See [greenhouseStore.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:1008).

But the rollover branch directly selects `mqttLogSample` and searches it for zero-delivery and recovered messages without first applying those validations:

- rollover selection: [greenhouseStore.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:1083)
- unvalidated evidence selection: [greenhouseStore.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:1092)
- evidence consumption: [greenhouseStore.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:1098)

A coherently forged Snapshot v8 can therefore supply fabricated archived zero-delivery/recovery envelopes after rollover. This weakens the promised re-verification of M3 evidence and reopens the class of forgery addressed by AUD-CP05-01.

Recommended remediation:

1. Extract one strict MQTT-envelope validator and apply it to both `broker.messages` and `mqttLogSample`.
2. Require canonical seven-field payloads, monotonic sequence/envelope IDs, valid cadence, topic, timestamps, and delivery provenance within the archived sample.
3. Bind the archived sample to the report’s completion time and sequence range.
4. Add an explicit regression test that:
   - creates or restores a genuine `>200`-publish snapshot;
   - accepts the genuine rollover snapshot;
   - rejects forged archived zero-delivery/recovery evidence;
   - rejects malformed cadence, sequence, topic, delivery target, or payload fields inside `mqttLogSample`.

### S3 — CP06 specification has inconsistent hidden-test mapping

[CP06_SPECIFICATION.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/CP06_SPECIFICATION.md:12) says the alternate hidden thresholds belong to `T07`/`T10`, while its own test matrix and the implementation place hidden threshold variation in `T08`; `T07` is the default `[35,45]` boundary test.

Runtime behavior is correct, but the specification should consistently say `T08`/`T10`.

### S3 — Implemented documents retain pre-implementation language

The threat model is marked implemented and verified at [RUNTIME_THREAT_MODEL.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/RUNTIME_THREAT_MODEL.md:5), but still says “Saat CP06 kelak diimplementasikan” at line 11 and calls the architecture “diusulkan” at line 35.

Similarly, [CP06_SPECIFICATION.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/CP06_SPECIFICATION.md:69) says implementation will be submitted “kelak setelah dibuka,” despite the document declaring it implemented at line 4.

This does not affect runtime security, but reduces document-state reproducibility.

---

## Adversarial Controls That Passed

The inspected implementation and executed unit suite independently confirmed:

- Starter code does not false-pass: **3/10**, with `allPassed=false`.
- Syntax and runtime errors fail cleanly.
- Infinite loops are terminated by the watchdog.
- DOM, storage, network, Node process, and module capabilities are unavailable.
- Console flooding is limited to 64 lines × 200 characters.
- Spoofed `postMessage` results cannot set test verdicts.
- Prototype pollution attempts fail against frozen prototypes.
- Hardcoded `35/45` logic fails `T08` and `T10`.
- Test verdicts remain host-owned; hidden expected results are not sent to the sandbox.
- Edited `(40,55)` thresholds materially alter AUTO behavior rather than being silently overridden.
- AUTO activation requires S14, S15, 10/10 tests, valid wiring, and calibration.
- Failed/timed-out AUTO ticks fail safe to pump OFF.
- Forged M4 score, forged World State 3, and unlocked M5 snapshots are rejected.
- M4 completion explicitly re-locks M5 and M6 at [greenhouseStore.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:3391).
- S05 uses structured evidence and automatically derived M1 scoring, with no written essay input.
- Snapshot documentation honestly states that client-side validation is not absolute protection against a user with full DevTools access.

---

## Document and JSON Consistency

All three audited JSON files parsed successfully:

- `CHECKPOINT_REGISTRY.json`
- `TEST_RESULTS.json`
- `ASSET_REGISTER.json`

The reviewed production/evidence documents agree on the following substantive facts:

- code revision `43b7b8f`, app `v0.6.0`;
- Snapshot schema v8;
- M1–M4 total `75/100`, with M5/M6 locked;
- M4 `30/30`;
- 35/35 unit tests;
- exact HTML/ZIP sizes and hashes;
- 19 unique embedded WebP assets;
- 46 registered audio cues, 36 runtime-active, 0/46 recorded;
- CP07–CP15 remain locked;
- physical-device, classroom, and listed cross-browser acceptance remain not run.

The exceptions are the two S3 wording/mapping findings above.

---

## Gate CP06 Recommendation

**Do not close Gate CP06 yet.**

Required before approval:

1. Fix the Snapshot v8 M3 rollover evidence validation.
2. Add a dedicated positive-and-negative rollover regression test covering forged `mqttLogSample`.
3. Re-run 35/35 unit tests—or the increased count after adding the regression—plus build and two-run packaging.
4. Correct the two documentation inconsistencies.
5. Preserve CP07–CP15 as `LOCKED`.

After those changes pass an independent re-audit, CP06 should be eligible for **APPROVE_WITH_NOTES**, with browser E2E still recorded as `NOT_RUN / BLOCKED_SANDBOX_EPERM` unless a permitted execution environment becomes available.