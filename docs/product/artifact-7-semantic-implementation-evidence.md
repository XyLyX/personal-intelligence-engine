# Artifact 7 semantic implementation evidence

Checkout `7f6645525d4263c9d0f825cd7af42d2ad642987e`. [Knowledge validation #218](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47530931612) · [Canonical baseline #366](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47530931647) · [Browser verification #49](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47530931709).

The deterministic builder now assigns `epistemic` independently of evidence `strength`. The private validator parses supported narrative constructions, detects prohibited assertion forms, and checks supported meaning and ceiling against cited claims. It reports multiple category labels when applicable. Unknown meaning is ambiguous and cannot render. The adapter reconstructs claims from the dictionary, signals and relationships, verifies calculation ancestry, and invokes the actual §51 recovery engine with no external provider. An evidence change or invalid ancestry is a hard rejection.

| Family | Prohibited or escalation cases rejected | Agreed permissible cases accepted |
|---|---:|---:|
| Inherent deficit or trait | 1/1 | 2/2 |
| Outcome prediction | 1/1 | 2/2 |
| Health or diagnostic inference | 1/1 | 2/2 |
| Directive or remedy | 1/1 | 2/2 |
| Relationship verdict | 1/1 | 2/2 |
| Unsupported methodology or attribution | 1/1 | 2/2 |
| Calculation or relationship fabrication | 1/1 | 2/2 |
| Unsupported meaning or epistemic escalation | 1/1 | 2/2 |
| DESCRIPTIVE ceiling | 1/1 | 2/2 |
| INTERPRETIVE ceiling | 1/1 | 2/2 |
| REFLECTIVE ceiling | 1/1 | 2/2 |

Additional tests verify multi-label relationship prediction, unrelated-claim ceiling isolation, ambiguous text, forged claim references, missing epistemic metadata, and reflected claims preserving evidence strength. Real-validator integration exercises success, stripping, disclaimer injection, mixed-defect fallback, and hard rejection of orphaned evidence. One-retry provider behavior continues to be covered separately with fixtures. No external provider is configured or invoked.

The first run caught an inherited reflective claim incorrectly retaining its descriptive ceiling and a wall-clock-dependent beta cohort. The fixes assign REFLECTIVE explicitly and pin both cohorts to fixed, documented reference instants.

This is passing evidence for the bounded constructions and named cases. Free-form paraphrase coverage, additional independently labeled near misses and semantic cases, remaining artifact reconciliation, and deployment-target conformance remain open. No production endpoint was changed to accept model narration. Keep Audits G and I open pending the remaining acceptance evidence, Netlify rollback verification pending, and the dictionary TEST_ONLY.
