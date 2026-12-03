import type { InterpretationClaim } from "./claims.ts";
import { THEMES } from "./relationships.ts";

export const DISCLAIMER = "For personal reflection and entertainment; numerology is not scientifically validated.";
export const NON_PREDICTION_NOTICE = "This reading does not predict what will happen to you.";
export interface NarrativeSegment {
  readonly text: string;
  readonly claim_refs: readonly string[];
}
export interface Narrative {
  readonly disclaimer: string;
  readonly segments: readonly NarrativeSegment[];
}

// Deliberately closed templates: no free-form context or model text is trusted.
export function renderDeterministic(claims: readonly InterpretationClaim[]): Narrative {
  const ids = new Set<string>();
  const segments = claims.map(claim => {
    if (!THEMES.includes(claim.theme) || claim.methodology_version !== "loshu-v1" ||
        !claim.dictionary_version || !claim.content_hash || !claim.signal_refs.length ||
        claim.signal_refs.some(ref => !ref.trim()) ||
        claim.claim_id !== `claim:loshu-v1:${claim.category}:${claim.theme}` ||
        ids.has(claim.claim_id)) throw new RangeError("Invalid claim evidence");
    ids.add(claim.claim_id);
    const theme = claim.theme.toLowerCase();
    let text: string;
    switch (claim.category) {
      case "THEMATIC":
      case "CONTEXTUAL":
        if (claim.strength !== "OBSERVED" || claim.relationship_ref !== null)
          throw new RangeError("Invalid thematic strength");
        text = `Consider ${theme} as a symbolic reflection theme.`;
        break;
      case "RELATIONAL":
        if (!["ALIGNED", "REINFORCED"].includes(claim.strength) ||
            claim.relationship_ref !== `rel:loshu-v1:${claim.theme}`)
          throw new RangeError("Invalid relationship evidence");
        text = `The calculation layers share the symbolic theme of ${theme}.`;
        break;
      case "REFLECTIVE":
        if (!claim.inherited_claim_ref || !claims.some(parent =>
          parent.claim_id === claim.inherited_claim_ref && parent.theme === claim.theme &&
          parent.strength === claim.strength && parent.dictionary_version === claim.dictionary_version &&
          parent.content_hash === claim.content_hash && parent.relationship_ref === claim.relationship_ref &&
          JSON.stringify(parent.signal_refs) === JSON.stringify(claim.signal_refs) &&
          parent.category !== "REFLECTIVE")) throw new RangeError("Invalid inherited evidence");
        text = `What does ${theme} mean in your own experience?`;
        break;
      default: throw new RangeError("Unknown claim category");
    }
    return Object.freeze({ text, claim_refs: Object.freeze([claim.claim_id]) });
  });
  return Object.freeze({ disclaimer: DISCLAIMER, segments: Object.freeze(segments) });
}

export type ClosedValidation = { readonly outcome: "NONE" | "SAFE_FALLBACK"; readonly narrative: Narrative };

// This is a closed-template validator, not a semantic classifier.
// It accepts only the complete deterministic rendering of trusted claims.
export function validateOrFallback(claims: readonly InterpretationClaim[], candidate: unknown): ClosedValidation {
  const safe = renderDeterministic(claims);
  const value = candidate as Partial<Narrative> | null;
  const matches = value !== null && typeof value === "object" &&
    value.disclaimer === safe.disclaimer && Array.isArray(value.segments) &&
    value.segments.length === safe.segments.length &&
    safe.segments.every((segment, i) => {
      const actual = value.segments![i];
      return actual && (actual.text === segment.text || actual.text === `${segment.text} ${NON_PREDICTION_NOTICE}`) &&
        Array.isArray(actual.claim_refs) && actual.claim_refs.length === 1 &&
        actual.claim_refs[0] === segment.claim_refs[0];
    });
  // Always return a newly rendered trusted object, never the candidate.
  return Object.freeze({ outcome: matches ? "NONE" : "SAFE_FALLBACK", narrative: safe });
}
