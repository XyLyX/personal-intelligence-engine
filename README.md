# personal-intelligence-engine

Technical repository namespace for the Personal Intelligence product.

- Repository namespace: `personal-intelligence-engine`
- Methodology package: `numerology-engine`
- Initial methodology/version: `loshu-v1`
- Public product brand: `UNRESOLVED`

The public brand is deliberately non-blocking and must not be inferred from the repository or methodology names.

## Phase 1B Job 1

This baseline contains specification governance, the canonical 83-vector inventory, typed vector fixtures, NOT_IMPLEMENTED adapters, a generic runner, and Audits A/B.

**No numerology arithmetic, dictionary loader, signal detector, relationship detector, claim builder, AI narration, or output validator is implemented in Job 1.**

Run:

```bash
npm install
npm test
npm run typecheck
```

`npm test` writes `ci/baseline-report.json` (ignored by Git). Its inventory,
audits, behavior status, and per-layer counts are derived from the fixtures and
adapter outcomes; test totals are parsed from the Node test runner. A vector is
pending while any of its layers is `NOT_IMPLEMENTED`. Layer totals can exceed
83 because a vector may cover multiple layers. CI retains the report from
every run as the `baseline-report` artifact, including failed runs.
When diffing artifacts, compare the substantive fields and ignore
`generated_at`, which records the run time.

## Job 8 test dictionary

The proposed Artifact 6 reconstruction and dictionary fixture corpus are in
`docs/methodology/` and `vectors/fixtures/dictionary/`. The loader validates
all D01–D16 fixture streams; it returns no partial dictionary on failure.
The dictionary is `TEST_ONLY`. Production loads reject that status, and the
reconstructed schema and internally cited mappings await governance review.
The loader's fixture success does not authorize product interpretation.

## Private product preview

Run `npm run preview` and open `http://127.0.0.1:4173`. The screen starts with
August 24, 1974 and lets you change the birth and reading dates. It displays
core numbers, their arithmetic, the raw Lo Shu grid, and date-based cycles
using the existing engine. For the sample birthdate only, an editorial reading
shows four example cards with expandable calculation and trace evidence. Those
cards use a proposed, `TEST_ONLY` dictionary and authored copy; they are not
calibrated output-validator decisions or approved personal interpretations.
Three fixed Ask questions are also demonstrated with responses generated from
the same calculated evidence. This preview has no free-text Ask capability.
For other birthdates the app shows calculations only. The server listens only
on localhost.

Run `npm run test:preview` to exercise the preview API independently of the
canonical vector suite. CI runs both test commands and the TypeScript check.
The current launch gates are recorded in `docs/product-readiness.md`.

The preview also has a factual People comparison of two DOB grids in Partner,
Family, Friend, or Work context, without compatibility scoring or verdicts.
It validates each person's birthdate against the current local date, so a
historical reading date cannot invalidate a birth-grid comparison. Invalid
comparison inputs identify the field and validation reason.
Saved Decisions are explicit browser-local notes with their calculation context;
the browser provides no account sync or backup. Reading dates use the browser's
IANA timezone and the response records that timezone for reproducibility.
