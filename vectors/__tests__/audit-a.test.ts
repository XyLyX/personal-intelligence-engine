import test from "node:test";
import assert from "node:assert/strict";
import { canonicalVectors } from "../index.ts";
import { invariantRegistry } from "../invariants.ts";

test("Audit A: every registered invariant has at least one direct vector", () => {
  const uncovered = invariantRegistry.filter((invariant) =>
    !canonicalVectors.some(
      (v) => v.direct_coverage && (v.protects as readonly string[]).includes(invariant)
    )
  );
  assert.deepEqual(uncovered, []);
});

test("Audit A: every vector protects at least one invariant", () => {
  assert.deepEqual(canonicalVectors.filter((v) => Array.from(v.protects).length === 0), []);
});
