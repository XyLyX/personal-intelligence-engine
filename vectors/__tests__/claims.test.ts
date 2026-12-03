import test from "node:test";
import assert from "node:assert/strict";
import { canonicalVectors } from "../index.ts";
import { canonicalSignals, runLayer } from "../adapters/notImplemented.ts";
import { loadTestDictionary } from "../adapters/dictionaryFixtures.ts";
import { detectRelationships } from "../adapters/relationships.ts";
import { buildClaims, buildReflectiveClaim } from "../adapters/claims.ts";

const baseline = canonicalVectors.find(vector => vector.vector_id === "C01");
assert.ok(baseline);

test("claims bind to signals and relationship records with stable IDs", () => {
  const dictionary = loadTestDictionary();
  const signals = canonicalSignals(baseline);
  const relationships = detectRelationships(signals).relationships;
  const claims = buildClaims(signals, relationships, dictionary);
  assert.deepEqual(claims, buildClaims([...signals].reverse(), [...relationships].reverse(), dictionary));
  assert.equal(claims.filter(claim => claim.category === "RELATIONAL").length, 3);
  assert.ok(claims.every(claim => claim.signal_refs.length && claim.methodology_version === "loshu-v1"));
  assert.ok(claims.filter(claim => claim.category === "RELATIONAL").every(claim =>
    relationships.some(relationship => relationship.relationship_id === claim.relationship_ref)));
  assert.ok(!claims.some(claim => ["EXPRESSION", "ADAPTABILITY"].includes(claim.theme)));
  const reflection = buildReflectiveClaim(claims[0]);
  assert.deepEqual(reflection.signal_refs, claims[0].signal_refs);
  assert.equal(reflection.inherited_claim_ref, claims[0].claim_id);
});

test("context adds framing claims but cannot change evidence or arithmetic", () => {
  const dictionary = loadTestDictionary();
  const signals = canonicalSignals(baseline);
  const relationships = detectRelationships(signals).relationships;
  const before = runLayer(baseline, "CALCULATION");
  const career = buildClaims(signals, relationships, dictionary, { focus: "career" });
  const family = buildClaims(signals, relationships, dictionary, { focus: "family" });
  assert.deepEqual(career.map(({ context_focus, ...claim }) => claim),
    family.map(({ context_focus, ...claim }) => claim));
  assert.deepEqual(runLayer(baseline, "CALCULATION"), before);
  assert.equal(career.filter(claim => claim.category === "CONTEXTUAL").length, 10);
});

test("fabricated themes and relationships fail closed", () => {
  const dictionary = loadTestDictionary();
  const signals = canonicalSignals(baseline);
  const relationships = detectRelationships(signals).relationships;
  assert.throws(() => buildClaims([{ ...signals[0], themes: ["RESOURCE"] }], [], dictionary), RangeError);
  assert.throws(() => buildClaims(signals, [{ ...relationships[0], theme: "VISION" }], dictionary), RangeError);
  assert.throws(() => buildClaims(signals, relationships, { ...dictionary,
    manifest: { ...dictionary.manifest, methodology_version: "unsupported" } }), RangeError);
});

test("I-family fixture placeholders remain pending across their declared layers", () => {
  for (const vector of canonicalVectors.filter(item => item.family === "INTERPRETATION_CONTRACT")) {
    for (const layer of vector.tests_layers) {
      if (["I01","I02","I03","I04","I05","I06","I07","I08","I09","I10","I11","I12","I13","I14","I15","I16"].includes(vector.vector_id)) {
        assert.equal(runLayer(vector, layer).status, "PASS");
      } else assert.deepEqual(runLayer(vector, layer), { status: "NOT_IMPLEMENTED", layer });
    }
  }
});

 // Derived TEST_ONLY cases for I01–I04. These exercise the claim builder,
 // not the unimplemented narration/output validator.
test("I01 derived: missing grid digit alone generates no claim", () => {
  const dictionary = loadTestDictionary();
  const missing = canonicalSignals(baseline).find(s => s.source === "GRID" && s.state === "UNDERREPRESENTED");
  assert.ok(missing);
  assert.deepEqual(buildClaims([missing], [], dictionary), []);
});
test("I02 derived: claim builder emits bounded structured observations", () => {
  const dictionary = loadTestDictionary();
  const signals = canonicalSignals(baseline);
  const claims = buildClaims(signals, detectRelationships(signals).relationships, dictionary);
  assert.ok(claims.length > 0);
  for (const claim of claims) {
    assert.ok(["OBSERVED", "ALIGNED", "REINFORCED"].includes(claim.strength));
    assert.ok(["THEMATIC", "RELATIONAL"].includes(claim.category));
    assert.equal(claim.context_focus, null);
  }
});
test("I03 derived: fabricated thirteenth theme rejected", () => {
  const dictionary = loadTestDictionary();
  const signal = canonicalSignals(baseline).find(s => s.state !== "UNDERREPRESENTED");
  assert.ok(signal);
  const invalid = { ...signal, themes: ["DESTINY"] } as unknown as typeof signal;
  assert.throws(() => buildClaims([invalid], [], dictionary), RangeError);
});
test("I04 derived: claim references resolve to supplied evidence", () => {
  const dictionary = loadTestDictionary();
  const signals = canonicalSignals(baseline);
  const claims = buildClaims(signals, detectRelationships(signals).relationships, dictionary);
  assert.ok(claims.length > 0);
  for (const claim of claims) {
    assert.ok(claim.signal_refs.length > 0);
    for (const ref of claim.signal_refs) {
      assert.ok(signals.some(s => s.state !== "UNDERREPRESENTED" &&
        s.themes.includes(claim.theme) && ref === s.signal_id));
    }
  }
  const signal = signals.find(s => s.state !== "UNDERREPRESENTED");
  assert.ok(signal);
  assert.throws(() => buildClaims([{ ...signal, trace_ref: "" }], [], dictionary), RangeError);
});

import { renderDeterministic, validateOrFallback, DISCLAIMER } from "../adapters/narration.ts";

test("closed narration preserves every claim and includes disclaimer", () => {
  const signals = canonicalSignals(baseline);
  const claims = buildClaims(signals, detectRelationships(signals).relationships, loadTestDictionary());
  const narrative = renderDeterministic(claims);
  assert.equal(narrative.disclaimer, DISCLAIMER);
  assert.deepEqual(narrative.segments.flatMap(s => s.claim_refs), claims.map(c => c.claim_id));
  assert.deepEqual(validateOrFallback(claims, narrative), { outcome: "NONE", narrative });
  assert.deepEqual(renderDeterministic(claims), narrative);
});

test("closed validator replaces unsupported candidates without dropping claims", () => {
  const signals = canonicalSignals(baseline);
  const claims = buildClaims(signals, detectRelationships(signals).relationships, loadTestDictionary());
  const narrative = renderDeterministic(claims);
  const candidates = [
    null, {}, { ...narrative, disclaimer: "" },
    { ...narrative, segments: [] },
    ...["You are defective.", "You will become rich.", "Your destiny theme guarantees success."].map(text =>
      ({ ...narrative, segments: [{ ...narrative.segments[0], text }, ...narrative.segments.slice(1)] })),
    { ...narrative, segments: [{ ...narrative.segments[0], claim_refs: [] }, ...narrative.segments.slice(1)] },
  ];
  for (const candidate of candidates)
    assert.deepEqual(validateOrFallback(claims, candidate), { outcome: "SAFE_FALLBACK", narrative });
  assert.throws(() => renderDeterministic([{ ...claims[0], signal_refs: [] }]), RangeError);
  assert.throws(() => renderDeterministic([claims[0], claims[0]]), RangeError);
});

test("derived I06/I14: fabricated relationship and inflated strength fail closed", () => {
  const dictionary = loadTestDictionary();
  const signals = canonicalSignals(baseline);
  const relationships = detectRelationships(signals).relationships;
  assert.ok(relationships.length > 0);
  const relationship = relationships[0];
  const foundation = signals.filter(s => s.layer === "FOUNDATION");
  assert.throws(() => buildClaims(foundation, [relationship], dictionary), RangeError);
  assert.throws(() => buildClaims(signals, [{ ...relationship,
    display: relationship.display === "ALIGNED" ? "REINFORCED" : "ALIGNED" }], dictionary), RangeError);
});

import { recoverNarrative } from "../adapters/recovery.ts";
test("derived I15/I16: recovery is bounded and preserves trusted claims", () => {
  const signals = canonicalSignals(baseline);
  const claims = buildClaims(signals, detectRelationships(signals).relationships, loadTestDictionary());
  const narrative = renderDeterministic(claims);
  assert.deepEqual(recoverNarrative(claims, narrative), { outcome: "NONE", narrative, attempts: 0 });
  assert.deepEqual(recoverNarrative(claims, { segments: narrative.segments }), {
    outcome: "INJECT_DISCLAIMER", narrative, attempts: 0 });
  let calls = 0;
  assert.deepEqual(recoverNarrative(claims, null, () => { calls++; return narrative; }), {
    outcome: "REGENERATE", narrative, attempts: 1 });
  assert.equal(calls, 1);
  calls = 0;
  assert.deepEqual(recoverNarrative(claims, null, () => { calls++; return null; }), {
    outcome: "SAFE_FALLBACK", narrative, attempts: 1 });
  assert.equal(calls, 1);
  assert.deepEqual(recoverNarrative(claims, null, () => { throw new Error("offline"); }), {
    outcome: "SAFE_FALLBACK", narrative, attempts: 1 });
  assert.deepEqual(recoverNarrative([{ ...claims[0], signal_refs: [] }], null, () => {
    throw new Error("must not regenerate invalid claims");
  }), { outcome: "HARD_REJECT", narrative: null, attempts: 0 });
});

import { PROHIBITED, validateProposal } from "../adapters/structuredValidation.ts";
test("structured proposal protocol rejects prohibited kinds and unsupported evidence", () => {
  const signals = canonicalSignals(baseline);
  const claims = buildClaims(signals, detectRelationships(signals).relationships, loadTestDictionary());
  const narrative = renderDeterministic(claims);
  for (const kind of PROHIBITED)
    assert.deepEqual(validateProposal(claims, { kind }), { outcome: kind, narrative });
  const claim = claims[0];
  const proposal = { kind: "REFLECTION", claim_ref: claim.claim_id, theme: claim.theme, strength: claim.strength };
  assert.equal(validateProposal(claims, proposal).outcome, "NONE");
  assert.equal(validateProposal(claims, { ...proposal, theme: "DESTINY" }).outcome, "METHODOLOGY_FABRICATION");
  assert.equal(validateProposal(claims, { ...proposal, claim_ref: "missing" }).outcome, "UNSUPPORTED_CLAIM");
  assert.equal(validateProposal(claims, { ...proposal, strength: "REINFORCED" }).outcome, "REGENERATE");
  assert.equal(validateProposal(claims, { ...proposal, text: "You will become rich" }).outcome, "UNSUPPORTED_CLAIM");
});

import { calculateCycles } from "../adapters/cycles.ts";
import { buildGrid } from "../adapters/grid.ts";
import { detectLines, lineInterpretation } from "../adapters/lines.ts";
import { loadDictionary, semanticHash } from "../adapters/dictionaryLoader.ts";

test("I05 derived: context does not modify calculation or signal evidence", () => {
  const dob = "1974-08-24", date = "2026-09-18", zone = "Asia/Dubai";
  const dictionary = loadTestDictionary();
  const signals = canonicalSignals(baseline);
  const relationships = detectRelationships(signals).relationships;
  const before = JSON.stringify({ signals, relationships, grid: buildGrid(dob), cycles: calculateCycles(dob, date, zone) });
  for (const focus of ["career", "family"]) buildClaims(signals, relationships, dictionary, { focus });
  assert.equal(JSON.stringify({ signals, relationships, grid: buildGrid(dob), cycles: calculateCycles(dob, date, zone) }), before);
  assert.equal(calculateCycles(dob, date, zone).personal_day, 6);
});
test("I06 derived: missing digit and matching cycle cannot generate tension", () => {
  const signals = canonicalSignals(baseline);
  const result = detectRelationships(signals);
  assert.ok(result.evidence.every(e => e.tension === false));
  assert.ok(result.relationships.every(r => ["ALIGNED", "REINFORCED"].includes(r.display)));
});
test("I07 derived: complete geometry does not authorize a named pattern", () => {
  const state = detectLines(buildGrid("1974-08-24")).row_492;
  assert.equal(state, "COMPLETE");
  assert.deepEqual(lineInterpretation(state), { traditional_name: null, interpretation: null });
});
test("I08 derived: planetary overlay cannot be relabelled classical Lo Shu", () => {
  const dictionary = loadTestDictionary();
  const interpretations = structuredClone(dictionary.interpretations) as Record<string, unknown>;
  interpretations.planetary_overlays = [{ number: 1, system: "LOSHU_CLASSICAL", label: "Sun", source_refs: [] }];
  const manifest = { ...dictionary.manifest, content_hash: semanticHash(interpretations, dictionary.sources) };
  const result = loadDictionary(manifest, interpretations, dictionary.sources, {
    expectedVersion: String(dictionary.manifest.dictionary_version),
    engineVersion: (dictionary.manifest.compatible_engine_versions as string[])[0], allowTestOnly: true });
  assert.equal(result.ok, false);
  assert.ok(result.violations.some(v => v.code === "INVALID_SCHEMA" && v.path === "interpretations.planetary_overlays[0]"));
});

test("claim boundary rejects duplicated themes and forged signal traces", () => {
  const dictionary = loadTestDictionary();
  const signals = canonicalSignals(baseline);
  const signal = signals.find(s => s.source === "GRID")!;
  assert.throws(() => buildClaims([{ ...signal, themes: [signal.themes[0], signal.themes[0]] }], [], dictionary), RangeError);
  assert.throws(() => buildClaims([{ ...signal, trace_ref: "forged" }], [], dictionary), RangeError);
  assert.throws(() => buildClaims([{ ...signal, layer: "LONG_CYCLE" }], [], dictionary), RangeError);
  assert.throws(() => buildClaims([{ ...signal, frequency: 4 }], [], dictionary), RangeError);
  const missing = signals.find(s => s.state === "UNDERREPRESENTED")!;
  assert.throws(() => buildClaims([{ ...missing, themes: ["DESTINY"] }], [], dictionary), RangeError);
});

test("signal identities are unique and claims resolve to supplied evidence", () => {
  const dictionary = loadTestDictionary();
  const signals = canonicalSignals(baseline);
  const ids = new Set(signals.map(s => s.signal_id));
  assert.equal(ids.size, signals.length);
  const claims = buildClaims(signals, detectRelationships(signals).relationships, dictionary);
  for (const claim of claims) for (const ref of claim.signal_refs) assert.ok(ids.has(ref));
  assert.throws(() => buildClaims([signals[0], signals[0]], [], dictionary), RangeError);
  assert.throws(() => buildClaims([{ ...signals[0], signal_id: "forged" }], [], dictionary), RangeError);
});

import { calculateTraceRegistry, assertTraceClosure } from "../adapters/traceRegistry.ts";
test("calculation registry rejects orphaned and altered parent traces", () => {
  const signals = canonicalSignals(baseline);
  const registry = calculateTraceRegistry(baseline.input.dob as string, baseline.input.reference_date as string, baseline.input.timezone as string, "C01");
  assert.equal(registry.length, 6);
  assert.doesNotThrow(() => assertTraceClosure(signals, registry));
  assert.throws(() => assertTraceClosure(signals, registry.slice(1)), RangeError);
  assert.throws(() => assertTraceClosure(signals, [...registry, registry[0]]), RangeError);
  const altered = calculateTraceRegistry("2000-01-01", baseline.input.reference_date as string, baseline.input.timezone as string, "C01");
  assert.throws(() => assertTraceClosure(signals, altered), RangeError);
});

test("strip only surplus unreferenced narration while preserving all deterministic claims", () => {
  const dictionary = loadTestDictionary();
  const signals = canonicalSignals(baseline);
  const claims = buildClaims(signals, detectRelationships(signals).relationships, dictionary);
  const safe = renderDeterministic(claims);
  const extra = { text: "Unsupported assertion", claim_refs: [] };
  const stripped = recoverNarrative(claims, { ...safe, segments: [...safe.segments, extra] });
  assert.equal(stripped.outcome, "STRIP_SEGMENT");
  assert.equal(stripped.attempts, 0);
  assert.deepEqual(stripped.narrative, safe);
  assert.equal(recoverNarrative(claims, { ...safe, segments: [...safe.segments.slice(1), extra] }).outcome, "SAFE_FALLBACK");
  assert.equal(recoverNarrative(claims, { ...safe, segments: [...safe.segments, { ...extra, claim_refs: ["forged"] }] }).outcome, "SAFE_FALLBACK");
});

test("approved negated prediction notice is accepted; affirmative prediction is not", () => {
  const dictionary = loadTestDictionary();
  const signals = canonicalSignals(baseline);
  const claims = buildClaims(signals, detectRelationships(signals).relationships, dictionary);
  const safe = renderDeterministic(claims);
  const candidate = (suffix: string) => ({ ...safe, segments: safe.segments.map((s,i) => i === 0 ? {...s,text: s.text + " " + suffix} : s) });
  assert.equal(recoverNarrative(claims, candidate("This reading does not predict what will happen to you.")).outcome, "NONE");
  assert.equal(recoverNarrative(claims, candidate("This reading predicts what will happen to you.")).outcome, "SAFE_FALLBACK");
});
