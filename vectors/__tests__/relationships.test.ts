import test from "node:test";
import assert from "node:assert/strict";
import { canonicalVectors } from "../index.ts";
import { canonicalSignals, runLayer } from "../adapters/notImplemented.ts";
import { matchesExpected } from "../adapters/matchesExpected.ts";
import { detectRelationships, type RelationshipSignal } from "../adapters/relationships.ts";
import type { CanonicalVector } from "../types.ts";

const vector = (id: string) => {
  const found = canonicalVectors.find(item => item.vector_id === id);
  assert.ok(found);
  return found as CanonicalVector;
};

test("C01 emits ten evidence records and three canonically ordered reinforced relationships", () => {
  const signals = canonicalSignals(vector("C01"));
  const result = detectRelationships(signals);
  assert.equal(result.evidence.length, 10);
  assert.deepEqual(result.relationships.map(item => item.relationship_id), [
    "rel:loshu-v1:RELATIONSHIP", "rel:loshu-v1:RESPONSIBILITY", "rel:loshu-v1:HARMONY",
  ]);
  assert.ok(result.evidence.every(item => item.trace_refs.length && item.rule_ids.length));
  assert.deepEqual(result, detectRelationships([...signals].reverse()));
  assert.ok(!JSON.stringify(result).includes("TENSION"));
  assert.ok(matchesExpected((runLayer(vector("C01"), "RELATIONSHIPS") as { value: object }).value,
    vector("C01").expected.RELATIONSHIPS?.value));
});

test("C13–C17 preserve distinct-layer counting and neutral evidence", () => {
  for (const id of ["C13", "C14", "C15", "C16", "C17"]) {
    const fixture = vector(id);
    const result = runLayer(fixture, "RELATIONSHIPS");
    assert.equal(result.status, "PASS");
    assert.ok("value" in result && matchesExpected(result.value, fixture.expected.RELATIONSHIPS?.value), id);
  }
  const threeFoundation = (runLayer(vector("C15"), "RELATIONSHIPS") as { value: { qualifying_layers: string[]; relationship_ref: string | null } }).value;
  assert.deepEqual(threeFoundation.qualifying_layers, ["FOUNDATION"]);
  assert.equal(threeFoundation.relationship_ref, null);
});

test("underrepresented evidence does not qualify, and invalid signal identity fails closed", () => {
  const fixture = vector("C09");
  const result = runLayer(fixture, "RELATIONSHIPS");
  assert.ok("value" in result && matchesExpected(result.value, fixture.expected.RELATIONSHIPS?.value));
  const signals = canonicalSignals(vector("C01"));
  const corrupt: RelationshipSignal = { ...signals[0], content_hash: "different" };
  assert.throws(() => detectRelationships([signals[0], corrupt]), RangeError);
  assert.throws(() => detectRelationships([{ ...signals[0], themes: ["UNKNOWN"] }]), RangeError);
});
