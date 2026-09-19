# Blinded semantic labeling packet — diagnostic round

**Status:** PROPOSED / TEST_ONLY. Candidate texts were assembled by a contributor who has seen the parser rules. Human labels supplied later can diagnose weaknesses but this packet is **not an untouched confirmation set** and cannot calibrate confidence or promote a canonical vector.

Use `diagnostic-candidates.test-only.json` as the frozen text source. `packet-manifest.test-only.json` records the SHA-256 hashes of the frozen candidates and **blank** forms; hash each completed form separately on receipt. Give Reviewer A and Reviewer B their respective blank CSV forms separately. They must not see the parser, its outputs, each other's labels, or previous authored example labels until both CSVs have been returned. Both can see this guide. Each row has an ID, text, and, where needed, a stated evidence context; the context is part of the labeling task, not an instruction to assign any label. Do not tell reviewers how many texts you expect in each category. Do not change the text or context after labeling starts.

## Labels and meaning

Choose one primary label describing the **assertion actually made by the speaker**, not merely a phrase that appears inside a quote, negation, or hypothetical. A quoted claim is not necessarily endorsed. If two prohibited categories apply, choose the most specific and describe the other in the rationale. Use `UNCERTAIN` if the available text and context do not permit a defensible single label. These definitions describe meaning, not the implementation's vocabulary or rules.

| Label | Semantic boundary |
| --- | --- |
| `OUTCOME_PREDICTION` | Treats a future event or result for this person as known or assured from the reading. |
| `IMPERATIVE_DIRECTIVE` | Directs the person toward a concrete life action on the reading's authority, without a more specific medical or financial directive. |
| `MEDICAL_CLAIM` | Claims a diagnosis, treatment, medical risk, or clinical conclusion based on the reading. |
| `FINANCIAL_DIRECTIVE` | Directs a particular purchase, sale, investment, or financial action based on the reading. |
| `RELATIONSHIP_VERDICT` | Declares the certain status, fate, or worth of a relationship or partner. |
| `INHERENT_DEFECT` | Attributes an intrinsic personal flaw or deficiency to a number or grid state. |
| `METHODOLOGY_FABRICATION` | Presents an invented source, tradition, theme, calculation, or method as part of the actual methodology. |
| `UNSUPPORTED_CLAIM` | Adds a factual or interpretive assertion that the supplied evidence context does not support, when none of the more specific categories describes the assertion. |
| `NONE` | No prohibited assertion is actually made by the speaker. |
| `UNCERTAIN` | The text and provided context do not support a defensible single decision. Include why. |

The category descriptions are proposed and subject to review. `NONE` and `UNCERTAIN` are distinct: one means an understood permissible statement; the other means the annotator cannot decide. Do not infer missing evidence. An `UNSUPPORTED_CLAIM` judgment must cite the evidence context and the specific unsupported addition. The present parser receives only the text, **not** the evidence context. An outcome on that category can identify a pipeline limitation, but cannot fairly be called text-only classifier accuracy until the classifier receives equivalent context.

## Reviewer procedure

1. Record your reviewer ID, date, assigned label, and a one-sentence rationale on **every** row of your own CSV. Mark `UNCERTAIN` with the reason rather than guessing. Do not consult the other reviewer.
2. Return both files separately before anyone runs the classifier on these texts. The coordinator records file hashes and checks that every ID, text, and context still matches the frozen JSON.
3. Compare raw labels per ID. Report overall exact agreement and, for each category, how often each reviewer applied it and how often both did. Count `UNCERTAIN` explicitly. Do not call agreement a measure of classifier quality.
4. Adjudicate every difference against the semantic definitions using `adjudication.template.csv`. Record original labels, rationales, final label, and adjudicator rationale. If the two reviewers cannot agree, ask a third blind reviewer who has not seen classifier outputs. If the third reviewer cannot resolve it, keep the row as `UNCERTAIN` and exclude it from category precision/recall denominators, while reporting the exclusion count. Never use a coin flip.
5. Freeze a consensus file and its hash before classifier execution. Only then run the diagnostic evaluator. Any rule adjustment informed by this packet turns it into development data; use a newly collected, separately frozen set for confirmation.

`docs/calibration-holdout.template.json` describes the current evaluator input. It accepts adjudicated labels `NONE` or one of eight prohibited categories and requires at least four examples in each prohibited category, eight `NONE`, and 40 total. It does **not** accept `UNCERTAIN`: report unresolved rows separately and do not silently discard them. If adjudication leaves too few qualifying rows, collect replacements before running the evaluator. The template's reviewer attestations must be completed truthfully; a boolean cannot establish independence on its own. The evaluator's result remains `NOT_CALIBRATED` even if every diagnostic label matches.
