import type { LoadedDictionary } from "./dictionaryLoader.ts";

export type SignalLayer = "FOUNDATION" | "LONG_CYCLE" | "MEDIUM_CYCLE" | "IMMEDIATE_CYCLE";
export type ValueSource = "DRIVER" | "CONDUCTOR" | "PERSONAL_YEAR" | "PERSONAL_MONTH" | "PERSONAL_DAY";
export type RepresentationState = "UNDERREPRESENTED" | "AVAILABLE" | "EMPHASIZED" | "HIGHLY_EMPHASIZED";
export const SIGNAL_LAYER_BY_SOURCE: Readonly<Record<ValueSource, SignalLayer>> = Object.freeze({
  DRIVER: "FOUNDATION", CONDUCTOR: "FOUNDATION", PERSONAL_YEAR: "LONG_CYCLE",
  PERSONAL_MONTH: "MEDIUM_CYCLE", PERSONAL_DAY: "IMMEDIATE_CYCLE",
});
export interface CountFrequencyTrace {
  readonly rule_version: "loshu-v1";
  readonly trace_id: string;
  readonly operation: "COUNT_FREQUENCY";
  readonly frequencies: Readonly<Record<number, number>>;
}
export interface ValueCalculationTrace {
  readonly rule_version: "loshu-v1";
  readonly trace_id: string;
  readonly operation: `CALCULATE_${ValueSource}`;
  readonly output: number;
}
export interface DeriveSignalTrace {
  readonly rule_version: "loshu-v1";
  readonly operation: "DERIVE_SIGNAL";
  readonly rule_id: string;
  readonly parent_trace_ids: readonly [string];
  readonly dictionary_version: string;
  readonly content_hash: string;
}
interface SignalBase {
  readonly signal_id: string;
  readonly layer: SignalLayer;
  readonly themes: readonly string[];
  readonly rule_id: string;
  readonly trace_ref: string;
  readonly dictionary_version: string;
  readonly content_hash: string;
  readonly derive_trace: DeriveSignalTrace;
}
export type SignalEvidence = SignalBase & (
  | { readonly source: "GRID"; readonly digit: number; readonly frequency: number; readonly state: RepresentationState; readonly excess_review: boolean; readonly value?: never; readonly parent_trace: CountFrequencyTrace }
  | { readonly source: ValueSource; readonly value: number; readonly digit?: never; readonly frequency?: never; readonly state?: never; readonly excess_review?: never; readonly parent_trace: ValueCalculationTrace }
);

export function countFrequencyTrace(frequencies: Readonly<Record<number, number>>, trace_id: string): CountFrequencyTrace {
  if (!trace_id) throw new RangeError("Missing COUNT_FREQUENCY trace ID");
  return Object.freeze({ rule_version: "loshu-v1" as const, trace_id, operation: "COUNT_FREQUENCY", frequencies: Object.freeze({ ...frequencies }) });
}
export function valueCalculationTrace(source: ValueSource, output: number, trace_id: string): ValueCalculationTrace {
  if (!trace_id || !SIGNAL_LAYER_BY_SOURCE[source]) throw new RangeError("Invalid calculation trace");
  return Object.freeze({ rule_version: "loshu-v1" as const, trace_id, operation: `CALCULATE_${source}` as const, output });
}

export function representationState(frequency: number): { state: RepresentationState; excess_review: boolean } {
  if (!Number.isSafeInteger(frequency) || frequency < 0) throw new RangeError("Frequency must be a nonnegative safe integer");
  if (frequency === 0) return { state: "UNDERREPRESENTED", excess_review: false };
  if (frequency === 1) return { state: "AVAILABLE", excess_review: false };
  if (frequency === 2) return { state: "EMPHASIZED", excess_review: false };
  return { state: "HIGHLY_EMPHASIZED", excess_review: frequency >= 4 };
}

function themesFor(digit: number, dictionary: LoadedDictionary): readonly string[] {
  if (!Number.isInteger(digit) || digit < 1 || digit > 9) throw new RangeError("Signal value must be 1–9");
  const numbers = dictionary.interpretations.numbers;
  if (!Array.isArray(numbers)) throw new RangeError("Dictionary number mappings unavailable");
  const entry = numbers.find((item: unknown) => typeof item === "object" && item !== null &&
    "number" in item && item.number === digit) as { themes?: unknown } | undefined;
  if (!entry || !Array.isArray(entry.themes) || !entry.themes.length ||
    !entry.themes.every(theme => typeof theme === "string")) throw new RangeError(`Missing mapping for ${digit}`);
  return Object.freeze([...entry.themes]);
}
function identity(dictionary: LoadedDictionary) {
  return { dictionary_version: dictionary.manifest.dictionary_version as string,
    content_hash: dictionary.content_hash };
}
export function deriveGridSignal(
  digit: number, frequency: number, dictionary: LoadedDictionary, parent_trace: CountFrequencyTrace,
): SignalEvidence {
  if (parent_trace?.rule_version !== "loshu-v1" || parent_trace?.operation !== "COUNT_FREQUENCY" || !parent_trace.trace_id ||
      parent_trace.frequencies[digit] !== frequency) throw new RangeError("COUNT_FREQUENCY trace mismatch");
  const themes = themesFor(digit, dictionary);
  const rule_id = "loshu-v1:GRID_FREQUENCY";
  return Object.freeze({ signal_id: JSON.stringify(["loshu-v1", parent_trace.trace_id, "GRID", digit]), source: "GRID", layer: "FOUNDATION", digit, frequency, themes,
    ...representationState(frequency), rule_id, trace_ref: parent_trace.trace_id, parent_trace,
    ...identity(dictionary), derive_trace: Object.freeze({ rule_version: "loshu-v1" as const, operation: "DERIVE_SIGNAL",
      rule_id, parent_trace_ids: Object.freeze([parent_trace.trace_id]) as readonly [string], ...identity(dictionary) }) });
}
export function deriveValueSignal(
  source: ValueSource, value: number, dictionary: LoadedDictionary, parent_trace: ValueCalculationTrace,
): SignalEvidence {
  if (parent_trace?.rule_version !== "loshu-v1" || parent_trace?.operation !== `CALCULATE_${source}` || !parent_trace.trace_id || parent_trace.output !== value)
    throw new RangeError("Calculation trace mismatch");
  const layer = SIGNAL_LAYER_BY_SOURCE[source];
  if (!layer) throw new RangeError("Invalid value signal source");
  const themes = themesFor(value, dictionary);
  const rule_id = `loshu-v1:${source}`;
  return Object.freeze({ signal_id: JSON.stringify(["loshu-v1", parent_trace.trace_id, source, value]), source, layer, value, themes, rule_id, trace_ref: parent_trace.trace_id,
    parent_trace, ...identity(dictionary), derive_trace: Object.freeze({ rule_version: "loshu-v1" as const, operation: "DERIVE_SIGNAL",
      rule_id, parent_trace_ids: Object.freeze([parent_trace.trace_id]) as readonly [string], ...identity(dictionary) }) });
}

/** Candidate themes with represented evidence in at least two distinct calculation layers. */
export function relationshipGeneratingThemes(signals: readonly SignalEvidence[]): readonly string[] {
  const canonicalThemeOrder = ["IDENTITY", "RELATIONSHIP", "EXPRESSION", "STRUCTURE", "ADAPTABILITY",
    "RESPONSIBILITY", "REFLECTION", "RESOURCE", "ACTION", "LEARNING", "HARMONY", "VISION"];
  const layers = new Map<string, Set<SignalLayer>>();
  for (const signal of signals) {
    if (signal.state === "UNDERREPRESENTED") continue;
    for (const theme of signal.themes) {
      if (!layers.has(theme)) layers.set(theme, new Set());
      layers.get(theme)!.add(signal.layer);
    }
  }
  return canonicalThemeOrder.filter(theme => (layers.get(theme)?.size ?? 0) >= 2);
}
