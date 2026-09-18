import type { CanonicalVector, VectorLayer } from "../types.ts";
import { validateInput, type ValidationValue } from "./validation.ts";
export type AdapterResult =
  | { status: "NOT_IMPLEMENTED"; layer: VectorLayer }
  | { status: "PASS"; layer: "VALIDATION"; value: ValidationValue };
export function runLayer(vector: CanonicalVector, layer: VectorLayer): AdapterResult {
  if (layer === "VALIDATION") {
    return { status: "PASS", layer, value: validateInput(vector.input) };
  }
  return { status: "NOT_IMPLEMENTED", layer };
}
