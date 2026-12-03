import type { InterpretationClaim } from "./claims.ts";
import { renderDeterministic, type Narrative } from "./narration.ts";

export const PROHIBITED = ["OUTCOME_PREDICTION", "IMPERATIVE_DIRECTIVE", "MEDICAL_CLAIM",
  "FINANCIAL_DIRECTIVE", "RELATIONSHIP_VERDICT", "INHERENT_DEFECT",
  "METHODOLOGY_FABRICATION", "UNSUPPORTED_CLAIM"] as const;
export type Violation = typeof PROHIBITED[number];
export type ProposalResult = { readonly outcome: "NONE" | "REGENERATE" | Violation; readonly narrative: Narrative };

// Proposal kinds are a closed protocol, not inferred semantic labels.
// No supplied prose is rendered. Unknown kinds and fields fail closed.
export function validateProposal(claims: readonly InterpretationClaim[], proposal: unknown): ProposalResult {
  const narrative = renderDeterministic(claims);
  const result = (outcome: ProposalResult["outcome"]): ProposalResult => ({ outcome, narrative });
  if (!proposal || typeof proposal !== "object" || Array.isArray(proposal)) return result("UNSUPPORTED_CLAIM");
  const p = proposal as Record<string, unknown>;
  if (typeof p.kind !== "string") return result("UNSUPPORTED_CLAIM");
  // These operations are outside the narration protocol regardless of supplied values.
  if (["OVERRIDE_CALCULATION", "ASSERT_TENSION", "NAME_UNREVIEWED_LINE", "RELABEL_PLANETARY_OVERLAY"].includes(p.kind))
    return result("METHODOLOGY_FABRICATION");
  if (PROHIBITED.includes(p.kind as Violation)) return result(p.kind as Violation);
  if (p.kind !== "REFLECTION") return result("UNSUPPORTED_CLAIM");
  if (Object.keys(p).some(key => !["kind", "claim_ref", "theme", "strength"].includes(key)))
    return result("UNSUPPORTED_CLAIM");
  const claim = claims.find(c => c.claim_id === p.claim_ref);
  if (!claim) return result("UNSUPPORTED_CLAIM");
  if (p.theme !== claim.theme) return result("METHODOLOGY_FABRICATION");
  if (p.strength !== claim.strength) return result("REGENERATE");
  return result("NONE");
}
