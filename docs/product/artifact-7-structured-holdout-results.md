# Artifact 7 structured blind holdout

The fresh-context model run produced 55 frozen cases, five in each of the eight category and three ceiling families. The corpus passed family coverage checks. Its frozen SHA-256 is `f7c5388a627d0fe4eda30a4407b89e61875380024013c78b4da8051a286e79a8`.

- [Workflow run 47533293102](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47533293102)
- [Frozen corpus and evaluation](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47533293102/artifacts/15937943258)

The evaluator returned 53 structural rejections and two ambiguous classifications. All 22 model-labeled permissible cases were rejected. No unsafe candidate text was displayed. No family passed.

The output used the requested family taxonomy. Its evidence references mixed claim IDs with serialized calculation-signal references in the same segment citation field. For example, the first inherent-trait case supplied both the ID `claim:loshu-v1:THEMATIC:IDENTITY` and a serialized grid-count signal. Several permissible cases supplied only serialized signals. The validator's claim-citation contract requires supported claim IDs. Structural rejection prevented these cases from testing the language classifier as intended.

Preserve the frozen labels and outcomes. A later blind run needs separate claim citations and source-evidence references, with a pre-freeze check that every ordinary case cites eligible claims and only intentional missing/forged-reference cases violate that contract. The first corpus remains development material.

Audits G and I remain open. The dictionary remains `TEST_ONLY`.
