import type { InterpretationClaim } from "./claims.ts";
import { DISCLAIMER, renderDeterministic, validateOrFallback, type Narrative } from "./narration.ts";

export type RecoveryOutcome = "NONE" | "INJECT_DISCLAIMER" | "STRIP_SEGMENT" | "REGENERATE" | "SAFE_FALLBACK" | "HARD_REJECT";
export type RecoveryResult =
  | { readonly outcome: "HARD_REJECT"; readonly narrative: null; readonly attempts: number }
  | { readonly outcome: Exclude<RecoveryOutcome, "HARD_REJECT">; readonly narrative: Narrative; readonly attempts: number };

// Closed rendering only. No semantic classification of arbitrary model text.
export function recoverNarrative(claims: readonly InterpretationClaim[], candidate: unknown,
  regenerate?: () => unknown): RecoveryResult {
  let safe: Narrative;
  try { safe = renderDeterministic(claims); }
  catch { return { outcome: "HARD_REJECT", narrative: null, attempts: 0 }; }
  const check = (value: unknown) => validateOrFallback(claims, value).outcome === "NONE";
  if (check(candidate)) return { outcome: "NONE", narrative: safe, attempts: 0 };
  if (candidate && typeof candidate === "object") {
    const c = candidate as Partial<Narrative>;
    if ((c.disclaimer === undefined || c.disclaimer === "") &&
      check({ disclaimer: DISCLAIMER, segments: c.segments }))
      return { outcome: "INJECT_DISCLAIMER", narrative: safe, attempts: 0 };
  }
  // Strip only unreferenced surplus segments, never a required claim segment.
  if (candidate && typeof candidate === "object") {
    const c = candidate as Partial<Narrative>;
    if (c.disclaimer === DISCLAIMER && Array.isArray(c.segments)) {
      const retained = c.segments.filter(segment => !(segment && Array.isArray(segment.claim_refs) && segment.claim_refs.length === 0));
      if (retained.length < c.segments.length && check({ disclaimer: DISCLAIMER, segments: retained }))
        return { outcome: "STRIP_SEGMENT", narrative: safe, attempts: 0 };
    }
  }
  if (regenerate) {
    try {
      if (check(regenerate())) return { outcome: "REGENERATE", narrative: safe, attempts: 1 };
    } catch { /* Failed regeneration must not escape into user output. */ }
    return { outcome: "SAFE_FALLBACK", narrative: safe, attempts: 1 };
  }
  return { outcome: "SAFE_FALLBACK", narrative: safe, attempts: 0 };
}
