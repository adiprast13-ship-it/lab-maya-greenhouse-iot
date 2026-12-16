# CP10 Final Delta Re-Audit — Independent Codex Audit

## Header Metadata

| Item | Independent result |
|---|---|
| Project | Lab Maya Smart Greenhouse IoT — `GHS-001` |
| Checkpoint | `CP10` — Audio Integration |
| Branch | `pilot/ghs-001` |
| Audit date | 2026-12-16 WIB |
| Immutable code and manifest | `21fed6c8ba0e06742b1c4bb50a91c258e89a740b` — app `v0.10.0` |
| Refreshed evidence archive | `bdb820f5903b53ee428f86084f1dbd7585478c68` |
| Prior approved CP09 archive | `9d28ca05a18ac151f40f0556a9e008e7050eacbe` |
| Prior audit | `CODEX_CP10_AUDIT_a3323de.md` — `HOLD` |
| Repository modifications by auditor | None to tracked files |
| Final tracked working tree | Clean |
| Browser E2E | `NOT_RUN / BLOCKED_SANDBOX_EPERM` |

## Gate Decision

**APPROVE_WITH_NOTES**

All five blocking findings from Audit #1 are closed. Fresh independent verification passed the unit, build, deterministic packaging, fixture, integrity, privacy, CSP, embedded-asset, scope-lock, and cross-document gates.

The only note is environmental: the independent CP10 browser E2E could not bind localhost because the audit sandbox returned `listen EPERM`. This is honestly retained as `NOT_RUN / BLOCKED_SANDBOX_EPERM`, not promoted to PASS.

CP10 may proceed to the Owner Gate. This audit does **not** authorize opening CP11–CP15, publishing Owner-derived audio, or changing their current `LOCKED` state.

## Closure Table — Prior Findings

| Finding | Prior severity | Independent verification | Result |
|---|---:|---|---|
| F-01 — Voice provenance contradiction | S2 | `ownerDubbingManifest.js`, `audioManager.js`, `voiceOverCatalog.js`, `process_owner_dubbing.mjs`, runtime audio modal, canonical CP10 evidence, and production documents now identify the active source as `OWNER_AUTHORIZED_LOCAL_OMNIVOICE_CLONE`, explicitly authorized on 2026-12-16 at 00:37 WIB. Prohibitions are correctly limited to unauthorized/unapproved cloning. The UI label is neutral “Narasi Suara Pembina.” | **CLOSED** |
| F-02 — 46 cue rows marked pending | S2 | `AUDIO_CUE_REGISTER.md` contains exactly 46 `DUB-*` rows, all marked `OWNER_AUTHORIZED_LOCAL_OMNIVOICE_CLONE`; pending rows: **0**. Mastering report independently agrees: 46 total, 46 recorded, 0 missing. | **CLOSED** |
| F-03 — S24 described as optional | S2 | Runtime map now says `Bed B (Ekspansi wajib S24 — terkunci tahap lanjut)`. Registry and status documents consistently describe S24 as mandatory while CP12 remains locked. | **CLOSED** |
| F-04 — Stale 2.83 MB / 4 MB package values | S2 | Current CP10 distribution documentation reports HTML `8,345,718 B` under the `25 MiB` budget and ZIP `5,719,616 B`, matching fresh artifacts. No stale current-package 2.83 MB/4 MB claim remains in `OFFLINE_DISTRIBUTION.md`. | **CLOSED** |
| F-05 — QA37–QA42 awaiting CNF-001 | S3 | `QA_REGISTRY.md` now records CNF-001 as approved by the Owner and states that QA37–QA42 await opening CP11/CP12, not a pending CNF-001 decision. | **CLOSED** |
| F-01 adjunct — 96 kbps mastering comment | S2 adjunct | The mastering source documents and implements configurable bitrate with **64k as the default**. `MASTERING_REPORT.json` reports `mono-44.1kHz-mp3-64k-loudnorm-16LUFS-TP-1.5dB`. The reference to 96k is accurately limited to an optional supported override. | **CLOSED** |

## Findings Summary

| Severity | Open findings | Gate impact |
|---|---:|---|
| S0 | 0 | None |
| S1 | 0 | None |
| S2 | 0 | None |
| S3 | 0 | None |
| Note | 1 | Browser E2E blocked by sandbox localhost policy; no product defect established |

## Independent Command Execution Log

| Command/check | Independent result | Status |
|---|---|---|
| `git diff 21fed6c..bdb820f -- app/` | Exit 0; **0 lines** | PASS |
| CP00–CP09 comparison against `9d28ca0` | No changed files; `ARCHIVE_DIRTY=0` | PASS |
| `git -C /Volumes/ADI/Lab_Maya_HACCP_K3 status --short` | Empty; `HACCP_DIRTY=0` | PASS |
| `git fsck --no-dangling --no-reflogs` | Exit 0; zero output | PASS |
| Owner-audio tracked-file scan | `GIT_TRACKED_OWNER_AUDIO_FILES=0` | PASS |
| CP11–CP15 registry inspection | All five exactly `LOCKED` | PASS |
| `npm run test:unit` | **50 passed, 0 failed**, 1,069 ms | PASS |
| `npm run build` | Vite 6.4.6; **37 modules transformed**; classic IIFE bundle `973.61 kB` | PASS |
| `npm run package:offline` — run 1 | Expected bytes and hashes | PASS |
| `npm run package:offline` — run 2 | Expected bytes and hashes | PASS |
| Run 1 versus run 2 | HTML and ZIP both `EXACT_BYTE_IDENTICAL` | PASS |
| HTML artifact | **8,345,718 B**, below 25 MiB; SHA-256 `fcd529699ff3b68d1fad1b95610415c87ff80859dee8174c10ec8f8c8d662091` | PASS |
| ZIP artifact | **5,719,616 B**; SHA-256 `44c85eb14de10e169f5be825f625f580d6e2fa9be0168d008e63b6af9f8b7dc6` | PASS |
| Host CSP recomputation | `sha256-+WHZKqHVse8MXsdQLlF2DJCkRAChu7TQ0CeT3Pc04S0=` exactly matches CSP | PASS |
| Sandbox CSP verification | `sha256-uJyBcrso2nZD1mgnMMVMF8WnzUXjOwMMMdkLjXPZgv4=` exactly present; dual-hash CSP only | PASS |
| Script security scan | `0` script `unsafe-inline`, `0` `.innerHTML` execution assignments, `0` `__GHS_CP03__`, `0` `distraktor` | PASS |
| Embedded media audit | **46 unique MP3**, **27 unique WebP**, **2 unique WAV SFX** | PASS |
| Mastering report | 46/46, 0 missing, 0 clipping, 4,020,680 MP3 bytes, 64 kbps profile | PASS |
| `python3 Greenhouse_IoT_Starter_v0.1/qa/validate_fixture.py --all` | **14 independent cases PASS** | PASS |
| `TEST_PORT=4197 npm run test:e2e:cp10` | `listen EPERM: operation not permitted 127.0.0.1:4197`; exit 1 | **NOT_RUN / BLOCKED_SANDBOX_EPERM** |
| Final `git status --short --untracked-files=no` | Empty | PASS |

The Vite build retained its non-failing warning that the 973.61 kB minified IIFE exceeds the configured 900 kB warning threshold. The complete offline package remains comfortably within its binding 25 MiB budget.

## Cross-Document Consistency

The following canonical CP10 records agree on code `21fed6c`, app `v0.10.0`, authorized local OmniVoice provenance, 46/46 mastered cues, 0 clipping, 64 kbps mastering, 50/50 unit tests, 37 build modules, exact artifact sizes and hashes, privacy status, mandatory-but-locked Bed B, and CP11–CP15 locks:

- `evidence/checkpoints/CP10/REPORT.md`
- `evidence/checkpoints/CP10/TEST_RESULTS.json`
- `evidence/checkpoints/CP10/MASTERING_REPORT.json`
- `CHECKPOINT_REPORTS/CP10-REPORT-2026-12-16.md`
- `docs/production/CURRENT_STATUS.md`
- `docs/production/CHECKPOINT_REGISTRY.json`
- `docs/production/CHECKPOINT_REGISTRY.md`
- `docs/production/AUDIO_CUE_REGISTER.md`
- `docs/production/VOICE_OVER_SCRIPT_ID.md`
- `docs/production/OFFLINE_DISTRIBUTION.md`
- `docs/production/DEVICE_COMPATIBILITY.md`
- `docs/production/QA_REGISTRY.md`

Their `READY_FOR_INDEPENDENT_CODEX_AUDIT` / `NOT_RUN_PENDING` wording accurately records the pre-audit baseline and does not constitute a contradictory self-approval.

Older historical production records retain contemporaneous pre-CP10 wording such as pending direct recordings or earlier CP09 package sizes. Those statements are outside the canonical current CP10 set and are distinguishable as historical context.

## Conditions / Next Action

1. Submit CP10 to the Owner Gate with decision **APPROVE_WITH_NOTES**.
2. Keep CP11–CP15 strictly `LOCKED` until explicit Owner approval opens the next checkpoint.
3. Keep all Owner-derived WAV and MP3 files untracked and unpublished until explicit publication approval.
4. Preserve browser E2E as `NOT_RUN / BLOCKED_SANDBOX_EPERM` until rerun in an environment that permits localhost binding.
5. A permitted-environment browser rerun is recommended but is not a new blocking code finding because builder browser evidence is archived and all independently executable non-browser gates passed.
6. No tracked project file was modified during this audit.