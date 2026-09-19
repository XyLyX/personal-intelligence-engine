import { readFile } from "node:fs/promises";
import { parse } from "yaml";
import { loadDictionary } from "../vectors/adapters/dictionaryLoader.ts";
import { countFrequencyTrace, valueCalculationTrace, deriveGridSignal, deriveValueSignal } from "../vectors/adapters/signals.ts";
import { detectRelationships } from "../vectors/adapters/relationships.ts";
import { buildClaims } from "../vectors/adapters/claims.ts";
import { narrateClaims } from "../vectors/adapters/narrator.ts";
import { detectLines } from "../vectors/adapters/lines.ts";

const sampleDob = "1974-08-24";
const inputs = await Promise.all(["manifest", "interpretations", "sources"].map(async (name) =>
  parse(await readFile(new URL(`../docs/methodology/${name}.yaml`, import.meta.url), "utf8"))));
const loaded = loadDictionary(...inputs, {
  expectedVersion: inputs[0].dictionary_version, engineVersion: "loshu-v1", allowTestOnly: true,
});
if (!loaded.ok || loaded.dictionary.manifest.release_status !== "TEST_ONLY") {
  throw new Error("Preview requires the valid, test-only interpretation dictionary");
}
const dictionary = loaded.dictionary;
const sourceOrder = ["DRIVER", "CONDUCTOR", "PERSONAL_YEAR", "PERSONAL_MONTH", "PERSONAL_DAY"];
const sourceNames = {
  GRID: "birth grid", DRIVER: "Driver", CONDUCTOR: "Conductor", PERSONAL_YEAR: "personal year",
  PERSONAL_MONTH: "personal month", PERSONAL_DAY: "personal day",
};
const layerNames = {
  FOUNDATION: "foundation", LONG_CYCLE: "year", MEDIUM_CYCLE: "month", IMMEDIATE_CYCLE: "day",
};

/** Editorial demonstration for one birthdate. Not a canonical, validated reading. */
export function sampleReading({ dob, core, grid, cycles }) {
  if (dob !== sampleDob) return null;
  const frequencyTrace = countFrequencyTrace(grid.frequencies, "trace:sample:birth-grid");
  const values = {
    DRIVER: core.driver.operational, CONDUCTOR: core.conductor.operational,
    PERSONAL_YEAR: cycles.personal_year, PERSONAL_MONTH: cycles.personal_month,
    PERSONAL_DAY: cycles.personal_day,
  };
  const signals = [
    ...Array.from({ length: 9 }, (_, index) => deriveGridSignal(index + 1,
      grid.frequencies[index + 1], dictionary, frequencyTrace)),
    ...sourceOrder.map(source => deriveValueSignal(source, values[source], dictionary,
      valueCalculationTrace(source, values[source], `trace:sample:${source.toLowerCase()}`))),
  ];
  const { evidence, relationships } = detectRelationships(signals);
  const claims = buildClaims(signals, relationships, dictionary);
  const segments = narrateClaims(claims);
  const relationship = relationships.find(item => item.display === "REINFORCED") ?? relationships[0];
  const relationshipEvidence = evidence.find(item => item.relationship_ref === relationship?.relationship_id);
  const supportingSignals = relationship ? signals.filter(signal => signal.themes.includes(relationship.theme)
    && signal.state !== "UNDERREPRESENTED") : [];
  const lines = detectLines(grid);
  const strongestDigit = [1, 2, 3, 4, 5, 6, 7, 8, 9]
    .sort((a, b) => grid.frequencies[b] - grid.frequencies[a] || a - b)[0];
  const foundationSignals = signals.filter(signal => (signal.source === "GRID" && signal.digit === strongestDigit)
    || signal.source === "DRIVER" || signal.source === "CONDUCTOR");
  const thematicRefsFor = (items) => [...new Set(items.flatMap(item => item.themes))].map(theme =>
    claims.find(claim => claim.category === "THEMATIC" && claim.themes.includes(theme))?.claim_id).filter(Boolean);
  const relationshipRef = claims.find(claim => claim.category === "RELATIONAL"
    && claim.themes.includes(relationship?.theme))?.claim_id;
  const daySignal = signals.find(signal => signal.source === "PERSONAL_DAY");
  const dayRef = thematicRefsFor([daySignal]);
  const evidenceFor = (items) => items.map(signal => ({
    source: sourceNames[signal.source], digit: signal.digit ?? signal.value,
    frequency: signal.source === "GRID" ? signal.frequency : null,
    themes: signal.themes, layer: layerNames[signal.layer], trace_ref: signal.trace_ref,
    rule_id: signal.rule_id,
  }));
  const dictionaryEntry = dictionary.interpretations.numbers.find(item => item.number === strongestDigit);
  const cards = [
    {
      id: "foundation", label: "01 / YOUR FOUNDATION", title: "Start with what is present",
      text: `The digit ${strongestDigit} appears ${grid.frequencies[strongestDigit]} ${grid.frequencies[strongestDigit] === 1 ? "time" : "times"} in your birth grid. In the proposed dictionary, ${strongestDigit} is associated with ${dictionaryEntry.themes.join(" and ").toLowerCase()}. Driver ${values.DRIVER} and Conductor ${values.CONDUCTOR} come from separate reductions and are shown beside the grid. These are themes for reflection, not a personality verdict.`,
      claim_refs: thematicRefsFor(foundationSignals), evidence: evidenceFor(foundationSignals),
    },
    {
      id: "pattern", label: "02 / REPEATED THEME", title: "A pattern across layers",
      text: relationship ? `The proposed ${relationship.theme.toLowerCase()} theme appears across ${relationshipEvidence.qualifying_layers.map(layer => layerNames[layer]).join(", ")}. This is ${relationship.display.toLowerCase()} support across distinct calculated layers, not a forecast or a score.`
        : "The current layers do not establish a repeated theme across distinct calculations.",
      claim_refs: relationshipRef ? [relationshipRef] : [], evidence: evidenceFor(supportingSignals),
      relationship_ref: relationship?.relationship_id ?? null,
    },
    {
      id: "absence", label: "03 / WHAT IS ABSENT", title: "An absence is not a defect",
      text: `${grid.missing.length ? `The birth grid does not contain ${grid.missing.join(", ")}.` : "Every digit from 1 to 9 appears in the birth grid."} This describes the date's digits only. A number absent from the grid can still appear as Driver, Conductor or a cycle; absence does not describe your ability or worth. ${Object.values(lines).filter(state => state === "COMPLETE").length} of the eight grid lines are complete.`,
      claim_refs: [], evidence: evidenceFor(signals.filter(signal => signal.source === "GRID"
        && grid.missing.includes(signal.digit))),
      line_states: lines,
    },
    {
      id: "today", label: "04 / YOUR SELECTED DATE", title: "A question for today",
      text: `For ${cycles.reading_date}, the calculated year, month and day are ${values.PERSONAL_YEAR}, ${values.PERSONAL_MONTH} and ${values.PERSONAL_DAY}. The proposed dictionary links the day's ${values.PERSONAL_DAY} to ${daySignal.themes.join(" and ").toLowerCase()}. If useful, ask where that theme appears in your choices today. The numbers do not decide those choices for you.`,
      claim_refs: dayRef, evidence: evidenceFor(signals.filter(signal =>
        ["PERSONAL_YEAR", "PERSONAL_MONTH", "PERSONAL_DAY"].includes(signal.source))),
    },
  ];
  const structureSignals = signals.filter(signal => signal.themes.includes("STRUCTURE")
    && signal.state !== "UNDERREPRESENTED" && signal.layer === "FOUNDATION");
  const questions = [
    {
      id: "structure", question: "Why does structure appear in my reading?",
      answer: `The proposed dictionary links grid digit 4 to structure, and 4 occurs ${grid.frequencies[4]} times in your birthdate. Conductor ${values.CONDUCTOR} ${structureSignals.some(signal => signal.source === "CONDUCTOR") ? "also carries that theme" : "is a separate number with its own proposed themes"}. The grid and Conductor are separate calculations; this describes the evidence behind a theme, not a fixed trait.`,
      claim_refs: thematicRefsFor(structureSignals), evidence: evidenceFor(structureSignals),
    },
    {
      id: "cycles", question: "What changes when I choose another reading date?",
      answer: `Your birth grid, Driver ${values.DRIVER}, and Conductor ${values.CONDUCTOR} stay fixed. For ${cycles.reading_date}, the calculated personal year is ${values.PERSONAL_YEAR}, month is ${values.PERSONAL_MONTH}, and day is ${values.PERSONAL_DAY}. Changing the reading date can change these three cycle values and the proposed themes associated with them. It does not change your birthdate or predict events.`,
      claim_refs: thematicRefsFor(signals.filter(signal => signal.layer !== "FOUNDATION")),
      evidence: evidenceFor(signals.filter(signal => signal.layer !== "FOUNDATION")),
    },
    {
      id: "missing", question: "Do missing digits mean something is wrong with me?",
      answer: `${grid.missing.length ? `Digits ${grid.missing.join(", ")} do not appear in your birth grid.` : "No digits from 1 to 9 are missing from your birth grid."} A missing grid digit is a frequency observation, not a defect or a measure of ability. Your Driver ${values.DRIVER} ${grid.missing.includes(values.DRIVER) ? "is one example of a number that appears separately even though it is absent from the birth grid" : "is calculated separately from the grid"}.`,
      claim_refs: [], evidence: evidenceFor(signals.filter(signal => signal.source === "GRID"
        && grid.missing.includes(signal.digit))),
    },
  ];
  return {
    status: "EDITORIAL_SAMPLE_TEST_ONLY", dob, reading_date: cycles.reading_date,
    dictionary_version: dictionary.manifest.dictionary_version, dictionary_hash: dictionary.content_hash,
    cards, questions, narrative_segments: segments.filter(segment => [...cards, ...questions].some(card =>
      card.claim_refs.includes(segment.claim_refs[0]))),
  };
}
