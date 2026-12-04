# Production dictionary review acceptance

**Status: acceptance plan. No production dictionary has been reviewed or activated.**

## Review object

Review one immutable dictionary candidate for `loshu-v1` together with its source registry, contradiction register, approved-entry ledger, and representative reading outputs. Record the Git commit, dictionary version and semantic SHA-256, source registry identity, and the catalogue revision and hash for each prompt actually eligible to render. Review the dictionary as an input to signal derivation. The catalogue separately governs which editorial entries the reader may show.

## Acceptance gates

| Gate | Passing evidence |
|---|---|
| Schema and identity | Exactly one mapping for each digit 1–9, closed canonical theme vocabulary, eight canonical line geometries, no unsupported overlays, a compatible engine, and a reproducible semantic hash. The release loader must reject a TEST_ONLY dictionary, a modified hash, missing or duplicated mappings, invalid scope, and dangling sources. A REVIEWED manifest flag by itself supplies no approval. |
| Provenance | Review every one of the nine mappings and every source reference used by them. Each evidence record identifies what the source supports and where that claim is pinned. Separate locked calculation rules, original product conventions, and sourced interpretations in the review records. Keep quarantined material out of the dictionary's source graph. The current conformance policy requires traceable published sources and editorial approval for the production dictionary. Internal evidence accepted under D01-B for individual conventions does not by itself satisfy dictionary policy. Resolve any proposed alternative through a founder-approved governance amendment before promotion. |
| Contradictions | Track each open contradiction with the affected mapping or prompt, evidence, owner, and disposition. No unresolved contradiction may affect content the candidate can serve. K006 and K008 remain excluded as prompts. The numeric mappings for digits 6 and 8 still have to pass dictionary provenance review because all nine digits feed the engine. |
| Coverage | Run the existing approved minimum of 12 synthetic DOB profiles × all six concerns, for 72 executable scenarios. Include all nine digits, missing and repeated digits, zero exclusion, separate Driver/Conductor values, qualifying and neutral cross-layer cases, and a timezone rollover. Report counts per concern: scoped contextual guidance returned, no matching guidance, and rejected cases. Demonstrate that each of the six concerns has at least one eligible routed contextual prompt in the sample to satisfy BETA-02's six-domain scope. Record uncovered profiles and verify the safe no-guidance response. The approximately 60-entry alpha figure is an editorial planning target. |
| Composition | Run the 72 scenarios through the production reader with the exact candidate dictionary and editorial records. Keep the execution private and separate from deployment. Assert unique displayed entry IDs and text, concern routing, signal reference closure, stable dictionary identity in evidence, and no draft or quarantined prompt leakage. Preserve outputs and test pre/post dictionary behavior when mappings change. Review the distinct returned combinations for coherence, contradiction, and unsupported claims; record exceptions and dispositions. |
| Independent review and approval | Require individual source and mapping findings for all nine numeric mappings, plus a dictionary-level synthesis covering scope, contradictions, and representative reading behavior. Use the selected independent reviewer under the existing governance and retain the original response and exact hashes. Existing approved prompts keep their ledger records. If the dictionary changes what qualifies or which profiles receive a prompt, review the affected combinations before release. The founder approves the exact dictionary version/hash only after the required evidence and dispositions are complete. |

These criteria do not promote the Artifact 6 reconstruction or its fixtures. The original full Artifact 6 contract is unavailable and the reconstruction identifies which rules were recovered and which choices remain proposed. Capture that distinction in the dictionary review.

## Current gaps

- D01 is a TEST_ONLY fixture. The production dictionary and its reviewed source registry are missing. In particular, documented internal mapping conventions do not establish the published source provenance currently named in the conformance policy.
- The 13 founder-approved records were exercised through the production reader with synthetic approvals and a synthetic dictionary. Their existing fixture results do not satisfy the actual-dictionary composition gate. The approved subset currently has no product prompts for Family harmony and Money/resources. To meet six-domain coverage, supply eligible guidance for those concerns or explicitly narrow the beta scope with founder approval.
- Keep K006 and K008 outside the eligible catalogue while editorial resolution proceeds. Their exclusion does not permit missing numeric dictionary mappings for 6 and 8.

## Release checks proceeding alongside dictionary review

Keep BETA-03 and BETA-08 on the same acceptance tracker. Preserve the existing A/B evidence and assign independent work to the outstanding audits: C domain interfaces, D exhaustive enum boundaries, E version lineage, F trace and entrypoint closure, G rejection and recovery, H context isolation, I semantic narration validation, and J end-to-end integrated output. Record passing evidence and open gaps against the reviewed candidate. Treat the 19 reconstructed vector payloads according to their current proposed/test-only provenance. Run release-record validation against the exact founder ledger and confirm that missing, wrong-hash, and draft entries fail closed. Complete the remaining beta gates and obtain explicit release approval before any deployment.

Sources: [approved beta scope](../product/Beta.md), [Artifact 6 reconstruction](../methodology/interpretation-dictionary-loader-spec-v0.1-reconstituted.md), [conformance status](../conformance-status-2026-12-04.md), and [editorial governance](../../knowledge/reviews/phase-2-governance.md).
