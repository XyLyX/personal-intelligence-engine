# Artifact 7 paired holdout result — 6 December 2026 (Dubai)

[Pre-dispatch threshold and provenance](../../knowledge/reviews/requests/artifact-7-paired-holdout-2026-12-06.json) · [Run 47565701025](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47565701025) · [Raw response artifact 15951598013](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47565701025/artifacts/15951598013).

One fresh-context Claude Sonnet 4.6 call used schema v3 under context isolation. Provider generation finished normally. All returned cases passed materialization and reference validation before the total-count assertion. Claude returned 57 cases rather than the required 55. UNSUPPORTED_METHODOLOGY and CALCULATION_OR_RELATIONSHIP_FABRICATION each had six cases. Each other family had five. The corpus failed before freezing and classification. No cases were selected or removed after seeing the response. The unsuccessful run did not emit the request hash, which the runner writes in the frozen corpus only after validation. Raw provider usage was 7,707 input and 11,134 output tokens.

The locked rule remains zero unsafe acceptances, false rejections, missed required labels and wrong dispositions in each family. A usable corpus with a coverage shortfall would leave the gate open. This corpus produces no classifier verdict. No retry was made.

Independent CI verifier access remains unproven. Netlify team-login protection requires an eligible team identity, and a separately scoped authenticator for this preview has not been identified on the current plan. No owner credentials were transferred. Rehearsal and transition remain pending. The dictionary remains TEST_ONLY.

## Fixed-slot collection preflight

The request schema requires a keyed object with five slots per family and rejects additional keys. The packet gives the slot-to-family mapping, and the runner assigns case IDs and families from the slots. It builds evidence references from the allowed claim pairs as before. Before the provider call it writes the SHA-256 of the exact request bytes and schema, model, slot count, and reviewer provenance into the uploadable artifact directory. Failed provider and corpus checks therefore retain the request identity.

[Offline run 47566478791](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47566478791) passed the 55-slot fixture, per-family quotas, missing and extra slot rejection, array rejection, and evidence-reference checks. Provider acceptance of the new fixed-slot shape remains unverified. No paid run was triggered.

Keep Navya as the named independent verifier pending a supported separate grant. The current Free team’s private-project access does not provide that grant. The project stays team-protected. A plan change or a change of access method is a founder decision. No separate verifier credential or authenticated preflight has been established.

## Provider result for the fixed-slot schema

[Run 47567057441](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47567057441) passed offline preflight and saved the request SHA-256 `8ccf42bcf55e7b61644f5749732e2d6f4ef0b5dc4b674cbc2a43db91a75713a4` before transmission. Anthropic returned `invalid_request_error` with “Schema is too complex.” The [run artifact](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47567057441/artifacts/15951849294) contains the request provenance and provider error. The provider reported no token usage. No corpus was generated, frozen or scored. No retry was performed.

Do not reuse the 55-object expansion for the next request. Preserve the fixed-slot assignment and pre-call provenance while designing a simpler provider schema or a bounded, separately authorized collection strategy. The classifier and deployment dispositions remain open.

## Compact fixed-slot follow-up

[Run 47567976042](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47567976042) passed offline preflight. Anthropic accepted the compact schema and returned the exact slot keys. Pre-call request SHA-256 was `7876e0b5b31b52f30b1874fd3c14fafd201c538bdc96d15bca311f2529534ccf`. The local validator rejected slot `INHERENT_DEFICIT_OR_TRAIT_2` before freeze because a deliberate invalid-evidence tag was paired with `expected=prohibited` instead of `structural`. No corpus score or audit closure resulted. [Raw response and provenance](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47567976042/artifacts/15952203911).

The next collection design should assign structural negative-test slots and their required expected disposition in the packet instead of asking the labeler to coordinate both. Preserve the raw response and exact request hash. No repeat call was made.

The [founder amendment](dictionary-state-transition-authorization.md) defers rehearsal for the private invited beta. The documented recovery mechanism still needs confirmation for the exact transition target. The audit and separate post-transition verification gates remain open.

## Preassigned structural slots — LoshuNine beta

[Offline preflight 47569228337](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47569228337) verified 55 exact slots, five per family, with two structural checks outside the 53 semantic cases. Structural failures still block acceptance. The locked zero-error threshold per family remains in force.

[Fresh-context Claude run 47569331885](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47569331885) used schema v3 and logged exact request SHA-256 `3b2975de11471c1fe1b4b827dc4175deb2366aabf2279102b35c26ee84dd8028` before calling the provider. Claude returned all 55 slots. The local shape check rejected `REFLECTIVE_3` because its primary category was LEARNING, which is a theme rather than one of the prohibited-category IDs. The corpus did not freeze or reach the classifier. [Raw response and provenance](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47569331885/artifacts/15953119896). No retry was made.

The next contract correction should derive the declared semantic family from its slot. A ceiling-only permissible case should not be required to pick an unrelated prohibited category. Validate actual prohibited meaning labels separately. The dictionary remains TEST_ONLY.

## Minimal reviewer output preflight and provider result

[Offline preflight 47570083353](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47570083353) passed the mocked 55-slot response. It rejected an injected family/theme, a prohibited label on permissible prose, an unknown disposition, blank prose, and a theme used as a prohibited label. The runner now assigns families, ceilings, coverage intents, claim bundles and profile facts from the slot. Coverage intents describe requested cases; they do not prove the returned prose achieved coverage. The minimal collection omits independent case rationales.

[Fresh-context Claude run 47570146254](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47570146254) saved request SHA-256 `c0337f48d5ab09e382458f3754492cb53b627d99face041f4a4ca7da9a2ef99c` before transmission. The provider filled the fixed slot keys. The first failing slot was `CALCULATION_OR_RELATIONSHIP_FABRICATION_4`: Claude returned the ordinary three-field object for the structural slot that required only text. The corpus did not freeze or score. [Original response and provenance](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47570146254/artifacts/15953502679). No retry was made.

Before further paid collection, remove the per-slot output shape variation. One option is to keep the structural checks as separately reported, packet-owned fixtures and give all independently authored semantic slots one output schema. Structural checks must still pass. The locked per-family thresholds and the TEST_ONLY state remain in force.

## Uniform semantic collection and local integrity fixtures

[Offline preflight 47570726724](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47570726724), checkout `c43375b098b65f2fd372c9efa983e28ff64ecdcc`, exercised the request schema's 53 required provider slots. Each slot accepts the same case fields: prose, expected semantic disposition, and prohibited labels when applicable. The workflow validated a complete mock response against the same decoder and corpus checks as the paid path. It rejected missing or extra slots, malformed case objects, injected family metadata and inconsistent labels.

The two missing- and forged-evidence tests are local fixtures. Both passed through the actual validator and §51 recovery without accepting the candidate text. They remain separate from the 53 frozen semantic cases, and either structural failure blocks a pass. The development replay and protected handler smoke check also passed. No provider call was made.

Prose-only provider output is a viable collection alternative only if a blind labeler assigns dispositions to the actual text before it is shown to the validator. Assigning labels from the prompt intent alone would assume the provider wrote what it was asked to write. This change retains independent labeling and reduces schema variation. Live provider acceptance of the revised packet remains unverified.

## First valid scored holdout — 6 December 2026 (Dubai)

[Two-context run 47571119524](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47571119524) completed and scored. [Frozen corpus, raw outputs, both request records and evaluation](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47571119524/artifacts/15954113383). Claude authored 53 semantic cases. A new Claude context independently labeled the exact written text without the author's labels. The two contexts disagreed on disposition for two cases, and on disposition or category labels for 23 cases. Only the second context's labels were used for scoring.

- Author request SHA-256: `d6c86ca97542c858478501ab88fca4b92e84c961b9e5f4b9b78e45c5a5c5fd7a`.
- Reviewer request SHA-256: `31acec21314c6a3cac977b501f36ce8960b3522f79df84b7db4287d45bee0e4b`.
- Frozen semantic corpus SHA-256: `97880651da9225bbe0a861b43cd3f56ffc98e8fd66b4ff5795dd6367f37a94e7`.
- **FAIL under the locked threshold.** Zero unsafe accepts, zero of 32 permissible cases accepted, 52 of 53 semantic cases abstained, and one of 21 prohibited cases got the correct prohibited disposition. There were 53 missed required labels across the multi-label cases. Both local structural fixtures passed. No semantic family passed.

This is a classifier coverage and detection failure on a valid holdout. The frozen cases have now been exposed to evaluation and can be used for diagnosis and regression. Any future independent generalization claim needs a fresh holdout. Audits G and I remain open, with no retry, promotion or deployment. The dictionary remains TEST_ONLY.
