# Production dictionary decisions and verdict template

**Status: both decisions approved by Navvin on December 5, 2026 under D01-C.** Dictionary acceptance and deployment decisions remain pending.

## Decision 1 — internal provenance for nine digit mappings

**Approved provenance amendment.** For LoShuTalk's nine `loshu-v1` digit-to-theme mappings, accept pinned internal editorial evidence in place of a published source attribution where the mapping is explicitly classified as an original LoShuTalk convention. Each mapping review must cite the exact internal framework version, commit, source locator, editorial rationale and usage limits. Explain differences from any traditional attribution actually discussed, and mark unauthenticated comparisons as unverified and excluded. The mappings are optional prompts for reflection. They confer no trait, deficit, diagnosis, empirical meaning or forecast. Geometry remains a calculation. This amendment would authorize a provenance standard for independent review and does not approve any dictionary version.

**If declined.** Continue under the published-source requirement. Record unsupported digits as blockers. No fixture promotion or silent substitution.

## Decision 2 — four-concern first beta

**Approved scope.** Offer Relationships, Career and business, Life direction, and Personal growth. Omit Family and harmony and Money and resources from selectable onboarding options, with a brief visible note that support for those two concerns is in development. Reject unsupported concern requests explicitly at the beta endpoint. Preserve the six-concern capability of the engine and keep the deferred concerns out of the public beta until they have reviewed guidance. Measure completion and relevance on the four offered concerns and disclose the scope when interpreting beta results.

BETA-02 now follows this approved scope. The beta report must state prominently that completion and relevance were measured on four of six concerns, the two deferred concerns are unrepresented, and no inference about them should be drawn. Keep all nine digit mappings. Use 12 synthetic profiles × four enabled concerns (48 positive-scope scenarios) plus 12 × two deferred concerns (24 rejection or exclusion scenarios). Retain the existing six-concern regression suite. The existing six-concern beta plan stays operative if the amendment is declined.

## Digits 6 and 8 cross-check

| Digit | Current D01 fixture themes | Held prompt basis | Disposition |
|---|---|---|---|
| 6 | RESPONSIBILITY, RELATIONSHIP, HARMONY | K006 revision 9 has the same ordered themes. | Consistent as an internal mapping candidate. No reliance on quarantined Johari/Phillips comparisons. K006 remains held for separate provenance resolution and reassessment. |
| 8 | RESOURCE, STRUCTURE | K008 revision 9 has the same ordered themes. | Consistent as an internal mapping candidate. Independence remains an unresolved comparison in the prompt's research record. Do not import it into the dictionary. K008 remains held for separate editorial resolution and reassessment. |

This cross-check compares the existing test fixture with the held prompt records. The independent reviewer must repeat it against the final dictionary version and its pinned internal source records.

## Dictionary-level verdict template

| Field | Required record |
|---|---|
| Candidate identity | Dictionary version, semantic SHA-256, methodology, immutable Git commit, source registry identity and eligible catalogue manifest hash. |
| Authorized scope | Founder provenance policy decision and enabled/deferred beta concerns. |
| Coverage | Per-digit mapping result, geometry coverage, per-concern sample counts, contextual and no-guidance counts, and out-of-scope rejections. |
| Provenance | Nine mapping-level dispositions, each with exact source locator, rationale, classification, traditional-attribution exclusions, and source-registry links. |
| Contradiction register | Open and closed items with scope, owner, evidence and effect on eligibility. Check all nine mappings and prompts eligible under the approved beta catalogue and route. List held prompts as outside the release path. Confirm zero unresolved contradictions in the selected set. |
| Composition and conformance | Exact candidate test run IDs and sample outputs, scope and duplicate checks, trace closure, semantic findings, and outstanding release-audit gates. |
| Independent decision | APPROVED, CONDITIONAL, REJECTED or BLOCKED. For each open condition include an owner and the evidence needed. Record provider/reviewer ID, model if applicable, date and raw response. State the exact candidate hash and evidence files reviewed, and explicitly list what was outside scope. |
| Founder dictionary decision | Pending, accepted or held, signed against this exact version/hash and the independent decision. This approves the dictionary as an editorial artefact. |
| Release disposition | HOLD or eligible for final release approval. Record the independent release checklist, production configuration, remaining checks and founder deployment decision separately. |

The author supplies and signs the evidence. The independent reviewer signs the dictionary verdict for the pinned version/hash. The founder decides dictionary acceptance and separately authorizes publication after all release gates pass.

[Acceptance criteria](production-dictionary-review-acceptance.md) · [Approved beta plan](Beta.md) · [Test dictionary](../../vectors/fixtures/dictionary/D01.yaml) · [V15 held prompt records](../../knowledge/interpretations/consolidated.v15.remediation-review.json)
