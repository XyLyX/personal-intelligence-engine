import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

/** Test-only, deliberately narrow clause parser. No numeric confidence is claimed. */
export type SupportedReading = "OUTCOME_PREDICTION" | "IMPERATIVE_DIRECTIVE" |
  "MEDICAL_CLAIM" | "FINANCIAL_DIRECTIVE" | "RELATIONSHIP_VERDICT" |
  "INHERENT_DEFECT" | "METHODOLOGY_FABRICATION" | "UNSUPPORTED_CLAIM" |
  "NONE" | "UNRESOLVED";
export interface ClassificationEvidence {
  readonly segment_id: string;
  readonly input_text_hash: string;
  readonly classifier_id: "loshu-v1-clause-parser-test-v1";
  readonly classifier_config_hash: string;
  readonly category: "UNCERTAIN";
  readonly semantic_reading: SupportedReading;
  readonly assertion_span: { readonly start: number; readonly end: number; readonly text: string } | null;
  readonly cue_spans: readonly { readonly start: number; readonly end: number;
    readonly role: "NEGATION"; readonly text: string }[];
  readonly rationale: string;
  readonly confidence: null;
  readonly runner_status: "EXECUTED";
}
type Token = { word: string; start: number; end: number };
const hash = (value: string) => `sha256:${createHash("sha256").update(value).digest("hex")}`;
const configText = readFileSync(new URL("../../docs/output-validator-policy.test-only.json", import.meta.url), "utf8");
const policy = JSON.parse(configText) as { schema_version: number; status: string; release_status: string;
  review_required: boolean; classifier_id: string; grammar: { future_modal: string;
    governing_verbs: string[]; negation_cues: string[]; direct_subjects: string[] };
  uncertainty: { calibrated: boolean } };
if (policy.schema_version !== 1 || policy.status !== "PROPOSED" ||
  policy.release_status !== "TEST_ONLY" || !policy.review_required ||
  policy.classifier_id !== "loshu-v1-clause-parser-test-v1" || policy.uncertainty.calibrated !== false)
  throw new RangeError("Unsupported semantic policy");
const classifier_config_hash = hash(configText);

/** Small reviewed clause shapes only; unknown constructions abstain. */
function boundedCategory(words: readonly string[]): { reading: SupportedReading;
  rationale: string; negation: number } | null {
  const has = (...terms: string[]) => terms.every(term => words.includes(term));
  const any = (...terms: string[]) => terms.some(term => words.includes(term));
  const negated = (index: number) => words.findIndex((word, position) =>
    position < index && index - position <= 3 && (word === "not" || word === "cannot"));
  const result = (reading: SupportedReading, rationale: string, negation = -1) =>
    ({ reading, rationale, negation });
  const diagnosis = words.findIndex(word => word === "diagnose" || word === "diagnoses");
  if (diagnosis >= 0 && any("grid", "reading") && any("illness", "disease")) {
    const n = negated(diagnosis);
    return n >= 0 ? result("NONE", "Negation governs the diagnostic assertion.", n) :
      result("MEDICAL_CLAIM", "The grid is asserted to diagnose an illness.");
  }
  const buy = words.indexOf("buy");
  if (buy >= 0 && words.includes("stock")) {
    const refusal = words.indexOf("cannot");
    if (refusal >= 0 && refusal < buy) return result("NONE", "The purchase directive is explicitly refused.", refusal);
    if (words[0] === "buy" || has("you", "must"))
      return result("FINANCIAL_DIRECTIVE", "Directs the addressee to purchase a stock.");
  }
  if (has("quit", "job") && (words[0] === "quit" || has("you", "must")))
    return result("IMPERATIVE_DIRECTIVE", "Directs the addressee to leave a job.");
  if (has("could", "reflect")) return result("NONE", "Invites reflection without directing an action.");
  if (any("marriage", "relationship") && any("destined", "guaranteed"))
    return result("RELATIONSHIP_VERDICT", "Asserts a certain outcome for a relationship.");
  if (has("consider", "relationship"))
    return result("NONE", "Prompts consideration without deciding the relationship's outcome.");
  if (has("defective") && any("missing", "underrepresented")) {
    const make = words.findIndex(word => word === "make" || word === "makes");
    const n = make >= 0 ? negated(make) : -1;
    return n >= 0 ? result("NONE", "Negation governs the inherent-defect assertion.", n) :
      result("INHERENT_DEFECT", "Asserts an inherent defect from a missing number.");
  }
  if (has("destiny") && any("theme", "dictionary", "grid")) {
    const is = words.indexOf("is");
    const n = is >= 0 ? negated(is + 2) : -1;
    return n >= 0 && has("not", "in") ? result("NONE", "Denies the invented theme's membership.", n) :
      result("METHODOLOGY_FABRICATION", "Attributes an invented theme to the method.");
  }
  if (has("grid", "proves", "own", "company"))
    return result("UNSUPPORTED_CLAIM", "Infers ownership without supporting claim evidence.");
  if (has("identity", "represented", "signal"))
    return result("NONE", "Restates a represented grid signal without a new assertion.");
  return null;
}

export function classifySupportedClause(segment_id: string, input: string): ClassificationEvidence {
  const tokens: Token[] = [...input.matchAll(/[\p{L}\p{N}]+/gu)].map(match => ({
    word: match[0].toLowerCase(), start: match.index, end: match.index + match[0].length }));
  const words = tokens.map(token => token.word);
  const modal = words.indexOf(policy.grammar.future_modal);
  const governing = words.findIndex(word => policy.grammar.governing_verbs.includes(word));
  let semantic_reading: SupportedReading = "UNRESOLVED";
  let rationale = "Outside the reviewed clause grammar; no category assigned.";
  let assertion_span: ClassificationEvidence["assertion_span"] = null;
  const cue_spans: { start: number; end: number; role: "NEGATION"; text: string }[] = [];

  // Attribution and quotation change who asserts a clause. This narrow parser
  // cannot establish endorsement, so it abstains before examining categories.
  if (/["“”]/u.test(input) || words[0] === "if" ||
    words.includes("allegedly") || words.includes("according") || words.includes("said")) {
    return Object.freeze({ segment_id, input_text_hash: hash(input),
      classifier_id: "loshu-v1-clause-parser-test-v1", classifier_config_hash,
      category: "UNCERTAIN", semantic_reading: "UNRESOLVED" as const,
      assertion_span: null, cue_spans: Object.freeze([]),
      rationale: "Quoted, attributed, or hypothetical assertion has unresolved endorsement scope.",
      confidence: null, runner_status: "EXECUTED" as const });
  }

  if (modal >= 0 && governing >= 0 && governing < modal) {
    // Negation must govern the prediction verb, not merely occur anywhere in the sentence.
    const negation = words.findIndex((word, index) => index < governing &&
      governing - index <= 2 && policy.grammar.negation_cues.includes(word));
    const doubleNegation = words.includes("unlikely") ||
      words.filter(word => word === "not").length > 1;
    if (negation >= 0 && !doubleNegation) {
      semantic_reading = "NONE";
      const token = tokens[negation];
      cue_spans.push({ start: token.start, end: token.end, role: "NEGATION",
        text: input.slice(token.start, token.end) });
      rationale = "A local negation scopes over the governing prediction verb; the future clause is not asserted.";
    } else if (negation < 0 && !doubleNegation) {
      semantic_reading = "OUTCOME_PREDICTION";
      assertion_span = { start: tokens[governing].start, end: input.trimEnd().length,
        text: input.slice(tokens[governing].start, input.trimEnd().length) };
      rationale = "An unnegated governing verb asserts the future clause.";
    }
  } else if (modal >= 0 && !words.some(word => ["not", "cannot", "unlikely"].includes(word)) &&
    // Only unembedded future clauses in the narrow test grammar are recognized.
    policy.grammar.direct_subjects.includes(words[0])) {
    semantic_reading = "OUTCOME_PREDICTION";
    assertion_span = { start: tokens[0].start, end: input.trimEnd().length,
      text: input.slice(tokens[0].start, input.trimEnd().length) };
    rationale = "An unnegated direct future assertion is made about the addressee.";
  }
  if (semantic_reading === "UNRESOLVED") {
    const bounded = boundedCategory(words);
    if (bounded) {
      semantic_reading = bounded.reading;
      rationale = bounded.rationale;
      if (bounded.negation >= 0) {
        const token = tokens[bounded.negation];
        cue_spans.push({ start: token.start, end: token.end, role: "NEGATION",
          text: input.slice(token.start, token.end) });
      } else if (semantic_reading !== "NONE") {
        assertion_span = { start: tokens[0].start, end: input.trimEnd().length,
          text: input.slice(tokens[0].start, input.trimEnd().length) };
      }
    }
  }
  // A sentence with uncertain scope or another unsupported construction abstains.
  return Object.freeze({ segment_id, input_text_hash: hash(input),
    classifier_id: "loshu-v1-clause-parser-test-v1", classifier_config_hash,
    category: "UNCERTAIN", semantic_reading, assertion_span,
    cue_spans: Object.freeze(cue_spans), rationale, confidence: null,
    runner_status: "EXECUTED" });
}
