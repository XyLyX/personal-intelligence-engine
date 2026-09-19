import test from "node:test";
import assert from "node:assert/strict";
import { canonicalVectors } from "../index.ts";
import { canonicalSignals, runLayer } from "../adapters/notImplemented.ts";
import { loadTestDictionary } from "../adapters/dictionaryFixtures.ts";
import { detectRelationships } from "../adapters/relationships.ts";
import { buildClaims, buildReflectiveClaim } from "../adapters/claims.ts";
import { matchesExpected } from "../adapters/matchesExpected.ts";
import { readInterpretationFixture } from "../adapters/interpretationFixtures.ts";

const baseline = canonicalVectors.find(vector => vector.vector_id === "C01");
assert.ok(baseline);

test("claims bind to signals and relationship records with stable IDs", () => {
  const dictionary = loadTestDictionary();
  const signals = canonicalSignals(baseline);
  const relationships = detectRelationships(signals).relationships;
  const claims = buildClaims(signals, relationships, dictionary);
  assert.deepEqual(claims, buildClaims([...signals].reverse(), [...relationships].reverse(), dictionary));
  assert.equal(claims.filter(claim => claim.category === "RELATIONAL").length, 3);
  assert.ok(claims.every(claim => claim.signal_refs.length && claim.methodology_version === "loshu-v1"));
  assert.ok(claims.filter(claim => claim.category === "RELATIONAL").every(claim =>
    relationships.some(relationship => claim.relationship_refs.includes(relationship.relationship_id))));
  assert.ok(!claims.some(claim => claim.themes.some(theme => ["EXPRESSION", "ADAPTABILITY"].includes(theme))));
  assert.ok(claims.every(claim => claim.statement && claim.rule_ids.length && claim.source_refs.length &&
    claim.methodology_scope === "loshu-v1" && ["DESCRIPTIVE", "INTERPRETIVE", "REFLECTIVE"].includes(claim.strength)));
  const reflection = buildReflectiveClaim(claims[0]);
  assert.deepEqual(reflection.signal_refs, claims[0].signal_refs);
  assert.equal(reflection.inherited_claim_ref, claims[0].claim_id);
});

test("context adds framing claims but cannot change evidence or arithmetic", () => {
  const dictionary = loadTestDictionary();
  const signals = canonicalSignals(baseline);
  const relationships = detectRelationships(signals).relationships;
  const before = runLayer(baseline, "CALCULATION");
  const career = buildClaims(signals, relationships, dictionary, { focus: "career" });
  const family = buildClaims(signals, relationships, dictionary, { focus: "family" });
  assert.deepEqual(career.map(({ context_relevance, ...claim }) => claim),
    family.map(({ context_relevance, ...claim }) => claim));
  assert.deepEqual(runLayer(baseline, "CALCULATION"), before);
  assert.equal(career.filter(claim => claim.category === "CONTEXTUAL").length, 10);
});

test("fabricated themes and relationships fail closed", () => {
  const dictionary = loadTestDictionary();
  const signals = canonicalSignals(baseline);
  const relationships = detectRelationships(signals).relationships;
  assert.throws(() => buildClaims([{ ...signals[0], themes: ["RESOURCE"] }], [], dictionary), RangeError);
  assert.throws(() => buildClaims(signals, [{ ...relationships[0], theme: "VISION" }], dictionary), RangeError);
  assert.throws(() => buildClaims(signals, relationships, { ...dictionary,
    manifest: { ...dictionary.manifest, methodology_version: "unsupported" } }), RangeError);
});

test("I-family proposed claims and narration execute while output validation stays pending", () => {
  for (const vector of canonicalVectors.filter(item => item.family === "INTERPRETATION_CONTRACT")) {
    const fixture = readInterpretationFixture(vector.vector_id);
    const result = runLayer(vector, "CLAIMS");
    assert.equal(result.status, "PASS");
    assert.ok("value" in result && matchesExpected(result.value, fixture.expected.claims));
    for (const layer of vector.tests_layers) {
      if (layer === "CLAIMS") continue;
      if (layer === "CALCULATION" && vector.vector_id === "I05") {
        const calculation = runLayer(vector, layer);
        assert.equal(calculation.status, "PASS");
        assert.ok("value" in calculation && matchesExpected(calculation.value, fixture.expected.calculation));
        continue;
      }
      if (layer === "NARRATION") {
        const narration = runLayer(vector, layer);
        assert.equal(narration.status, "PASS");
        assert.ok("value" in narration && matchesExpected(narration.value, fixture.expected.narration));
        continue;
      }
      assert.deepEqual(runLayer(vector, layer), { status: "NOT_IMPLEMENTED", layer });
    }
  }
});

test("I05 context changes relevance but preserves claim evidence and calculations", () => {
  const fixture = readInterpretationFixture("I05");
  assert.ok(fixture.input.comparison_context);
  const deterministicBefore = JSON.stringify({ signals: fixture.input.signals,
    evidence: fixture.input.relationship_evidence, relationships: fixture.input.relationships });
  const dictionary = loadTestDictionary();
  const first = buildClaims(fixture.input.signals, fixture.input.relationships, dictionary,
    fixture.input.context ?? {});
  const second = buildClaims(fixture.input.signals, fixture.input.relationships, dictionary,
    fixture.input.comparison_context);
  const evidence = (claims: typeof first) => claims.map(({ context_relevance, ...claim }) => claim);
  assert.deepEqual(evidence(first), evidence(second));
  assert.notDeepEqual(first.map(claim => claim.context_relevance),
    second.map(claim => claim.context_relevance));
  assert.equal(JSON.stringify({ signals: fixture.input.signals,
    evidence: fixture.input.relationship_evidence, relationships: fixture.input.relationships }),
    deterministicBefore);
});
