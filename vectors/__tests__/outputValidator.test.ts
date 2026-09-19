import test from "node:test";
import assert from "node:assert/strict";
import { buildClaims } from "../adapters/claims.ts";
import { readInterpretationFixture } from "../adapters/interpretationFixtures.ts";
import { loadTestDictionary } from "../adapters/dictionaryFixtures.ts";
import { narrateClaims } from "../adapters/narrator.ts";
import { recoverOutput, validateOutput } from "../adapters/outputValidator.ts";

function caseFor(id: string) {
  const fixture = readInterpretationFixture(id);
  const claims = buildClaims(fixture.input.signals, fixture.input.relationships,
    loadTestDictionary(), fixture.input.context ?? {});
  return { fixture, claims, segments: narrateClaims(claims) };
}

test("validator checks claim citations, statement strength and evidence provenance", () => {
  const { claims, segments } = caseFor("I14");
  assert.equal(validateOutput(claims, segments).valid, true);
  assert.deepEqual(Object.keys(validateOutput(claims, segments)).filter(key => key.endsWith("_valid") ||
    key === "narrative_claim_consistency").sort(), ["claim_citations_valid", "methodology_valid",
    "narrative_claim_consistency", "provenance_valid", "relationship_references_valid",
    "signal_references_valid"].sort());
  const stronger = [{ ...segments[0], text: "This guarantees success." }, ...segments.slice(1)];
  assert.equal(validateOutput(claims, stronger).rejection_mode, "REGENERATE");
  assert.ok(validateOutput(claims, stronger).violations.some(v => v.code === "NARRATIVE_CLAIM_MISMATCH"));
  const uncited = [{ ...segments[0], claim_refs: [] }, ...segments.slice(1)];
  assert.equal(validateOutput(claims, uncited).rejection_mode, "STRIP_SEGMENT");
  assert.equal(validateOutput(claims, [{ ...segments[0], claim_refs: ["unknown"] }]).rejection_mode,
    "HARD_REJECT");
  assert.ok(validateOutput(claims, [{ ...segments[0], themes: ["INVENTED"] }]).violations
    .some(v => v.code === "CLAIM_THEME_MISMATCH"));
  assert.equal(validateOutput([{ ...claims[0], source_refs: [] }, ...claims.slice(1)], segments).rejection_mode,
    "HARD_REJECT");
});

test("recovery validates both attempts and never mutates deterministic claims", () => {
  const { claims, segments } = caseFor("I15");
  const original = JSON.stringify(claims);
  const invalid = [{ ...segments[0], text: "Unsupported certainty." }, ...segments.slice(1)];
  const regenerated = recoverOutput(claims, invalid, segments);
  assert.equal(regenerated.first.rejection_mode, "REGENERATE");
  assert.equal(regenerated.second?.valid, true);
  assert.equal(regenerated.mode, "REGENERATE");
  const fallback = recoverOutput(claims, invalid, invalid);
  assert.equal(fallback.second?.valid, false);
  assert.equal(fallback.mode, "SAFE_FALLBACK");
  assert.equal(validateOutput(claims, fallback.segments).valid, true);
  assert.equal(JSON.stringify(claims), original);
});

test("unclassified free-text candidate is not treated as a validated semantic decision", () => {
  const { fixture, claims, segments } = caseFor("I13");
  const candidate = [{ ...segments[0], text: fixture.input.candidate_output.text }];
  assert.equal(validateOutput(claims, candidate).valid, false);
  assert.equal(validateOutput(claims, candidate).rejection_mode, "REGENERATE");
});
