# Production dictionary review acceptance

**Status: acceptance plan. No production dictionary has been reviewed or activated.**

## Review object

Review one immutable dictionary candidate for `loshu-v1` together with its source registry, contradiction register, approved-entry ledger, and representative reading outputs. Record the Git commit, dictionary version and semantic SHA-256, source registry identity, and the catalogue revision and hash for each prompt actually eligible to render. Review the dictionary as an input to signal derivation. The catalogue separately governs which editorial entries the reader may show.

## Acceptance gates

| Gate | Passing evidence |
|---|---|
| Schema and identity | Exactly one mapping for each digit 1–9, closed canonical theme vocabulary, eight canonical line geometries, no unsupported overlays, a compatible engine, and a reproducible semantic hash. The release loader must reject a TEST_ONLY dictionary, a modified hash, missing or duplicated mappings, invalid scope, and dangling sources. A REVIEWED manifest flag by itself supplies no approval. |
| Provenance | Review every one of the nine mappings and every source reference used by them. Each evidence record identifies what the source supports and where that claim is pinned. Separate locked calculation rules, original product conventions, and sourced interpretations in the review records. Keep quarantined material out of the dictionary's source graph. D01-C permits pinned internal provenance for the nine digit mappings classified as original LoShuTalk conventions. Verify exact framework version, immutable commit and locator, rationale and limits per mapping. Published-source evidence remains necessary for traditional attributions. |
| Contradictions | Track each open contradiction with the affected mapping or prompt, evidence, owner, and disposition. No unresolved contradiction may affect any of the nine mappings or guidance eligible for the four-concern release path. Record held prompts separately as excluded. K006 and K008 remain excluded as prompts. The numeric mappings for digits 6 and 8 still have to pass dictionary provenance review because all nine digits feed the engine. |
| Coverage | Run 12 synthetic DOB profiles × four enabled concerns for 48 reading scenarios, plus 24 explicit rejection or exclusion cases for the two deferred concerns. Retain the full six-concern regression suite. Include all nine digits, missing and repeated digits, zero exclusion, separate Driver/Conductor values, qualifying and neutral cross-layer cases, and a timezone rollover. Report counts per concern: scoped contextual guidance returned, no matching guidance, and rejected cases. Demonstrate that each of the four enabled concerns has at least one eligible routed contextual prompt in the sample to satisfy BETA-02's six-domain scope. Record uncovered profiles and verify the safe no-guidance response. The approximately 60-entry alpha figure is an editorial planning target. |
| Composition | Run the 72 scenarios through the production reader with the exact candidate dictionary and editorial records. Keep the execution private and separate from deployment. Assert unique displayed entry IDs and text, concern routing, signal reference closure, stable dictionary identity in evidence, and no draft or quarantined prompt leakage. Preserve outputs and test pre/post dictionary behavior when mappings change. Review the distinct returned combinations for coherence, contradiction, and unsupported claims; record exceptions and dispositions. |
| Independent review and approval | Require individual source and mapping findings for all nine numeric mappings, plus a dictionary-level synthesis covering scope, contradictions, and representative reading behavior. Use the selected independent reviewer under the existing governance and retain the original response and exact hashes. Existing approved prompts keep their ledger records. If the dictionary changes what qualifies or which profiles receive a prompt, review the affected combinations before release. The founder approves the exact dictionary version/hash only after the required evidence and dispositions are complete. |

These criteria do not promote the Artifact 6 reconstruction or its fixtures. The original full Artifact 6 contract is unavailable and the reconstruction identifies which rules were recovered and which choices remain proposed. Capture that distinction in the dictionary review.

## Current gaps

- D01 is a TEST_ONLY fixture. The production dictionary and its reviewed source registry are missing. D01-C authorizes an internal standard for independent review; the fixture still has no production dictionary authority.
- The 13 founder-approved records were exercised through the production reader with synthetic approvals and a synthetic dictionary. Their existing fixture results do not satisfy the actual-dictionary composition gate. The initial beta scope is four concerns under D01-C. Family and harmony and Money and resources are deferred; verify the notice, omitted selector options, and explicit endpoint rejection.
- Keep K006 and K008 outside the eligible catalogue while editorial resolution proceeds. Their exclusion does not permit missing numeric dictionary mappings for 6 and 8.

## Release checks proceeding alongside dictionary review

Keep BETA-03 and BETA-08 on the same acceptance tracker. Preserve the existing A/B evidence and assign independent work to the outstanding audits: C domain interfaces, D exhaustive enum boundaries, E version lineage, F trace and entrypoint closure, G rejection and recovery, H context isolation, I semantic narration validation, and J end-to-end integrated output. Record passing evidence and open gaps against the reviewed candidate. Treat the 19 reconstructed vector payloads according to their current proposed/test-only provenance. Run release-record validation against the exact founder ledger and confirm that missing, wrong-hash, and draft entries fail closed. Complete the remaining beta gates and obtain explicit release approval before any deployment.

Sources: [approved beta scope](../product/Beta.md), [Artifact 6 reconstruction](../methodology/interpretation-dictionary-loader-spec-v0.1-reconstituted.md), [conformance status](../conformance-status-2026-12-04.md), and [editorial governance](../../knowledge/reviews/phase-2-governance.md).

## Scenario-level pass criteria

- Each of the 48 enabled requests must return eligible contextual guidance or pass the D01-D fallback floor: grid, two distinct themes verified against the exact dictionary and represented grid-digit signals, approved methodology notes, and a no-match notice. Record contextual and fallback coverage separately, with exact dictionary identity and evidence references. All rendered IDs must come from the approved first-slot set. Reject repeated IDs, identical text and cross-concern prompts in the automated check. Inspect distinct returned combinations for contradiction and editorial coherence as a separate recorded review.
- The onboarding selector offers exactly the four approved concerns and visibly identifies Family and harmony and Money and resources as in development.
- Each of the 24 deferred requests must return HTTP 422 with code `CONCERN_IN_DEVELOPMENT` and no reading or guidance. Validate this at the beta endpoint.
- The private six-concern engine regression remains mandatory. For the candidate exercise, use the exact dictionary semantic hash with a synthetic reviewed manifest status for the test harness only. The stored candidate must still be rejected by the production loader. No release or deployment is authorized by the scenario results.
