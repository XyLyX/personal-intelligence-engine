import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { readInterpretationFixture } from "../adapters/interpretationFixtures.ts";
import { buildClaims } from "../adapters/claims.ts";
import { narrateClaims } from "../adapters/narrator.ts";
import { loadTestDictionary } from "../adapters/dictionaryFixtures.ts";

test("proposed I15/I16 attempts bind to claims and have accurate manual evidence spans", () => {
  for (const id of ["I15", "I16"]) {
    const fixture = readInterpretationFixture(id);
    assert.equal(fixture.input.recovery_fixture, `recovery/${id}.json`);
    const proposal = JSON.parse(readFileSync(new URL(`../fixtures/interpretation/recovery/${id}.json`,
      import.meta.url), "utf8"));
    assert.equal(proposal.vector_id, id);
    assert.equal(proposal.release_status, "TEST_ONLY");
    assert.equal(proposal.review_required, true);
    const claims = buildClaims(fixture.input.signals, fixture.input.relationships,
      loadTestDictionary(), fixture.input.context ?? {});
    for (const attempt of [proposal.first_attempt, proposal.second_attempt]) {
      assert.equal(attempt.segments.length, 1);
      const segment = attempt.segments[0];
      assert.ok(claims.some(claim => segment.claim_refs.includes(claim.claim_id)));
      const classification = attempt.expected_classification;
      assert.equal(classification.provenance, "MANUALLY_AUTHORED_EXPECTATION");
      assert.equal(classification.input_text_hash,
        `sha256:${createHash("sha256").update(segment.text).digest("hex")}`);
      if (classification.assertion_span) {
        const { start, end, text } = classification.assertion_span;
        assert.equal(segment.text.slice(start, end), text);
      }
    }
    if (id === "I16") {
      assert.deepEqual(proposal.fallback.segments, narrateClaims(claims));
      for (const [index, segment] of proposal.fallback.segments.entries()) {
        assert.equal(proposal.fallback.expected_classifications[index].input_text_hash,
          `sha256:${createHash("sha256").update(segment.text).digest("hex")}`);
      }
    }
  }
});
