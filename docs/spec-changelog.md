# Specification Changelog

This changelog records specification-governance changes required before Phase 1B Job 1 executable vector work. It does not record product naming decisions.

## Locked entries

1. **Artifact 1 replacement** — The original Artifact 1 is unavailable. `canonical-test-vectors-v0.1-reconstituted` (Artifact 1R) is adopted as the authoritative replacement specification for canonical vectors. It is a replacement specification, not a recovered copy.
2. **Four-tier provenance** — Canonical vector provenance is `RECOVERED | RECOVERED_IN_SUBSTANCE | DERIVED | UNRESOLVED`. Once reviewed and approved, provenance does not weaken a vector's normative authority.
3. **B08 canonical fixture** — B08 uses DOB `1999-09-09`, producing five occurrences of digit 9; provenance is `DERIVED`.
4. **Technical DOB year range** — Canonical consumer DOB input uses ordinary four-digit years `0001–9999`. Values outside that range reject with `DATE_OUTSIDE_TECHNICAL_RANGE`. This is an input-domain boundary, not a historical claim about proleptic Gregorian conventions.
5. **Validation violation enums clarified** — Canonical validation codes are owned by the Artifact 2 Tier 2 clarification and are the only codes fixtures may reference.
6. **A19 reconstructed fixture** — A19 uses DOB `1899-04-23` with reference date `2026-09-18`; the calendar date is valid but consumer eligibility rejects with `CONSUMER_AGE_EXCEEDED`.
7. **Timezone terminology retained** — Artifact 4 terms remain authoritative: `INVALID_TIMEZONE` and `MISSING_TIMEZONE`. Rejected alternatives are `INVALID_IANA_TIMEZONE` and `MISSING_READING_TIMEZONE`.
8. **C02/B07 duplicate DOB intentional** — Both use `2000-01-01`; C02 protects zero exclusion from the grid, while B07 protects the multiple-zero boundary. They remain separate vectors.
9. **B09/B10/B11 anchor DOB explicit** — Each uses DOB `1974-08-24`; runners must not rely on an implicit default fixture.
10. **A13 classification** — ISO-shaped input `2000-01-00` rejects as `INVALID_CALENDAR_DATE`, not `UNSUPPORTED_DATE_FORMAT`.
11. **Canonical inventory is 83** — `17 CONFORMANCE + 13 BOUNDARY + 21 ADVERSARIAL + 16 DICTIONARY + 16 INTERPRETATION_CONTRACT = 83`. The earlier total of 79 has no normative status.
12. **Original Artifact 1 rediscovery contingency** — If the original Artifact 1 resurfaces, it must be compared and audited against Artifact 1R. It does not automatically supersede Artifact 1R.
13. **R13 replaces Artifact 2 input enum** — The Tier 2 clarification replaces, rather than extends, the original `InputValidationViolation` enum. `EMPTY_INPUT` is retired/subsumed by `INCOMPLETE_DATE`; `UNSUPPORTED_FORMAT` is renamed `UNSUPPORTED_DATE_FORMAT`; `INVALID_YEAR`, `INVALID_MONTH`, and `INVALID_DAY` are retired/subsumed by `INVALID_CALENDAR_DATE` or `DATE_OUTSIDE_TECHNICAL_RANGE` according to structurally valid shape.
14. **A19 provenance precision** — A19 remains `RECOVERED_IN_SUBSTANCE`: the invariant (consumer age >120 rejection) survives; reconstructed field `dob = 1899-04-23` was explicitly reviewed and approved when Artifact 1R locked.
15. **Artifact 6 reconstitution (proposed, not locked)** — The full original `interpretation-dictionary-loader-spec-v0.1` and its dictionary data are unavailable. `docs/methodology/interpretation-dictionary-loader-spec-v0.1-reconstituted.md` records recovered requirements separately from new implementation choices. Its YAML corpus is `TEST_ONLY`; neither the schema choices nor reconstructed interpretations become authoritative until explicitly reviewed. D01–D16 retain their locked IDs and expected outcomes, while their new payloads are derived test fixtures.
16. **Artifact 6 Tier 3 governance** — Original unavailable; reconstitution authored at commit `944ca601735f76a66fb1a074eb1dfb799dd1704a`. Status `PROPOSED`; dictionary data `TEST_ONLY`. Promotion to authoritative requires review. If the original Artifact 6 is recovered, compare it against this reconstruction, audit every difference, and record the resolution here before changing normative status.
17. **19-vector Tier 3 payload reconstruction (proposed, 2026-09-19)** — Scope B11–B13 and I01–I16, identified by fixture audit `e0e24bb` and structured in Round 1 `5b64ba0`. B11/B12 UTC instants and B13 saved values are authored examples; the I payloads, candidate texts, expected claim outputs and claim statements are authored examples. The claim interface fields and `DESCRIPTIVE | INTERPRETIVE | REFLECTIVE` strength enum reflect the Artifact 7 §8 and Amendment 1 information supplied in the review conversation; exact original schema and fixture bodies remain unavailable here. Status `PROPOSED`, inputs `TEST_ONLY`, `review_required: true` for every I payload. Passing tests establish conformance to the proposal, not recovery of the original contract. Narrator and output validator outcomes remain unexecuted. Compare any rediscovered original fixtures and schema field by field, record differences and their resolution in this changelog, and obtain explicit review before promotion. Artifact 6R production loading remains independently blocked.
18. **Job 12 deterministic narrator (proposed, 2026-09-19)** — Narrative segments are authored as `segment_id`, `text`, `claim_refs`, `themes`, and declared `strength`. Every substantive segment cites its input claim and reproduces its bounded statement. This rendering shape is a test-only implementation choice pending comparison with the original Artifact 7 segment schema. The candidate texts intended to test rejection remain validator inputs and are never generated by the narrator. No output-validation or recovery-matrix behavior is claimed.
19. **Job 13 partial structural validator (proposed, 2026-09-19)** — Structured validation and direct recovery tests are implemented, and I05 calculation isolation is executable. The I-family free-text semantic outcomes remain unimplemented because the repository has no reviewed semantic classifier or independently classified candidate segments. I15/I16 lack concrete recovery attempts. This is not a promotion of the 19-vector Tier 3 corpus; canonical validation-output attributions remain pending. See `docs/job13-output-validator-status.md`.
20. **Output validator semantic boundary and recovery fixtures (Tier 3 proposal, 2026-09-19)** — `docs/output-validator-semantic-boundary.md` defines a proposed classification gate, per-segment evidence contract, uncertainty outcome, eight contrast pairs, six-summary field reconciliation, and `GENERAL_LOSHU_V1` disclaimer. `vectors/fixtures/interpretation/recovery/I15.json` and `I16.json` contain authored first and second attempts and expected classifications. Status `PROPOSED / TEST_ONLY`; every new expected classification is manually authored, not a classifier result; `review_required: true`. A future rediscovered Artifact 7 must be compared field by field, with differences resolved and recorded here before promotion. The proposed 0.90 confidence and 0.15 margin require calibration and cannot be represented as achieved. The existing validator does not implement this boundary; all 16 I-family `VALIDATION_OUTPUT` attributions and the 67/83 vector count remain unchanged.
21. **Constrained classifier checkpoint (proposed, 2026-09-19)** — A test-only clause parser now consumes the machine-readable proposed policy and emits executed prediction/negation evidence with `confidence: null` and final `UNCERTAIN` status. I13's negated phrase and an affirmative counterpart receive distinct raw readings, but I13's canonical `VALIDATION_OUTPUT` assertion remains pending because a calibrated semantic decision has not been demonstrated. I15/I16 concrete attempts execute through the proposed recovery wrapper and preserve claims; their semantic categories also remain uncertain. The six summary field names were reconciled in code. The twelve authored evaluation examples are not independent holdout data and cannot calibrate the proposed 0.90/0.15 thresholds. Promotion requires: calibration on an independent labeled set; per-record category and span review; I13 negation demonstration with calibrated decisions; I15/I16 semantic recovery verification; disclaimer injection/revalidation; review of all eight categories and summary semantics. Artifact 6R and the Tier 3 corpus remain test-only. Behavior stays 67/83.
22. **Eight-category contrast checkpoint (proposed, 2026-09-19)** — The test-only parser handles narrow positive/negative clause shapes for the seven additional prohibited categories. Fourteen authored contrast examples exercise them; they are not independent evaluation, calibration, or evidence of general-language performance. `UNCERTAIN` remains fail-closed and triggers regeneration then validated fallback. All canonical I-family `VALIDATION_OUTPUT` assertions remain pending, and behavior remains 67/83. The GitHub remote URL has been configured locally, but no push occurred because local and remote histories are independent and CLI authentication is unavailable.

## Canonical validation enums after R13

```ts
type InputValidationViolation =
  | "AMBIGUOUS_DATE"
  | "INVALID_CALENDAR_DATE"
  | "UNSUPPORTED_DATE_FORMAT"
  | "INCOMPLETE_DATE"
  | "DATE_OUTSIDE_TECHNICAL_RANGE";

type TemporalValidationViolation =
  | "INVALID_TIMEZONE"
  | "MISSING_TIMEZONE";

type ConsumerEligibilityViolation =
  | "FUTURE_DOB"
  | "CONSUMER_AGE_EXCEEDED";
```

Calculation/input failures remain `EXPECTED_REJECTION | ENGINE_INVARIANT_FAILURE`. Dictionary/output rejection remains `HARD_REJECT`; these concepts are never aliased.
