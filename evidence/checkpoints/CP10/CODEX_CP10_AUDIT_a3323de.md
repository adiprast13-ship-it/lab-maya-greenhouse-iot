# CP10 Independent Codex Audit — GHS-001

## Header Metadata

| Item | Independent result |
|---|---|
| Project | Lab Maya Smart Greenhouse IoT — GHS-001 |
| Branch | `pilot/ghs-001` |
| Audit date | 2026-12-16 WIB |
| Immutable code/assets | `a3323de04c1b64cbfd8a302073f97f3e41ed3c9b` — app v0.10.0 |
| Evidence archive | `bf5831480adebc4685f2b2a5f55c86ca29564883` |
| Prior approved CP09 archive | `9d28ca05a18ac151f40f0556a9e008e7050eacbe` |
| Repository modifications by auditor | None |
| Final tracked working-tree delta | Clean |
| Regenerated ignored outputs | `app/dist/`, offline HTML/ZIP, `releases/CP10/` only |
| Independent browser E2E | **NOT_RUN / BLOCKED_SANDBOX_EPERM** |

## Gate Decision

**HOLD**

The executable CP10 implementation is substantially sound: unit tests, build, packaging reproducibility, CSP, audio hashes, mastering limits, privacy controls, fixtures, screenshots, and runtime scope locks all independently pass.

The gate cannot be approved because the immutable CP10 baseline contains material governance and cross-document contradictions:

1. Source documentation repeatedly says AI voice cloning is prohibited and describes the files as original Owner recordings, while the implemented artifacts are explicitly authorized OmniVoice clones.
2. The canonical audio cue register reports 46/46 complete in its header but marks every individual cue `PENDING_OWNER_RECORDING`.
3. Required scope and package documentation contains stale contradictory statements, including Bed B as “optional” and the CP10 package as 2.83 MB under a 4 MB limit.

These are not cosmetic issues: they directly contradict the requested provenance, mandatory Bed B scope, and exact cross-document consistency gates. Correcting them requires a new immutable code/docs baseline and refreshed evidence archive.

## Findings Summary

| ID | Severity | Finding | Gate impact |
|---|---|---|---|
| F-01 | **S2** | Voice provenance is contradictory inside executable-source documentation. The manifest says “ZERO … AI voice clone,” AudioManager says “Owner original recorded voice” and “ZERO … cloning,” and the mastering script says it reads only genuine Owner recordings and never accepts clones. The actual manifest/report status is `OWNER_AUTHORIZED_LOCAL_OMNIVOICE_CLONE`. | Blocking governance/provenance defect. |
| F-02 | **S2** | [AUDIO_CUE_REGISTER.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/AUDIO_CUE_REGISTER.md:28) claims 46/46 complete at the top but labels all 46 cue rows `PENDING_OWNER_RECORDING`. | Blocking canonical-register inconsistency. |
| F-03 | **S2** | Runtime map copy still calls mandatory S24 “Bed B (Ekspansi opsional S24)” in [main.js](/Volumes/ADI/Lab%20Maya%20Greenhouse/app/src/main.js:982). | Contradicts the Owner-resolved mandatory Bed B scope. |
| F-04 | **S2** | [OFFLINE_DISTRIBUTION.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/OFFLINE_DISTRIBUTION.md:6) says the current preview is 2.83 MB and under 4 MB, while the same document later correctly reports 8,345,694 bytes under the 25 MiB CP10 limit. | Blocking exact cross-document/package consistency defect. |
| F-05 | **S3** | [QA_REGISTRY.md](/Volumes/ADI/Lab%20Maya%20Greenhouse/docs/production/QA_REGISTRY.md:36) still says QA37–QA42 await the CNF-001 decision, although CNF-001 was already resolved and Bed B made mandatory. | Stale governance wording; non-blocking alone. |
| N-01 | Note | Independent CP10 browser E2E reached the harness, but localhost bind failed with `listen EPERM 127.0.0.1:4197`. | Status remains `NOT_RUN / BLOCKED_SANDBOX_EPERM`, never PASS. |
| N-02 | Note | Vite emitted a non-failing warning for the 973.59 kB minified IIFE chunk exceeding the configured 900 kB warning threshold. | No CP10 gate impact; offline size budget passes. |
| N-03 | Note | Numerous pre-existing untracked workspace files were present. No tracked file was changed by this audit. | No gate impact. |

Severity totals:

- **S0:** 0
- **S1:** 0
- **S2:** 4
- **S3:** 1

## Independent Command Execution Log

| Command/check | Result | Status | Independent observation |
|---|---:|---|---|
| `git diff a3323de..bf58314 -- app/` | 0 lines | PASS | Evidence commit did not alter the immutable application baseline. |
| CP00–CP09 diff `9d28ca0..bf58314` | empty | PASS | `ARCHIVE_DIRTY=0`. |
| HACCP repository `status --short` | empty | PASS | `HACCP_DIRTY=0`. |
| `git fsck --no-dangling --no-reflogs` | exit 0, no output | PASS | Repository object/ref integrity is clean. |
| Git-tracked WAV/MP3 privacy scan | 0 files | PASS | `GIT_TRACKED_OWNER_AUDIO_FILES=0`. |
| `npm run test:unit` | 50/50 | PASS | 0 failures; independent duration 1508 ms. |
| `npm run build` | 37 modules | PASS | Classic IIFE; Vite 6.4.6; non-failing large-chunk warning. |
| Offline package run 1 | exact expected artifacts | PASS | Expected bytes and hashes. |
| Offline package run 2 | exact expected artifacts | PASS | HTML and ZIP byte-identical to run 1. |
| CSP recomputation | 2/2 exact | PASS | Host and sandbox-bootstrap hashes match CSP. |
| Static source/package scan | clean | PASS | Production hook 0, guarded source hook 1, executable `.innerHTML` 0, `distraktor` 0, script `unsafe-inline` 0. |
| ZIP inventory | 5 intended files | PASS | No Studio tool, `node_modules`, `.git`, or `.DS_Store`. |
| MP3 disk/manifest/report comparison | 46/46 | PASS | Exact byte sizes and SHA-256; 46 unique payloads; 0 clipping failures. |
| Offline embedded payload audit | exact | PASS | 46 unique MP3, 27 unique WebP, 2 unique WAV. |
| Three `ffprobe`/`volumedetect` checks | conforming | PASS | Mono 44.1 kHz MP3; peaks −1.7, −1.5, and −1.9 dB. |
| Fixture validator | 14/14 | PASS | Also reports browser/device/classroom acceptance `NOT_RUN`. |
| Screenshot decode and inspection | 3/3 | PASS | Valid 1366×768 RGB PNGs; displayed mixer, studio, and active VO states. |
| `TEST_PORT=4197 npm run test:e2e:cp10` | localhost EPERM | **NOT_RUN** | `BLOCKED_SANDBOX_EPERM`; the npm wrapper misleadingly returned success despite the printed harness failure. |
| Final tracked `git status` | empty | PASS | Audit introduced no tracked modifications. |

## Reproducible Packaging and Security

| Artifact | Bytes | SHA-256 |
|---|---:|---|
| `Smart_Greenhouse_IoT_Premium_Offline.html` | **8,345,694** | `c4a1e2057c2ddd6cae960a98adfdb143dde8f4cddc197d45bb8fff3d76c37a98` |
| `Smart_Greenhouse_IoT_Premium_Offline.zip` | **5,719,598** | `e7aee7d84a0a8a85aa042db569f00c628f33edcd3fc63835fc67272a4faed590` |

Exact CSP hashes:

- Host IIFE: `sha256-Aew1lilATMbEozFYYMrFEMfi31yvj561Arfg+OjOlio=`
- Sandbox bootstrap: `sha256-uJyBcrso2nZD1mgnMMVMF8WnzUXjOwMMMdkLjXPZgv4=`

The HTML is below the 25 MiB CP10 audio budget. Both generated artifacts match the archived log byte-for-byte and hash-for-hash.

## Detailed Code and Audio Audit Notes

### AudioManager security and concurrency

The source whitelist accepts only:

- relative `./assets/audio/dubbing/<safe-name>.<supported-extension>` paths; or
- tightly formed base64 audio data URIs.

Remote URLs, absolute paths, query-string manipulation, and `../` traversal are rejected.

The anti-overlap design is correct:

- `stopVO()` monotonically increments `voToken`;
- scene changes stop the previous audio before selecting the new cue;
- callbacks verify both audio-object identity and token equality;
- stale `play()`, `ended`, and error callbacks cannot mutate the new playback state.

Ambience is multiplied by `0.3` only while `narrating`, then restored on completion, error, skip, stop, mute, or scene transition.

### Runtime and snapshot locks

Snapshot v9 validation and `sessionGuard.js` unit coverage pass. Runtime state initialization and restoration force M6 to `LOCKED`; the visible stepper also renders `M6 🔒`.

CP11–CP15 and scenes S23/S25–S27 remain functionally inaccessible. S24 remains locked, but its map description incorrectly calls the now-mandatory expansion optional.

### Mastering and audio inventory

All 46 local MP3s:

- exist under `app/public/assets/audio/dubbing/`;
- match the manifest and `MASTERING_REPORT.json`;
- are unique by SHA-256;
- total 4,020,680 bytes;
- report zero clipping failures.

Independent spot checks:

| Cue | Codec | Layout | Rate | Bit rate | Mean | Peak |
|---|---|---|---:|---:|---:|---:|
| `DUB-S00` | MP3 | mono | 44.1 kHz | 64 kbps | −16.4 dB | −1.7 dB |
| `DUB-MAT-09` | MP3 | mono | 44.1 kHz | 64 kbps | −16.0 dB | −1.5 dB |
| `DUB-S27` | MP3 | mono | 44.1 kHz | 64 kbps | −16.1 dB | −1.9 dB |

One documentation defect also exists in the mastering source comment: it promises 96 kbps while the actual verified outputs are 64 kbps.

### Recording Studio

`tools/Studio_Rekam_Suara_Owner.html` contains no external script, stylesheet, CDN, HTTP API, fetch, XHR, WebSocket, or EventSource dependency. It operates offline and is absent from both the standalone student HTML and five-file ZIP.

The screenshot honestly shows the studio’s own recording state as `0/46`; that is appropriate because this separate tool tracks direct microphone/import recordings, not the already-mastered OmniVoice payloads.

### Cross-document review

The central CP10 report, test JSON, mastering report, checkpoint registry, current status, voice-over script, device compatibility document, and checkpoint report agree on:

- code SHA `a3323de`;
- app v0.10.0;
- 50/50 unit tests;
- 37-module build;
- 46/46 mastered cues;
- exact current artifact bytes and hashes;
- 0 clipping;
- CP11–CP15 locked;
- pending independent audit at archive time.

The exceptions are F-01 through F-05 above. No premature independent Codex PASS or approval claim was found.

## Conditions / Next Action

1. Keep CP10 on **HOLD** and leave CP11–CP15 locked.
2. Align all source comments and user-facing descriptions with the exact provenance: `OWNER_AUTHORIZED_LOCAL_OMNIVOICE_CLONE`, authorized 2026-12-16 00:37 WIB.
3. Replace all 46 stale `PENDING_OWNER_RECORDING` cue-row statuses with the correct mastered-clone status.
4. Change the S24 runtime map description from optional to mandatory while retaining its locked state.
5. Correct the stale 2.83 MB/4 MB statement to 8,345,694 bytes under the 25 MiB CP10 budget.
6. Update the stale CNF-001 wording and the mastering comment’s 96 kbps claim.
7. Commit the corrections as a new immutable baseline, regenerate the complete CP10 evidence archive, and rerun this independent audit.
8. Browser E2E must remain **NOT_RUN / BLOCKED_SANDBOX_EPERM** until executed in an environment that permits localhost binding.