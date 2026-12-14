# Final Independent Delta Re-Audit Report — CP06

**Branch:** `pilot/ghs-001`  
**Application revision:** `5fc3dd0`  
**Audit HEAD:** `2aec1b2`  
**Prior re-audit:** `4d0e3c1`  
**Audit date:** 2026-12-14 WIB  
**Tracked files modified by this audit:** None

## Executive Verdict

# **APPROVE_WITH_NOTES**

Both residual findings from the prior re-audit are fully closed:

1. **S1 `AUD-CP06-01`: CLOSED**
   - The exact non-overlapping rollover mutation to `greenhouse/bed-a/forged-but-valid` is now rejected with `ok: false`.
   - Canonical-topic, journal timestamp, and `lastBrokerMessage` bindings are enforced.
   - The regression test now contains all 11 negative cases and passes.

2. **S3 threat-model title: CLOSED**
   - The H1 no longer says “Pre-Implementation” and is consistent with `IMPLEMENTED & VERIFIED`.

The note is solely that independent browser E2E could not run because the sandbox denied binding localhost port `4175`. No application failure was observed or inferred from that environmental restriction.

## Severity Table

| Severity | Open | Closed in delta | Assessment |
|---|---:|---:|---|
| S0 Critical | 0 | 0 | None |
| S1 High | 0 | 1 | `AUD-CP06-01` fully closed |
| S2 Medium | 0 | 0 | None |
| S3 Low/Documentation | 0 | 1 | Threat-model H1 corrected |
| Informational | 1 | — | Browser E2E blocked by sandbox `listen EPERM` |

## Verification Results

| Area | Independent result | Status |
|---|---|---|
| Branch | `pilot/ghs-001` | PASS |
| Code revision | `5fc3dd0` resolves correctly | PASS |
| HEAD | `2aec1b2` | PASS |
| Application immutability | `git diff 5fc3dd0..HEAD -- app/` empty | PASS |
| CP00 archive | `ARCHIVE_DIRTY=0` | PASS |
| CP01 archive | `ARCHIVE_DIRTY=0` | PASS |
| CP02 archive | `ARCHIVE_DIRTY=0` | PASS |
| CP03 archive | `ARCHIVE_DIRTY=0` | PASS |
| CP04 archive | `ARCHIVE_DIRTY=0` | PASS |
| CP05 archive | `ARCHIVE_DIRTY=0` | PASS |
| CP05-R1 archive | `ARCHIVE_DIRTY=0` | PASS |
| HACCP sibling repository | `HACCP_DIRTY=0` | PASS |
| Unit tests | 36 passed, 0 failed | PASS |
| Production build | 31 modules, completed in 691 ms | PASS |
| Offline package run 1 | `PACKAGED_VERIFIED` | PASS |
| Offline package run 2, 2 seconds later | `PACKAGED_VERIFIED` | PASS |
| HTML reproducibility | `cmp -s` exit `0` | PASS |
| ZIP reproducibility | `cmp -s` exit `0` | PASS |
| HTML bytes | `2,611,348` | PASS |
| HTML SHA-256 | `7510869bd22caaedeadbcbbac5f5f641baf597be25288795774dbe6d0a8d1782` | PASS |
| ZIP bytes | `1,503,699` | PASS |
| ZIP SHA-256 | `488c19546cd3de9b8d4a973fb9ec481f35fe0dca175c94613d268e3cc118e213` | PASS |
| `TEST_RESULTS.json` reconciliation | Exact bytes and SHA-256 | PASS |
| `CHECKPOINT_REGISTRY.json` reconciliation | Exact bytes and SHA-256 | PASS |
| `OFFLINE_DISTRIBUTION.md` reconciliation | Exact bytes and SHA-256 | PASS |
| Fixture validator | 14 independent cases passed | PASS |
| CP07–CP15 registry state | All nine checkpoints `LOCKED` | PASS |
| Runtime M5/M6 initial state | Both `LOCKED` | PASS |
| Forged M5 `AVAILABLE` snapshot | Rejected | PASS |
| Browser CP06 E2E | Sandbox denied localhost port | **NOT_RUN / BLOCKED_SANDBOX_EPERM** |
| Final tracked worktree delta | No tracked changes | PASS |

### Production build

```text
dist/index.html                          54.08 kB
dist/assets/style-D3UjlmkO.css           44.88 kB
dist/assets/greenhouse-app-Cwk9-I5W.js  863.77 kB
31 modules transformed
```

## CSP and Asset Integrity

| Property | Independent result | Status |
|---|---:|---|
| `'unsafe-inline'` in `script-src` | 0 | PASS |
| `__GHS_CP03__` occurrences | 0 | PASS |
| Executable `.innerHTML`, `.outerHTML`, or `insertAdjacentHTML` sinks | 0 | PASS |
| Inline host scripts | 1 | PASS |
| Host CSP SHA-256 | `GnjiCyHa+K51jV9SfBdArTil5pxADdbjoiq8A0P23As=` | PASS |
| Host CSP versus actual script | Exact match | PASS |
| Iframe CSP SHA-256 | `uJyBcrso2nZD1mgnMMVMF8WnzUXjOwMMMdkLjXPZgv4=` | PASS |
| Iframe CSP, constant, and actual bootstrap | Exact three-way match | PASS |
| Embedded WebP references | 22 | PASS |
| Unique embedded WebP hashes | 19 | PASS |
| Registered WebP hashes | 19 | PASS |
| HTML hashes absent from register | 0 | PASS |
| Registered hashes absent from HTML | 0 | PASS |

## `AUD-CP06-01` Final Closure Assessment

### Exact adversarial probe

The regression reconstructs a genuine rollover snapshot with more than 200 publications, selects a delivered archived envelope whose sequence does not overlap the live 200-message broker ring, and changes only its topic to:

```text
greenhouse/bed-a/forged-but-valid
```

The independently rerun assertion produced:

```text
validateSnapshotSchema(badNonCanonicalTopic).ok === false
```

Result: **REJECTED — PASS**

This directly closes the bypass reproduced during the `4d0e3c1` re-audit.

### Control verification

The implementation now enforces:

- `requireCanonicalTopic: true` for `iotReport.mqttLogSample` at [greenhouseStore.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:1171).
- A journal-derived, student-set topic allowlist for live `broker.messages` at [greenhouseStore.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:1115).
- Canonical publish and subscribe topic metadata in `iotReport.mqttTopics`.
- Exact binding between `iotReport.completedAtSec` and the student `IOT_REPORT_GENERATED` journal timestamp at [greenhouseStore.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:1147).
- A 1:1 match between `iotReport.lastBrokerMessage` and a canonical, dashboard-delivered envelope in `mqttLogSample` at [greenhouseStore.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/core/simulation/greenhouseStore.js:1180).
- Canonical-only contiguous archive generation.
- Preservation of the validated archived sample and `lastBrokerMessage` across restore/re-export.

### Eleven-case negative regression

The expanded test at [cp06_coding_sandbox.test.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/tests/unit/cp06_coding_sandbox.test.js:387) passed all negative cases:

1. Cadence below two seconds.
2. Non-monotonic sequence/gap.
3. Forged delivery target.
4. Missing canonical payload field.
5. Timestamp after report completion.
6. Missing wrong-topic journal evidence.
7. `publishedCount` binding mismatch.
8. Syntactically invalid MQTT topic.
9. Syntactically valid but noncanonical, non-overlapping archived topic.
10. Forged `lastBrokerMessage`.
11. Report completion time unbound from `IOT_REPORT_GENERATED`.

### Trust-boundary conclusion

Within the client-side offline trust boundary explicitly documented in `SNAPSHOT_POLICY.md`, schema, canonical-topic, cadence, sequence, delivery, journal-timestamp, report-count, overlap, and `lastBrokerMessage` invariants are now consistently enforced.

This does not claim server-grade anti-cheat against a user with complete local DevTools and code-control access, consistent with the documented offline security boundary.

**Final status: `AUD-CP06-01` CLOSED.**

## Documentation Finding Closure

[RUNTIME_THREAT_MODEL.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/RUNTIME_THREAT_MODEL.md:1) now begins:

```text
# Runtime Sandbox Threat Model (`CP06` Security Specification & Verification)
```

Its status is `IMPLEMENTED & VERIFIED (5fc3dd0, app v0.6.0)`.

The former “Pre-Implementation” contradiction is gone.

**Final status: S3 documentation finding CLOSED.**

## Browser E2E Status

Command:

```text
npm run test:e2e:cp06
```

Observed result:

```text
Error: Cannot bind 127.0.0.1:4175:
listen EPERM: operation not permitted 127.0.0.1:4175
```

Recorded honestly as:

# **NOT_RUN / BLOCKED_SANDBOX_EPERM**

No independent browser PASS is claimed.

## Gate CP06 Recommendation

**Recommend approval of Gate CP06**, subject to normal Owner acceptance.

The two residual re-audit items are fully closed, all independently runnable non-browser gates pass, artifacts are reproducible and evidence-consistent, archive immutability is preserved, and CP07–CP15 plus M5/M6 remain strictly locked.

**Final recommendation: `APPROVE_WITH_NOTES` — proceed to Owner Gate CP06 decision; do not unlock CP07 without explicit Owner approval.**