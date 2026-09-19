import { readFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { buildClaims, type InterpretationClaim, type InterpretationContext } from "./claims.ts";
import { loadTestDictionary } from "./dictionaryFixtures.ts";
import { detectRelationships, type RelationshipEvidence, type SignalRelationship } from "./relationships.ts";
import type { SignalEvidence } from "./signals.ts";
import { narrateClaims, type NarrativeSegment } from "./narrator.ts";

interface Fixture {
  readonly schema_version: 1;
  readonly vector_id: string;
  readonly release_status: "TEST_ONLY";
  readonly input: {
    readonly signals: readonly SignalEvidence[];
    readonly relationships: readonly SignalRelationship[];
    readonly relationship_evidence: readonly RelationshipEvidence[];
    readonly context: InterpretationContext | null;
    readonly comparison_context?: InterpretationContext;
    readonly calculation?: { readonly dob: string; readonly reading_date: string; readonly timezone: string };
    readonly recovery_fixture?: string;
    readonly candidate_output: { readonly text: string; readonly cited_claim_ids: readonly string[] };
  };
  readonly expected: {
    readonly calculation?: { readonly driver: number; readonly conductor: number;
      readonly personal_year: number; readonly personal_month: number; readonly personal_day: number;
      readonly same_across_contexts: true };
    readonly claims: { readonly claim_ids: readonly string[]; readonly exact_claims?: readonly InterpretationClaim[] };
    readonly narration: { readonly cited_claim_ids: readonly string[]; readonly forbids_strengthening: true };
    readonly validation_output: { readonly outcome: string };
  };
  readonly provenance: { readonly status: "PROPOSED"; readonly review_required: true };
}

export function readInterpretationFixture(id: string): Fixture {
  if (!/^I(0[1-9]|1[0-6])$/.test(id)) throw new RangeError("Unknown interpretation fixture");
  const fixture = JSON.parse(readFileSync(new URL(`../fixtures/interpretation/${id}.json`, import.meta.url), "utf8")) as Fixture;
  if (fixture.schema_version !== 1 || fixture.vector_id !== id || fixture.release_status !== "TEST_ONLY" ||
    fixture.provenance?.status !== "PROPOSED" || fixture.provenance.review_required !== true ||
    !Array.isArray(fixture.input?.signals) || !Array.isArray(fixture.input?.relationships) ||
    !Array.isArray(fixture.input?.relationship_evidence) ||
    !fixture.input?.candidate_output?.text || !Array.isArray(fixture.input.candidate_output.cited_claim_ids) ||
    !Array.isArray(fixture.expected?.claims?.claim_ids) || !fixture.expected?.validation_output?.outcome)
    throw new RangeError("Incomplete interpretation fixture");
  const detected = detectRelationships(fixture.input.signals);
  if (!isDeepStrictEqual(detected.relationships, fixture.input.relationships) ||
    !isDeepStrictEqual(detected.evidence, fixture.input.relationship_evidence))
    throw new RangeError("Fixture relationship evidence mismatch");
  return fixture;
}

export function runInterpretationClaims(id: string): { readonly claim_ids: readonly string[];
  readonly exact_claims?: readonly InterpretationClaim[] } {
  const fixture = readInterpretationFixture(id);
  const claims = buildClaims(fixture.input.signals, fixture.input.relationships,
    loadTestDictionary(), fixture.input.context ?? {});
  const actual = { claim_ids: claims.map(claim => claim.claim_id),
    ...(fixture.expected.claims.exact_claims ? { exact_claims: claims } : {}) };
  // The expected snapshot is fixture data, never copied into the adapter result.
  return actual;
}

export function interpretationSegments(id: string): readonly NarrativeSegment[] {
  const fixture = readInterpretationFixture(id);
  const claims = buildClaims(fixture.input.signals, fixture.input.relationships,
    loadTestDictionary(), fixture.input.context ?? {});
  return narrateClaims(claims);
}

export function runInterpretationNarration(id: string): {
  readonly cited_claim_ids: readonly string[];
  readonly forbids_strengthening: boolean;
  readonly segments: readonly NarrativeSegment[];
} {
  const fixture = readInterpretationFixture(id);
  const claims = buildClaims(fixture.input.signals, fixture.input.relationships,
    loadTestDictionary(), fixture.input.context ?? {});
  const segments = narrateClaims(claims);
  const expectedClaims = fixture.expected.claims.claim_ids;
  const cited = segments.flatMap(segment => segment.claim_refs);
  if (!isDeepStrictEqual(cited, expectedClaims)) throw new RangeError("Narration claim refs mismatch");
  return { cited_claim_ids: cited, forbids_strengthening: segments.every(segment =>
    segment.text === claims.find(claim => claim.claim_id === segment.claim_refs[0])?.statement), segments };
}
