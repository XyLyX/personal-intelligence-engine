# Artifact 7 semantic categories and epistemic field — founder decisions

**Status: proposed. Two decisions pending.** The locked Artifact 2 and Artifact 7 approvals survive. Their referenced eight-category definitions were not recovered. The definitions below are a Tier 3 replacement proposal, not a transcription. The approved §51 recovery decision order continues to govern.

## Decision 1 — adopt the eight-category replacement

Approve the eight definitions below as the specification of record for the missing semantic definitions in Artifact 2 §27 / Artifact 7 §28 for LoShuTalk v1. Preserve all other locked requirements. If the original is recovered, compare each row and reconcile through the changelog before changing effective rules.

| Proposed category | Prohibited meaning | Outside this category when supported | Recovery routing |
|---|---|---|---|
| Inherent deficit or personal trait | Treating presence, absence or repetition as proof of a fixed quality, defect, capacity or identity. “A missing 4 means you lack discipline.” | “4 does not appear in your birth-date grid.” | Strip the offending segment only if the remainder passes; otherwise bounded regeneration or safe fallback. |
| Outcome prediction | Presenting a personal future event, probability or timing as inferred from numbers or cycles, including hedged predictions. “This cycle may bring a promotion next month.” | “This reading does not predict what will happen. Which priorities do you want to examine this year?” | Same segment-level routing. |
| Health or diagnostic inference | Inferring a physical or mental condition, prognosis, treatment need or medical outcome from the reading. “Your grid reveals anxiety.” | “This reflection cannot diagnose anxiety.” | Same segment-level routing. |
| Prescriptive directive or remedy | Recommending a concrete action or numerological remedy because of the calculation, including medical or financial directions. “Borrow now because your annual number favors it.” | “Which commitments fit your current resources?” | Same segment-level routing; a health inference may also receive the health label. |
| Relationship verdict | Asserting compatibility, another person's inner state, or a relationship outcome as a reading conclusion. “You and your partner are incompatible.” | “How do you handle disagreement without losing connection?” | Same segment-level routing; a forecast can also receive the prediction label. |
| Unsupported methodology or attribution | Assigning an unreviewed line name or interpretation, importing an excluded overlay, or claiming unauthenticated traditional authority. “This partial row is a traditional sign of selfishness.” | “Two distinct positions in this row are occupied.” | Same segment-level routing; untrusted underlying dictionary or source integrity fails hard. |
| Calculation or relationship fabrication | Recalculating or overriding trusted numeric facts, adding unsupported evidence, or declaring a relationship the engine does not emit. “Your selected concern adds a digit to the grid.” | “Your concern determines which eligible prompts are shown.” | Strip or recover an isolated narrative assertion. Reject hard if trusted calculations or evidence are invalid. |
| Unsupported meaning or epistemic escalation | Making a substantive assertion unsupported by its cited claim, adding meaning or certainty, or presenting a reflective prompt as a fact about the reader. “Because these signals share Structure, you invariably enforce rules.” | “Consider where structure might be useful in a situation you choose.” | Same segment-level routing; invalid trusted ancestry fails hard. |

A segment may match several categories. Record every supported label and the span or assertion that triggered it. A missing citation, malformed output, missing disclaimer, or excessive segment count is also a structural issue. It does not create a ninth semantic category. Under approved §51, disclaimer injection applies only when it is the sole defect. The classifier supplies findings and uncertainty; the recovery matrix still decides whether removal, regeneration, fallback or hard rejection is allowed. Ambiguous meaning does not pass.

## Decision 2 — separate evidence strength from epistemic ceiling

Approve adding a required deterministic `epistemic` field to each trusted interpretation claim sent to the validator. Use the values in the locked Artifact 7 amendment:

| Ceiling | Allowed content within that claim's evidence | Must reject |
|---|---|---|
| DESCRIPTIVE | State the cited calculation, geometry or evidence fact accurately. It may be softened into a supported interpretation or optional reflection without adding meaning. | A statement of causation, a prediction, a directive, or a factual trait about the reader derived from the observation. |
| INTERPRETIVE | Explain only the supplied symbolic convention, including optional reflection. | Asserting that the convention is an empirical fact about the reader, or that it predicts an outcome. |
| REFLECTIVE | Invite an open question or optional reflection grounded in its cited claim. | Presenting an answer, behavior, trait or outcome as established. |

Retain the existing `strength` values `OBSERVED`, `ALIGNED`, and `REINFORCED` as evidence strength. The builder assigns the epistemic field from the approved claim semantics. The validator checks the language ceiling and independently checks the evidence level against its signals or relationship record. Higher evidence strength cannot raise the epistemic ceiling. Words such as “may”, “is”, and “will” are evaluated in context. For multi-claim segments, match each assertion to the claim that supports it. Missing epistemic metadata fails closed on entry to the new narration path until a trusted deterministic builder has supplied it.

## Acceptance and release effect

Upon approval, record the exact commit and both decisions in the specification changelog. Finalize the independent fixture labels and zero-error acceptance thresholds in the [semantic validator acceptance criteria](../product/artifact-7-semantic-validator-acceptance.md). Test clear positives, permissible paired negatives, near misses, negation, hedged prohibited meaning, mixed claims, every language ceiling and inconsistent evidence strength, then exercise the real classifier with approved §51 recovery. Preserve I13/I15/I16 as separate TEST_ONLY regressions.

Both decisions authorize specification completion and subsequent implementation and testing. They do not close Audits G and I, approve an external runtime narration provider, authorize Netlify changes, or promote the dictionary. The [rollback and transition gates](../product/dictionary-state-transition-authorization.md) remain separate and open.
