import type { CanonicalVector, VectorLayer } from "../types.ts";
import { validateInput, type ValidationValue } from "./validation.ts";
import { reduceToDigit, type ReductionResult } from "./reduction.ts";
export type AdapterResult =
  | { status: "NOT_IMPLEMENTED"; layer: VectorLayer }
  | { status: "PASS"; layer: "VALIDATION"; value: ValidationValue }
  | { status: "PASS"; layer: "CALCULATION"; value: ReductionResult };
export function runLayer(vector: CanonicalVector, layer: VectorLayer): AdapterResult {
  if (layer === "VALIDATION") {
    return { status: "PASS", layer, value: validateInput(vector.input) };
  }
  if (layer === "CALCULATION" && vector.family === "BOUNDARY" &&
      typeof vector.input.raw === "number") {
    return { status: "PASS", layer, value: reduceToDigit(vector.input.raw) };
  }
  return { status: "NOT_IMPLEMENTED", layer };
}
