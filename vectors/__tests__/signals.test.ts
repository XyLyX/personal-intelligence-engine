import test from "node:test";
import assert from "node:assert/strict";
import { loadTestDictionary } from "../adapters/dictionaryFixtures.ts";
import { countFrequencyTrace, deriveGridSignal, deriveValueSignal, representationState,
  relationshipGeneratingThemes, SIGNAL_LAYER_BY_SOURCE, valueCalculationTrace } from "../adapters/signals.ts";
import { buildGrid } from "../adapters/grid.ts";
import { runLayer } from "../adapters/notImplemented.ts";
import { canonicalVectors } from "../index.ts";
import { matchesExpected } from "../adapters/matchesExpected.ts";

test("frequency states and review threshold depend on count, not theme", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(representationState), [
    { state: "UNDERREPRESENTED", excess_review: false },
    { state: "AVAILABLE", excess_review: false },
    { state: "EMPHASIZED", excess_review: false },
    { state: "HIGHLY_EMPHASIZED", excess_review: false },
    { state: "HIGHLY_EMPHASIZED", excess_review: true },
    { state: "HIGHLY_EMPHASIZED", excess_review: true },
  ]);
  assert.throws(() => representationState(-1), RangeError);
  assert.throws(() => representationState(1.5), RangeError);
  assert.throws(() => representationState(Number.MAX_SAFE_INTEGER + 1), RangeError);
  assert.equal(buildGrid("1999-09-09").frequencies[9], 5);
});

test("grid and value signals use loaded mappings and retain calculation evidence", () => {
  const dictionary = loadTestDictionary();
  const grid = deriveGridSignal(2, 1, dictionary, countFrequencyTrace({ 2: 1 }, "trace:COUNT_FREQUENCY"));
  const driver = deriveValueSignal("DRIVER", 6, dictionary, valueCalculationTrace("DRIVER", 6, "trace:CALCULATE_DRIVER"));
  const year = deriveValueSignal("PERSONAL_YEAR", 6, dictionary, valueCalculationTrace("PERSONAL_YEAR", 6, "trace:CALCULATE_PERSONAL_YEAR"));
  assert.deepEqual(grid.themes, ["RELATIONSHIP", "HARMONY"]);
  assert.deepEqual(driver.themes, ["RESPONSIBILITY", "RELATIONSHIP", "HARMONY"]);
  assert.equal(driver.layer, "FOUNDATION");
  assert.equal(year.layer, "LONG_CYCLE");
  assert.equal(grid.trace_ref, "trace:COUNT_FREQUENCY");
  assert.equal(grid.parent_trace.operation, "COUNT_FREQUENCY");
  assert.ok("frequencies" in grid.parent_trace);
  assert.equal(grid.parent_trace.frequencies[2], 1);
  assert.deepEqual(grid.derive_trace.parent_trace_ids, [grid.trace_ref]);
  assert.equal(grid.derive_trace.dictionary_version, dictionary.manifest.dictionary_version);
  assert.equal(driver.rule_id, "loshu-v1:DRIVER");
  assert.equal(driver.dictionary_version, dictionary.manifest.dictionary_version);
  assert.equal(grid.content_hash, dictionary.content_hash);
  assert.equal(Object.isFrozen(grid), true);
  assert.deepEqual(SIGNAL_LAYER_BY_SOURCE, {
    DRIVER: "FOUNDATION", CONDUCTOR: "FOUNDATION", PERSONAL_YEAR: "LONG_CYCLE",
    PERSONAL_MONTH: "MEDIUM_CYCLE", PERSONAL_DAY: "IMMEDIATE_CYCLE",
  });
  assert.ok(!("state" in driver));
});

test("C01 signal candidates require represented themes across distinct layers", () => {
  const vector = canonicalVectors.find(v => v.vector_id === "C01");
  assert.ok(vector);
  const result = runLayer(vector, "SIGNALS");
  assert.equal(result.status, "PASS");
  assert.ok("value" in result && matchesExpected(result.value, vector.expected.SIGNALS?.value));
  const dictionary = loadTestDictionary();
  const underrepresented = deriveGridSignal(3, 0, dictionary, countFrequencyTrace({ 3: 0 }, "trace:COUNT_FREQUENCY"));
  const cycle = deriveValueSignal("PERSONAL_DAY", 3, dictionary, valueCalculationTrace("PERSONAL_DAY", 3, "trace:CALCULATE_PERSONAL_DAY"));
  assert.deepEqual(relationshipGeneratingThemes([underrepresented, cycle]), []);
});

test("missing mapping or trace reference fails before signal derivation", () => {
  const dictionary = loadTestDictionary();
  const corrupt = { ...dictionary, interpretations: {
    ...dictionary.interpretations,
    numbers: (dictionary.interpretations.numbers as { number: number }[]).filter(item => item.number !== 7),
  } };
  assert.throws(() => deriveGridSignal(7, 1, corrupt, countFrequencyTrace({ 7: 1 }, "trace:COUNT_FREQUENCY")), RangeError);
  assert.throws(() => deriveValueSignal("DRIVER", 6, dictionary, valueCalculationTrace("DRIVER", 6, "")), RangeError);
  assert.throws(() => deriveValueSignal("DRIVER", 0, dictionary, valueCalculationTrace("DRIVER", 0, "trace:CALCULATE_DRIVER")), RangeError);
  assert.throws(() => deriveGridSignal(2, 1, dictionary, countFrequencyTrace({ 2: 2 }, "trace:COUNT_FREQUENCY")), RangeError);
});
