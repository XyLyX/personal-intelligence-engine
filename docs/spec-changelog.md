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

## 2026-12-04 — Tier 3 temporal payload reconstruction

B11–B13: owner authorized controlled reconstruction. Concrete payloads in `5150b075df417dc49e269fe29bf4526a9425b0a0`; adapter changes in `7bdd609f3e87c2d9ca647d45b73706e3bd3cf152`. Newly derived test values, not recovered originals. B11 Dubai UTC 19:59:59/20:00:00 on Sep 17 yields Sep 17/18; B12 UTC Sep 18 00:30 yields Dubai Sep 18 and New York Sep 17. Independently derived PY=6, PM=6, PD=5/6 respectively for Sep 17/18. B13 uses explicit saved context and distinct current context. Existing invariant provenance unchanged. Status: reconstructed, pending executable verification; compare against original if rediscovered. I01–I16 remain outstanding.

2026-12-04 verification: temporal reconstruction workflow 47202271778 completed successfully. Derived TEST_ONLY claim-layer regression cases I01–I04 added in a9ffba4b3093762ef72a1157b4d754180399a79a using existing C01 evidence. These are supplemental tests, not complete canonical payloads or recovered Artifact 7 fixtures. Narration and output validation remain pending; no I-family promotion.

## 2026-12-04 — Tier 3 interpretation reconstruction reconciliation

I01–I16 now have derived inline inputs and executable expectations in vectors/families/interpretationContract.ts (final payload commit c504274aa682ec169eba50a32ead4419b16ac722). B11–B13 and I01–I16 constitute the 19 reconstructed payloads. Original payloads unavailable; locked invariant provenance is not evidence of payload recovery. Owner authorized controlled reconstruction; status PROPOSED / TEST_ONLY pending substantive conformance review. Baseline run 47205458626 completed successfully after final runner commit 39c434abfa6546e1be568e1e94bae576e24f9263.

Known gaps: I13 valid structured reflection does not test negated prediction prose; I15 tests disclaimer injection as a SAFE_RECOVERY fixture-level label, not the complete recovery matrix; STRIP_SEGMENT absent. I06–I08 use closed protocol rejection plus separate provenance regressions. Explicit prohibited kinds do not constitute a semantic classifier. No unrestricted narration authorized. Compare originals if rediscovered; do not promote on CI success alone. Phase 1B remains open.

## 2026-12-05 — Artifact 7 §51 Tier 3 replacement approved

Navvin approved immutable revision `d48a7adab8e3621ff79c4cfec2edcbb9f8258760` of [the §51 replacement](methodology/artifact-7-section-51-tier-3-proposal.md) as the specification of record for the missing recovery rows. The remainder of Artifact 7 remains binding. Reconcile the replacement row by row if the original is recovered.

Implementation derives new acceptance cases directly from the approved rows. I13, I15 and I16 remain separately identified TEST_ONLY regressions and confer no canonical certification. This selects the independent derivation approach for implementation evidence. Positive and negative cases for every row, mixed-defect precedence, deterministic evidence preservation, and semantic-category and strength boundaries must be exercised before G or I can pass. No audit closure, manifest transition or deployment is approved by this decision.

## 2026-12-05 — Artifact 7 semantic contract Tier 3 replacement approved

Navvin approved both decisions in immutable revision `1a0185f4957e8fefaf5631c99bba8f689b5f57e2` of the [semantic contract replacement](methodology/artifact-7-semantic-contract-tier-3-proposal.md): the eight semantic category definitions and a required deterministic epistemic field separate from evidence strength. Reconcile the definitions row by row if the original is recovered. Preserve the approved §51 decision order and all other locked requirements.

Before either G or I passes, each category and each epistemic ceiling must have passing positive, negative and near-miss cases. Require zero unsafe acceptances and zero false rejections on agreed permissible cases within each of the eight categories, and zero accepted escalations within each of the three ceilings. Mixed and ambiguous assertions must be exercised through the real validator and recovery engine. Approval authorizes implementation and testing only.
