import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { canonicalVectors } from "../vectors/index.ts";

type Presence = "present" | "spec-only" | "missing";
type State = "COMPLETE" | "SPEC_ONLY" | "MISSING";
type Row = { vector_id: string; family: string; declared_layers: readonly string[];
  payload_state: State; input_fixture: Presence; expected_output: Presence; reason: string };

function audit(): Row[] {
  return canonicalVectors.map(vector => {
    let input: Presence = Object.keys(vector.input).length ? "present" : "missing";
    let expected: Presence = vector.tests_layers.every(layer => vector.expected[layer] &&
      Object.keys(vector.expected[layer]!.value as object ?? {}).length) ? "present" : "missing";
    const reasons: string[] = [];
    if ("fixture" in vector.input) {
      const id = vector.input.fixture;
      const path = vector.family === "DICTIONARY" && typeof id === "string"
        ? `vectors/fixtures/dictionary/${id}.yaml` : null;
      if (vector.family === "INTERPRETATION_CONTRACT") {
        const required = id === "I05" ? ["dob","reference_date","timezone","focuses","proposal"] :
          id === "I15" || id === "I16" ? ["digit","frequency","candidate_mode"] : ["digit","frequency","proposal"];
        if (!required.every(key => Object.hasOwn(vector.input, key)) || (id === "I16" && !Object.hasOwn(vector.input,"retry_candidate"))) {
          input = "spec-only"; reasons.push("required inline interpretation payload absent");
        }
      } else if (!path || !existsSync(path)) {
        input = vector.family === "INTERPRETATION_CONTRACT" ? "spec-only" : "missing";
        reasons.push(path ? `referenced file absent: ${path}` : "fixture identifier has no executable payload");
      }
      if (id === "D09" && !existsSync("vectors/fixtures/dictionary/D09_formatted.yaml")) {
        input = "missing";
        reasons.push("formatting comparison payload absent");
      }
    }
    if (vector.tests_layers.some(layer => (vector.expected[layer]?.value as { outcome?: unknown } | undefined)
      ?.outcome === "fixture_specific")) {
      expected = "spec-only";
      reasons.push("expected layer has fixture_specific placeholder");
    }
    if (vector.vector_id === "B11" && !("before_instant" in vector.input && "after_instant" in vector.input)) {
      input = "spec-only";
      reasons.push("before/after instants are hardcoded in adapter");
    }
    if (vector.vector_id === "B12" && !("instant" in vector.input)) {
      input = "spec-only";
      reasons.push("shared instant is hardcoded in adapter");
    }
    if (vector.vector_id === "B13" && !("reading_date" in vector.input && "timezone" in vector.input &&
      "methodology_version" in vector.input)) {
      input = "spec-only";
      reasons.push("saved snapshot values are hardcoded in adapter");
    }
    const state: State = input === "missing" || expected === "missing" ? "MISSING" :
      input === "spec-only" || expected === "spec-only" ? "SPEC_ONLY" : "COMPLETE";
    return { vector_id: vector.vector_id, family: vector.family, declared_layers: vector.tests_layers,
      payload_state: state, input_fixture: input, expected_output: expected, reason: reasons.join("; ") };
  });
}

const rows = audit();
if (rows.length !== 83 || new Set(rows.map(row => row.vector_id)).size !== 83)
  throw new Error("Fixture audit inventory is incomplete or contains duplicate IDs");
const counts = Object.fromEntries((["COMPLETE", "SPEC_ONLY", "MISSING"] as const)
  .map(state => [state, rows.filter(row => row.payload_state === state).length]));
const by_family = Object.fromEntries([...new Set(rows.map(row => row.family))]
  .map(family => [family, Object.fromEntries((["COMPLETE", "SPEC_ONLY", "MISSING"] as const)
    .map(state => [state, rows.filter(row => row.family === family && row.payload_state === state).length]))]));
const table = ["# Fixture payload audit", "", "This audits executable fixture payloads, not behavioral correctness or source provenance.",
  "A vector is SPEC_ONLY if required inputs are supplied by adapter constants or if its expectation is a placeholder.",
  "Dictionary fixture references count as present only when their YAML files exist.", "",
  `Inventory: ${rows.length}; COMPLETE: ${counts.COMPLETE}; SPEC_ONLY: ${counts.SPEC_ONLY}; MISSING: ${counts.MISSING}.`, "",
  "| Family | COMPLETE | SPEC_ONLY | MISSING |", "| --- | ---: | ---: | ---: |",
  ...Object.entries(by_family).map(([family, c]) => `| ${family} | ${c.COMPLETE} | ${c.SPEC_ONLY} | ${c.MISSING} |`), "",
  "| Vector | Family | Declared layers | Input fixture | Expected output | Payload state | Reason |",
  "| --- | --- | --- | --- | --- | --- | --- |",
  ...rows.map(row => `| ${row.vector_id} | ${row.family} | ${row.declared_layers.join(", ")} | ${row.input_fixture} | ${row.expected_output} | ${row.payload_state} | ${row.reason || "—"} |`),
  "", "## Action", "", "B11–B13 and I01–I16 contain derived inline payloads; completeness does not certify original provenance or semantic adequacy.",
  "Behavior verification is reported separately by the canonical baseline; specification review remains mandatory.", ""];
mkdirSync("ci", { recursive: true });
writeFileSync("ci/fixture-audit.json", JSON.stringify({ generated_at: new Date().toISOString(), total: rows.length,
  counts, by_family, rows }, null, 2) + "\n");
writeFileSync("ci/fixture-audit.md", table.join("\n"));
console.log(JSON.stringify({ total: rows.length, counts,
  gaps: rows.filter(row => row.payload_state !== "COMPLETE").map(row => row.vector_id) }, null, 2));
