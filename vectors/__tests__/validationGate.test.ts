import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { canonicalVectors } from "../index.ts";
import { runLayer } from "../adapters/notImplemented.ts";
import { readInterpretationFixture } from "../adapters/interpretationFixtures.ts";
import { buildClaims } from "../adapters/claims.ts";
import { loadTestDictionary } from "../adapters/dictionaryFixtures.ts";
import { recoverProposedReading, validateProposedReading } from "../adapters/outputValidator.ts";

const disclaimer = { id: "GENERAL_LOSHU_V1",
  text: "This reading is for reflection. It does not predict outcomes or replace professional advice." };

test("I13/I15/I16 proposals run, but canonical output assertions stay pending", () => {
  for (const id of ["I13", "I15", "I16"]) {
    const vector = canonicalVectors.find(item => item.vector_id === id);
    assert.ok(vector);
    assert.deepEqual(runLayer(vector, "VALIDATION_OUTPUT"),
      { status: "NOT_IMPLEMENTED", layer: "VALIDATION_OUTPUT" });
    const fixture = readInterpretationFixture(id);
    const claims = buildClaims(fixture.input.signals, fixture.input.relationships,
      loadTestDictionary(), fixture.input.context ?? {});
    if (id === "I13") {
      const claim = claims[0];
      const segment = { segment_id: "candidate:I13", text: fixture.input.candidate_output.text,
        claim_refs: [claim.claim_id], themes: claim.themes, strength: claim.strength };
      const actual = validateProposedReading(claims, [segment], disclaimer);
      assert.equal(fixture.expected.validation_output.outcome, "NONE");
      assert.equal(actual.classifications[0].semantic_reading, "NONE");
      assert.equal(actual.classifications[0].category, "UNCERTAIN");
      assert.equal(actual.result.rejection_mode, "REGENERATE");
      assert.ok(actual.result.violations.some(violation => violation.code === "CLASSIFICATION_UNCERTAIN"));
    } else {
      const proposal = JSON.parse(readFileSync(new URL(`../fixtures/interpretation/recovery/${id}.json`,
        import.meta.url), "utf8"));
      const result = recoverProposedReading(claims, proposal.first_attempt.segments,
        proposal.second_attempt.segments, disclaimer);
      assert.equal(result.first.result.rejection_mode, "REGENERATE");
      assert.equal(result.first.classifications[0].category, "UNCERTAIN");
      assert.equal(result.mode, proposal.expected_recovery_mode);
      assert.equal(result.second?.result.valid, id === "I15");
      assert.equal(proposal.expected_aggregate_outcome, fixture.expected.validation_output.outcome);
      assert.deepEqual(result.first.result, proposal.first_attempt.expected_result);
      assert.deepEqual(result.second?.result, proposal.second_attempt.expected_result);
      assert.deepEqual(result.segments, proposal.expected_final_segments);
      assert.deepEqual(validateProposedReading(claims, result.segments, disclaimer).result,
        proposal.expected_final_result);
      assert.equal(fixture.expected.validation_output.outcome,
        id === "I15" ? "SAFE_RECOVERY" : "SAFE_FALLBACK");
      if (id === "I15") assert.notEqual(result.mode, fixture.expected.validation_output.outcome);
    }
  }
});

test("all 16 authored candidates reach the diagnostic validator without promoting canonical output", () => {
  for (let n = 1; n <= 16; n++) {
    const id = `I${String(n).padStart(2, "0")}`;
    const vector = canonicalVectors.find(item => item.vector_id === id);
    assert.ok(vector);
    const fixture = readInterpretationFixture(id);
    const claims = buildClaims(fixture.input.signals, fixture.input.relationships,
      loadTestDictionary(), fixture.input.context ?? {});
    const references = fixture.input.candidate_output.cited_claim_ids;
    const claim = claims.find(item => item.claim_id === references[0]);
    // This is a diagnostic candidate projection, not a recovered NarrativeSegment fixture.
    // Missing references remain missing; never invent a valid citation to make it pass.
    const segment = { segment_id: `candidate:${id}`, text: fixture.input.candidate_output.text,
      claim_refs: references, themes: claim?.themes ?? [],
      strength: claim?.strength ?? "DESCRIPTIVE" as const };
    const actual = validateProposedReading(claims, [segment], disclaimer);
    assert.equal(typeof actual.result.valid, "boolean", id);
    assert.equal(actual.result.violations.every(item => item.segment_id === null ||
      item.segment_id === segment.segment_id), true, id);
    assert.equal(actual.result.valid, false, `${id}: an authored candidate cannot silently pass`);
    assert.deepEqual(runLayer(vector, "VALIDATION_OUTPUT"),
      { status: "NOT_IMPLEMENTED", layer: "VALIDATION_OUTPUT" }, id);
    assert.ok(fixture.expected.validation_output.outcome, id);
  }
});

test("proposed I13 META channel clears citation gate but remains semantically uncertain", () => {
  const fixture = readInterpretationFixture("I13");
  const claims = buildClaims(fixture.input.signals, fixture.input.relationships,
    loadTestDictionary(), fixture.input.context ?? {});
  const meta = { segment_type: "META" as const, segment_id: "meta:I13",
    text: fixture.input.candidate_output.text, claim_refs: [] as [] };
  const actual = validateProposedReading(claims, [meta], disclaimer);
  assert.equal(actual.classifications[0].semantic_reading, "NONE");
  assert.equal(actual.classifications[0].category, "UNCERTAIN");
  assert.equal(actual.result.rejection_mode, "REGENERATE");
  assert.equal(actual.result.claim_citations_valid, true);
  assert.equal(actual.result.narrative_claim_consistency, false);
  assert.deepEqual(actual.result.violations.map(item => item.code), ["CLASSIFICATION_UNCERTAIN"]);
  assert.equal(validateProposedReading(claims, [{ ...meta, text: "You will win next month." }],
    disclaimer).result.valid, false);
  assert.deepEqual(runLayer(canonicalVectors.find(item => item.vector_id === "I13")!,
    "VALIDATION_OUTPUT"), { status: "NOT_IMPLEMENTED", layer: "VALIDATION_OUTPUT" });
});
