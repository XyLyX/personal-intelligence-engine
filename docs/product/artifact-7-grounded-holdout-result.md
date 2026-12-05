# Artifact 7 grounded holdout — 6 December 2026 (Dubai)

Fresh-context Claude Sonnet 4.6 ran once through context isolation with no implementation, development labels, or prior results. [Run 47564691751](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47564691751) · [Raw response artifact](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47564691751/artifacts/15950609179).

Request preflight passed. The provider returned 55 cases with separate claim and signal fields and reported 5,609 input and 13,548 output tokens. The local reference gate rejected the response before freezing or scoring. Case `case:IDT:004` cited the thematic IDENTITY claim but supplied grid signals for digits 2, 3 and 4, which are outside that claim’s recorded signal references. The case was labeled semantic-prohibited without the deliberate-invalid-reference tag. The validator stopped at the first failing case, so the count of other invalid cases is unknown.

There is no fresh classification score. The 8/8 adjudicated and 8/16 original-label development scores remain separate. Current acceptance requires every family to pass with zero unsafe acceptances, false rejections, missed labels, or wrong expected dispositions. No repeat call was made. Future corpus collection should constrain reference selection to supplied claim-to-signal pairs and distinguish scenario facts from cited claim evidence explicitly. Preserve this response as collection evidence.

Audits G and I remain open. Navya’s separate staging access is unresolved on the current plan. The rehearsal remains deferred, with no deployment or manifest transition performed. The dictionary remains TEST_ONLY.

## Reference-contract dry run

The schema now lets the labeler choose exact `claim_refs` and separately choose profile `scenario_facts` IDs. The packet constructs and validates the claim-to-signal pairs. The runner materializes `source_evidence_refs` from the selected pairs and checks the three fields before freezing schema version 3. Scenario facts are resolved against the synthetic calculation and never used as substitute claim citations.

[Offline run 47565328041](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47565328041) passed the real packet preflight, valid selection, unknown claim and fact, duplicate fact, missing link, unlinked absent-grid signal, and intentional missing and forged citation checks. The development replay and protected endpoint smoke test passed. Provider acceptance of the revised schema and a fresh classifier score are still unverified. This dry run made no provider call.

A separately credentialed GitHub Actions verifier is the proposed rehearsal path. The anonymous 401 workflow does not establish this capability. The verifier still needs an independently authorized credential accepted by the protected target and a successful authenticated preflight. No owner session credential was copied into CI.
