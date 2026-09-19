import test from "node:test";
import assert from "node:assert/strict";
import { readInterpretationFixture, interpretationSegments } from "../adapters/interpretationFixtures.ts";
import { narrateClaims } from "../adapters/narrator.ts";
import { buildClaims } from "../adapters/claims.ts";
import { loadTestDictionary } from "../adapters/dictionaryFixtures.ts";

test("every substantive segment cites its actual claim without increasing strength", () => {
  for (const id of ["I02", "I09", "I10", "I11", "I13", "I14", "I15", "I16"]) {
    const fixture = readInterpretationFixture(id);
    const claims = buildClaims(fixture.input.signals, fixture.input.relationships,
      loadTestDictionary(), fixture.input.context ?? {});
    const segments = interpretationSegments(id);
    assert.deepEqual(segments, narrateClaims(claims));
    assert.ok(segments.every(segment => segment.claim_refs.length >= 1 &&
      claims.some(claim => claim.claim_id === segment.claim_refs[0] &&
        claim.statement === segment.text && claim.strength === segment.strength)));
    assert.ok(!segments.some(segment => segment.text === fixture.input.candidate_output.text));
  }
});

test("narrator rejects uncited and duplicated claims", () => {
  const fixture = readInterpretationFixture("I14");
  const claim = buildClaims(fixture.input.signals, fixture.input.relationships,
    loadTestDictionary())[0];
  assert.throws(() => narrateClaims([{ ...claim, signal_refs: [] }]), RangeError);
  assert.throws(() => narrateClaims([claim, claim]), RangeError);
});
