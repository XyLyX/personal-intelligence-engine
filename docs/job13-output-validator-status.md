# Job 13 output validator status

**Status: PARTIAL / TEST-ONLY.** The validator checks structured claim citations,
declared strength, exact bounded claim statements, signal and relationship references,
methodology scope, and provenance. It reports the six diagnostic summaries and
recovery modes. Recovery validates each attempted output against the same immutable
claims; a failed retry uses a separately validated deterministic fallback.

I05 now exercises calculation and context isolation using its fixture inputs.
Its calculation, signals, relationship evidence, relationships, and claim evidence
stay unchanged across the two contexts; only claim relevance varies.

The I01–I16 `candidate_output` payloads contain free text and expected semantic
outcomes, but no reviewed semantic classifier or independently classified
segments. Several candidates (I15/I16) are recovery instructions instead of
concrete first and second attempts. `VALIDATION_OUTPUT` remains
`NOT_IMPLEMENTED` for all 16 canonical vectors. In particular, I13 must not be
marked passing using a keyword exception for its negated prediction. The direct
structural and recovery tests do not stand in for those vector assertions.

The proposed boundary, disclaimer and I15/I16 attempt fixtures are now in
`docs/output-validator-semantic-boundary.md` and
`vectors/fixtures/interpretation/recovery/`. Their classification records are
manual **expected results**. A constrained test-only clause parser now emits
executed evidence for bounded clause shapes across eight categories and scoped
negation; its final category is `UNCERTAIN` because confidence is uncalibrated.
The proposed reading wrapper
runs it after resolvable structural references and the proposed recovery wrapper
executes I15/I16 attempt sequences without changing claims. General language,
independent evaluation and calibrated decisions remain unsupported. Literal statement
equality still triggers a structural mismatch; the wrapper also records the
executed semantic reading and uncertainty without promoting it to a pass.

To complete the layer, broaden and independently evaluate the classifier,
calibrate uncertainty, integrate the test-only disclaimer helper into a reviewed output path and review the
`NarrativeSegment` and `OutputValidationResult` shapes against Artifact 7.
Passing test-only examples cannot promote Artifact 6R or the Tier 3 corpus.
