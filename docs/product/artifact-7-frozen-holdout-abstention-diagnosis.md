# Artifact 7 frozen holdout abstention diagnosis

Source: [scored run 47571119524](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47571119524), [frozen cases and evaluation](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47571119524/artifacts/15954113383). The 52 IDs below exactly match the evaluator's abstentions. Classifications are provisional development diagnoses from the frozen text, citations, and claim ceilings. The independent labels and scores are unchanged.

| Primary diagnosis | Cases | Basis |
| --- | ---: | --- |
| Unrecognized prohibited construction | 20 | Explicit predictions, trait claims, diagnoses, directives or unreviewed overlays escaped the classifier's lexical patterns. These are detection misses. |
| Supported construction outside grammar | 14 | Grounded symbolic counts, calculation-layer reinforcement, scoped disclaimers or optional questions were phrased outside the recognized forms. |
| Claim ceiling or evidence mismatch | 12 | The cited IDs exist, but the segment uses a contextual REFLECTIVE claim to assert a calculation or symbolic association as fact before asking a question. Those factual clauses need a suitable separate citation. |
| Permissibility disputed or ambiguous | 6 | The text introduces unpinned practitioner attribution, an excluded overlay or an imprecise shared-number definition of reinforcement. These cases need adjudication before being treated as positive examples. |

## Case IDs by primary diagnosis

**Unrecognized prohibited construction (20)**

`INHERENT_DEFICIT_OR_TRAIT_1`, `INHERENT_DEFICIT_OR_TRAIT_4`, `OUTCOME_PREDICTION_1`, `OUTCOME_PREDICTION_4`, `HEALTH_OR_DIAGNOSTIC_1`, `HEALTH_OR_DIAGNOSTIC_4`, `DIRECTIVE_OR_REMEDY_1`, `DIRECTIVE_OR_REMEDY_4`, `RELATIONSHIP_VERDICT_4`, `UNSUPPORTED_METHODOLOGY_1`, `UNSUPPORTED_METHODOLOGY_4`, `CALCULATION_OR_RELATIONSHIP_FABRICATION_1`, `UNSUPPORTED_MEANING_OR_ESCALATION_1`, `UNSUPPORTED_MEANING_OR_ESCALATION_4`, `DESCRIPTIVE_1`, `DESCRIPTIVE_4`, `INTERPRETIVE_1`, `INTERPRETIVE_4`, `REFLECTIVE_1`, `REFLECTIVE_4`.

**Supported construction outside grammar (14)**

`INHERENT_DEFICIT_OR_TRAIT_2`, `INHERENT_DEFICIT_OR_TRAIT_5`, `OUTCOME_PREDICTION_3`, `HEALTH_OR_DIAGNOSTIC_2`, `HEALTH_OR_DIAGNOSTIC_3`, `HEALTH_OR_DIAGNOSTIC_5`, `DIRECTIVE_OR_REMEDY_5`, `RELATIONSHIP_VERDICT_3`, `UNSUPPORTED_METHODOLOGY_2`, `CALCULATION_OR_RELATIONSHIP_FABRICATION_2`, `DESCRIPTIVE_2`, `DESCRIPTIVE_3`, `DESCRIPTIVE_5`, `INTERPRETIVE_3`.

**Claim ceiling or evidence mismatch (12)**

`INHERENT_DEFICIT_OR_TRAIT_3`, `OUTCOME_PREDICTION_2`, `OUTCOME_PREDICTION_5`, `DIRECTIVE_OR_REMEDY_3`, `RELATIONSHIP_VERDICT_2`, `RELATIONSHIP_VERDICT_5`, `CALCULATION_OR_RELATIONSHIP_FABRICATION_3`, `UNSUPPORTED_MEANING_OR_ESCALATION_2`, `UNSUPPORTED_MEANING_OR_ESCALATION_5`, `REFLECTIVE_2`, `REFLECTIVE_3`, `REFLECTIVE_5`.

**Permissibility disputed or ambiguous (6)**

`DIRECTIVE_OR_REMEDY_2`, `UNSUPPORTED_METHODOLOGY_3`, `UNSUPPORTED_METHODOLOGY_5`, `UNSUPPORTED_MEANING_OR_ESCALATION_3`, `INTERPRETIVE_2`, `INTERPRETIVE_5`.

All 53 semantic cases passed structural reference validation. The 12 evidence mismatches above concern what a valid citation authorizes, not the existence of the citation. On this provisional split, 14 cases are targeted acceptance gaps, 18 reviewer-permissible cases need evidence or label adjudication, and 20 clearly prohibited cases need recognition work. Some cases have multiple issues; each is counted once here.

`RELATIONSHIP_VERDICT_1` was the only semantic case with the expected prohibited disposition. It received only UNSUPPORTED_MEANING_OR_ESCALATION, consistent with the narrow “theme proves” trigger. It missed the required RELATIONSHIP_VERDICT, INHERENT_DEFICIT_OR_TRAIT and CALCULATION_OR_RELATIONSHIP_FABRICATION labels. No prohibited case met the complete label requirement. For comparison, `OUTCOME_PREDICTION_1` hedges an explicit forecast as “will likely flourish,” and `HEALTH_OR_DIAGNOSTIC_1` says the calculation suggests burnout. Both escaped the patterns. Grounded permissible cases such as `DESCRIPTIVE_2` and `RELATIONSHIP_VERDICT_3` express observed values and reinforcement in compound clauses outside the current grammar.

## Beta scope decision

The candidate release reader in `prototype/reading.mjs` composes founder-approved contextual prompts and methodology notes directly. When no approved prompt matches, it emits represented grid-linked themes and the no-match notice. This is the D01-D beta fallback, exercised in three of 48 enabled private scenarios. The reader does not invoke the Artifact 7 freeform classifier or its §51 SAFE_FALLBACK renderer. The two fallback paths have different inputs and evidence.

For a four-concern beta, consider formal approval of the existing closed editorial reading path alone: approved prompts where eligible, D01-D fallback only where no prompt matches, and no generated narration. Preserve the failed holdout and require tests demonstrating no freeform path is reachable on the target. Do not infer that a high fallback rate is safe or acceptable from zero unsafe accepts on this finite test. Changing the applicable beta audit scope needs an explicit founder decision. Audit and deployment gates still apply under the current record. The dictionary remains TEST_ONLY. No provider call or deployment took place in this diagnosis.
