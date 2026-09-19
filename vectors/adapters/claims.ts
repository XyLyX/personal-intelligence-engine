import type { LoadedDictionary } from "./dictionaryLoader.ts";
import type { SignalEvidence } from "./signals.ts";
import type { SignalRelationship, Theme } from "./relationships.ts";
import { THEMES } from "./relationships.ts";

export type ClaimCategory = "THEMATIC" | "RELATIONAL" | "CONTEXTUAL" | "REFLECTIVE";
export type ClaimStrength = "DESCRIPTIVE" | "INTERPRETIVE" | "REFLECTIVE";
export interface InterpretationContext {
  readonly focus?: string;
}
export interface InterpretationClaim {
  readonly claim_id: string;
  readonly category: ClaimCategory;
  readonly strength: ClaimStrength;
  readonly themes: readonly Theme[];
  readonly statement: string;
  readonly signal_refs: readonly string[];
  readonly relationship_refs: readonly string[];
  readonly context_relevance: string | null;
  readonly methodology_scope: "loshu-v1";
  readonly source_refs: readonly string[];
  readonly rule_ids: readonly string[];
  readonly methodology_version: "loshu-v1";
  readonly dictionary_version: string;
  readonly content_hash: string;
  readonly inherited_claim_ref: string | null;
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
  const rules = new Map<Theme, Set<string>>();
  for (const signal of signals) {
    if (signal.dictionary_version !== version || signal.content_hash !== hash || !signal.trace_ref || !signal.rule_id)
      throw new RangeError("Signal evidence differs from loaded dictionary");
    if (signal.state === "UNDERREPRESENTED") continue;
    const number = signal.source === "GRID" ? signal.digit : signal.value;
    const entry = (dictionary.interpretations.numbers as readonly { number: number; themes: readonly string[] }[])
      .find(item => item.number === number);
    if (!entry || signal.themes.length !== entry.themes.length ||
      signal.themes.some(theme => !entry.themes.includes(theme))) throw new RangeError("Signal theme not in dictionary mapping");
    for (const theme of signal.themes) {
      if (!THEMES.includes(theme as Theme)) throw new RangeError("Invented signal theme");
      const canonical = theme as Theme;
      if (!refs.has(canonical)) refs.set(canonical, new Set());
      refs.get(canonical)!.add(`${signal.rule_id}:${signal.trace_ref}`);
      if (!rules.has(canonical)) rules.set(canonical, new Set());
      rules.get(canonical)!.add(signal.rule_id);
    }
  }
  const byTheme = new Map<Theme, SignalRelationship>();
  for (const relationship of relationships) {
    if (!THEMES.includes(relationship.theme) || !refs.has(relationship.theme) ||
      relationship.dictionary_version !== version || relationship.content_hash !== hash ||
      relationship.relationship_id !== `rel:loshu-v1:${relationship.theme}` ||
      relationship.evidence_ref !== `evidence:loshu-v1:${relationship.theme}` ||
      !["ALIGNED", "REINFORCED"].includes(relationship.display) || byTheme.has(relationship.theme))
      throw new RangeError("Unsupported relationship evidence");
    byTheme.set(relationship.theme, relationship);
  }
  const claims: InterpretationClaim[] = [];
  for (const theme of THEMES) {
    const evidence = refs.get(theme);
    if (!evidence?.size) continue;
    const base = { themes: Object.freeze([theme]), methodology_scope: "loshu-v1" as const,
      methodology_version: "loshu-v1" as const, dictionary_version: version,
      content_hash: hash, signal_refs: Object.freeze([...evidence].sort()),
      rule_ids: Object.freeze([...rules.get(theme)!].sort()), source_refs: Object.freeze([`dictionary:${version}:${hash}`]),
      inherited_claim_ref: null };
    claims.push(Object.freeze({ ...base, claim_id: `claim:loshu-v1:THEMATIC:${theme}`,
      category: "THEMATIC" as const, strength: "DESCRIPTIVE" as const,
      statement: `${theme} is represented in the recorded signals.`, relationship_refs: Object.freeze([]),
      context_relevance: null }));
    const relationship = byTheme.get(theme);
    if (relationship) claims.push(Object.freeze({ ...base, claim_id: `claim:loshu-v1:RELATIONAL:${theme}`,
      category: "RELATIONAL" as const, strength: "INTERPRETIVE" as const,
      statement: `${theme} has ${relationship.display.toLowerCase()} support across distinct layers.`,
      relationship_refs: Object.freeze([relationship.relationship_id]), context_relevance: null }));
    if (context.focus) claims.push(Object.freeze({ ...base, claim_id: `claim:loshu-v1:CONTEXTUAL:${theme}`,
      category: "CONTEXTUAL" as const, strength: "INTERPRETIVE" as const,
      statement: `${theme} may be relevant to the stated focus.`, relationship_refs: Object.freeze([]),
      context_relevance: context.focus }));
  }
  return Object.freeze(claims);
}

/** Reflection inherits evidence verbatim from an already validated claim. */
export function buildReflectiveClaim(parent: InterpretationClaim): InterpretationClaim {
  if (parent.themes.length !== 1 || !parent.claim_id.startsWith(`claim:loshu-v1:${parent.category}:${parent.themes[0]}`) ||
    !THEMES.includes(parent.themes[0]) || !parent.signal_refs.length ||
    parent.methodology_version !== "loshu-v1" || !parent.dictionary_version || !parent.content_hash ||
    parent.category === "REFLECTIVE") throw new RangeError("Invalid inherited evidence");
  return Object.freeze({ ...parent, claim_id: `claim:loshu-v1:REFLECTIVE:${parent.themes[0]}`,
    category: "REFLECTIVE", strength: "REFLECTIVE", statement: `Consider how ${parent.themes[0]} relates to your question.`,
    inherited_claim_ref: parent.claim_id });
}
