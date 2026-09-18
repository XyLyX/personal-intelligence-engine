import { validateDate } from "./validation.ts";

export interface GridResult {
  readonly raw_digits: readonly number[];
  readonly grid_digits: readonly number[];
  readonly zero_count: number;
  readonly frequencies: Readonly<Record<number, number>>;
  readonly missing: readonly number[];
}

/** Count only raw DOB digits. Driver and Conductor are never inserted. */
export function buildGrid(dob: string): GridResult {
  const validation = validateDate(dob);
  if (!("valid" in validation) || !validation.valid) {
    throw new RangeError("Grid requires a valid canonical DOB");
  }
  const raw_digits = [...validation.normalized.replaceAll("-", "")].map(Number);
  const grid_digits = raw_digits.filter(digit => digit !== 0);
  const frequencies = Object.fromEntries(
    Array.from({ length: 9 }, (_, i) => [i + 1, grid_digits.filter(d => d === i + 1).length]),
  );
  return {
    raw_digits,
    grid_digits,
    zero_count: raw_digits.length - grid_digits.length,
    frequencies,
    missing: Array.from({ length: 9 }, (_, i) => i + 1).filter(digit => frequencies[digit] === 0),
  };
}
