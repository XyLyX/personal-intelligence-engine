import test from "node:test";
import assert from "node:assert/strict";
import { calculateCoreNumbers } from "../adapters/coreNumbers.ts";
import { buildGrid } from "../adapters/grid.ts";

test("Driver reduces only the day and does not alter the grid", () => {
  const numbers = calculateCoreNumbers("1990-01-24");
  assert.deepEqual(numbers.driver, { operational: 6, steps: [24, 6] });
  assert.equal(buildGrid("1990-01-24").frequencies[6], 0);
});

test("Conductor sums all DOB digits, records trace and does not alter the grid", () => {
  const numbers = calculateCoreNumbers("1974-08-24");
  assert.deepEqual(numbers.conductor_digits, [1, 9, 7, 4, 0, 8, 2, 4]);
  assert.equal(numbers.conductor_sum, 35);
  assert.deepEqual(numbers.conductor, { operational: 8, steps: [35, 8] });
  assert.equal(buildGrid("1974-08-24").frequencies[8], 1);
});

test("invalid DOB cannot produce Driver or Conductor", () => {
  assert.throws(() => calculateCoreNumbers("1900-02-29"), RangeError);
});
