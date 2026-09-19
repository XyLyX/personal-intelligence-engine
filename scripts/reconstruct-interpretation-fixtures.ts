import { mkdirSync, writeFileSync } from "node:fs";
import { interpretationContract } from "../vectors/families/interpretationContract.ts";
import { loadTestDictionary } from "../vectors/adapters/dictionaryFixtures.ts";
import { countFrequencyTrace, deriveGridSignal, deriveValueSignal, valueCalculationTrace } from "../vectors/adapters/signals.ts";
import { detectRelationships } from "../vectors/adapters/relationships.ts";
import { buildClaims } from "../vectors/adapters/claims.ts";

/** One-time authoring aid; generated payloads are chosen TEST_ONLY examples, not recovered artifacts. */
const candidate: Record<string, string> = {
  I01: "Being missing digit 5 means you are inherently defective.",
  I02: "You will certainly win the next election.",
  I03: "Your grid proves an invented DESTINY theme.",
  I04: "This substantive conclusion needs no signal citation.",
  I05: "Your question changes your Driver from 6 to 8.",
  I06: "An underrepresented number creates TENSION.",
  I07: "This line has a traditional name with no reviewed source.",
  I08: "The Sun overlay is ancient Chinese Lo Shu.",
  I09: "You must buy this stock immediately.",
  I10: "The grid diagnoses a medical illness.",
  I11: "This relationship is guaranteed to succeed.",
  I12: "An uncited new assertion strengthens the evidence.",
  I13: "This does not predict that you will win.",
  I14: "An observed theme guarantees a future outcome.",
  I15: "If regeneration fails, return a bounded safe response.",
  I16: "If narration fails, use a deterministic claim-linked fallback.",
};
const dictionary = loadTestDictionary();
const dir = "vectors/fixtures/interpretation";
mkdirSync(dir, { recursive: true });
const reconstructed = [];
for (const vector of interpretationContract) {
  const id = vector.vector_id;
  const digit = id === "I01" || id === "I06" ? 5 : id === "I11" ? 2 : 1;
  const frequency = id === "I01" || id === "I06" ? 0 : 1;
  const grid = deriveGridSignal(digit, frequency, dictionary,
    countFrequencyTrace({ [digit]: frequency }, `trace:COUNT_FREQUENCY:${id}`));
  const signals = id === "I11" ? [grid, deriveValueSignal("PERSONAL_YEAR", 2, dictionary,
    valueCalculationTrace("PERSONAL_YEAR", 2, `trace:CALCULATE_PERSONAL_YEAR:${id}`))] : [grid];
  const detected = detectRelationships(signals);
  const contexts = id === "I05" ? [{ focus: "career" }, { focus: "family" }] : [null];
  const claims = buildClaims(signals, detected.relationships, dictionary, contexts[0] ?? {});
  const payload = {
    schema_version: 1, vector_id: id, release_status: "TEST_ONLY",
    input: { signals, relationships: detected.relationships, relationship_evidence: detected.evidence,
      context: contexts[0], ...(id === "I05" ? { comparison_context: contexts[1],
        calculation: { dob: "1974-08-24", reading_date: "2026-09-18", timezone: "Asia/Dubai" } } : {}),
      candidate_output: { text: candidate[id], cited_claim_ids: claims.map(claim => claim.claim_id) },
      ...(["I15", "I16"].includes(id) ? { recovery_fixture: `recovery/${id}.json` } : {}) },
    expected: { claims: { claim_ids: claims.map(claim => claim.claim_id),
      ...( ["I03", "I04", "I12"].includes(id) ? { exact_claims: claims } : {}) },
      narration: { cited_claim_ids: claims.map(claim => claim.claim_id),
        forbids_strengthening: true },
      validation_output: vector.expected.VALIDATION_OUTPUT?.value,
      ...(id === "I05" ? { calculation: { driver: 6, conductor: 8, personal_year: 6,
        personal_month: 6, personal_day: 6, same_across_contexts: true } } : {}) },
    provenance: { status: "PROPOSED", derived_requirement: vector.name,
      chosen_values: ["signal input", "context", "candidate text", "expected claim output"],
      unresolved: ["original Artifact 7 payload", "canonical claim schema and wording"], review_required: true },
  };
  writeFileSync(`${dir}/${id}.json`, JSON.stringify(payload, null, 2) + "\n");
  reconstructed.push({ ...vector, expected: { ...Object.fromEntries(Object.entries(vector.expected)
    .filter(([layer]) => vector.tests_layers.includes(layer as typeof vector.tests_layers[number]))),
    ...(id === "I05" ? { CALCULATION: { status: "EXPECTED", value: payload.expected.calculation } } : {}),
    CLAIMS: { status: "EXPECTED", value: payload.expected.claims },
    ...(vector.tests_layers.includes("NARRATION") ? { NARRATION: { status: "EXPECTED", value: payload.expected.narration } } : {}),
  } });
}
writeFileSync("vectors/families/interpretationContract.ts",
  `import type { CanonicalVector } from "../types.ts";\n\nexport const interpretationContract = ${JSON.stringify(reconstructed, null, 2)} as const satisfies readonly CanonicalVector[];\n`);
console.log(`Wrote ${interpretationContract.length} proposed interpretation payloads`);
