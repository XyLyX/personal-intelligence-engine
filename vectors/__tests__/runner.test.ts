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

for (const vector of canonicalVectors) {
  if (["C01", "C09"].includes(vector.vector_id)) {
    test(`${vector.vector_id} ${vector.name} — complete multi-layer vector`, () => {
      for (const layer of vector.tests_layers) {
        const result = runLayer(vector, layer);
        assert.equal(result.status, "PASS");
        assert.equal(result.layer, layer);
        assert.ok("value" in result && matchesExpected(result.value, (vector as CanonicalVector).expected[layer]?.value),
          `Fixture mismatch for ${vector.vector_id}/${layer}: ${JSON.stringify(result)}`);
      }
    });
    continue;
  }
  const implementedLayer = vector.tests_layers.length === 1 &&
    (vector.tests_layers[0] === "VALIDATION" ||
      (vector.tests_layers[0] === "SIGNALS" &&
        ["C05", "C06", "C07", "C08", "B08"].includes(vector.vector_id)) ||
      (vector.tests_layers[0] === "RELATIONSHIPS" &&
        ["C13", "C14", "C15", "C16", "C17"].includes(vector.vector_id)) ||
      (vector.tests_layers[0] === "VALIDATION_OUTPUT" && vector.family === "DICTIONARY") ||
      (vector.tests_layers[0] === "CALCULATION" && vector.family === "BOUNDARY" &&
        "raw" in vector.input && typeof vector.input.raw === "number") ||
      (vector.tests_layers[0] === "CALCULATION" &&
        ["C02", "B07", "C03", "C04", "B09", "B10", "B11", "B12", "B13", "C10", "C11", "C12"].includes(vector.vector_id)))
    ? vector.tests_layers[0] : null;
  if (implementedLayer) {
    test(`${vector.vector_id} ${vector.name} — ${implementedLayer.toLowerCase()}`, () => {
      const result = runLayer(vector, implementedLayer);
      assert.equal(result.status, "PASS");
      assert.equal(result.layer, implementedLayer);
      const expected = (vector as CanonicalVector).expected[implementedLayer];
      assert.ok(expected && "value" in result && matchesExpected(result.value, expected.value),
        `Fixture mismatch for ${vector.vector_id}: ${JSON.stringify(result)}`);
    });
  } else {
    test(`${vector.vector_id} ${vector.name} — pending implementation`, { skip: "NOT_IMPLEMENTED" }, () => {
      throw new Error("NOT_IMPLEMENTED must never execute as PASS");
    });
  }
}

test("out-of-scope adapters fail closed by layer", () => {
  for (const vector of canonicalVectors) {
    for (const layer of vector.tests_layers) {
      if (layer === "VALIDATION" ||
        (layer === "CALCULATION" && vector.vector_id === "I05") ||
        (layer === "CLAIMS" && vector.family === "INTERPRETATION_CONTRACT") ||
        (layer === "NARRATION" && vector.family === "INTERPRETATION_CONTRACT") ||
        (layer === "SIGNALS" &&
          ["C01", "C05", "C06", "C07", "C08", "C09", "B08"].includes(vector.vector_id)) ||
        (layer === "RELATIONSHIPS" &&
          ["C01", "C09", "C13", "C14", "C15", "C16", "C17"].includes(vector.vector_id)) ||
        (layer === "VALIDATION_OUTPUT" && vector.family === "DICTIONARY") ||
        (layer === "CALCULATION" && vector.family === "BOUNDARY" &&
          "raw" in vector.input && typeof vector.input.raw === "number") ||
        (layer === "CALCULATION" &&
          ["C02", "B07", "C03", "C04", "B09", "B10", "B11", "B12", "B13", "C01", "C10", "C11", "C12"].includes(vector.vector_id))) continue;
      assert.deepEqual(runLayer(vector, layer), { status: "NOT_IMPLEMENTED", layer });
    }
  }
});
