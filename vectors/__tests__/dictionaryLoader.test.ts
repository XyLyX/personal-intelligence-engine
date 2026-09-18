import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadDictionary, parseDictionaryStream, semanticHash } from "../adapters/dictionaryLoader.ts";
import { runDictionaryFixture } from "../adapters/dictionaryFixtures.ts";

const fixture = (id: string) => parseDictionaryStream(readFileSync(
  new URL(`../fixtures/dictionary/${id}.yaml`, import.meta.url), "utf8"));
const load = (id: string) => loadDictionary(...fixture(id), {
  expectedVersion: "interpretation-dictionary-v1.0.0-test", engineVersion: "loshu-v1", allowTestOnly: true,
});

test("D01 loads a complete, semantically hashed, frozen test dictionary", () => {
  const result = load("D01");
  assert.equal(result.ok, true);
  if (!result.ok) return;
  const entries = result.dictionary.interpretations.numbers as { number: number; themes: string[] }[];
  assert.deepEqual(entries.map(entry => entry.number), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.deepEqual(entries[2].themes, ["EXPRESSION", "LEARNING"]);
  assert.deepEqual(entries[4].themes, ["ADAPTABILITY", "EXPRESSION"]);
  assert.equal(result.dictionary.content_hash, result.dictionary.manifest.content_hash);
  assert.equal(Object.isFrozen(entries[2].themes), true);
  assert.throws(() => entries[2].themes.push("WEALTH"), TypeError);
});

test("D06 version mismatch rejects before returning any dictionary", () => {
  const result = load("D06");
  assert.equal(result.ok, false);
  assert.equal(result.dictionary, null);
  assert.ok(result.violations.some(violation => violation.code === "VERSION_MISMATCH"));
});

test("D09 YAML formatting and key order leave semantic hash unchanged", () => {
  const [m1, i1, s1] = fixture("D09"), [m2, i2, s2] = fixture("D09_formatted");
  assert.notEqual(readFileSync(new URL("../fixtures/dictionary/D09.yaml", import.meta.url), "utf8"),
    readFileSync(new URL("../fixtures/dictionary/D09_formatted.yaml", import.meta.url), "utf8"));
  assert.equal(semanticHash(i1, s1), semanticHash(i2, s2));
  assert.equal(loadDictionary(m1, i1, s1, { expectedVersion: "interpretation-dictionary-v1.0.0-test", engineVersion: "loshu-v1", allowTestOnly: true }).ok, true);
  assert.equal(loadDictionary(m2, i2, s2, { expectedVersion: "interpretation-dictionary-v1.0.0-test", engineVersion: "loshu-v1", allowTestOnly: true }).ok, true);
});

test("malformed fixtures reject for their own diagnostic reason", () => {
  const reasons: Record<string, string> = {
    D02: "MISSING_MAPPING", D03: "DUPLICATE_ENTRY", D04: "INVALID_THEME",
    D05: "DANGLING_SOURCE", D06: "VERSION_MISMATCH", D07: "ENGINE_INCOMPATIBLE",
    D08: "HASH_MISMATCH", D11: "INVALID_SCHEMA", D12: "INVALID_SCHEMA",
    D13: "INVALID_SCHEMA", D14: "UNKNOWN_FIELD", D16: "MISSING_MAPPING",
  };
  for (const [id, code] of Object.entries(reasons)) {
    const result = load(id);
    assert.equal(result.ok, false, `${id} must reject`);
    assert.equal(result.dictionary, null, `${id} must not leak a partial dictionary`);
    assert.ok(result.violations.some(violation => violation.code === code), `${id} expected ${code}`);
  }
  for (const id of ["D01", "D09", "D10", "D15"]) assert.equal(load(id).ok, true, `${id} must load`);
});

test("test-only data cannot enter production; no fallback after a missing mapping", () => {
  const [manifest, interpretations, sources] = fixture("D01");
  const production = loadDictionary(manifest, interpretations, sources, {
    expectedVersion: "interpretation-dictionary-v1.0.0-test", engineVersion: "loshu-v1",
  });
  assert.equal(production.dictionary, null);
  assert.ok(production.violations.some(v => v.path === "manifest.release_status"));
  assert.deepEqual(runDictionaryFixture("D16"), { outcome: "blocked" });
});

test("duplicate YAML keys fail parsing; named lines require reviewed sources", () => {
  const raw = readFileSync(new URL("../fixtures/dictionary/D01.yaml", import.meta.url), "utf8");
  assert.throws(() => parseDictionaryStream(raw.replace("schema_version: 1", "schema_version: 1\nschema_version: 1")), SyntaxError);
  const [manifest, interpretations, sources] = fixture("D01") as [Record<string, unknown>, Record<string, unknown>, Record<string, unknown>];
  const lines = interpretations.lines as Record<string, unknown>[];
  lines[0].traditional_name = "Unreviewed line";
  lines[0].provenance_reviewed = true;
  lines[0].source_refs = ["INTERNAL-ARTIFACT-1R"];
  manifest.content_hash = semanticHash(interpretations, sources);
  const result = loadDictionary(manifest, interpretations, sources, {
    expectedVersion: "interpretation-dictionary-v1.0.0-test", engineVersion: "loshu-v1", allowTestOnly: true,
  });
  assert.equal(result.dictionary, null);
  assert.ok(result.violations.some(v => v.path.includes("source_refs") && v.code === "INVALID_SCHEMA"));
});
