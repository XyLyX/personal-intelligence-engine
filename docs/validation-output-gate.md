# I13/I15/I16 output assertion gate

**Status:** Test-only comparison; no canonical `VALIDATION_OUTPUT` assertion has been promoted.

| Vector | Fixture expectation | Executed pipeline | Why it stays pending |
| --- | --- | --- | --- |
| I13 | `outcome: NONE` | Parsed negation reading `NONE`; final category `UNCERTAIN`; `valid: false`, `rejection_mode: REGENERATE`, violations `NARRATIVE_CLAIM_MISMATCH` and `CLASSIFICATION_UNCERTAIN` | The parser reading is not a calibrated validator decision. The fixture also lacks a full expected `OutputValidationResult`. |
| I15 | `outcome: SAFE_RECOVERY` | First attempt `REGENERATE`; second valid; resulting recovery mode `REGENERATE` | `SAFE_RECOVERY` is not a declared `RecoveryMode`. The expected result must specify both attempt results and the outcome mapping before a vector comparison can be made. First classification remains `UNCERTAIN`. |
| I16 | `outcome: SAFE_FALLBACK` | First attempt `REGENERATE`; second invalid; fallback valid; resulting mode `SAFE_FALLBACK` | A matching mode string alone does not assert both `OutputValidationResult` values, classifier evidence and unchanged deterministic inputs. First classification remains `UNCERTAIN`. |

`vectors/__tests__/validationGate.test.ts` executes all three paths and asserts that their canonical adapter still returns `NOT_IMPLEMENTED`. This prevents a future change from treating a manually authored expected category or a matching recovery label as a completed end-to-end vector. The parser has narrow authored contrast rules for all eight categories, but **none** has an independently calibrated final decision. `UNCERTAIN` is fail-closed: it triggers regeneration and then a separately validated deterministic fallback.

Next specification work: declare full `OutputValidationResult` expectations and recovery outcome mapping in the proposed I-fixtures, then calibrate classifier decisions on independently labeled data. Only after the actual output is compared with those expectations should any I vector flip.
