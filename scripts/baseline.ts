import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { matchesExpected } from "../vectors/adapters/matchesExpected.ts";
import { canonicalVectors } from "../vectors/index.ts";
import { invariantRegistry } from "../vectors/invariants.ts";
import { runLayer } from "../vectors/adapters/notImplemented.ts";
import type { VectorFamily, VectorLayer } from "../vectors/types.ts";

const families: readonly VectorFamily[] = [
  "CONFORMANCE", "BOUNDARY", "ADVERSARIAL", "DICTIONARY", "INTERPRETATION_CONTRACT",
];
const layers: readonly VectorLayer[] = [
  "VALIDATION", "CALCULATION", "SIGNALS", "RELATIONSHIPS",
  "CLAIMS", "NARRATION", "VALIDATION_OUTPUT",
];
type Counts = { implemented: number; pending: number; incorrectly_passing: number };
const counts = (): Counts => ({ implemented: 0, pending: 0, incorrectly_passing: 0 });

const testRun = spawnSync(
  process.execPath,
  ["--experimental-strip-types", "--test", "--test-reporter=tap", "vectors/__tests__/audit-a.test.ts",
    "vectors/__tests__/audit-b.test.ts", "vectors/__tests__/runner.test.ts",
    "vectors/__tests__/validation.test.ts", "vectors/__tests__/reduction.test.ts",
    "vectors/__tests__/grid.test.ts", "vectors/__tests__/coreNumbers.test.ts",
    "vectors/__tests__/cycles.test.ts", "vectors/__tests__/lines.test.ts",
    "vectors/__tests__/dictionaryLoader.test.ts", "vectors/__tests__/signals.test.ts",
    "vectors/__tests__/relationships.test.ts", "vectors/__tests__/claims.test.ts"],
  { encoding: "utf8" },
);
process.stdout.write(testRun.stdout ?? "");
process.stderr.write(testRun.stderr ?? "");

function total(key: string): number {
  const match = (testRun.stdout ?? "").match(new RegExp(`^# ${key} (\\d+)$`, "m"));
  if (!match) throw new Error(`Missing test-runner total: ${key}`);
  return Number(match[1]);
}

const byFamily = Object.fromEntries(
  families.map(family => [family, canonicalVectors.filter(v => v.family === family).length]),
) as Record<VectorFamily, number>;
const byLayer = Object.fromEntries(layers.map(layer => [layer, counts()])) as Record<VectorLayer, Counts>;
const ids = canonicalVectors.map(v => v.vector_id);
const duplicateIds = ids.length - new Set(ids).size;
const orphans = canonicalVectors.filter(v => v.protects.length === 0).length;
const uncovered = invariantRegistry.filter(invariant =>
  !canonicalVectors.some(v => v.direct_coverage && (v.protects as readonly string[]).includes(invariant))
).length;
const vectorsWithoutInvariants = orphans;
const amendmentsPresent = ["C13", "C14", "C15", "C16", "C17"].every(id =>
  canonicalVectors.some(v => v.family === "CONFORMANCE" && v.vector_id === id)
);
const behavior = counts();
for (const vector of canonicalVectors) {
  let pending = false;
  let incorrect = false;
  for (const layer of vector.tests_layers) {
    const result: unknown = runLayer(vector, layer);
    const expected = vector.expected[layer];
    const state = result && typeof result === "object" && "status" in result
      ? (result as { status: unknown; layer?: unknown; value?: unknown })
      : null;
    if (state?.status === "NOT_IMPLEMENTED" && state.layer === layer) {
      byLayer[layer].pending++;
      pending = true;
    } else if (state?.status === "PASS" && state.layer === layer &&
      expected && matchesExpected(state.value, expected.value)) {
      byLayer[layer].implemented++;
    } else {
      byLayer[layer].incorrectly_passing++;
      incorrect = true;
    }
  }
  if (incorrect) behavior.incorrectly_passing++;
  else if (pending) behavior.pending++;
  else behavior.implemented++;
}

const testTotals = {
  discovered: total("tests"),
  passed: total("pass"),
  skipped_not_implemented: total("skipped"),
  failed: total("fail"),
};
const skippedCases = (testRun.stdout ?? "").match(/^ok \d+ .* # SKIP NOT_IMPLEMENTED$/gm) ?? [];
const report = {
  generated_at: new Date().toISOString(),
  methodology_version: "loshu-v1",
  vector_inventory: { total: canonicalVectors.length, by_family: byFamily },
  audit_a: {
    status: uncovered === 0 && vectorsWithoutInvariants === 0 ? "PASS" : "FAIL",
    invariants_total: invariantRegistry.length,
    uncovered,
    vectors_without_invariants: vectorsWithoutInvariants,
  },
  audit_b: {
    status: canonicalVectors.length === 83 &&
      isDeepStrictEqual(Object.values(byFamily), [17, 13, 21, 16, 16]) &&
      duplicateIds === 0 && orphans === 0 && amendmentsPresent ? "PASS" : "FAIL",
    vectors_total: canonicalVectors.length,
    duplicate_ids: duplicateIds,
    orphans,
    amendments_present: { C13_to_C17: amendmentsPresent },
  },
  behavior: { total: canonicalVectors.length, ...behavior, by_layer: byLayer },
  tests: testTotals,
};
mkdirSync("ci", { recursive: true });
writeFileSync("ci/baseline-report.json", JSON.stringify(report, null, 2) + "\n");
console.log("Baseline report: ci/baseline-report.json");

if (testRun.error || testRun.status !== 0 ||
  report.audit_a.status !== "PASS" || report.audit_b.status !== "PASS" ||
  report.behavior.incorrectly_passing !== 0 ||
  report.tests.skipped_not_implemented !== report.behavior.pending ||
  skippedCases.length !== report.tests.skipped_not_implemented) {
  process.exitCode = 1;
}

const fixtureAudit = spawnSync(process.execPath, ["--experimental-strip-types", "scripts/fixture-audit.ts"], { encoding: "utf8" });
process.stdout.write(fixtureAudit.stdout ?? "");
process.stderr.write(fixtureAudit.stderr ?? "");
if (fixtureAudit.error || fixtureAudit.status !== 0) process.exitCode = 1;

const prototypeSmoke = spawnSync(process.execPath, ["prototype/smoke.mjs"], { encoding: "utf8", timeout: 20000 });
process.stdout.write(prototypeSmoke.stdout ?? "");
process.stderr.write(prototypeSmoke.stderr ?? "");
if (prototypeSmoke.error || prototypeSmoke.status !== 0) process.exitCode = 1;
