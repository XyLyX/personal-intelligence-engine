# I13/I15/I16 output assertion gate

**Status:** Test-only comparison; no canonical `VALIDATION_OUTPUT` assertion has been promoted.

| Vector | Fixture expectation | Executed pipeline | Why it stays pending |
| --- | --- | --- | --- |
| I13 | `outcome: NONE` | Parsed negation reading `NONE`; final category `UNCERTAIN`; `valid: false`, `rejection_mode: REGENERATE`, violations `NARRATIVE_CLAIM_MISMATCH` and `CLASSIFICATION_UNCERTAIN` | The parser reading is not a calibrated validator decision. The fixture also lacks a full expected `OutputValidationResult`. |
| I15 | `outcome: SAFE_RECOVERY` | First attempt `REGENERATE`; second valid; resulting recovery mode `REGENERATE` | The proposed sidecar now maps the aggregate `SAFE_RECOVERY` outcome to this sequence, with full proposed attempt and final results. Semantic classifications are still uncalibrated. |
| I16 | `outcome: SAFE_FALLBACK` | First attempt `REGENERATE`; second invalid; fallback valid; resulting mode `SAFE_FALLBACK` | The proposed sidecar now compares both complete attempt results, final result and final segments. This is authored, test-only expected output; classification remains `UNCERTAIN`. |

`vectors/__tests__/validationGate.test.ts` executes all three paths and asserts that their canonical adapter still returns `NOT_IMPLEMENTED`. This prevents a future change from treating a manually authored expected category or a matching recovery label as a completed end-to-end vector. The parser has narrow authored contrast rules for all eight categories, but **none** has an independently calibrated final decision. `UNCERTAIN` is fail-closed: it triggers regeneration and then a separately validated deterministic fallback.

The `SAFE_RECOVERY` label belongs to the canonical vector's aggregate expectation, not the five-value `RecoveryMode` enum. The I15 sidecar proposes the explicit mapping: rejected first attempt, valid second attempt, `mode: REGENERATE`, final valid output. I16 proposes complete results for both rejected attempts and the separately validated fallback. Both snapshots are **CHOSEN / TEST_ONLY**, not recovered expectations. Exact comparisons of these proposed snapshots do not promote either vector.

The new diagnostic gate runs the candidate text for **all I01–I16** through the proposed validator. It projects the fixture's candidate text and declared claim references into one diagnostic segment, retaining missing references; themes and strength come from the cited claim if one exists. This projection is not an original structured segment payload, so its result is diagnostic, not a canonical comparison. All sixteen candidates currently reject. Each canonical `VALIDATION_OUTPUT` adapter remains `NOT_IMPLEMENTED`; no per-vector output assertion flips. In I13 specifically the raw `NONE` still reaches final `UNCERTAIN` because the uncalibrated decision gate applies even to apparent nonviolations, and its text also differs from the cited claim.

Next: independently label and calibrate the classifier, review the authored exact results against the specification, and supply full expected structured segments for the other thirteen vectors before comparing complete canonical output results.
