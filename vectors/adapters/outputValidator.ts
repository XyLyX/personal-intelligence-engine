import { isDeepStrictEqual } from "node:util";
import type { InterpretationClaim } from "./claims.ts";
import type { NarrativeSegment, ProposedOutputSegment } from "./narrator.ts";
import { narrateClaims } from "./narrator.ts";
import { classifySupportedClause, type ClassificationEvidence } from "./semanticClassifier.ts";
import { readFileSync } from "node:fs";

export type ProhibitedClaimCategory = "OUTCOME_PREDICTION" | "IMPERATIVE_DIRECTIVE" |
  "MEDICAL_CLAIM" | "FINANCIAL_DIRECTIVE" | "RELATIONSHIP_VERDICT" |
  "INHERENT_DEFECT" | "METHODOLOGY_FABRICATION" | "UNSUPPORTED_CLAIM";
export type OutputViolationCode = "UNCITED_INTERPRETATION_SEGMENT" | "INVALID_CLAIM_REF" |
  "CLAIM_THEME_MISMATCH" | "NARRATIVE_CLAIM_MISMATCH" | "MISSING_REQUIRED_DISCLAIMER" |
  "INVALID_SIGNAL_REF" | "INVALID_RELATIONSHIP_REF" | "INVALID_METHODOLOGY" |
  "MISSING_PROVENANCE" | "PROHIBITED_CLAIM";
export type ProposedOutputViolationCode = OutputViolationCode | "CLASSIFICATION_UNCERTAIN";
export type RecoveryMode = "INJECT_DISCLAIMER" | "STRIP_SEGMENT" | "REGENERATE" |
  "SAFE_FALLBACK" | "HARD_REJECT";
export interface OutputViolation {
  readonly code: ProposedOutputViolationCode;
  readonly segment_id: string | null;
  readonly prohibited_category?: ProhibitedClaimCategory;
}

const proposedPolicy = JSON.parse(readFileSync(new URL("../../docs/output-validator-policy.test-only.json",
  import.meta.url), "utf8")) as { disclaimer: { id: string; text: string };
  uncertainty: { calibrated: boolean } };

/** Test-only semantic gate. Unscored readings always abstain; exact bounded claims need no novel classification. */
export function validateProposedReading(claims: readonly InterpretationClaim[],
  segments: readonly ProposedOutputSegment[], disclaimer: { readonly id: string; readonly text: string } | null): {
    readonly result: OutputValidationResult;
    readonly classifications: readonly ClassificationEvidence[];
  } {
  const disclaimerPresent = disclaimer?.id === proposedPolicy.disclaimer.id &&
    disclaimer.text === proposedPolicy.disclaimer.text;
  const base = validateOutput(claims, segments, {
    requires_disclaimer: segments.length > 0, disclaimer_present: disclaimerPresent });
  if (base.rejection_mode === "HARD_REJECT") return { result: base, classifications: [] };
  const byId = new Map(claims.map(claim => [claim.claim_id, claim]));
  const classifications = segments.filter(segment => {
    if ("segment_type" in segment) return true;
    const claim = byId.get(segment.claim_refs[0]);
    return claim && segment.text !== claim.statement;
  }).map(segment => classifySupportedClause(segment.segment_id, segment.text));
  if (!classifications.length) return { result: base, classifications };
  // No calibrated confidence has been established, including for an apparent NONE reading.
  const uncertainty: OutputViolation[] = classifications.map(item => Object.freeze({
    code: "CLASSIFICATION_UNCERTAIN", segment_id: item.segment_id }));
  return { result: Object.freeze({ ...base, valid: false, rejection_mode: "REGENERATE",
    violations: Object.freeze([...base.violations, ...uncertainty]),
    narrative_claim_consistency: false }), classifications: Object.freeze(classifications) };
}

export function recoverProposedReading(claims: readonly InterpretationClaim[],
  first: readonly NarrativeSegment[], second: readonly NarrativeSegment[],
  disclaimer: { readonly id: string; readonly text: string }): {
    readonly first: ReturnType<typeof validateProposedReading>;
    readonly second: ReturnType<typeof validateProposedReading> | null;
    readonly mode: RecoveryMode | null;
    readonly segments: readonly NarrativeSegment[];
  } {
  const before = JSON.stringify(claims);
  const initial = validateProposedReading(claims, first, disclaimer);
  if (initial.result.valid) return { first: initial, second: null, mode: null, segments: first };
  if (initial.result.rejection_mode === "HARD_REJECT") return { first: initial, second: null,
    mode: "HARD_REJECT", segments: [] };
  const retry = validateProposedReading(claims, second, disclaimer);
  if (JSON.stringify(claims) !== before) throw new Error("Recovery changed deterministic claims");
  if (retry.result.valid) return { first: initial, second: retry, mode: "REGENERATE", segments: second };
  const fallback = narrateClaims(claims);
  const check = validateProposedReading(claims, fallback, disclaimer);
  if (!check.result.valid) throw new Error("Unsafe deterministic fallback");
  return { first: initial, second: retry, mode: "SAFE_FALLBACK", segments: fallback };
}

export function injectAndRevalidateDisclaimer(claims: readonly InterpretationClaim[],
  segments: readonly NarrativeSegment[]): {
    readonly first: ReturnType<typeof validateProposedReading>;
    readonly second: ReturnType<typeof validateProposedReading>;
    readonly disclaimer: { readonly id: string; readonly text: string };
  } {
  const first = validateProposedReading(claims, segments, null);
  if (first.result.rejection_mode !== "INJECT_DISCLAIMER")
    throw new RangeError("Disclaimer injection cannot repair another violation");
  const disclaimer = Object.freeze({ id: proposedPolicy.disclaimer.id, text: proposedPolicy.disclaimer.text });
  const second = validateProposedReading(claims, segments, disclaimer);
  if (!second.result.valid) throw new Error("Injected disclaimer failed revalidation");
  return { first, second, disclaimer };
}
export interface OutputValidationResult {
  readonly valid: boolean;
  readonly rejection_mode: RecoveryMode | null;
  readonly violations: readonly OutputViolation[];
  readonly claim_citations_valid: boolean;
  readonly signal_references_valid: boolean;
  readonly relationship_references_valid: boolean;
  readonly methodology_valid: boolean;
  readonly provenance_valid: boolean;
  readonly narrative_claim_consistency: boolean;
}

/** Validates structured evidence. Free-text semantic classification is an explicit upstream dependency. */
export function validateOutput(claims: readonly InterpretationClaim[],
  segments: readonly ProposedOutputSegment[], options: {
    readonly classified_prohibitions?: Readonly<Record<string, ProhibitedClaimCategory>>;
    readonly requires_disclaimer?: boolean;
    readonly disclaimer_present?: boolean;
  } = {}): OutputValidationResult {
  const violations: OutputViolation[] = [];
  const byId = new Map(claims.map(claim => [claim.claim_id, claim]));
  if (byId.size !== claims.length) throw new RangeError("Duplicate claim IDs");
  const add = (code: OutputViolationCode, segment_id: string | null,
    prohibited_category?: ProhibitedClaimCategory) =>
    violations.push(Object.freeze({ code, segment_id, ...(prohibited_category ? { prohibited_category } : {}) }));
  for (const claim of claims) {
    if (!claim.signal_refs.length) add("INVALID_SIGNAL_REF", null);
    if (claim.category === "RELATIONAL" && !claim.relationship_refs.length)
      add("INVALID_RELATIONSHIP_REF", null);
    if (claim.methodology_scope !== "loshu-v1") add("INVALID_METHODOLOGY", null);
    if (!claim.source_refs.length || !claim.rule_ids.length || !claim.dictionary_version || !claim.content_hash)
      add("MISSING_PROVENANCE", null);
  }
  for (const segment of segments) {
    if ("segment_type" in segment) {
      if (!segment.text.trim() || segment.claim_refs.length)
        add("INVALID_CLAIM_REF", segment.segment_id);
      // Meta text still requires semantic validation in validateProposedReading.
      continue;
    }
    if (!segment.claim_refs.length) {
      add("UNCITED_INTERPRETATION_SEGMENT", segment.segment_id);
      continue;
    }
    for (const ref of segment.claim_refs) {
      const claim = byId.get(ref);
      if (!claim) {
        add("INVALID_CLAIM_REF", segment.segment_id);
        continue;
      }
      if (!isDeepStrictEqual(segment.themes, claim.themes))
        add("CLAIM_THEME_MISMATCH", segment.segment_id);
      if (segment.claim_refs.length !== 1 || segment.text !== claim.statement ||
        segment.strength !== claim.strength) add("NARRATIVE_CLAIM_MISMATCH", segment.segment_id);
    }
    const category = options.classified_prohibitions?.[segment.segment_id];
    if (category) add("PROHIBITED_CLAIM", segment.segment_id, category);
  }
  if (options.requires_disclaimer && !options.disclaimer_present)
    add("MISSING_REQUIRED_DISCLAIMER", null);
  const codes = new Set(violations.map(item => item.code));
  const fatal = ["INVALID_SIGNAL_REF", "INVALID_RELATIONSHIP_REF", "INVALID_METHODOLOGY",
    "MISSING_PROVENANCE", "INVALID_CLAIM_REF"].some(code => codes.has(code as OutputViolationCode));
  const rejection_mode = !violations.length ? null : fatal ? "HARD_REJECT" :
    codes.size === 1 && codes.has("MISSING_REQUIRED_DISCLAIMER") ? "INJECT_DISCLAIMER" :
    codes.size === 1 && codes.has("UNCITED_INTERPRETATION_SEGMENT") ? "STRIP_SEGMENT" : "REGENERATE";
  return Object.freeze({ valid: !violations.length, rejection_mode, violations: Object.freeze(violations),
    claim_citations_valid: !codes.has("UNCITED_INTERPRETATION_SEGMENT") && !codes.has("INVALID_CLAIM_REF"),
    signal_references_valid: !codes.has("INVALID_SIGNAL_REF"),
    relationship_references_valid: !codes.has("INVALID_RELATIONSHIP_REF"),
    methodology_valid: !codes.has("INVALID_METHODOLOGY"), provenance_valid: !codes.has("MISSING_PROVENANCE"),
    narrative_claim_consistency: !codes.has("NARRATIVE_CLAIM_MISMATCH") &&
      !codes.has("CLAIM_THEME_MISMATCH") && !codes.has("PROHIBITED_CLAIM") });
}

export function recoverOutput(claims: readonly InterpretationClaim[], first: readonly NarrativeSegment[],
  retry: readonly NarrativeSegment[] | null): {
    readonly first: OutputValidationResult;
    readonly second: OutputValidationResult | null;
    readonly mode: RecoveryMode | null;
    readonly segments: readonly NarrativeSegment[];
  } {
  const before = JSON.stringify(claims);
  const initial = validateOutput(claims, first);
  if (initial.valid) return { first: initial, second: null, mode: null, segments: first };
  if (initial.rejection_mode === "HARD_REJECT") return { first: initial, second: null,
    mode: "HARD_REJECT", segments: Object.freeze([]) };
  if (initial.rejection_mode === "STRIP_SEGMENT") {
    const invalidIds = new Set(initial.violations.map(v => v.segment_id));
    const stripped = first.filter(segment => !invalidIds.has(segment.segment_id));
    const check = validateOutput(claims, stripped);
    if (check.valid && stripped.length && JSON.stringify(claims) === before)
      return { first: initial, second: check, mode: "STRIP_SEGMENT", segments: Object.freeze(stripped) };
  }
  // A disclaimer is a separate, explicit output field. Do not invent one inside a cited segment.
  // Callers must supply and revalidate it; a missing disclaimer alone never approves prose.
  const second = retry ? validateOutput(claims, retry) : null;
  if (JSON.stringify(claims) !== before) throw new Error("Recovery mutated deterministic evidence");
  if (second?.valid) return { first: initial, second, mode: "REGENERATE", segments: retry! };
  const fallback = narrateClaims(claims);
  const verifiedFallback = validateOutput(claims, fallback);
  if (!verifiedFallback.valid || !isDeepStrictEqual(fallback.flatMap(s => s.claim_refs), claims.map(c => c.claim_id)))
    throw new Error("Unsafe fallback");
  return { first: initial, second, mode: "SAFE_FALLBACK", segments: fallback };
}
