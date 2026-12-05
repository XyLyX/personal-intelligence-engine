# Packaged browser verification

**Local packaged browser gate: PASS. Deployed target verification: OPEN.**

[Pass criteria recorded before testing](release-conformance-audit-acceptance.md#packaged-browser-pass-criteria) · [Browser workflow #22](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47457621463) · [Screenshots and machine results](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47457621463/artifacts/15906305328)

Checkout `35ac2584613b21042f331514003a58cf674d94ee`. The workflow ran the repository's package build, served the built staging-dist HTML locally, and exercised the actual Netlify handler over HTTP with the founder ledger and exact accepted dictionary semantic content. There was no Netlify deployment.

| Surface | Verified result |
|---|---|
| Endpoint guard | A valid alternative hash and the exact accepted TEST_ONLY stream each returned HTTP 503, no reading, and no-store. The enabled cases returned the accepted hash from the in-memory REVIEWED fixture. Both deferred concerns returned 422 with no reading. |
| Onboarding and reading | Four choices and the visible deferred notice appeared. Contextual and fallback readings rendered the nine cells in the locked grid order at widths 1440, 390, and 320. Clear removed the DOB, evidence, and reading. No overflow or page exceptions were observed. Local and session storage stayed empty. |
| Visible ancestry | Keyboard Enter opened the evidence disclosure on both reading paths at all three widths. The disclosure displayed the accepted dictionary hash, each supporting signal and calculation reference, the mapping digit, and its source locator. The fallback displayed the no-match message, approved methodology notes, and the grid-linked themes. |
| Preview regression | The existing prototype browser workflow also passed its calendar, grid and clearing checks. |

The first packaged run used one hard-coded fallback assumption that did not hold at its fixed reference instant. The passing run preflighted the three known synthetic cases at that instant and used an actual fallback from that cohort. The fallback branch and visible output remained mandatory in all three viewports.

The CI harness changes the dictionary manifest status only in memory. The committed stream remains TEST_ONLY. Runtime configuration alone cannot promote it. Any real TEST_ONLY → REVIEWED change must appear as an explicit, separately authorized deployment action that preserves the accepted semantic hash and records rollback. Live target verification, release governance, and the wider audits remain open.
