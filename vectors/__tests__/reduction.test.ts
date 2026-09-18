import test from "node:test";
import assert from "node:assert/strict";
import { reduceToDigit } from "../adapters/reduction.ts";

test("master-number intermediates reduce to one digit", () => {
  assert.deepEqual([11, 22, 33].map(reduceToDigit), [
    { operational: 2, steps: [11, 2] },
    { operational: 4, steps: [22, 4] },
    { operational: 6, steps: [33, 6] },
  ]);
});

test("multi-step reductions retain the complete trace", () => {
  assert.deepEqual(reduceToDigit(999), { operational: 9, steps: [999, 27, 9] });
  assert.deepEqual(reduceToDigit(8), { operational: 8, steps: [8] });
});

test("zero, negatives, fractions and unsafe integers reject", () => {
  for (const raw of [0, -11, 2.5, Number.MAX_SAFE_INTEGER + 1, Infinity, NaN]) {
    assert.throws(() => reduceToDigit(raw), RangeError);
  }
});
