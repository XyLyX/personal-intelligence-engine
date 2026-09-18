import test from "node:test";
import assert from "node:assert/strict";
import { canonicalVectors } from "../index.ts";

test("Audit B: canonical inventory is exactly 83 with locked family counts", () => {
  assert.equal(canonicalVectors.length, 83);
  const families = ["CONFORMANCE","BOUNDARY","ADVERSARIAL","DICTIONARY","INTERPRETATION_CONTRACT"] as const;
  const counts = Object.fromEntries(families.map(f => [f, canonicalVectors.filter(v => v.family === f).length]));
  assert.deepEqual(counts, { CONFORMANCE: 17, BOUNDARY: 13, ADVERSARIAL: 21, DICTIONARY: 16, INTERPRETATION_CONTRACT: 16 });
});

test("Audit B: vector IDs are unique and no vector is orphaned", () => {
  const ids = canonicalVectors.map(v => v.vector_id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(canonicalVectors.filter(v => Array.from(v.protects).length === 0), []);
});

test("Audit B: C13–C17 locked relationship amendments are present", () => {
  const ids = canonicalVectors.filter(v => v.family === "CONFORMANCE").map(v => v.vector_id);
  for (const id of ["C13","C14","C15","C16","C17"]) {
    assert.ok((ids as readonly string[]).includes(id));
  }
});
