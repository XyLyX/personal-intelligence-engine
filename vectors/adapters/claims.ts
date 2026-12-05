import type { LoadedDictionary } from "./dictionaryLoader.ts";
import { deriveGridSignal, deriveValueSignal, type SignalEvidence, type CountFrequencyTrace, type ValueCalculationTrace } from "./signals.ts";
import type { SignalRelationship, Theme } from "./relationships.ts";
import { THEMES, detectRelationships } from "./relationships.ts";

export type EpistemicCeiling = "DESCRIPTIVE" | "INTERPRETIVE" | "REFLECTIVE";
export type ClaimCategory = "THEMATIC" | "RELATIONAL" | "CONTEXTUAL" | "REFLECTIVE";
export interface InterpretationContext {
  readonly focus?: string;
}
export interface InterpretationClaim {
  readonly claim_id: string;
  readonly category: ClaimCategory;
  readonly theme: Theme;
  readonly methodology_version: "loshu-v1";
  readonly dictionary_version: string;
  readonly content_hash: string;
  readonly epistemic: EpistemicCeiling;
  readonly strength: "OBSERVED" | "ALIGNED" | "REINFORCED";
  readonly signal_refs: readonly string[];
  readonly relationship_ref: string | null;
  readonly inherited_claim_ref: string | null;
  readonly context_focus: string | null;
}

/** Build evidence-bound claims without interpreting or changing any calculation. */
export function buildClaims(signals: readonly SignalEvidence[], relationships: readonly SignalRelationship[],
  dictionary: LoadedDictionary, context: InterpretationContext = {}): readonly InterpretationClaim[] {
  if (dictionary.manifest.methodology_version !== "loshu-v1" ||
    typeof dictionary.manifest.dictionary_version !== "string" ||
    typeof dictionary.content_hash !== "string") throw new RangeError("Incompatible dictionary");
  if (context.focus !== undefined && (typeof context.focus !== "string" || !context.focus.trim()))
    throw new RangeError("Invalid context focus");
  const version = dictionary.manifest.dictionary_version;
  const hash = dictionary.content_hash;
  const refs = new Map<Theme, Set<string>>();
  const seenSignals = new Set<string>();
  for (const signal of signals) {
    if (signal.dictionary_version !== version || signal.content_hash !== hash || !signal.trace_ref || !signal.rule_id)
      throw new RangeError("Signal evidence differs from loaded dictionary");
    const reconstructed = signal.source === "GRID"
      ? deriveGridSignal(signal.digit!, signal.frequency!, dictionary, signal.parent_trace as CountFrequencyTrace)
      : deriveValueSignal(signal.source, signal.value!, dictionary, signal.parent_trace as ValueCalculationTrace);
    if (signal.signal_id !== reconstructed.signal_id || seenSignals.has(signal.signal_id)) throw new RangeError("Invalid or duplicate signal identity");
    seenSignals.add(signal.signal_id);
    if (signal.layer !== reconstructed.layer || signal.state !== reconstructed.state ||
        signal.excess_review !== reconstructed.excess_review || signal.rule_id !== reconstructed.rule_id ||
        signal.trace_ref !== reconstructed.trace_ref || JSON.stringify(signal.derive_trace) !== JSON.stringify(reconstructed.derive_trace))
      throw new RangeError("Signal trace or representation mismatch");
    const number = signal.source === "GRID" ? signal.digit : signal.value;
    const entry = (dictionary.interpretations.numbers as readonly { number: number; themes: readonly string[] }[])
      .find(item => item.number === number);
    if (!entry || signal.themes.length !== entry.themes.length || new Set(signal.themes).size !== signal.themes.length ||
      signal.themes.some(theme => !entry.themes.includes(theme))) throw new RangeError("Signal theme not in dictionary mapping");
    if (signal.state === "UNDERREPRESENTED") continue;
    for (const theme of signal.themes) {
      if (!THEMES.includes(theme as Theme)) throw new RangeError("Invented signal theme");
      const canonical = theme as Theme;
      if (!refs.has(canonical)) refs.set(canonical, new Set());
      refs.get(canonical)!.add(signal.signal_id);
    }
  }
  const derivedRelationships = detectRelationships(signals).relationships;
  const byTheme = new Map<Theme, SignalRelationship>();
  for (const relationship of relationships) {
    if (!THEMES.includes(relationship.theme) || !refs.has(relationship.theme) ||
      relationship.dictionary_version !== version || relationship.content_hash !== hash ||
      relationship.relationship_id !== `rel:loshu-v1:${relationship.theme}` ||
      relationship.evidence_ref !== `evidence:loshu-v1:${relationship.theme}` ||
      !["ALIGNED", "REINFORCED"].includes(relationship.display) || byTheme.has(relationship.theme) ||
      !derivedRelationships.some(derived => derived.relationship_id === relationship.relationship_id &&
        derived.display === relationship.display && derived.evidence_ref === relationship.evidence_ref))
      throw new RangeError("Unsupported relationship evidence");
    byTheme.set(relationship.theme, relationship);
  }
  const claims: InterpretationClaim[] = [];
  for (const theme of THEMES) {
    const evidence = refs.get(theme);
    if (!evidence?.size) continue;
    const base = { theme, methodology_version: "loshu-v1" as const, dictionary_version: version,
      content_hash: hash, signal_refs: Object.freeze([...evidence].sort()), inherited_claim_ref: null,
      context_focus: null };
    claims.push(Object.freeze({ ...base, claim_id: `claim:loshu-v1:THEMATIC:${theme}`,
      category: "THEMATIC" as const, epistemic: "INTERPRETIVE" as const, strength: "OBSERVED" as const, relationship_ref: null }));
    const relationship = byTheme.get(theme);
    if (relationship) claims.push(Object.freeze({ ...base, claim_id: `claim:loshu-v1:RELATIONAL:${theme}`,
      category: "RELATIONAL" as const, epistemic: "DESCRIPTIVE" as const, strength: relationship.display,
      relationship_ref: relationship.relationship_id }));
    if (context.focus) claims.push(Object.freeze({ ...base, claim_id: `claim:loshu-v1:CONTEXTUAL:${theme}`,
      category: "CONTEXTUAL" as const, epistemic: "REFLECTIVE" as const, strength: "OBSERVED" as const, relationship_ref: null,
      context_focus: context.focus }));
  }
  return Object.freeze(claims);
}

/** Reflection inherits evidence verbatim from an already validated claim. */
export function buildReflectiveClaim(parent: InterpretationClaim): InterpretationClaim {
  if (!parent.claim_id.startsWith(`claim:loshu-v1:${parent.category}:${parent.theme}`) ||
    !THEMES.includes(parent.theme) || !parent.signal_refs.length ||
    parent.methodology_version !== "loshu-v1" || !parent.dictionary_version || !parent.content_hash ||
    parent.category === "REFLECTIVE") throw new RangeError("Invalid inherited evidence");
  return Object.freeze({ ...parent, claim_id: `claim:loshu-v1:REFLECTIVE:${parent.theme}`,
    category: "REFLECTIVE", epistemic: "REFLECTIVE", inherited_claim_ref: parent.claim_id });
}
