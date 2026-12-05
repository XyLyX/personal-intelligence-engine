# Artifact 7 development replay and staging results

The offline replay of the 60 frozen development cases completed at checkout `e9741962564f3e894d1c9034e2d3de712391d719`. Four of 16 reviewer-permissible cases were accepted. All twelve remaining reviewer-permissible cases received an ambiguous disposition. The two other accepts were the previously disputed K007 and K009 originals. The report preserves the original reviewer labels. Founder rulings are in `knowledge/reviews/artifact-7-founder-prompt-rulings.md`. K009's revised wording has a contextual ACTION grammar rule and still needs a new hash-bound catalogue revision and assurance.

The remaining ambiguous cases include multi-assertion prose, claimed traditional attribution, and claims for themes absent from the citation list. Each needs an assertion-by-assertion check before counting it as a genuine grammar gap. The aggregate remains 4/16 and does not clear the blind-run gate.

[Offline replay and protected-handler CI](https://github.com/XyLyX/personal-intelligence-engine/actions/runs/47539820766)

The protected endpoint packages the pinned TEST_ONLY stream and matching records. The previous raw-value configuration was infeasible because its dictionary, records and ledger each exceed Netlify's 5,000-character value limit. The protected target needs the Functions-scoped mode value `LOSHUTALK_READING_MODE=protected-release` plus a build of the matching checkout. The public release mode is separate. CI exercised the repository handler and real bundled inputs with a synthetic team-user context and verified 401, 503 with no reading, and 422. This is checkout-level evidence.

Both connected Netlify accounts returned 403 on the staging mode write. Browser fallback reached the Netlify login page. The active protected deploy was last observed as `6b11fa155bc3bb291615f4c0`. Live configuration, smoke tests, operator and verifier assignment, and rollback rehearsal remain pending. No blind run, dictionary promotion, or public deployment was performed.
