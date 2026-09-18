import type { CanonicalVector, VectorLayer } from "../types.ts";
export type AdapterResult = { status: "NOT_IMPLEMENTED"; layer: VectorLayer };
export function runLayer(_vector: CanonicalVector, layer: VectorLayer): AdapterResult {
  return { status: "NOT_IMPLEMENTED", layer };
}
