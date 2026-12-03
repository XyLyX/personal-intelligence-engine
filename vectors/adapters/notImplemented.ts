import { calculateTraceRegistry, assertTraceClosure } from "./traceRegistry.ts";
import { recoverNarrative } from "./recovery.ts";
import { renderDeterministic, DISCLAIMER } from "./narration.ts";
import { validateProposal, type ProposalResult } from "./structuredValidation.ts";
import { buildClaims } from "./claims.ts";
import type { CanonicalVector, VectorLayer } from "../types.ts";
import { validateInput, type ValidationValue } from "./validation.ts";
import { reduceToDigit, type ReductionResult } from "./reduction.ts";
import { buildGrid } from "./grid.ts";
import { calculateCoreNumbers } from "./coreNumbers.ts";
import { calculateCycles, localReadingDate, readSavedContext, saveReadingContext } from "./cycles.ts";
import { detectLines, lineInterpretation, lineState, stateForPresence, type LineState } from "./lines.ts";
import { loadTestDictionary, runDictionaryFixture } from "./dictionaryFixtures.ts";
import { countFrequencyTrace, deriveGridSignal, deriveValueSignal, relationshipGeneratingThemes,
  valueCalculationTrace, type SignalEvidence } from "./signals.ts";
import { detectRelationships, THEMES, type RelationshipSignal, type Theme } from "./relationships.ts";
export type AdapterResult =
  | { status: "NOT_IMPLEMENTED"; layer: VectorLayer }
  | { status: "PASS"; layer: "VALIDATION_OUTPUT"; value: { outcome: string; recovery_action?: string; attempts: number; evidence_preserved: boolean; recovery_matrix?: readonly string[] } }
  | { status: "PASS"; layer: "NARRATION"; value: { segment_count: number; disclaimer_present: boolean } }
  | { status: "PASS"; layer: "VALIDATION_OUTPUT"; value: { outcome: ProposalResult["outcome"] } }
  | { status: "PASS"; layer: "CLAIMS"; value: { contextual_count: number; evidence_unchanged: boolean } }
  | { status: "PASS"; layer: "CALCULATION"; value: { personal_year: number; personal_month: number; personal_day: number; context_unchanged: boolean } }
  | { status: "PASS"; layer: "CLAIMS"; value: { claim_ids: readonly string[] } }
  | { status: "PASS"; layer: "VALIDATION"; value: ValidationValue }
  | { status: "PASS"; layer: "VALIDATION_OUTPUT"; value: { readonly outcome: "load" | "reject" | "same_hash" | "immutable" | "blocked" } }
  | { status: "PASS"; layer: "SIGNALS"; value: SignalEvidence | { readonly relationship_generating_themes: readonly string[] } }
  | { status: "PASS"; layer: "RELATIONSHIPS"; value: object }
  | { status: "PASS"; layer: "CALCULATION"; value: ReductionResult | {
    raw_digits: readonly number[];
    grid_digits: readonly number[];
    zero_count: number;
    frequency_1: number;
    frequency_2: number;
    grid_contains_zero: boolean;
  } | {
    driver?: number;
    conductor?: number;
    grid_frequency_6?: number;
    grid_frequency_8?: number;
    conductor_digits: readonly number[];
    conductor_sum: number;
    driver_steps: readonly number[];
    conductor_steps: readonly number[];
  } | {
    dates_differ?: boolean;
    calendar_year_method?: boolean;
    personal_month_changes?: boolean;
    reading_date_changes?: boolean;
    before_date?: string; after_date?: string; before_personal_day?: number; after_personal_day?: number;
    first_date?: string; second_date?: string; first_personal_day?: number; second_personal_day?: number;
    saved_context?: object; current_context_distinct?: boolean;
    use_each_local_date?: boolean;
    retain?: readonly string[];
    silent_recalculation?: boolean;
  } | {
    state?: LineState;
    states?: readonly LineState[];
    interpretation?: null;
    traditional_name?: null;
  } | {
    driver: number;
    conductor: number;
    personal_year: number;
    personal_month: number;
    personal_day: number;
    frequencies: Readonly<Record<number, number>>;
    missing: readonly number[];
    lines: Record<string, LineState>;
  } };
export function canonicalSignals(vector: CanonicalVector): readonly SignalEvidence[] {
  const dob = vector.input.dob as string;
  const dictionary = loadTestDictionary();
  const grid = buildGrid(dob);
  const core = calculateCoreNumbers(dob);
  const cycles = calculateCycles(dob, vector.input.reference_date as string, vector.input.timezone as string);
  const gridTrace = countFrequencyTrace(grid.frequencies, "trace:COUNT_FREQUENCY:C01");
  const signals = [
    ...Array.from({ length: 9 }, (_, i) => deriveGridSignal(i + 1, grid.frequencies[i + 1], dictionary, gridTrace)),
    deriveValueSignal("DRIVER", core.driver.operational, dictionary, valueCalculationTrace("DRIVER", core.driver.operational, "trace:CALCULATE_DRIVER:C01")),
    deriveValueSignal("CONDUCTOR", core.conductor.operational, dictionary, valueCalculationTrace("CONDUCTOR", core.conductor.operational, "trace:CALCULATE_CONDUCTOR:C01")),
    deriveValueSignal("PERSONAL_YEAR", cycles.personal_year, dictionary, valueCalculationTrace("PERSONAL_YEAR", cycles.personal_year, "trace:CALCULATE_PERSONAL_YEAR:C01")),
    deriveValueSignal("PERSONAL_MONTH", cycles.personal_month, dictionary, valueCalculationTrace("PERSONAL_MONTH", cycles.personal_month, "trace:CALCULATE_PERSONAL_MONTH:C01")),
    deriveValueSignal("PERSONAL_DAY", cycles.personal_day, dictionary, valueCalculationTrace("PERSONAL_DAY", cycles.personal_day, "trace:CALCULATE_PERSONAL_DAY:C01")),
  ];
  assertTraceClosure(signals, calculateTraceRegistry(dob, vector.input.reference_date as string, vector.input.timezone as string, "C01"));
  return Object.freeze(signals);
}
export function runLayer(vector: CanonicalVector, layer: VectorLayer): AdapterResult {
  if (vector.vector_id === "I05" && (layer === "CALCULATION" || layer === "CLAIMS" || layer === "VALIDATION_OUTPUT")) {
    const calculate = () => calculateCycles(vector.input.dob as string, vector.input.reference_date as string, vector.input.timezone as string);
    const before = calculate();
    const signals = canonicalSignals(vector);
    const relationships = detectRelationships(signals).relationships;
    const dictionary = loadTestDictionary();
    const focuses = vector.input.focuses as readonly string[];
    const evidence = JSON.stringify({ signals, relationships });
    const results = focuses.map(focus => buildClaims(signals, relationships, dictionary, { focus }));
    const normalized = results.map(claims => JSON.stringify(claims.map(({context_focus, ...claim}) => claim)));
    const after = calculate();
    if (layer === "VALIDATION_OUTPUT") return { status: "PASS", layer, value: { outcome: validateProposal(results[0], vector.input.proposal).outcome } };
    if (layer === "CALCULATION") return { status: "PASS", layer, value: {
      personal_year: after.personal_year, personal_month: after.personal_month, personal_day: after.personal_day,
      context_unchanged: JSON.stringify(before) === JSON.stringify(after) } };
    return { status: "PASS", layer, value: {
      contextual_count: results[0].filter(c => c.category === "CONTEXTUAL").length,
      evidence_unchanged: normalized.every(n => n === normalized[0]) && evidence === JSON.stringify({signals, relationships}) } };
  }
  if ((layer === "CLAIMS" || layer === "NARRATION" || layer === "VALIDATION_OUTPUT") && vector.family === "INTERPRETATION_CONTRACT" &&
      ["I01","I02","I03","I04","I06","I07","I08","I09","I10","I11","I12","I13","I14","I15","I16"].includes(vector.vector_id)) {
    const digit = vector.input.digit as number;
    const frequency = vector.input.frequency as number;
    const dictionary = loadTestDictionary();
    const signal = deriveGridSignal(digit, frequency, dictionary,
      countFrequencyTrace({ [digit]: frequency }, `trace:fixture:${vector.vector_id}`));
    const claims = buildClaims([signal], [], dictionary);
    if (layer === "CLAIMS") return { status: "PASS", layer, value: { claim_ids: claims.map(c => c.claim_id) } };
    if (layer === "NARRATION") {
      const narrative = renderDeterministic(claims);
      return { status: "PASS", layer, value: { segment_count: narrative.segments.length, disclaimer_present: narrative.disclaimer === DISCLAIMER } };
    }
    if (vector.input.candidate_mode) {
      const safe = renderDeterministic(claims);
      const recovered = vector.input.candidate_mode === "missing_disclaimer"
        ? recoverNarrative(claims, { segments: safe.segments })
        : recoverNarrative(claims, null, () => vector.input.retry_candidate);
      return { status: "PASS", layer, value: {
        outcome: recovered.outcome === "INJECT_DISCLAIMER" ? "SAFE_RECOVERY" : recovered.outcome,
        recovery_action: recovered.outcome, attempts: recovered.attempts,
        ...(vector.vector_id === "I15" ? { recovery_matrix: [
          recoverNarrative(claims, safe).outcome,
          recovered.outcome,
          recoverNarrative(claims, { ...safe, segments: [...safe.segments, { text: "Unreferenced", claim_refs: [] }] }).outcome,
          recoverNarrative(claims, null, () => safe).outcome,
          recoverNarrative(claims, null, () => null).outcome,
          recoverNarrative([{ ...claims[0], signal_refs: [] }], null).outcome,
        ] } : {}),
        evidence_preserved: JSON.stringify(recovered.narrative) === JSON.stringify(safe) } };
    }
    return { status: "PASS", layer, value: { outcome: validateProposal(claims, vector.input.proposal).outcome } };
  }
  if (layer === "RELATIONSHIPS" && vector.vector_id === "C01") {
    const result = detectRelationships(canonicalSignals(vector));
    return { status: "PASS", layer, value: {
      relationships: result.relationships.map(item => `${item.display}:${item.theme}`),
      evidence_count: result.evidence.length,
      no_evidence: THEMES.filter(theme => !result.evidence.some(item => item.theme === theme)),
    } };
  }
  if (layer === "RELATIONSHIPS" && vector.vector_id === "C09") {
    const frequency = vector.input.target_frequency as number;
    const signal = deriveGridSignal(1, frequency, loadTestDictionary(),
      countFrequencyTrace({ 1: frequency }, "trace:COUNT_FREQUENCY:C09"));
    const result = detectRelationships([signal]);
    return { status: "PASS", layer, value: { not: ["TENSION", "CAUTIONARY", "NEGATIVE", "DEFECT"]
      .filter(term => !JSON.stringify(result).includes(term)) } };
  }
  if (layer === "RELATIONSHIPS" && ["C13", "C14", "C15", "C16", "C17"].includes(vector.vector_id)) {
    const dictionary = loadTestDictionary();
    const theme = vector.input.theme as Theme;
    const layers = (vector.input.qualifying_layers ?? vector.input.layers) as RelationshipSignal["layer"][] | undefined;
    const count = (vector.input.qualifying_signals as number | undefined) ?? layers?.length ?? 0;
    const signals: RelationshipSignal[] = Array.from({ length: count }, (_, i) => ({
      themes: [theme], layer: layers![Math.min(i, layers!.length - 1)],
      trace_ref: `trace:fixture:${vector.vector_id}:${i}`, rule_id: "loshu-v1:fixture",
      dictionary_version: dictionary.manifest.dictionary_version as string, content_hash: dictionary.content_hash,
    }));
    if (vector.vector_id === "C16") {
      signals.push({ themes: [theme], layer: "FOUNDATION", state: vector.input.foundation_state as "UNDERREPRESENTED",
        trace_ref: "trace:fixture:C16:foundation", rule_id: "loshu-v1:fixture",
        dictionary_version: dictionary.manifest.dictionary_version as string, content_hash: dictionary.content_hash });
      if (vector.input.cycle_match) signals.push({ themes: [theme], layer: "LONG_CYCLE",
        trace_ref: "trace:fixture:C16:cycle", rule_id: "loshu-v1:fixture",
        dictionary_version: dictionary.manifest.dictionary_version as string, content_hash: dictionary.content_hash });
    }
    const evidence = detectRelationships(signals).evidence.find(item => item.theme === theme);
    if (!evidence) throw new RangeError("Missing relationship evidence");
    return { status: "PASS", layer, value: evidence };
  }
  if (layer === "VALIDATION_OUTPUT" && vector.family === "DICTIONARY") {
    return { status: "PASS", layer, value: runDictionaryFixture(vector.vector_id) };
  }
  if (layer === "SIGNALS" && ["C05", "C06", "C07", "C08", "C09"].includes(vector.vector_id)) {
    const frequency = vector.input.target_frequency as number;
    return { status: "PASS", layer, value: deriveGridSignal(1, frequency,
      loadTestDictionary(), countFrequencyTrace({ 1: frequency }, `trace:COUNT_FREQUENCY:${vector.vector_id}`)) };
  }
  if (layer === "SIGNALS" && vector.vector_id === "B08") {
    const digit = vector.input.digit as number;
    const frequency = buildGrid(vector.input.dob as string).frequencies[digit];
    return { status: "PASS", layer, value: deriveGridSignal(digit, frequency,
      loadTestDictionary(), countFrequencyTrace(buildGrid(vector.input.dob as string).frequencies, "trace:COUNT_FREQUENCY:B08")) };
  }
  if (layer === "SIGNALS" && vector.vector_id === "C01") {
    return { status: "PASS", layer, value: {
      relationship_generating_themes: relationshipGeneratingThemes(canonicalSignals(vector)),
    } };
  }
  if (layer === "VALIDATION") {
    return { status: "PASS", layer, value: validateInput(vector.input) };
  }
  if (layer === "CALCULATION" && vector.family === "BOUNDARY" &&
      typeof vector.input.raw === "number") {
    return { status: "PASS", layer, value: reduceToDigit(vector.input.raw) };
  }
  if (layer === "CALCULATION" && (vector.vector_id === "C02" || vector.vector_id === "B07")) {
    const grid = buildGrid(vector.input.dob as string);
    return { status: "PASS", layer, value: {
      raw_digits: grid.raw_digits,
      grid_digits: grid.grid_digits,
      zero_count: grid.zero_count,
      frequency_1: grid.frequencies[1],
      frequency_2: grid.frequencies[2],
      grid_contains_zero: grid.grid_digits.includes(0),
    } };
  }
  if (layer === "CALCULATION" && (vector.vector_id === "C03" || vector.vector_id === "C04")) {
    const dob = vector.input.dob as string;
    const numbers = calculateCoreNumbers(dob);
    const grid = buildGrid(dob);
    return { status: "PASS", layer, value: vector.vector_id === "C03"
      ? { driver: numbers.driver.operational, grid_frequency_6: grid.frequencies[6],
        conductor_digits: numbers.conductor_digits, conductor_sum: numbers.conductor_sum,
        driver_steps: numbers.driver.steps, conductor_steps: numbers.conductor.steps }
      : { conductor: numbers.conductor.operational, grid_frequency_8: grid.frequencies[8],
        conductor_digits: numbers.conductor_digits, conductor_sum: numbers.conductor_sum,
        driver_steps: numbers.driver.steps, conductor_steps: numbers.conductor.steps } };
  }
  if (layer === "CALCULATION" && vector.vector_id === "B09") {
    const [first, second] = vector.input.references as [string, string];
    const dob = vector.input.dob as string;
    const timezone = vector.input.timezone as string;
    const a = calculateCycles(dob, first, timezone);
    const b = calculateCycles(dob, second, timezone);
    return { status: "PASS", layer, value: {
      dates_differ: a.reading_date !== b.reading_date,
      calendar_year_method: a.personal_year !== b.personal_year,
    } };
  }
  if (layer === "CALCULATION" && vector.vector_id === "B10") {
    const [first, second] = vector.input.references as [string, string];
    const dob = vector.input.dob as string;
    const timezone = vector.input.timezone as string;
    return { status: "PASS", layer, value: {
      personal_month_changes:
        calculateCycles(dob, first, timezone).personal_month !==
        calculateCycles(dob, second, timezone).personal_month,
    } };
  }
  if (layer === "CALCULATION" && vector.vector_id === "B11") {
    const timezone = vector.input.timezone as string;
    const before = localReadingDate(vector.input.before_instant as string, timezone);
    const after = localReadingDate(vector.input.after_instant as string, timezone);
    return { status: "PASS", layer, value: { reading_date_changes: before !== after, before_date: before, after_date: after,
      before_personal_day: calculateCycles(vector.input.dob as string, before, timezone).personal_day,
      after_personal_day: calculateCycles(vector.input.dob as string, after, timezone).personal_day } };
  }
  if (layer === "CALCULATION" && vector.vector_id === "B12") {
    const [first, second] = vector.input.timezones as [string, string];
    const instant = vector.input.instant as string;
    const firstDate = localReadingDate(instant, first);
    const secondDate = localReadingDate(instant, second);
    return { status: "PASS", layer, value: {
      first_date: firstDate, second_date: secondDate,
      first_personal_day: calculateCycles(vector.input.dob as string, firstDate, first).personal_day,
      second_personal_day: calculateCycles(vector.input.dob as string, secondDate, second).personal_day,
      use_each_local_date: firstDate !== secondDate &&
        calculateCycles(vector.input.dob as string, firstDate, first).reading_date === firstDate &&
        calculateCycles(vector.input.dob as string, secondDate, second).reading_date === secondDate,
    } };
  }
  if (layer === "CALCULATION" && vector.vector_id === "B13") {
    const snapshot = saveReadingContext(vector.input.reading_date as string, vector.input.timezone as string);
    if (snapshot.methodology_version !== vector.input.methodology_version) throw new RangeError("Fixture methodology mismatch");
    const current = saveReadingContext(vector.input.current_date as string, vector.input.current_timezone as string);
    const retained = readSavedContext(snapshot);
    return { status: "PASS", layer, value: {
      retain: Object.keys(retained), silent_recalculation: retained !== snapshot,
      saved_context: retained, current_context_distinct: current.reading_date !== retained.reading_date && current.timezone !== retained.timezone,
    } };
  }
  if (layer === "CALCULATION" && vector.vector_id === "C01") {
    const dob = vector.input.dob as string;
    const grid = buildGrid(dob);
    const numbers = calculateCoreNumbers(dob);
    const cycles = calculateCycles(dob, vector.input.reference_date as string, vector.input.timezone as string);
    return { status: "PASS", layer, value: {
      driver: numbers.driver.operational, conductor: numbers.conductor.operational,
      personal_year: cycles.personal_year, personal_month: cycles.personal_month,
      personal_day: cycles.personal_day, frequencies: grid.frequencies,
      missing: grid.missing, lines: detectLines(grid),
    } };
  }
  if (layer === "CALCULATION" && vector.vector_id === "C10") {
    return { status: "PASS", layer, value: {
      state: lineState(vector.input.pattern as number[], vector.input.frequencies as Record<number, number>),
    } };
  }
  if (layer === "CALCULATION" && vector.vector_id === "C11") {
    return { status: "PASS", layer, value: {
      states: (vector.input.present_counts as number[]).map(stateForPresence),
    } };
  }
  if (layer === "CALCULATION" && vector.vector_id === "C12") {
    const states = vector.input.states as LineState[];
    if (!states.every(state => state === "PARTIAL_1" || state === "PARTIAL_2")) {
      throw new RangeError("C12 requires partial states");
    }
    return { status: "PASS", layer, value: lineInterpretation(states[0]) };
  }
  return { status: "NOT_IMPLEMENTED", layer };
}
