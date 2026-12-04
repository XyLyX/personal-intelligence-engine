# First-slot composition test results

Candidate checkout: `abe2f8357dd55c97589cb7c5889adf632a8359a6`.

[Knowledge validation #114](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47396315130) · [Recorded synthetic outputs and exact candidate hashes](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47396315130/artifacts/15872039099)

## Pass criteria and outcome

The production reader was exercised with nine synthetic profiles and six concerns, for 54 readings. The test checks the pinned candidate revision and hash before creating in-memory test copies with synthetic approvals. Each candidate must appear alongside other entries on at least three profiles, with no duplicate entry IDs or identical visible text within a reading. Contextual prompts must carry signal references and appear only for their declared concern. Methodology notes must appear on at least three profiles in each of at least two concerns. Product conventions have one declared concern and were checked for exclusion in every other concern. They do not satisfy a two-concern positive retrieval requirement.

| Entry | Profiles retrieved | Concerns retrieved | Readings retrieved | Distinct peers |
|---|---:|---:|---:|---:|
| K001 | 9 | 1 | 9 | 7 |
| K002 | 8 | 1 | 8 | 6 |
| K003 | 5 | 1 | 5 | 7 |
| K004 | 9 | 1 | 9 | 7 |
| K005 | 5 | 1 | 5 | 7 |
| K007 | 5 | 1 | 5 | 7 |
| K009 | 9 | 1 | 9 | 7 |
| K010 | 9 | 6 | 54 | 12 |
| K011 | 9 | 6 | 54 | 12 |
| K012 | 9 | 6 | 54 | 12 |
| K013 | 9 | 6 | 54 | 12 |
| K014 | 9 | 6 | 54 | 12 |
| K015 | 9 | 6 | 54 | 12 |

## Editorial inspection and release effect

Each distinct returned entry combination was inspected. The notes are general method explanations, and the questions are concern-specific prompts. No direct contradiction was observed in those combinations. K003 and K007 overlap editorially: both ask the reader to reflect on a recent experience and what can be learned from it. Their exact text differs. Editorial ownership should decide whether both prompts add distinct value when shown together. Family harmony and money/resources contain methodology notes only in this 13-entry subset.

These tests exercise the real release reader with a synthetic dictionary and synthetic approval records. They cover the released question and observation fields. They do not assess a real reviewed dictionary, the complete V15 beta catalogue, or unpublished long-form editorial fields. Formal provenance and composition attestations remain unsigned. No release status, approval ledger, or pinned candidate hash was changed. The paid assurance run remains undispatched. K006 and K008 remain outside this scope.

## Revision 11 follow-up

K007 now asks: “Think of a recent decision. What informed it at the time, and how do you see it now?” The candidate manifest binds this text to revision 11 and release content hash `6ba9fb3e940687f01c4e9df4babec3341ad4cb0115c9fce9061d00a680bd7ba4`.

[Knowledge validation #118](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47398568893) · [Targeted output and exact hash](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47398568893/artifacts/15877206972)

The targeted check within CI found K007 in five Personal growth readings, paired with K003 in all five. The new question matched the pinned candidate in each reading and differed from K003. Inspection of all five pairs found no new contradiction. K003 asks about communicating or applying learning. K007 asks how the reader understood a decision at the time and how they understand it now.

## Attestation evidence for sign-off

| Records | Provenance basis | Composition evidence |
|---|---|---|
| K001, K002, K003, K004, K005, K009 | Internal editorial conventions recorded in the founder packet. These entries claim no traditional attribution and cite no quarantined sources. | Run 114, exact revisions matched by the candidate manifest. |
| K007 revision 11 | Internal editorial convention for REFLECTION and LEARNING in Personal growth. The displayed question changed; the editorial basis and source record are unchanged. | Run 114 establishes the original placements; run 118 verifies the revision 11 wording and all five K003 pairings. |
| K010–K015 | Internal methodology observations tied to the locked Artifact 1R vectors cited in the release-shaped records. | Run 114, exact revisions matched by the candidate manifest. |

This records repository inspection and synthetic test evidence. Formal source verification and composition sign-off are pending. No verification or approval record was added to a candidate, and the Anthropic review was not dispatched.
