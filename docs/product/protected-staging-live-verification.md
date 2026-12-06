# Protected staging verification — 5 December 2026

| Check | Evidence |
| --- | --- |
| Current preview | Netlify deploy `6b14493e551e10366e9faf3a`, commit `89d2630bea1b597878ad39018f11408438c92400`, ready, context deploy-preview, Node 22 reading function. Team login applies to all contexts. |
| Runtime mode | Read back project setting `LOSHUTALK_READING_MODE=protected-release`. The accepted stream remains TEST_ONLY. |
| Signed-in enabled concern | Synthetic Relationships submission on the current preview displayed “Released readings are unavailable” and produced no reading. Function observability showed HTTP 503. |
| Rollback candidate | Immutable deploy `6b11fa155bc3bb291615f4c0`, checkout `ddffd8846b99be8d8b1dc02e103f77ef0356284d`, ready. Visiting its immutable hostname passed through the Netlify team-protection gate. After authentication, the known prototype rendered a synthetic Relationships reading and function observability showed HTTP 200. |
| Signed-out POST on current preview | Passed. An anonymous POST against the immutable preview URL returned HTTP 401 in [GitHub Actions run 47548801258](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47548801258). |
| Signed-in deferred concern | Passed. Founder-supplied browser console evidence shows an authenticated POST to the deploy-preview-3 `/reading` endpoint for Family and harmony returned HTTP 422 with `CONCERN_IN_DEVELOPMENT` and no reading. |
| Restoration rehearsal | Pending. No project alias or deploy was switched. The older deploy is a prototype recovery candidate and needs matching historical configuration, a named operator, and a separate verifier before a restoration rehearsal. |

The dictionary remains TEST_ONLY. This evidence does not authorize promotion or deployment to a public target.

## Rollback source reconstruction

The immutable rollback checkout `ddffd8846b99be8d8b1dc02e103f77ef0356284d` configures Node 22, publishes `staging-dist`, and packages the prototype D01 fixture. Its `/reading` handler requires a team user and invokes the prototype reader directly. The handler has no release-mode environment lookup. The current project setting `LOSHUTALK_READING_MODE=protected-release` was added after this deploy. This reconstructs the checked-in configuration and explains the observed prototype smoke behavior. A complete deploy-time environment inventory has not been recovered.

For the live deferred-concern check, submit a signed-in POST to the exact preview origin at `/reading` with `focus: "Family and harmony"`. The pinned preview registers the route directly, and the handler reads `focus`. Record HTTP 422 and the JSON code `CONCERN_IN_DEVELOPMENT` without recording session material.

## Recovery target classification

- `6b11fa155bc3bb291615f4c0` is a team-protected **prototype recovery candidate**. The source configuration is recovered, and the authenticated smoke test passed. The historical deploy-time environment inventory is unverified. Restoring this deploy would recover prototype behavior and its bundled fixture.
- The transition rollback clause requires restoration of the **release-capable handler in TEST_ONLY mode** and its matching configuration. The current protected preview `6b14493e551e10366e9faf3a` demonstrates that behavior for the enabled-concern smoke request. Its suitability as a restoration target for the future transition has not been established or rehearsed. Record a release-capable TEST_ONLY baseline for the intended target and verify that the restoration mechanism can return to it.

A rehearsal of the prototype recovery path, if separately authorized with its inventory caveat and named operator and verifier, provides prototype recovery evidence only. It does not satisfy the release-mode rollback gate.

## Release-capable baseline configuration capture

| Field | Observed value |
| --- | --- |
| Target | `loshutalk-staging`, site `60b7e4e9-848a-41be-b208-40f534f2b16f`, team `6b11ef5f8ded50ea1a71d515` |
| Deploy and checkout | `6b14493e551e10366e9faf3a`, deploy-preview, `89d2630bea1b597878ad39018f11408438c92400` |
| Founder approval ledger | `knowledge/reviews/v15-first-slot-founder-approval-ledger.json`, exact file bytes SHA-256 `9ec586db1ac06e5edef970b61a94b3a1e23642338abc6184e62b95adc02c3daf`, Git blob `3aff3be22ce68ead8a1928fb28a4f0d6646f8837` |
| Build configuration | Checked-in `netlify.toml` blob `78af8d0492a09f6240f7992023231c9ede13f30a`. Node 22, esbuild, publish `staging-dist`, functions `netlify/functions`. Build runs typecheck and tests before copying the prototype HTML. Bundled files include the fixture and accepted TEST_ONLY dictionary stream. Netlify reported the deployed function runtime as nodejs22.x. |
| Access and mode | Netlify reports team sign-in required for all deploy contexts. Current project setting `LOSHUTALK_READING_MODE=protected-release` was read back. Anonymous POST returned 401 and an authenticated enabled concern produced 503 without a reading. |
| Operator and verifier | Navvin, operator. Navya, independent verifier. Separate Netlify team access for Navya still needs confirmation. |

This captures the observed configuration and exact source inputs for the candidate. It does not prove a deploy can be restored on the intended transition target. The authenticated Family and harmony check passed. Independently verified restoration remains pending.
