import test from "node:test";
import assert from "node:assert/strict";
import { canonicalVectors } from "../index.ts";
import { runLayer } from "../adapters/notImplemented.ts";

test("generic runner metadata: tests_layers correspond exactly to expected layers", () => {
  for (const vector of canonicalVectors) {
    assert.deepEqual(Object.keys(vector.expected).sort(), [...vector.tests_layers].sort());
  }
});

for (const vector of canonicalVectors) {
  test(`${vector.vector_id} ${vector.name} — pending implementation`, { skip: "NOT_IMPLEMENTED" }, () => {
    throw new Error("NOT_IMPLEMENTED must never execute as PASS");
  });
}

test("NOT_IMPLEMENTED adapters fail closed by layer", () => {
  for (const vector of canonicalVectors) {
    for (const layer of vector.tests_layers) {
      assert.deepEqual(runLayer(vector, layer), { status: "NOT_IMPLEMENTED", layer });
    }
  }
});
