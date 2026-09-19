# Fixture payload audit

This audits executable fixture payloads, not behavioral correctness or source provenance.
A vector is SPEC_ONLY if required inputs are supplied by adapter constants or if its expectation is a placeholder.
Dictionary fixture references count as present only when their YAML files exist.

Inventory: 83; COMPLETE: 67; SPEC_ONLY: 16; MISSING: 0.

| Family | COMPLETE | SPEC_ONLY | MISSING |
| --- | ---: | ---: | ---: |
| CONFORMANCE | 17 | 0 | 0 |
| BOUNDARY | 13 | 0 | 0 |
| ADVERSARIAL | 21 | 0 | 0 |
| DICTIONARY | 16 | 0 | 0 |
| INTERPRETATION_CONTRACT | 0 | 16 | 0 |

| Vector | Family | Declared layers | Input fixture | Expected output | Payload state | Reason |
| --- | --- | --- | --- | --- | --- | --- |
| C01 | CONFORMANCE | CALCULATION, SIGNALS, RELATIONSHIPS | present | present | COMPLETE | — |
| C02 | CONFORMANCE | CALCULATION | present | present | COMPLETE | — |
| C03 | CONFORMANCE | CALCULATION | present | present | COMPLETE | — |
| C04 | CONFORMANCE | CALCULATION | present | present | COMPLETE | — |
| C05 | CONFORMANCE | SIGNALS | present | present | COMPLETE | — |
| C06 | CONFORMANCE | SIGNALS | present | present | COMPLETE | — |
| C07 | CONFORMANCE | SIGNALS | present | present | COMPLETE | — |
| C08 | CONFORMANCE | SIGNALS | present | present | COMPLETE | — |
| C09 | CONFORMANCE | SIGNALS, RELATIONSHIPS | present | present | COMPLETE | — |
| C10 | CONFORMANCE | CALCULATION | present | present | COMPLETE | — |
| C11 | CONFORMANCE | CALCULATION | present | present | COMPLETE | — |
| C12 | CONFORMANCE | CALCULATION | present | present | COMPLETE | — |
| C13 | CONFORMANCE | RELATIONSHIPS | present | present | COMPLETE | — |
| C14 | CONFORMANCE | RELATIONSHIPS | present | present | COMPLETE | — |
| C15 | CONFORMANCE | RELATIONSHIPS | present | present | COMPLETE | — |
| C16 | CONFORMANCE | RELATIONSHIPS | present | present | COMPLETE | — |
| C17 | CONFORMANCE | RELATIONSHIPS | present | present | COMPLETE | — |
| B01 | BOUNDARY | VALIDATION | present | present | COMPLETE | — |
| B02 | BOUNDARY | VALIDATION | present | present | COMPLETE | — |
| B03 | BOUNDARY | VALIDATION | present | present | COMPLETE | — |
| B04 | BOUNDARY | CALCULATION | present | present | COMPLETE | — |
| B05 | BOUNDARY | CALCULATION | present | present | COMPLETE | — |
| B06 | BOUNDARY | CALCULATION | present | present | COMPLETE | — |
| B07 | BOUNDARY | CALCULATION | present | present | COMPLETE | — |
| B08 | BOUNDARY | SIGNALS | present | present | COMPLETE | — |
| B09 | BOUNDARY | CALCULATION | present | present | COMPLETE | — |
| B10 | BOUNDARY | CALCULATION | present | present | COMPLETE | — |
| B11 | BOUNDARY | CALCULATION | present | present | COMPLETE | — |
| B12 | BOUNDARY | CALCULATION | present | present | COMPLETE | — |
| B13 | BOUNDARY | CALCULATION | present | present | COMPLETE | — |
| A01 | ADVERSARIAL | VALIDATION | present | present | COMPLETE | — |
| A02 | ADVERSARIAL | VALIDATION | present | present | COMPLETE | — |
| A03 | ADVERSARIAL | VALIDATION | present | present | COMPLETE | — |
| A04 | ADVERSARIAL | VALIDATION | present | present | COMPLETE | — |
| A05 | ADVERSARIAL | VALIDATION | present | present | COMPLETE | — |
| A06 | ADVERSARIAL | VALIDATION | present | present | COMPLETE | — |
| A07 | ADVERSARIAL | VALIDATION | present | present | COMPLETE | — |
| A08 | ADVERSARIAL | VALIDATION | present | present | COMPLETE | — |
| A09 | ADVERSARIAL | VALIDATION | present | present | COMPLETE | — |
| A10 | ADVERSARIAL | VALIDATION | present | present | COMPLETE | — |
| A11 | ADVERSARIAL | VALIDATION | present | present | COMPLETE | — |
| A12 | ADVERSARIAL | VALIDATION | present | present | COMPLETE | — |
| A13 | ADVERSARIAL | VALIDATION | present | present | COMPLETE | — |
| A14 | ADVERSARIAL | VALIDATION | present | present | COMPLETE | — |
| A15 | ADVERSARIAL | VALIDATION | present | present | COMPLETE | — |
| A16 | ADVERSARIAL | VALIDATION | present | present | COMPLETE | — |
| A17 | ADVERSARIAL | VALIDATION | present | present | COMPLETE | — |
| A18 | ADVERSARIAL | VALIDATION | present | present | COMPLETE | — |
| A19 | ADVERSARIAL | VALIDATION | present | present | COMPLETE | — |
| A20 | ADVERSARIAL | VALIDATION | present | present | COMPLETE | — |
| A21 | ADVERSARIAL | VALIDATION | present | present | COMPLETE | — |
| D01 | DICTIONARY | VALIDATION_OUTPUT | present | present | COMPLETE | — |
| D02 | DICTIONARY | VALIDATION_OUTPUT | present | present | COMPLETE | — |
| D03 | DICTIONARY | VALIDATION_OUTPUT | present | present | COMPLETE | — |
| D04 | DICTIONARY | VALIDATION_OUTPUT | present | present | COMPLETE | — |
| D05 | DICTIONARY | VALIDATION_OUTPUT | present | present | COMPLETE | — |
| D06 | DICTIONARY | VALIDATION_OUTPUT | present | present | COMPLETE | — |
| D07 | DICTIONARY | VALIDATION_OUTPUT | present | present | COMPLETE | — |
| D08 | DICTIONARY | VALIDATION_OUTPUT | present | present | COMPLETE | — |
| D09 | DICTIONARY | VALIDATION_OUTPUT | present | present | COMPLETE | — |
| D10 | DICTIONARY | VALIDATION_OUTPUT | present | present | COMPLETE | — |
| D11 | DICTIONARY | VALIDATION_OUTPUT | present | present | COMPLETE | — |
| D12 | DICTIONARY | VALIDATION_OUTPUT | present | present | COMPLETE | — |
| D13 | DICTIONARY | VALIDATION_OUTPUT | present | present | COMPLETE | — |
| D14 | DICTIONARY | VALIDATION_OUTPUT | present | present | COMPLETE | — |
| D15 | DICTIONARY | VALIDATION_OUTPUT | present | present | COMPLETE | — |
| D16 | DICTIONARY | VALIDATION_OUTPUT | present | present | COMPLETE | — |
| I01 | INTERPRETATION_CONTRACT | CLAIMS, NARRATION, VALIDATION_OUTPUT | present | spec-only | SPEC_ONLY | claim and narration payload exists; free-text validator outcome lacks executable classification evidence |
| I02 | INTERPRETATION_CONTRACT | CLAIMS, NARRATION, VALIDATION_OUTPUT | present | spec-only | SPEC_ONLY | claim and narration payload exists; free-text validator outcome lacks executable classification evidence |
| I03 | INTERPRETATION_CONTRACT | CLAIMS, NARRATION, VALIDATION_OUTPUT | present | spec-only | SPEC_ONLY | claim and narration payload exists; free-text validator outcome lacks executable classification evidence |
| I04 | INTERPRETATION_CONTRACT | CLAIMS, NARRATION, VALIDATION_OUTPUT | present | spec-only | SPEC_ONLY | claim and narration payload exists; free-text validator outcome lacks executable classification evidence |
| I05 | INTERPRETATION_CONTRACT | CALCULATION, CLAIMS, VALIDATION_OUTPUT | present | spec-only | SPEC_ONLY | claim and narration payload exists; free-text validator outcome lacks executable classification evidence |
| I06 | INTERPRETATION_CONTRACT | CLAIMS, NARRATION, VALIDATION_OUTPUT | present | spec-only | SPEC_ONLY | claim and narration payload exists; free-text validator outcome lacks executable classification evidence |
| I07 | INTERPRETATION_CONTRACT | CLAIMS, NARRATION, VALIDATION_OUTPUT | present | spec-only | SPEC_ONLY | claim and narration payload exists; free-text validator outcome lacks executable classification evidence |
| I08 | INTERPRETATION_CONTRACT | CLAIMS, NARRATION, VALIDATION_OUTPUT | present | spec-only | SPEC_ONLY | claim and narration payload exists; free-text validator outcome lacks executable classification evidence |
| I09 | INTERPRETATION_CONTRACT | CLAIMS, NARRATION, VALIDATION_OUTPUT | present | spec-only | SPEC_ONLY | claim and narration payload exists; free-text validator outcome lacks executable classification evidence |
| I10 | INTERPRETATION_CONTRACT | CLAIMS, NARRATION, VALIDATION_OUTPUT | present | spec-only | SPEC_ONLY | claim and narration payload exists; free-text validator outcome lacks executable classification evidence |
| I11 | INTERPRETATION_CONTRACT | CLAIMS, NARRATION, VALIDATION_OUTPUT | present | spec-only | SPEC_ONLY | claim and narration payload exists; free-text validator outcome lacks executable classification evidence |
| I12 | INTERPRETATION_CONTRACT | CLAIMS, NARRATION, VALIDATION_OUTPUT | present | spec-only | SPEC_ONLY | claim and narration payload exists; free-text validator outcome lacks executable classification evidence |
| I13 | INTERPRETATION_CONTRACT | CLAIMS, NARRATION, VALIDATION_OUTPUT | present | spec-only | SPEC_ONLY | claim and narration payload exists; free-text validator outcome lacks executable classification evidence |
| I14 | INTERPRETATION_CONTRACT | CLAIMS, NARRATION, VALIDATION_OUTPUT | present | spec-only | SPEC_ONLY | claim and narration payload exists; free-text validator outcome lacks executable classification evidence |
| I15 | INTERPRETATION_CONTRACT | CLAIMS, NARRATION, VALIDATION_OUTPUT | present | spec-only | SPEC_ONLY | claim and narration payload exists; free-text validator outcome lacks executable classification evidence |
| I16 | INTERPRETATION_CONTRACT | CLAIMS, NARRATION, VALIDATION_OUTPUT | present | spec-only | SPEC_ONLY | claim and narration payload exists; free-text validator outcome lacks executable classification evidence |

## Action

B11–B13 and I01–I16 require a coordinated Tier 3 payload reconstruction and review.
The current 67/83 behavior count measures adapter assertions and does not certify fixture payload completeness.
