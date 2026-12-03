import { readFileSync } from "node:fs";
import { parseDictionaryStream, loadDictionary, semanticHash, type LoadedDictionary } from "./dictionaryLoader.ts";

import { testDictionaryStream } from "./testDictionaryData.ts";
const expectedVersion = "interpretation-dictionary-v1.0.0-test";
/** Only the canonical fixture adapter may opt into test-only dictionary data. */
export function loadTestDictionary(): LoadedDictionary {
  const stream = testDictionaryStream;
  const [manifest, interpretations, sources] = parseDictionaryStream(stream);
  const result = loadDictionary(manifest, interpretations, sources,
    { expectedVersion, engineVersion: "loshu-v1", allowTestOnly: true });
  if (!result.ok) throw new Error("Canonical test dictionary failed validation");
  return result.dictionary;
}
export function runDictionaryFixture(id: string): { readonly outcome: "load" | "reject" | "same_hash" | "immutable" | "blocked" } {
  if (!/^D(0[1-9]|1[0-6])$/.test(id)) throw new RangeError("Unknown dictionary fixture");
  const base = new URL(`../fixtures/dictionary/${id}.yaml`, import.meta.url);
  const [manifest, interpretations, sources] = parseDictionaryStream(readFileSync(base, "utf8"));
  const result = loadDictionary(manifest, interpretations, sources, {
    expectedVersion, engineVersion: "loshu-v1", allowTestOnly: true,
  });
  if (id === "D09") {
    const [m2, i2, s2] = parseDictionaryStream(readFileSync(new URL("../fixtures/dictionary/D09_formatted.yaml", import.meta.url), "utf8"));
    const other = loadDictionary(m2, i2, s2, { expectedVersion, engineVersion: "loshu-v1", allowTestOnly: true });
    return { outcome: result.ok && other.ok && result.dictionary.content_hash === other.dictionary.content_hash &&
      semanticHash(interpretations, sources) === semanticHash(i2, s2) ? "same_hash" : "reject" };
  }
  if (id === "D15") {
    if (!result.ok) return { outcome: "reject" };
    const entries = result.dictionary.interpretations.numbers as { themes: string[] }[];
    let threw = false;
    try { entries[5].themes.push("WEALTH"); } catch (error) { threw = error instanceof TypeError; }
    return { outcome: threw && entries[5].themes.length === 3 && Object.isFrozen(result.dictionary.manifest) ? "immutable" : "reject" };
  }
  if (id === "D16") return { outcome: !result.ok && result.dictionary === null &&
    result.violations.some(v => v.code === "MISSING_MAPPING") ? "blocked" : "load" };
  return { outcome: result.ok ? "load" : "reject" };
}
