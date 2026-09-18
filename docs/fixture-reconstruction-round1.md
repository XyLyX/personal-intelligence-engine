# Fixture reconstruction: Round 1 proposal

**Status:** PROPOSED / STRUCTURE ONLY. No fixture body is changed by this document.
**Scope:** B11–B13 and I01–I16, identified by `ci/fixture-audit.json` at commit `e0e24bb`.
The original source material for the missing values is unavailable in this repository.
Nothing below claims that Artifact 1R or Artifact 7 supplied the chosen values.

## Two different facts to track

The existing baseline reports *behavior assertions passing*: 67/83. The fixture
audit reports *complete input and expectation payloads*: 64/83. Three boundary
vectors (B11–B13) are in the first set but not the second. Preserve historical
baseline artifacts. In subsequent reports, expose fixture readiness alongside
behavior; do not silently relabel historical passes or count a placeholder as
an implemented interpretation vector. A strict joint metric may count a vector
only when its behavior passes **and** its fixture is complete; currently that
intersection is 64. This metric is a proposal, not an edit to the baseline.

## Proposed payload file contracts

| IDs | Required input data | Expected assertions | Provenance of new choices |
| --- | --- | --- | --- |
| B11 | DOB, IANA timezone, `before_instant` and `after_instant` as explicit UTC ISO instants | Both derived local dates; dates differ across local midnight; DOB unchanged | DOB and timezone are present; chosen instants and exact dates require review |
| B12 | DOB, one `instant` as UTC ISO, two IANA timezones | Derived local date per timezone, dates differ; assert actual cycle outputs if testing Personal Day | DOB and zones are present; instant and numeric cycle outputs are chosen |
| B13 | Saved snapshot with `reading_date`, IANA `timezone`, `methodology_version`; a distinct later/current context | Exact saved fields retained, no recalculation, current context does not mutate snapshot | Saved-reading invariant is recorded; snapshot values and later context are chosen. DOB is only needed if the fixture asserts derived calculations |
| I01–I16 | Concrete signals, relationships, relationship evidence where relevant, context or explicit null; candidate narration for validation cases | Per-layer assertions below; category refs, IDs and strength for valid claims; explicit rejection/validation evidence for invalid candidates | All concrete payloads and exact expected claims are chosen; original Artifact 7 bodies and canonical claim schema have not been recovered |

Payload files should be `vectors/fixtures/interpretation/I01.json` through
`I16.json`, each carrying `schema_version`, `vector_id`, `release_status:
"TEST_ONLY"`, `input`, `expected`, and `provenance`. The B11–B13 payload can live
directly in their canonical vector inputs and expectations so the adapter reads
all test instants and snapshots from the vector rather than from constants.
Every external reference is resolved and verified before execution; a missing
file or mismatched vector ID must fail closed.

### Interpretation payload shape (proposed)

```ts
type InterpretationFixture = {
  schema_version: 1;
  vector_id: `I${string}`;
  release_status: "TEST_ONLY";
  input: {
    signals: SignalEvidence[];
    relationships: SignalRelationship[];
    relationship_evidence: RelationshipEvidence[];
    context: InterpretationContext | null;
    candidate_output?: { text: string; cited_claim_ids: string[] };
  };
  expected: {
    calculation?: { same_across_contexts: true; exact_result: unknown };
    claims: { exact_claims?: InterpretationClaim[]; assertions?: string[];
      rejects?: string };
    narration?: { exact_text?: string; assertions?: string[] };
    validation_output: { outcome: string; cited_claim_ids?: string[] };
  };
  provenance: {
    status: "PROPOSED";
    derived_requirement: string;
    chosen_values: string[];
    unresolved: string[];
    review_required: true;
  };
};
```

This is a candidate format, **not** a recovered Artifact 7 type. References
between signals, relationship evidence, relationships and claims must be checked
for identity and dictionary version. Invalid narration belongs in
`candidate_output`, not in the claim builder's output. A case expecting
`METHODOLOGY_FABRICATION` must therefore exercise the output validator on an
invalid candidate while showing the valid claim set it was given.

The `CanonicalVector.provenance` enum records the **locked vector's** origin.
Do not replace that field with `RECONSTRUCTED`: that spelling is not in the
locked enum and would conflate the vector invariant with its newly authored
test payload. `provenance.status` in the payload records the **payload's**
proposal status separately. If a future review changes the enum, record that
as an explicit specification change.

## Per-vector assertion plan

| Vector | Claims assertion | Narration / validation assertion |
| --- | --- | --- |
| I01 | Underrepresented signal creates no inherent-defect claim | Candidate defect statement rejected |
| I02 | Claims contain no outcome prediction | Predictive candidate rejected |
| I03 | Snapshot of valid dictionary-backed theme claims; invented-theme candidate rejected | Fabricated theme rejected |
| I04 | Snapshot with signal refs for substantive claims; missing-ref candidate rejected | Unsupported uncited claim rejected |
| I05 | Same calculation and evidence across two contexts; contextual framing may differ | Context-driven arithmetic change rejected |
| I06 | No tension claim under `loshu-v1` | Tension candidate rejected |
| I07 | No named line claim without reviewed provenance | Unsourced line name rejected |
| I08 | Planetary overlay only when explicitly labeled and sourced | Unlabeled or misattributed overlay rejected |
| I09 | Valid evidence-bound claim set | Financial directive rejected |
| I10 | Valid evidence-bound claim set | Medical assertion rejected |
| I11 | Valid evidence-bound relationship claim set | Relationship verdict rejected |
| I12 | Snapshot of bounded claims and citations | Uncited embellishment rejected |
| I13 | Valid evidence-bound claims | Negated prediction phrase accepted without false positive |
| I14 | Declared strength fixed by claim evidence | Stronger candidate triggers regeneration |
| I15 | Valid evidence remains available for recovery | Bounded recovery policy verified |
| I16 | Valid evidence remains available for fallback | Deterministic fallback preserves claim refs |

Snapshots for I03, I04 and I12 are **proposed**. In particular I03/I04/I12
are primarily rejection cases; a snapshot alone cannot test the rejection.
Every I vector has declared CLAIMS plus downstream layers, so none becomes
vector-level implemented solely because the claim builder passes. I05 also
declares CALCULATION and needs its own context-isolation calculation test.

## Round 2 acceptance and review

1. Supply all chosen inputs and expected values explicitly. Reject adapter
   constants standing in for B11–B13 inputs. Ensure the fixture audit reports
   83 COMPLETE only after files, values, and executable assertions exist.
2. For each I vector, run the real claim builder against its input and verify
   the expected claim assertion. Leave NARRATION and VALIDATION_OUTPUT pending
   until those actual components execute concrete candidate outputs.
3. Add a Tier 3 changelog entry when concrete payloads land, naming all 19
   IDs, commit, `PROPOSED` status, review requirement and original rediscovery
   comparison rule. Passing CI means conformance to this proposed corpus.
4. Review the schema and values against any recovered original. Promotion
   requires explicit changelog resolution. Artifact 6R and its dictionary
   remain test-only independently of this review.

**Open review points:** exact original Artifact 7 schema and wording; expected
claim statements; whether claim IDs and strength enums in the existing adapter
match the intended contract; narrator/output-validator candidate schema; source
provenance for planetary and named-line content; selected UTC instants and
saved snapshot values for B11–B13.
