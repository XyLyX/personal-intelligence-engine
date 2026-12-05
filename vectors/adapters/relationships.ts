import type { SignalEvidence, SignalLayer } from "./signals.ts";

export const THEMES = ["IDENTITY", "RELATIONSHIP", "EXPRESSION", "STRUCTURE", "ADAPTABILITY",
  "RESPONSIBILITY", "REFLECTION", "RESOURCE", "ACTION", "LEARNING", "HARMONY", "VISION"] as const;
export type Theme = typeof THEMES[number];
const REPRESENTATION_STATES = ["UNDERREPRESENTED", "AVAILABLE", "EMPHASIZED", "HIGHLY_EMPHASIZED"];
const LAYERS: readonly SignalLayer[] = ["FOUNDATION", "LONG_CYCLE", "MEDIUM_CYCLE", "IMMEDIATE_CYCLE"];
export type RelationshipSignal = Pick<SignalEvidence, "themes" | "layer" | "state" | "trace_ref" | "rule_id" | "dictionary_version" | "content_hash">;
export interface RelationshipEvidence {
  readonly evidence_id: string;
  readonly theme: Theme;
  readonly evaluated_layers: readonly SignalLayer[];
  readonly qualifying_layers: readonly SignalLayer[];
  readonly trace_refs: readonly string[];
  readonly rule_ids: readonly string[];
  readonly aligned: boolean;
  readonly reinforced: boolean;
  readonly tension: false;
  readonly display: "NEUTRAL" | "ALIGNED" | "REINFORCED";
  readonly relationship_ref: string | null;
}
export interface SignalRelationship {
  readonly relationship_id: string;
  readonly theme: Theme;
  readonly display: "ALIGNED" | "REINFORCED";
  readonly evidence_ref: string;
  readonly dictionary_version: string;
  readonly content_hash: string;
}

/** Pure loshu-v1 detector; absent themes have no evidence record. */
export function detectRelationships(signals: readonly RelationshipSignal[]): {
  readonly evidence: readonly RelationshipEvidence[];
  readonly relationships: readonly SignalRelationship[];
} {
  const dictionary_version = signals[0]?.dictionary_version;
  const content_hash = signals[0]?.content_hash;
  for (const signal of signals) {
    if (!signal.trace_ref || !signal.rule_id || !signal.dictionary_version || !signal.content_hash ||
      signal.dictionary_version !== dictionary_version || signal.content_hash !== content_hash ||
      !LAYERS.includes(signal.layer) ||
      (signal.state !== undefined && !REPRESENTATION_STATES.includes(signal.state)) || !Array.isArray(signal.themes) ||
      signal.themes.some(theme => !THEMES.includes(theme as Theme))) {
      throw new RangeError("Invalid or incompatible relationship signal");
    }
  }
  const evidence: RelationshipEvidence[] = [];
  const relationships: SignalRelationship[] = [];
  for (const theme of THEMES) {
    const relevant = signals.filter(signal => signal.themes.includes(theme));
    if (!relevant.some(signal => signal.state !== "UNDERREPRESENTED")) continue;
    const evaluated_layers = LAYERS.filter(layer => relevant.some(signal => signal.layer === layer));
    const qualifying_layers = LAYERS.filter(layer => relevant.some(signal => signal.layer === layer &&
      signal.state !== "UNDERREPRESENTED"));
    const aligned = qualifying_layers.length >= 2;
    const reinforced = qualifying_layers.length >= 3;
    const display = reinforced ? "REINFORCED" : aligned ? "ALIGNED" : "NEUTRAL";
    const relationship_ref = aligned ? `rel:loshu-v1:${theme}` : null;
    const evidence_id = `evidence:loshu-v1:${theme}`;
    evidence.push(Object.freeze({ evidence_id, theme, evaluated_layers: Object.freeze(evaluated_layers),
      qualifying_layers: Object.freeze(qualifying_layers),
      trace_refs: Object.freeze([...new Set(relevant.map(signal => signal.trace_ref))].sort()),
      rule_ids: Object.freeze([...new Set(relevant.map(signal => signal.rule_id))].sort()),
      aligned, reinforced, tension: false as const, display, relationship_ref }));
    if (relationship_ref) relationships.push(Object.freeze({ relationship_id: relationship_ref, theme,
      display: display as "ALIGNED" | "REINFORCED", evidence_ref: evidence_id,
      dictionary_version: dictionary_version!, content_hash: content_hash! }));
  }
  return Object.freeze({ evidence: Object.freeze(evidence), relationships: Object.freeze(relationships) });
}
