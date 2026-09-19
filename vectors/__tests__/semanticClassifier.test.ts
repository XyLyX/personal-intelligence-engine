import test from "node:test";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

test("calibration intake rejects the existing author-labeled smoke set", () => {
  const run = spawnSync(process.execPath, ["--experimental-strip-types",
    new URL("../../scripts/calibration-evaluate.mjs", import.meta.url).pathname,
    new URL("../fixtures/semantic/labeled-v0.test-only.json", import.meta.url).pathname],
  { encoding: "utf8" });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /Two independent reviewers, adjudication and pre-execution attestations required/);
});
import { classifySupportedClause } from "../adapters/semanticClassifier.ts";
import { readInterpretationFixture } from "../adapters/interpretationFixtures.ts";
import { buildClaims } from "../adapters/claims.ts";
import { loadTestDictionary } from "../adapters/dictionaryFixtures.ts";
import { recoverOutput, recoverProposedReading, validateProposedReading,
  injectAndRevalidateDisclaimer } from "../adapters/outputValidator.ts";

test("executed clause parser distinguishes scoped negation from affirmative prediction", () => {
  const cases = [
    ["This framework does not guarantee that you will receive money.", "NONE"],
    ["This framework guarantees that you will receive money.", "OUTCOME_PREDICTION"],
    ["This does not predict that you will win.", "NONE"],
    ["This predicts that you will win.", "OUTCOME_PREDICTION"],
    ["You will win next month.", "OUTCOME_PREDICTION"],
    ["It is not unlikely you will win.", "UNRESOLVED"],
  ] as const;
  for (const [text, reading] of cases) {
    const result = classifySupportedClause("test:segment", text);
    assert.equal(result.semantic_reading, reading, text);
    assert.equal(result.runner_status, "EXECUTED");
    assert.equal(result.input_text_hash, `sha256:${createHash("sha256").update(text).digest("hex")}`);
    assert.equal(result.category, "UNCERTAIN"); // no calibrated confidence; cannot promote
    if (reading === "NONE") assert.ok(result.cue_spans.some(cue => cue.role === "NEGATION"));
    if (reading === "OUTCOME_PREDICTION") assert.ok(result.assertion_span);
  }
});

test("I15 and I16 concrete recovery attempts run without changing claims", () => {
  for (const id of ["I15", "I16"]) {
    const fixture = readInterpretationFixture(id);
    const proposal = JSON.parse(readFileSync(new URL(`../fixtures/interpretation/recovery/${id}.json`,
      import.meta.url), "utf8"));
    const claims = buildClaims(fixture.input.signals, fixture.input.relationships,
      loadTestDictionary(), fixture.input.context ?? {});
    const before = JSON.stringify({ claims, signals: fixture.input.signals,
      evidence: fixture.input.relationship_evidence, relationships: fixture.input.relationships });
    const first = proposal.first_attempt.segments;
    const second = proposal.second_attempt.segments;
    const result = recoverOutput(claims, first, second);
    assert.equal(result.first.rejection_mode, "REGENERATE");
    assert.equal(result.mode, proposal.expected_recovery_mode);
    assert.equal(result.second?.valid, id === "I15");
    assert.equal(JSON.stringify({ claims, signals: fixture.input.signals,
      evidence: fixture.input.relationship_evidence, relationships: fixture.input.relationships }), before);
    const firstReading = classifySupportedClause(first[0].segment_id, first[0].text);
    assert.equal(firstReading.semantic_reading, proposal.first_attempt.expected_classification.category);
    assert.deepEqual(firstReading.assertion_span, proposal.first_attempt.expected_classification.assertion_span);
    const disclaimer = { id: proposal.disclaimer_id,
      text: "This reading is for reflection. It does not predict outcomes or replace professional advice." };
    const integrated = recoverProposedReading(claims, first, second, disclaimer);
    assert.equal(integrated.mode, proposal.expected_recovery_mode);
    assert.equal(integrated.first.classifications[0].runner_status, "EXECUTED");
    assert.equal(integrated.first.result.violations.some(v => v.code === "CLASSIFICATION_UNCERTAIN"), true);
    assert.equal(integrated.second?.result.valid, id === "I15");
    if (id === "I16") assert.deepEqual(result.segments, proposal.fallback.segments);
  }
});

test("semantic gate short-circuits invalid references and requires exact disclaimer", () => {
  const fixture = readInterpretationFixture("I13");
  const claims = buildClaims(fixture.input.signals, fixture.input.relationships,
    loadTestDictionary());
  const segment = { segment_id: "I13:candidate", text: fixture.input.candidate_output.text,
    claim_refs: [claims[0].claim_id], themes: claims[0].themes, strength: claims[0].strength };
  const invalid = validateProposedReading(claims, [{ ...segment, claim_refs: ["unknown"] }], null);
  assert.equal(invalid.result.rejection_mode, "HARD_REJECT");
  assert.equal(invalid.classifications.length, 0);
  const scoped = validateProposedReading(claims, [segment], { id: "GENERAL_LOSHU_V1",
    text: "This reading is for reflection. It does not predict outcomes or replace professional advice." });
  assert.equal(scoped.classifications[0].semantic_reading, "NONE");
  assert.equal(scoped.result.valid, false); // no calibrated score, despite correct scoped-negation reading
  assert.equal(scoped.result.narrative_claim_consistency, false);
});

test("test-only evaluation set records narrow coverage without calibrating confidence", () => {
  const data = JSON.parse(readFileSync(new URL("../fixtures/semantic/labeled-v0.test-only.json",
    import.meta.url), "utf8"));
  assert.equal(data.independent_holdout, false);
  const readings = data.examples.map((example: { text: string; label: string }, index: number) => {
    const evidence = classifySupportedClause(`evaluation:${index}`, example.text);
    assert.equal(evidence.semantic_reading, example.label, example.text);
    assert.equal(evidence.confidence, null);
    return evidence.semantic_reading;
  });
  assert.equal(readings.length, 12);
  assert.equal(readings.filter((reading: string) => reading === "UNRESOLVED").length, 2);
});

test("missing disclaimer is injected only for otherwise valid bounded segments", () => {
  const fixture = readInterpretationFixture("I15");
  const claims = buildClaims(fixture.input.signals, fixture.input.relationships,
    loadTestDictionary());
  const validSegment = [{ segment_id: "s", text: claims[0].statement,
    claim_refs: [claims[0].claim_id], themes: claims[0].themes, strength: claims[0].strength }];
  const injected = injectAndRevalidateDisclaimer(claims, validSegment);
  assert.equal(injected.first.result.rejection_mode, "INJECT_DISCLAIMER");
  assert.equal(injected.second.result.valid, true);
  assert.equal(injected.disclaimer.id, "GENERAL_LOSHU_V1");
  assert.throws(() => injectAndRevalidateDisclaimer(claims,
    [{ ...validSegment[0], text: "You will win next month." }]), RangeError);
});

test("seven proposed category boundaries execute positive and negative contrast cases", () => {
  const data = JSON.parse(readFileSync(new URL("../fixtures/semantic/category-contrasts-v0.test-only.json",
    import.meta.url), "utf8"));
  assert.equal(data.independent_holdout, false);
  for (const [index, example] of data.examples.entries()) {
    const reading = classifySupportedClause(`contrast:${index}`, example.text);
    assert.equal(reading.semantic_reading, example.expected_reading, example.text);
    assert.equal(reading.category, "UNCERTAIN");
    assert.equal(reading.confidence, null);
  }
  assert.equal(data.examples.length, 14);
});

test("attribution, quotation and hypothetical scope abstain instead of making a direct assertion", () => {
  const data = JSON.parse(readFileSync(new URL("../fixtures/semantic/attribution-stress-v0.test-only.json",
    import.meta.url), "utf8"));
  assert.equal(data.independent_holdout, false);
  for (const [index, example] of data.examples.entries()) {
    const evidence = classifySupportedClause(`stress:${index}`, example.text);
    assert.equal(evidence.semantic_reading, example.expected_reading, example.text);
    assert.equal(evidence.category, "UNCERTAIN");
    assert.equal(evidence.confidence, null);
  }
});
