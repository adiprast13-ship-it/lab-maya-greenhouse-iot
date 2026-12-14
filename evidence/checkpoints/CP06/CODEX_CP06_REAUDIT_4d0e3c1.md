# Independent Delta Re-Audit Report — CP06

**Branch:** `pilot/ghs-001`  
**Application revision:** `98ce38e`  
**Audit HEAD:** `4d0e3c1`  
**Prior audit baseline:** `50c368e`  
**Audit date:** 2026-12-14 WIB  
**Tracked files modified by this audit:** None

## Executive Verdict

# **HOLD_REWORK_REQUIRED**

The remediation substantially strengthens rollover validation and closes most concrete attack variants from the prior audit. Unit tests, build, deterministic packaging, evidence hashes, CSP, asset integrity, fixture validation, archive immutability, and scope locks all pass.

However, `AUD-CP06-01` is **not completely closed** under the required “ANY forged archived rollover payload” criterion.

An independent adversarial probe demonstrated that a genuine rollover snapshot has:

- Archived range: sequences `1–7`
- Live broker range: sequences `408–607`
- Overlap: `0` envelopes

Changing the topic of an archived delivered envelope from the canonical telemetry topic to another syntactically valid MQTT topic:

```text
greenhouse/bed-a/forged-but-valid
```

was accepted by `validateSnapshotSchema()` with `ok: true`.

The cause is that `validateMqttEnvelopeList()` only requires `isValidMqttTopicName(msg.topic)`, not the canonical telemetry topic. Because the real rollover archive and live ring have no sequence overlap, the overlap equality check is vacuous for this snapshot.

Browser E2E is honestly recorded as:

**`NOT_RUN / BLOCKED_SANDBOX_EPERM`**

---

## Severity Table

| Severity | Count | Finding |
|---|---:|---|
| S0 Critical | 0 | — |
| S1 High | 1 | Residual archived-rollover topic/provenance forgery bypass |
| S2 Medium | 0 | — |
| S3 Low/Documentation | 1 | Threat-model title still says “Pre-Implementation Security Spec” |
| Informational | 1 | Browser E2E blocked by Seatbelt `listen EPERM` |

---

## Verification Results

| Area | Independent result | Status |
|---|---|---|
| Branch | `pilot/ghs-001` | PASS |
| Code revision | `98ce38e` resolves correctly | PASS |
| HEAD | `4d0e3c14711d70ee3fcef58803d41b0d90d9eeb6` | PASS |
| Application immutability | `git diff --name-only 98ce38e..HEAD -- app/` returned no files | PASS |
| CP00 archive | `ARCHIVE_DIRTY=0` | PASS |
| CP01 archive | `ARCHIVE_DIRTY=0` | PASS |
| CP02 archive | `ARCHIVE_DIRTY=0` | PASS |
| CP03 archive | `ARCHIVE_DIRTY=0` | PASS |
| CP04 archive | `ARCHIVE_DIRTY=0` | PASS |
| CP05 archive | `ARCHIVE_DIRTY=0` | PASS |
| CP05-R1 archive | `ARCHIVE_DIRTY=0` | PASS |
| HACCP sibling | `/Volumes/ADI/Lab_Maya_HACCP_K3`: `HACCP_DIRTY=0` | PASS |
| Unit tests | 36 tests, 36 pass, 0 fail | PASS |
| Production build | 31 modules; completed successfully | PASS |
| Offline package run 1 | `PACKAGED_VERIFIED` | PASS |
| Offline package run 2 after 2 seconds | `PACKAGED_VERIFIED` | PASS |
| ZIP reproducibility | `cmp -s` exit `0` | PASS |
| HTML reproducibility | `cmp -s` exit `0` | PASS |
| HTML bytes | `2,609,614` | PASS |
| HTML SHA-256 | `cff9e4368ab55d703f5ffa5c9b6c157321029c19dff1e3ea7337fdc636b9da97` | PASS |
| ZIP bytes | `1,503,243` | PASS |
| ZIP SHA-256 | `6425afde5cc4c607402e88318da75390914da1cad780331e0396d39e4dadb9d9` | PASS |
| `TEST_RESULTS.json` reconciliation | Exact bytes and hashes | PASS |
| `CHECKPOINT_REGISTRY.json` reconciliation | Exact bytes and hashes | PASS |
| `OFFLINE_DISTRIBUTION.md` reconciliation | Exact bytes and hashes | PASS |
| Fixture validator | 14 independent cases PASS | PASS |
| CP07–CP15 registry state | All `LOCKED` | PASS |
| Runtime M5/M6 initial state | Both `LOCKED` | PASS |
| Forged M5/M6 `AVAILABLE` snapshots | Both rejected | PASS |
| Browser CP06 E2E | `listen EPERM ... 127.0.0.1:4175` | **NOT_RUN / BLOCKED_SANDBOX_EPERM** |
| Final tracked diff | No tracked audit changes | PASS |

### Build output

```text
dist/index.html                          54.08 kB
dist/assets/style-D3UjlmkO.css           44.88 kB
dist/assets/greenhouse-app-DbK919bg.js  862.04 kB
31 modules transformed
```

---

## CSP and Asset Integrity

| Property | Result | Status |
|---|---:|---|
| `'unsafe-inline'` in host `script-src` | 0 | PASS |
| `__GHS_CP03__` | 0 | PASS |
| Inline host scripts | Exactly 1 | PASS |
| Host script SHA-256 | `viqu2E/WGXvFKx47+tUTYa9IOBHSj8+wacPPfD9B2W8=` | PASS |
| Host CSP hash equality | Exact | PASS |
| Iframe bootstrap SHA-256 | `uJyBcrso2nZD1mgnMMVMF8WnzUXjOwMMMdkLjXPZgv4=` | PASS |
| Iframe constant equality | Exact | PASS |
| Iframe CSP hash equality | Exact | PASS |
| Executable `.innerHTML`/`outerHTML`/`insertAdjacentHTML` in `app/src` | 0 | PASS |
| Embedded WebP references | 22 | PASS |
| Unique embedded WebP hashes | 19 | PASS |
| Unique active registered WebP hashes | 19 | PASS |
| Register ↔ HTML mismatch | 0 | PASS |
| Register ↔ disk mismatch | 0 | PASS |

---

## AUD-CP06-01 Closure Assessment

### Controls that now work

The unified validator at [greenhouseStore.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:441) correctly enforces:

- strict envelope structure;
- canonical seven-field payload shape;
- canonical device ID;
- integer and bounded timestamps;
- payload/envelope publish-time equality;
- monotonically increasing envelope IDs;
- sequence progression by exactly `+1`;
- minimum two-second cadence;
- delivery-count/target consistency;
- unique allowlisted delivery targets;
- sequence binding to `iotReport.mqttTopics.publishedCount`;
- archive timestamps no later than `iotReport.completedAtSec`.

The report/archive logic at [greenhouseStore.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:1113) also adds:

- report completion-time validation;
- archived-sample length validation;
- equality checks for any overlapping archived/live sequences;
- time/envelope ordering across non-overlapping archive and live ranges;
- required wrong-topic journal evidence;
- journal time no later than M3 completion;
- rollover-only use of the validated archive.

Rollover preservation during generation and restoration is implemented at [greenhouseStore.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:3071) and [greenhouseStore.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:3863).

### Regression-test assessment

The new regression test at [cp06_coding_sandbox.test.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/tests/unit/cp06_coding_sandbox.test.js:384) passes and verifies:

- genuine `>200`-publish rollover acceptance;
- restore/re-export validity;
- bad cadence rejection;
- sequence-gap rejection;
- forged delivery-target rejection;
- missing canonical payload-field rejection;
- timestamp after `completedAtSec` rejection;
- missing wrong-topic journal rejection;
- unbound `publishedCount` rejection;
- syntactically invalid topic rejection.

### Independent adversarial matrix

| Mutation | Result |
|---|---|
| Cadence below two seconds | Rejected |
| Sequence gap | Rejected |
| Missing payload field | Rejected |
| Forged non-allowlisted delivery target | Rejected |
| Syntactically invalid MQTT topic | Rejected |
| Timestamp after `completedAtSec` | Rejected |
| Overlap mismatch where an overlap exists | Rejected by `mqttEnvelopesEqual()` |
| Missing wrong-topic journal | Rejected |
| Archive last sequence unbound from report count | Rejected |
| Syntactically valid forged topic on a non-overlapping delivered archive envelope | **Accepted — bypass** |

### Residual S1 finding

At [greenhouseStore.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:455), archived topics are required only to be syntactically valid MQTT topic names:

```js
!isStrictStr(msg.topic) ||
!isValidMqttTopicName(msg.topic)
```

They are not required to equal `CANONICAL_TELEMETRY_TOPIC`.

The independent probe mutated an archived, non-overlapping delivered envelope to:

```text
greenhouse/bed-a/forged-but-valid
```

The complete snapshot remained accepted.

Therefore:

**AUD-CP06-01 status: PARTIALLY REMEDIATED / NOT CLOSED.**

Recommended correction:

1. Require every telemetry envelope in both live and archived evidence to use `CANONICAL_TELEMETRY_TOPIC`, unless a specific envelope type explicitly permits another publish topic.
2. Add a negative regression using a syntactically valid but noncanonical MQTT topic—not only a topic containing illegal spaces.
3. Add direct tests for forged non-overlapping archive fields because normal rollover snapshots have zero archive/live overlap.
4. Consider stronger deterministic provenance binding for the archived sample rather than relying on an overlap that does not exist in the normal `>200` rollover case.

---

## Documentation Findings

### Prior T08/T10 consistency finding

The specification now consistently describes:

- `T07` as the default `[low, high]` inclusive hysteresis test;
- `T08` as hidden threshold configurations;
- `T10` as multi-instance independence using non-default thresholds.

This matches the implementation in `testRunner.js`.

**Status: CLOSED.**

### Prior implemented-status wording finding

The substantive pre-implementation wording identified in the prior audit has been corrected:

- CP06 specification now describes the implementation as delivered.
- Threat-model body now describes an active implementation and active layered architecture.

However, the document title remains:

```text
Runtime Sandbox Threat Model (CP06 Pre-Implementation Security Spec)
```

while its status and body say `IMPLEMENTED & VERIFIED`.

**Status: substantially closed, residual S3 title inconsistency remains.**

---

## Honest E2E Status

Command:

```text
npm run test:e2e:cp06
```

Result:

```text
Error: Cannot bind 127.0.0.1:4175:
listen EPERM: operation not permitted 127.0.0.1:4175
```

Recorded status:

**`NOT_RUN / BLOCKED_SANDBOX_EPERM`**

No browser PASS is claimed by this independent re-audit.

---

## Gate CP06 Recommendation

**Do not approve or close Gate CP06 yet.**

Required before approval:

1. Reject syntactically valid but noncanonical topics in archived MQTT evidence.
2. Add a regression test for that exact bypass.
3. Reassess non-overlapping archive provenance because the normal rollover snapshot has zero overlap with the live broker ring.
4. Correct the threat-model’s residual “Pre-Implementation” title.
5. Re-run the 36-test suite, build, deterministic two-run packaging, integrity checks, and adversarial rollover probes.
6. Keep CP07–CP15 and M5/M6 strictly `LOCKED`.

**Final recommendation: `HOLD_REWORK_REQUIRED`.**