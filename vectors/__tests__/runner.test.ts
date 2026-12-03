import test from "node:test";
import assert from "node:assert/strict";
import { canonicalVectors } from "../index.ts";
import { runLayer } from "../adapters/notImplemented.ts";
import { matchesExpected } from "../adapters/matchesExpected.ts";
import type { CanonicalVector } from "../types.ts";

test("generic runner metadata: tests_layers correspond exactly to expected layers", () => {
  for (const vector of canonicalVectors) {
    assert.deepEqual(Object.keys(vector.expected).sort(), [...vector.tests_layers].sort());
  }
});

// Execute every implemented layer, including those in partially implemented vectors.
// Keep exactly one skipped test per pending vector for the baseline accounting.
for (const vector of canonicalVectors) {
  const fixture: CanonicalVector = vector;
  const pending = fixture.tests_layers.some(layer => runLayer(fixture, layer).status === "NOT_IMPLEMENTED");
  test(`${fixture.vector_id} implemented layer assertions`, () => {
    for (const layer of fixture.tests_layers) {
      const result = runLayer(fixture, layer);
      assert.equal(result.layer, layer);
      if (result.status === "NOT_IMPLEMENTED") continue;
      assert.equal(result.status, "PASS");
      assert.ok(fixture.expected[layer] && matchesExpected(result.value, fixture.expected[layer]?.value),
        `Fixture mismatch for ${fixture.vector_id}/${layer}: ${JSON.stringify(result)}`);
    }
  });
  if (pending) test(`${fixture.vector_id} pending implementation`, { skip: "NOT_IMPLEMENTED" }, () => {
    throw new Error("Pending vector cannot pass");
  });
}
