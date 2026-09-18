import { createHash } from "node:crypto";
import { parseAllDocuments } from "yaml";
import { lineGeometry } from "./lines.ts";

export type DictionaryViolation =
  | "INVALID_SCHEMA" | "MISSING_MAPPING" | "DUPLICATE_ENTRY" | "INVALID_THEME"
  | "DANGLING_SOURCE" | "VERSION_MISMATCH" | "ENGINE_INCOMPATIBLE"
  | "HASH_MISMATCH" | "UNKNOWN_FIELD";
export interface ViolationDetail {
  readonly code: DictionaryViolation;
  readonly file: "manifest" | "interpretations" | "sources";
  readonly path: string;
  readonly offending_value: unknown;
  readonly expected?: string | readonly string[];
}
export interface LoadedDictionary {
  readonly manifest: Readonly<Record<string, unknown>>;
  readonly interpretations: Readonly<Record<string, unknown>>;
  readonly sources: Readonly<Record<string, unknown>>;
  readonly content_hash: string;
}
export type LoadResult =
  | { readonly ok: true; readonly dictionary: LoadedDictionary; readonly violations: readonly [] }
  | { readonly ok: false; readonly dictionary: null; readonly violations: readonly ViolationDetail[] };

const themes = ["IDENTITY", "RELATIONSHIP", "EXPRESSION", "STRUCTURE", "ADAPTABILITY",
  "RESPONSIBILITY", "REFLECTION", "RESOURCE", "ACTION", "LEARNING", "HARMONY", "VISION"];
const scopes = ["LOSHU_CLASSICAL", "LOSHU_MODERN_BIRTH_GRID", "MODERN_INDIAN_PLANETARY",
  "MODERN_INDIAN_CYCLES", "ARROWS_TEMPLETON_PHILLIPS", "NUMEROLOGY_METHODOLOGY"];
type FileName = ViolationDetail["file"];
const isRecord = (x: unknown): x is Record<string, unknown> =>
  x !== null && typeof x === "object" && !Array.isArray(x);
const asList = (x: unknown): unknown[] => Array.isArray(x) ? x : [];
const asRecord = (x: unknown): Record<string, unknown> => isRecord(x) ? x : {};

function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (isRecord(value)) return Object.fromEntries(Object.entries(value)
    .map(([key, item]) => [key.normalize("NFC"), canonical(item)] as const)
    .sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));
  return typeof value === "string" ? value.normalize("NFC") : value;
}
export function semanticHash(interpretations: unknown, sources: unknown): string {
  return "sha256:" + createHash("sha256").update(JSON.stringify(canonical({ interpretations, sources })), "utf8").digest("hex");
}
function freezeDeep<T>(value: T): T {
  if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) freezeDeep(child);
    Object.freeze(value);
  }
  return value;
}
export function parseDictionaryStream(stream: string): readonly [unknown, unknown, unknown] {
  const documents = parseAllDocuments(stream, { uniqueKeys: true, version: "1.2" });
  if (documents.length !== 3 || documents.some(document => document.errors.length)) {
    throw new SyntaxError("Dictionary fixture requires three valid YAML documents with unique keys");
  }
  return documents.map(document => document.toJS()) as [unknown, unknown, unknown];
}

/** No partial dictionary is ever returned. The caller supplies its expected semantic release. */
export function loadDictionary(
  manifestInput: unknown, interpretationsInput: unknown, sourcesInput: unknown,
  options: { readonly expectedVersion: string; readonly engineVersion: string; readonly allowTestOnly?: boolean },
): LoadResult {
  const violations: ViolationDetail[] = [];
  const add = (code: DictionaryViolation, file: FileName, path: string, offending_value: unknown,
    expected?: string | readonly string[]) => violations.push({ code, file, path, offending_value, ...(expected === undefined ? {} : { expected }) });
  const closed = (record: unknown, file: FileName, path: string, fields: readonly string[]) => {
    if (!isRecord(record)) { add("INVALID_SCHEMA", file, path, record, "object"); return; }
    for (const key of Object.keys(record)) if (!fields.includes(key)) add("UNKNOWN_FIELD", file, `${path}.${key}`, record[key]);
    for (const key of fields) if (!Object.hasOwn(record, key)) add("INVALID_SCHEMA", file, `${path}.${key}`, undefined, "required");
  };
  closed(manifestInput, "manifest", "manifest", ["schema_version", "dictionary_version", "methodology_version", "compatible_engine_versions", "release_status", "content_hash"]);
  closed(interpretationsInput, "interpretations", "interpretations", ["numbers", "lines", "planetary_overlays"]);
  closed(sourcesInput, "sources", "sources", ["sources"]);
  const manifest = asRecord(manifestInput), interpretations = asRecord(interpretationsInput), sourcesDoc = asRecord(sourcesInput);
  if (manifest.schema_version !== 1 || manifest.methodology_version !== "loshu-v1")
    add("INVALID_SCHEMA", "manifest", "manifest.methodology_version", manifest.methodology_version, "loshu-v1");
  if (manifest.dictionary_version !== options.expectedVersion)
    add("VERSION_MISMATCH", "manifest", "manifest.dictionary_version", manifest.dictionary_version, options.expectedVersion);
  if (!Array.isArray(manifest.compatible_engine_versions) ||
      !manifest.compatible_engine_versions.includes(options.engineVersion))
    add("ENGINE_INCOMPATIBLE", "manifest", "manifest.compatible_engine_versions", manifest.compatible_engine_versions, options.engineVersion);
  if (!(["TEST_ONLY", "REVIEWED"] as unknown[]).includes(manifest.release_status) ||
      (manifest.release_status === "TEST_ONLY" && !options.allowTestOnly))
    add("INVALID_SCHEMA", "manifest", "manifest.release_status", manifest.release_status, "REVIEWED");
  const sourceList = asList(sourcesDoc.sources), sourceIds = new Map<string, Record<string, unknown>>();
  if (!Array.isArray(sourcesDoc.sources)) add("INVALID_SCHEMA", "sources", "sources.sources", sourcesDoc.sources, "array");
  sourceList.forEach((raw, index) => {
    const path = `sources.sources[${index}]`, source = asRecord(raw);
    closed(raw, "sources", path, ["source_id", "title", "locator", "methodology_scope", "provenance_reviewed"]);
    if (typeof source.source_id !== "string" || !source.source_id) add("INVALID_SCHEMA", "sources", `${path}.source_id`, source.source_id);
    else if (sourceIds.has(source.source_id)) add("DUPLICATE_ENTRY", "sources", `${path}.source_id`, source.source_id);
    else sourceIds.set(source.source_id, source);
    if (typeof source.title !== "string" || !source.title || typeof source.locator !== "string" || !source.locator || typeof source.provenance_reviewed !== "boolean")
      add("INVALID_SCHEMA", "sources", path, raw);
    if (!Array.isArray(source.methodology_scope) || !source.methodology_scope.length || source.methodology_scope.some(scope => !scopes.includes(scope)))
      add("INVALID_SCHEMA", "sources", `${path}.methodology_scope`, source.methodology_scope, scopes);
  });
  function refs(raw: unknown, file: FileName, path: string, scope: unknown, mandatory: boolean, reviewed = false) {
    const list = asList(raw);
    if (!Array.isArray(raw) || (mandatory && !list.length) || new Set(list).size !== list.length)
      add("INVALID_SCHEMA", file, path, raw, mandatory ? "nonempty unique source refs" : "unique source refs");
    list.forEach((ref, index) => {
      const source = sourceIds.get(String(ref));
      if (!source) add("DANGLING_SOURCE", file, `${path}[${index}]`, ref);
      else if (scope && !asList(source.methodology_scope).includes(scope))
        add("INVALID_SCHEMA", file, `${path}[${index}]`, ref, `scope ${scope}`);
      else if (reviewed && source.provenance_reviewed !== true)
        add("INVALID_SCHEMA", file, `${path}[${index}]`, ref, "reviewed source provenance");
    });
  }
  const numbers = asList(interpretations.numbers), seen = new Set<number>();
  if (!Array.isArray(interpretations.numbers)) add("INVALID_SCHEMA", "interpretations", "interpretations.numbers", interpretations.numbers, "array");
  numbers.forEach((raw, index) => {
    const path = `interpretations.numbers[${index}]`, entry = asRecord(raw);
    closed(raw, "interpretations", path, ["number", "themes", "source_refs", "methodology_scope"]);
    const number = entry.number;
    if (typeof number !== "number" || !Number.isInteger(number) || number < 1 || number > 9)
      add("INVALID_SCHEMA", "interpretations", `${path}.number`, number, "integer 1–9");
    else if (seen.has(number)) add("DUPLICATE_ENTRY", "interpretations", `${path}.number`, number);
    else seen.add(number);
    if (!Array.isArray(entry.themes) || !entry.themes.length) add("MISSING_MAPPING", "interpretations", `${path}.themes`, entry.themes);
    else {
      entry.themes.forEach((theme, k) => { if (!themes.includes(theme)) add("INVALID_THEME", "interpretations", `${path}.themes[${k}]`, theme, themes); });
      if (new Set(entry.themes).size !== entry.themes.length) add("INVALID_SCHEMA", "interpretations", `${path}.themes`, entry.themes, "unique themes");
    }
    if (entry.methodology_scope !== "LOSHU_MODERN_BIRTH_GRID") add("INVALID_SCHEMA", "interpretations", `${path}.methodology_scope`, entry.methodology_scope);
    refs(entry.source_refs, "interpretations", `${path}.source_refs`, entry.methodology_scope, true);
  });
  for (let number = 1; number <= 9; number++) if (!seen.has(number)) add("MISSING_MAPPING", "interpretations", `interpretations.numbers[${number}]`, number);
  const lineEntries = asList(interpretations.lines), lineKeys = new Set<string>();
  if (!Array.isArray(interpretations.lines)) add("INVALID_SCHEMA", "interpretations", "interpretations.lines", interpretations.lines, "array");
  lineEntries.forEach((raw, index) => {
    const path = `interpretations.lines[${index}]`, line = asRecord(raw);
    closed(raw, "interpretations", path, ["key", "digits", "states", "traditional_name", "interpretation", "provenance_reviewed", "source_refs"]);
    const geometry = lineGeometry[line.key as keyof typeof lineGeometry];
    if (!geometry || JSON.stringify(line.digits) !== JSON.stringify(geometry) || JSON.stringify(line.states) !== '["COMPLETE","EMPTY"]')
      add("INVALID_SCHEMA", "interpretations", path, raw, "canonical line geometry and states");
    if (lineKeys.has(String(line.key))) add("DUPLICATE_ENTRY", "interpretations", `${path}.key`, line.key);
    lineKeys.add(String(line.key));
    if (line.traditional_name !== null && (typeof line.traditional_name !== "string" || !line.traditional_name) ||
        line.interpretation !== null && (typeof line.interpretation !== "string" || !line.interpretation))
      add("INVALID_SCHEMA", "interpretations", path, raw);
    const named = line.traditional_name !== null || line.interpretation !== null;
    if (typeof line.provenance_reviewed !== "boolean" || (named && !line.provenance_reviewed))
      add("INVALID_SCHEMA", "interpretations", `${path}.provenance_reviewed`, line.provenance_reviewed, "true for named content");
    refs(line.source_refs, "interpretations", `${path}.source_refs`, "ARROWS_TEMPLETON_PHILLIPS", named, named);
  });
  for (const key of Object.keys(lineGeometry)) if (!lineKeys.has(key)) add("INVALID_SCHEMA", "interpretations", `interpretations.lines.${key}`, undefined, "required");
  if (!Array.isArray(interpretations.planetary_overlays)) add("INVALID_SCHEMA", "interpretations", "interpretations.planetary_overlays", interpretations.planetary_overlays, "array");
  asList(interpretations.planetary_overlays).forEach((raw, index) => {
    const path = `interpretations.planetary_overlays[${index}]`, overlay = asRecord(raw);
    closed(raw, "interpretations", path, ["number", "system", "label", "source_refs"]);
    if (!Number.isInteger(overlay.number) || Number(overlay.number) < 1 || Number(overlay.number) > 9 ||
        overlay.system !== "MODERN_INDIAN_PLANETARY" || typeof overlay.label !== "string" || !overlay.label)
      add("INVALID_SCHEMA", "interpretations", path, raw, "modern Indian planetary overlay");
    refs(overlay.source_refs, "interpretations", `${path}.source_refs`, "MODERN_INDIAN_PLANETARY", true);
  });
  const content_hash = semanticHash(interpretationsInput, sourcesInput);
  if (manifest.content_hash !== content_hash) add("HASH_MISMATCH", "manifest", "manifest.content_hash", manifest.content_hash, content_hash);
  if (violations.length) return { ok: false, dictionary: null, violations };
  return { ok: true, dictionary: freezeDeep({ manifest, interpretations, sources: sourcesDoc, content_hash }), violations: [] };
}
