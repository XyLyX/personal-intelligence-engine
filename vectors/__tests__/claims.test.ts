import test from "node:test";
import assert from "node:assert/strict";
import { canonicalVectors } from "../index.ts";
import { canonicalSignals, runLayer } from "../adapters/notImplemented.ts";
import { loadTestDictionary } from "../adapters/dictionaryFixtures.ts";
import { detectRelationships } from "../adapters/relationships.ts";
import { buildClaims, buildReflectiveClaim } from "../adapters/claims.ts";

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
    relationships.some(relationship => relationship.relationship_id === claim.relationship_ref)));
  assert.ok(!claims.some(claim => ["EXPRESSION", "ADAPTABILITY"].includes(claim.theme)));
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
  assert.deepEqual(career.map(({ context_focus, ...claim }) => claim),
    family.map(({ context_focus, ...claim }) => claim));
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

test("I-family fixture placeholders remain pending across their declared layers", () => {
  for (const vector of canonicalVectors.filter(item => item.family === "INTERPRETATION_CONTRACT")) {
    for (const layer of vector.tests_layers) {
      assert.deepEqual(runLayer(vector, layer), { status: "NOT_IMPLEMENTED", layer });
    }
  }
});

 // Derived TEST_ONLY cases for I01–I04. These exercise the claim builder,
 // not the unimplemented narration/output validator.
test("I01 derived: missing grid digit alone generates no claim", () => {
  const dictionary = loadTestDictionary();
  const missing = canonicalSignals(baseline).find(s => s.source === "GRID" && s.state === "UNDERREPRESENTED");
  assert.ok(missing);
  assert.deepEqual(buildClaims([missing], [], dictionary), []);
});
test("I02 derived: claim builder emits bounded structured observations", () => {
  const dictionary = loadTestDictionary();
  const signals = canonicalSignals(baseline);
  const claims = buildClaims(signals, detectRelationships(signals).relationships, dictionary);
  assert.ok(claims.length > 0);
  for (const claim of claims) {
    assert.ok(["OBSERVED", "ALIGNED", "REINFORCED"].includes(claim.strength));
    assert.ok(["THEMATIC", "RELATIONAL"].includes(claim.category));
    assert.equal(claim.context_focus, null);
  }
});
test("I03 derived: fabricated thirteenth theme rejected", () => {
  const dictionary = loadTestDictionary();
  const signal = canonicalSignals(baseline).find(s => s.state !== "UNDERREPRESENTED");
  assert.ok(signal);
  const invalid = { ...signal, themes: ["DESTINY"] } as unknown as typeof signal;
  assert.throws(() => buildClaims([invalid], [], dictionary), RangeError);
});
test("I04 derived: claim references resolve to supplied evidence", () => {
  const dictionary = loadTestDictionary();
  const signals = canonicalSignals(baseline);
  const claims = buildClaims(signals, detectRelationships(signals).relationships, dictionary);
  assert.ok(claims.length > 0);
  for (const claim of claims) {
    assert.ok(claim.signal_refs.length > 0);
    for (const ref of claim.signal_refs) {
      assert.ok(signals.some(s => s.state !== "UNDERREPRESENTED" &&
        s.themes.includes(claim.theme) && ref === `${s.rule_id}:${s.trace_ref}`));
    }
  }
  const signal = signals.find(s => s.state !== "UNDERREPRESENTED");
  assert.ok(signal);
  assert.throws(() => buildClaims([{ ...signal, trace_ref: "" }], [], dictionary), RangeError);
});
