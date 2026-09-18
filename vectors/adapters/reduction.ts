export interface ReductionResult {
  readonly operational: number;
  readonly steps: readonly number[];
}

/** Reduce a positive integer to an operational digit in 1–9.
 * Intermediate 11, 22 and 33 have no exemption in loshu-v1.
 */
export function reduceToDigit(raw: number): ReductionResult {
  if (!Number.isSafeInteger(raw) || raw < 1) {
    throw new RangeError("Reduction requires a positive safe integer");
  }
  const steps = [raw];
  let current = raw;
  while (current > 9) {
    current = String(current).split("").reduce((sum, digit) => sum + Number(digit), 0);
    steps.push(current);
  }
  return { operational: current, steps };
}
