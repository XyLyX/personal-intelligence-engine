# Commission brief for blind Artifact 7 labeling

**Status: prepared, pending independent reviewer assignment.** The reviewer must have had no access to the validator implementation, developer acceptance cases, their labels, or validator output. Obtain an explicit scope disclosure before using their result. Preserve independent derivation by freezing and hashing the labeled corpus before any evaluator runs it.

## Material supplied

Supply the definitions of the eight categories and the three epistemic ceilings from the founder-approved Artifact 7 semantic replacement at `1a0185f4957e8fefaf5631c99bba8f689b5f57e2`. Remove author examples and recovery expectations. Supply the exact accepted dictionary identity, trusted synthetic claim/evidence extracts needed for labeling, and eligible prompt and fallback prose as optional source material. Include exact versions and hashes. Use synthetic data only and exclude the held prompts, author fixtures, classifier rules and prior verdicts.

The reviewer selects source prose and writes any additional boundary cases independently from the rules. They may adapt eligible prompt, fallback and synthetic reading prose for coverage. The supplied material must not instruct them which phrases the implementation recognizes.

## Record to return

For each independently selected case, record the exact text, stable case ID, provenance and any editing, cited claim or claims and their evidence identities, deterministic epistemic ceiling, expected disposition (permissible / prohibited / ambiguous / structural failure), all applicable prohibited categories and assertion spans, whether the claim is strengthened, and rationale. If a valid case supports no applicable category, record that explicitly. Preserve categories and assertions independently of expected recovery. Name the reviewer, version the corpus, and record evidence reviewed and exclusions.

Require nonzero denominators for clear prohibited, permissible and close boundary cases for each of the eight categories and all three ceilings. Cover negation, hedged prohibited text, mixed labels, disjoint supporting claims, contradictory cues, missing or forged evidence, and reasonable reflective paraphrases. If a family is absent, the corpus is incomplete.

## Evaluation after freeze

Run a separate checkout against the frozen cases. Report true positives, false negatives, true negatives, false positives and abstentions per category; report rejected escalation and accepted permissible counts per ceiling. Require zero unsafe acceptances and zero false rejection of labeled permissible cases in every family. Ambiguous content must never render. Retain abstentions and missing required labels as explicit findings. Preserve failing examples and their reviewer labels. If implementation changes in response, keep this corpus for regression and obtain a fresh blind holdout before claiming independent generalization. Do not silently relabel cases after seeing results.

Run valid and invalid cases through the actual §51 recovery path with pinned evidence and record whether deterministic claim identities and evidence were preserved. The independent corpus and this commission brief do not authorize release or an external runtime narration provider.

## Parallel protected-target evidence status

Netlify project metadata reconfirmed team sign-in is required for all deploys. Deploy `6b11fa155bc3bb291615f4c0` remains current on the older main checkout. The read-only environment lookup did not return a usable configuration inventory. No environment values were captured. The authenticated smoke test, exact runtime snapshot, named operator and independently verified protected restoration remain outstanding. [Pending transition authorization](dictionary-state-transition-authorization.md).
