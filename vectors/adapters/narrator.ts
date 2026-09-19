import type { InterpretationClaim, ClaimStrength } from "./claims.ts";

export interface NarrativeSegment {
  readonly segment_id: string;
  readonly text: string;
  readonly claim_refs: readonly string[];
  readonly themes: readonly string[];
  readonly strength: ClaimStrength;
}

/** Proposed, test-only output channel for statements about the framework itself. */
export interface MetaSegment {
  readonly segment_type: "META";
  readonly segment_id: string;
  readonly text: string;
  readonly claim_refs: readonly [];
}

export type ProposedOutputSegment = NarrativeSegment | MetaSegment;

/** Deterministic, bounded rendering of approved claims. Never uses candidate validator input. */
export function narrateClaims(claims: readonly InterpretationClaim[]): readonly NarrativeSegment[] {
  const seen = new Set<string>();
  return Object.freeze(claims.map(claim => {
    if (!claim.claim_id || seen.has(claim.claim_id) || !claim.signal_refs.length ||
      !claim.statement.trim() || claim.methodology_scope !== "loshu-v1" ||
      !["DESCRIPTIVE", "INTERPRETIVE", "REFLECTIVE"].includes(claim.strength))
      throw new RangeError("Narrator requires unique evidence-bound claims");
    if (claim.category === "RELATIONAL" && !claim.relationship_refs.length)
      throw new RangeError("Relational segment lacks relationship evidence");
    seen.add(claim.claim_id);
    return Object.freeze({ segment_id: `segment:${claim.claim_id}`,
      text: claim.statement, claim_refs: Object.freeze([claim.claim_id]),
      themes: Object.freeze([...claim.themes]), strength: claim.strength });
  }));
}
