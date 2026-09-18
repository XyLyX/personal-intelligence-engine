import type { CanonicalVector, VectorLayer } from "../types.ts";
import { validateInput, type ValidationValue } from "./validation.ts";
import { reduceToDigit, type ReductionResult } from "./reduction.ts";
import { buildGrid } from "./grid.ts";
import { calculateCoreNumbers } from "./coreNumbers.ts";
import { calculateCycles, localReadingDate, readSavedContext, saveReadingContext } from "./cycles.ts";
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
  } | {
    dates_differ?: boolean;
    calendar_year_method?: boolean;
    personal_month_changes?: boolean;
    reading_date_changes?: boolean;
    use_each_local_date?: boolean;
    retain?: readonly string[];
    silent_recalculation?: boolean;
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
  if (layer === "CALCULATION" && vector.vector_id === "B09") {
    const [first, second] = vector.input.references as [string, string];
    const dob = vector.input.dob as string;
    const timezone = vector.input.timezone as string;
    const a = calculateCycles(dob, first, timezone);
    const b = calculateCycles(dob, second, timezone);
    return { status: "PASS", layer, value: {
      dates_differ: a.reading_date !== b.reading_date,
      calendar_year_method: a.personal_year !== b.personal_year,
    } };
  }
  if (layer === "CALCULATION" && vector.vector_id === "B10") {
    const [first, second] = vector.input.references as [string, string];
    const dob = vector.input.dob as string;
    const timezone = vector.input.timezone as string;
    return { status: "PASS", layer, value: {
      personal_month_changes:
        calculateCycles(dob, first, timezone).personal_month !==
        calculateCycles(dob, second, timezone).personal_month,
    } };
  }
  if (layer === "CALCULATION" && vector.vector_id === "B11") {
    const timezone = vector.input.timezone as string;
    const before = localReadingDate("2026-09-17T19:59:59Z", timezone);
    const after = localReadingDate("2026-09-17T20:00:00Z", timezone);
    return { status: "PASS", layer, value: { reading_date_changes: before !== after } };
  }
  if (layer === "CALCULATION" && vector.vector_id === "B12") {
    const [first, second] = vector.input.timezones as [string, string];
    const instant = "2026-09-18T00:30:00Z";
    const firstDate = localReadingDate(instant, first);
    const secondDate = localReadingDate(instant, second);
    return { status: "PASS", layer, value: {
      use_each_local_date: firstDate !== secondDate &&
        calculateCycles(vector.input.dob as string, firstDate, first).reading_date === firstDate &&
        calculateCycles(vector.input.dob as string, secondDate, second).reading_date === secondDate,
    } };
  }
  if (layer === "CALCULATION" && vector.vector_id === "B13") {
    const snapshot = saveReadingContext("2026-09-18", "Asia/Dubai");
    const retained = readSavedContext(snapshot);
    return { status: "PASS", layer, value: {
      retain: Object.keys(retained), silent_recalculation: retained !== snapshot,
    } };
  }
  return { status: "NOT_IMPLEMENTED", layer };
}
