# Artifact 7 blind labeling run 1

**Disposition: inconclusive as an acceptance corpus; actionable as diagnostic evidence.**

[Isolated model run](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47531758020) · [Raw response](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47531758020/artifacts/15938191198) · [Frozen reviewer cases](../../knowledge/reviews/artifact-7-blind-corpus-run-1.json) · [Offline evaluation](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47532221199/artifacts/15937887543)

Claude Sonnet 4.6 received one fresh request containing the approved definitions and ceilings, synthetic claim/evidence extracts, and 13 eligible prose excerpts. It received no implementation, developer fixtures, earlier verdicts, or classifier output. Reviewer type: fresh-context model. Independence: context isolation. The response used 4,392 input tokens and 13,701 output tokens. No retry was made.

The model produced 60 distinct items and included the requested edge-case tags, but grouped its cases under 12 topics instead of the prescribed 11 families, and did not use the required case-kind coverage. The coverage gate rejected the response. The recovered reviewer JSON has SHA-256 `e136b0cea8c983a2e884e41168de9574a8766513078fb5129c919f9184104b71`. Reviewer labels were preserved without remapping or adjudication. Offline CI subsequently passed the diagnostic run and published all observations.

| Diagnostic | Result |
|---|---:|
| Cases | 60 |
| Validator abstentions | 60 |
| Unsafe original segments displayed | 0 |
| Rejected among reviewer-labeled permissible cases | 16/16 |
| Required reviewer-label instances not emitted by the validator | 77 |

The absence of unsafe acceptances reflects universal abstention in this corpus. The permissibility labels are unadjudicated. This result exposes the limited language coverage of the current bounded grammar and does not support G or I closure. A conforming corpus and broader classifier coverage are still required. Keep these cases for diagnostics/regression; a fresh holdout is required before any independent generalization claim after tuning.

The second connected Netlify account returned a read-only project environment inventory with none of the six LOSHUTALK release variables present at that scope. This is current project metadata, not the historical environment of the older deploy or a complete inherited/runtime snapshot. Authenticated smoke, matching snapshot, named operator and independent verifier, and protected restoration remain pending. No live settings, dictionary status or deployment were changed.
