import type { GridResult } from "./grid.ts";

export type LineState = "COMPLETE" | "PARTIAL_2" | "PARTIAL_1" | "EMPTY";
export const lineGeometry = {
  row_492: [4, 9, 2], row_357: [3, 5, 7], row_816: [8, 1, 6],
  col_438: [4, 3, 8], col_951: [9, 5, 1], col_276: [2, 7, 6],
  diag_456: [4, 5, 6], diag_258: [2, 5, 8],
} as const;

export function stateForPresence(present: number): LineState {
  if (!Number.isInteger(present) || present < 0 || present > 3) {
    throw new RangeError("Line presence must be an integer from zero to three");
  }
  return (["EMPTY", "PARTIAL_1", "PARTIAL_2", "COMPLETE"] as const)[present];
}

export function lineState(pattern: readonly number[], frequencies: Readonly<Record<number, number>>): LineState {
  if (pattern.length !== 3 || new Set(pattern).size !== 3 ||
      pattern.some(digit => !Number.isInteger(digit) || digit < 1 || digit > 9)) {
    throw new RangeError("Line requires three distinct digits from one to nine");
  }
  return stateForPresence(pattern.filter(digit => (frequencies[digit] ?? 0) > 0).length);
}

export function detectLines(grid: GridResult): Record<keyof typeof lineGeometry, LineState> {
  return Object.fromEntries(Object.entries(lineGeometry).map(([name, pattern]) =>
    [name, lineState(pattern, grid.frequencies)])) as Record<keyof typeof lineGeometry, LineState>;
}

export function lineInterpretation(_state: LineState): {
  interpretation: null; traditional_name: null;
} {
  return { interpretation: null, traditional_name: null };
}
