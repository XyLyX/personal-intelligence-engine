import { isDeepStrictEqual } from "node:util";

// Fixture expectations are assertions on named fields, not snapshots of every
// additional diagnostic field an implementation may safely return.
export function matchesExpected(actual: unknown, expected: unknown): boolean {
  if (expected !== null && typeof expected === "object" && !Array.isArray(expected)) {
    if (actual === null || typeof actual !== "object" || Array.isArray(actual)) return false;
    return Object.entries(expected).every(([key, value]) =>
      Object.hasOwn(actual, key) &&
      matchesExpected((actual as Record<string, unknown>)[key], value));
  }
  return isDeepStrictEqual(actual, expected);
}
