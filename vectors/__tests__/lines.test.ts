import test from "node:test";
import assert from "node:assert/strict";
import { buildGrid } from "../adapters/grid.ts";
import { detectLines, lineGeometry, lineInterpretation, lineState, stateForPresence } from "../adapters/lines.ts";
import { runLayer } from "../adapters/notImplemented.ts";
import { canonicalVectors } from "../index.ts";
import { matchesExpected } from "../adapters/matchesExpected.ts";

test("eight geometries derive C01 line states from DOB grid", () => {
  assert.equal(Object.keys(lineGeometry).length, 8);
  const vector = canonicalVectors.find(v => v.vector_id === "C01");
  assert.ok(vector);
  const actual = runLayer(vector, "CALCULATION");
  assert.equal(actual.status, "PASS");
  assert.ok("value" in actual && matchesExpected(actual.value, vector.expected.CALCULATION?.value));
  assert.deepEqual(detectLines(buildGrid("1974-08-24")), {
    row_492: "COMPLETE", row_357: "PARTIAL_1", row_816: "PARTIAL_2",
    col_438: "PARTIAL_2", col_951: "PARTIAL_2", col_276: "PARTIAL_2",
    diag_456: "PARTIAL_1", diag_258: "PARTIAL_2",
  });
});

test("repetition never substitutes for a distinct missing member", () => {
  assert.equal(lineState([4, 9, 2], { 4: 100, 9: 1, 2: 0 }), "PARTIAL_2");
  assert.deepEqual([3, 2, 1, 0].map(stateForPresence),
    ["COMPLETE", "PARTIAL_2", "PARTIAL_1", "EMPTY"]);
  assert.throws(() => lineState([4, 4, 2], { 4: 2, 2: 1 }), RangeError);
});

test("partial line interpretations remain null", () => {
  assert.deepEqual(lineInterpretation("PARTIAL_1"), { interpretation: null, traditional_name: null });
  assert.deepEqual(lineInterpretation("PARTIAL_2"), { interpretation: null, traditional_name: null });
});
