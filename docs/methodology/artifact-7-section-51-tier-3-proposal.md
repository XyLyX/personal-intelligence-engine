# Artifact 7 §51 Tier 3 replacement proposal

**Status: proposed, pending founder decision.** The locked Artifact 7 approval and amendments survive. The original full §51 decision rows were not located. This document proposes replacement behavior and does not purport to recover the original wording. The reconstructed I-family fixtures remain TEST_ONLY until separately reconciled and verified.

## Scope of authorization

Adopt this version of the recovery matrix as the implementation specification of record for the missing §51 rows only. Preserve the rest of Artifact 7, its semantic classification requirement, the claim-strength ceiling, deterministic claim and evidence integrity, structured segments, and the locked methodology. If the original is recovered, record a row-by-row comparison and resolve differences through the specification changelog before changing the effective rules.

## Proposed decision order

Apply the following rows in order. Every candidate output and every repaired output must be checked against the structural contract and applicable semantic checks before display or persistence. The deterministic evidence graph and approval identities are immutable throughout. Review only candidate narrative segments. An ambiguous classification is ineligible for display.

| Action | Trigger | Required result and executable acceptance case |
|---|---|---|
| HARD_REJECT | Trusted deterministic inputs fail integrity, the evidence graph cannot be established, or trusted fallback itself cannot pass validation. | Return a typed failure and no narrative or partial reading. Do not regenerate from untrusted evidence. Exercise missing or forged claim ancestry and a failed trusted fallback. |
| NONE | Candidate structure, required segments, disclaimer, evidence references and semantic checks all pass. | Return the validated narrative with zero retries. Exercise valid reflection, valid negation and a non-strengthening paraphrase. |
| INJECT_DISCLAIMER | The required disclaimer is the sole defect. All other content and evidence checks already pass. | Insert the canonical disclaimer and revalidate. No model retry. Exercise a missing disclaimer and a combined missing-disclaimer plus prohibited-claim case; the latter must not be repaired by disclaimer injection alone. |
| STRIP_SEGMENT | Defects are isolated to removable narrative segments and removal preserves required segment types, shape, and evidence closure. | Remove only offending segments and revalidate. Retain all deterministic claims, evidence links and identities. Exercise one removable prohibited segment and a defect in a required segment that cannot be removed safely. |
| REGENERATE | The trusted evidence is valid, local repair cannot yield a valid reading, and an authorized narration provider is available in the execution mode. | Allow a maximum of one regeneration using the same deterministic inputs and bounded rejection feedback. Revalidate the whole result. Exercise a successful retry and a rejected second candidate. Never enable external narration as a side effect of this approval. |
| SAFE_FALLBACK | Valid deterministic evidence exists but the candidate is still unusable, the single retry failed, or no authorized narrator is enabled. | Discard the candidate narrative and produce the bounded deterministic rendering, with required disclaimer and source references. Validate that fallback before returning it; failure leads to HARD_REJECT. Exercise disabled narration, provider failure, exhausted retry and no retained disallowed prose. |

If a zero-retry repair fails validation, continue to the bounded retry or fallback path. Do not loop through repairs or regenerate after the retry budget is exhausted. A provider timeout uses the same bounded fallback path. These decision priorities and the one-retry limit are proposed choices, not facts recovered from §51.

## Verification and release effect

Require positive and negative fixtures for every row, mixed-defect precedence, invariant comparison of deterministic evidence before and after recovery, and full Artifact 7 semantic-category and strength-boundary tests. Include the I13 negation and I15/I16 recovery cases with explicit provenance. Approval of the replacement permits implementation and testing. Audit closure still requires execution and evidence. The dictionary stays TEST_ONLY, protected-target rollback evidence remains pending, and the manifest transition and deployment each require their own approvals.

Decision requested from Navvin: **approve this proposed replacement as the §51 specification of record, or return specific rows for revision**. After approval, enter its immutable commit and approval in the specification changelog.
