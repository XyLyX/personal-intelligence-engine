import type { CanonicalVector, VectorLayer } from "../types.ts";
import { validateInput, type ValidationValue } from "./validation.ts";
import { reduceToDigit, type ReductionResult } from "./reduction.ts";
import { buildGrid } from "./grid.ts";
import { calculateCoreNumbers } from "./coreNumbers.ts";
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
  } | {
    driver?: number;
    conductor?: number;
    grid_frequency_6?: number;
    grid_frequency_8?: number;
    conductor_digits: readonly number[];
    conductor_sum: number;
    driver_steps: readonly number[];
    conductor_steps: readonly number[];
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
  if (layer === "CALCULATION" && (vector.vector_id === "C03" || vector.vector_id === "C04")) {
    const dob = vector.input.dob as string;
    const numbers = calculateCoreNumbers(dob);
    const grid = buildGrid(dob);
    return { status: "PASS", layer, value: vector.vector_id === "C03"
      ? { driver: numbers.driver.operational, grid_frequency_6: grid.frequencies[6],
        conductor_digits: numbers.conductor_digits, conductor_sum: numbers.conductor_sum,
        driver_steps: numbers.driver.steps, conductor_steps: numbers.conductor.steps }
      : { conductor: numbers.conductor.operational, grid_frequency_8: grid.frequencies[8],
        conductor_digits: numbers.conductor_digits, conductor_sum: numbers.conductor_sum,
        driver_steps: numbers.driver.steps, conductor_steps: numbers.conductor.steps } };
  }
  return { status: "NOT_IMPLEMENTED", layer };
}
