# Product readiness — private preview

**Status:** private, localhost-only preview. The draft PR is reviewable; this is not a public launch or a complete numerology reading service.

| Product surface | Current behavior | Launch gap |
| --- | --- | --- |
| Discover Me / My Intelligence | Validated DOB, Driver, Conductor, raw Lo Shu grid, missing/repeated digits and arithmetic for any eligible DOB. One date-specific editorial sample for 1974-08-24 uses the proposed test-only dictionary. | Review and promote the dictionary and interpretation contract; produce validated personalized narrative for arbitrary DOBs. |
| Today | Personal Year, Month and Day calculated for a chosen reading date in the browser's IANA timezone; date and timezone returned in the reading. | A reviewed narrative and saved reading history. |
| Ask | Three fixed evidence-linked questions for the sample birthdate. | Free-text question handling with calibrated semantic output classification and canonical validator assertions. |
| People | Two validated DOBs displayed side by side, including shared raw grid digits; relationship context is one of Partner, Family, Friend, Work. | A reviewed relationship-neutral compatibility methodology and validated explanatory output. Shared digits are not a compatibility score. |
| Decisions | An explicit Save action stores a note and its calculation context in browser localStorage; user can delete it. | Account-backed storage, recovery/export, privacy policy and a reviewed decision-reflection experience. |

## Contract and governance gates

- Canonical vector behavior remains **67/83**. All 16 I-family `VALIDATION_OUTPUT` assertions remain `NOT_IMPLEMENTED`; local suite reports 145 discovered, 129 passed, 16 skipped, 0 failed. Preview interactions do not change canonical vector status.
- Artifact 6R, the 19-vector reconstruction, the semantic boundary, and the META channel remain **PROPOSED / TEST-ONLY**. The editorial sample does not promote any of them.
- The current semantic classifier has no calibrated confidence. Independent, blinded labeling and review are still needed to measure its eight prohibited categories. The existing diagnostic packet was assembled with parser knowledge and cannot be treated as untouched confirmation data. Numeric thresholds cannot be justified by its labels.
- Until the output pipeline can validate generated narrative end to end, the preview must not offer arbitrary personalized interpretations or free-text AI Ask answers. Fixed editorial sample copy is visibly labeled test-only and is not represented as validator-approved output.
- Public deployment, authentication, billing, PDF export, saved-reading sync and a public brand are outside the current preview. Do not turn this localhost server into a public service without reviewing DOB handling and access controls.

## Concrete next release gate

1. Obtain two blind reviewer label sets and adjudicate the diagnostic packet; independently assemble an untouched confirmation set. Review the proposed category boundaries and calibration policy against the locked specification.
2. Calibrate and verify semantic decisions with recorded per-category performance. Wire the 16 canonical `VALIDATION_OUTPUT` assertions against actual pipeline results. Keep failing vectors pending rather than rewriting their expected outcomes to match code.
3. Review and explicitly promote or reject the test-only dictionary, editorial output schema, and corpus. Then generate a complete reading for arbitrary eligible dates of birth and validate it in the output pipeline.
4. Design and implement the remaining product infrastructure—user accounts, storage, privacy controls and distribution—against the approved reading contract. Run a usability review of the private preview before public launch.
