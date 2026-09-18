import type { CanonicalVector, VectorLayer } from "../types.ts";
import { validateInput, type ValidationValue } from "./validation.ts";
import { reduceToDigit, type ReductionResult } from "./reduction.ts";
import { buildGrid } from "./grid.ts";
export type AdapterResult =
  | { status: "NOT_IMPLEMENTED"; layer: VectorLayer }
  | { status: "PASS"; layer: "VALIDATION"; value: ValidationValue }
  | { status: "PASS"; layer: "CALCULATION"; value: ReductionResult | {
    raw_digits: readonly number[];
    grid_digits: readonly number[];
    zero_count: number;
    frequency_1: number;
    frequency_2: number;
    grid_contains_zero: boolean;
  } };
export function runLayer(vector: CanonicalVector, layer: VectorLayer): AdapterResult {
  if (layer === "VALIDATION") {
    return { status: "PASS", layer, value: validateInput(vector.input) };
  }
  if (layer === "CALCULATION" && vector.family === "BOUNDARY" &&
      typeof vector.input.raw === "number") {
    return { status: "PASS", layer, value: reduceToDigit(vector.input.raw) };
  }
  if (layer === "CALCULATION" && (vector.vector_id === "C02" || vector.vector_id === "B07")) {
    const grid = buildGrid(vector.input.dob as string);
    return { status: "PASS", layer, value: {
      raw_digits: grid.raw_digits,
      grid_digits: grid.grid_digits,
      zero_count: grid.zero_count,
      frequency_1: grid.frequencies[1],
      frequency_2: grid.frequencies[2],
      grid_contains_zero: grid.grid_digits.includes(0),
    } };
  }
  return { status: "NOT_IMPLEMENTED", layer };
}
