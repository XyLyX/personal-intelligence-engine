import test from "node:test";
import assert from "node:assert/strict";
import { buildGrid } from "../adapters/grid.ts";

test("raw DOB zeroes remain auditable but never enter grid frequencies", () => {
  const grid = buildGrid("2000-01-01");
  assert.deepEqual(grid.raw_digits, [2, 0, 0, 0, 0, 1, 0, 1]);
  assert.deepEqual(grid.grid_digits, [2, 1, 1]);
  assert.equal(grid.zero_count, 5);
  assert.equal(grid.frequencies[1], 2);
  assert.equal(grid.frequencies[2], 1);
  assert.equal(grid.frequencies[0], undefined);
});

test("duplicates count and missing numbers reflect only DOB digits", () => {
  const grid = buildGrid("1974-08-24");
  assert.equal(grid.frequencies[4], 2);
  assert.deepEqual(grid.missing, [3, 5, 6]);
  assert.equal(grid.frequencies[6], 0);
  assert.equal(grid.frequencies[8], 1);
});

test("invalid dates cannot enter the grid", () => {
  assert.throws(() => buildGrid("1900-02-29"), RangeError);
});
