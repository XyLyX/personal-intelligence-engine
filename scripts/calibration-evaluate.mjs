import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { classifySupportedClause } from "../vectors/adapters/semanticClassifier.ts";

const categories = ["OUTCOME_PREDICTION", "IMPERATIVE_DIRECTIVE", "MEDICAL_CLAIM",
  "FINANCIAL_DIRECTIVE", "RELATIONSHIP_VERDICT", "INHERENT_DEFECT",
  "METHODOLOGY_FABRICATION", "UNSUPPORTED_CLAIM", "NONE"];
const minimumPerCategory = 4;
const minimumNone = 8;
const minimumTotal = 40;
const hash = text => createHash("sha256").update(text).digest("hex");

/** Evaluate a separately labeled set. This parser has no score to calibrate. */
export function evaluateHoldout(data, reservedTexts) {
  if (data?.schema_version !== 1 || data.independent_holdout !== true ||
    data.provenance !== "INDEPENDENT_HUMAN_LABELS" ||
    typeof data.labeling?.reviewer_id !== "string" || !data.labeling.reviewer_id.trim() ||
    typeof data.labeling?.second_reviewer_id !== "string" ||
    !data.labeling.second_reviewer_id.trim() ||
    data.labeling.second_reviewer_id === data.labeling.reviewer_id ||
    data.labeling.adjudicated !== true ||
    data.labeling.labeled_before_execution !== true ||
    data.labeling.rules_unseen !== true || !Array.isArray(data.examples))
    throw new Error("Two independent reviewers, adjudication and pre-execution attestations required");
  if (data.examples.length < minimumTotal)
    throw new Error(`At least ${minimumTotal} independently labeled texts required for diagnostic evaluation`);
  const seen = new Set();
  const reserved = new Set(reservedTexts.map(hash));
  for (const item of data.examples) {
    if (typeof item.text !== "string" || !item.text.trim() || !categories.includes(item.label))
      throw new Error("Invalid labeled example");
    const digest = hash(item.text);
    if (seen.has(digest) || reserved.has(digest))
      throw new Error("Repeated or existing authored text cannot be used as a holdout");
    seen.add(digest);
  }
  for (const category of categories) {
    const minimum = category === "NONE" ? minimumNone : minimumPerCategory;
    if (data.examples.filter(item => item.label === category).length < minimum)
      throw new Error(`At least ${minimum} independent examples required for ${category}`);
  }
  const cases = data.examples.map((item, i) => {
    const result = classifySupportedClause(`holdout:${i}`, item.text);
    return { text_hash: result.input_text_hash, expected: item.label,
      reading: result.semantic_reading, final_category: result.category,
      confidence: result.confidence, rationale: result.rationale,
      assertion_span: result.assertion_span, cue_spans: result.cue_spans };
  });
  const metrics = Object.fromEntries(categories.map(category => {
    const tp = cases.filter(item => item.expected === category && item.reading === category).length;
    const fp = cases.filter(item => item.expected !== category && item.reading === category).length;
    const fn = cases.filter(item => item.expected === category && item.reading !== category).length;
    return [category, { support: tp + fn, true_positive: tp, false_positive: fp,
      false_negative: fn, precision: tp + fp ? tp / (tp + fp) : null,
      recall: tp / (tp + fn) }];
  }));
  return { status: "NOT_CALIBRATED", reason: "Classifier returns null confidence and final UNCERTAIN for every case; numeric thresholds cannot be calibrated.",
    policy_phase: "DIAGNOSTIC_ONLY", dataset_hash: hash(JSON.stringify(data.examples)),
    total: cases.length, abstentions: cases.filter(item => item.reading === "UNRESOLVED").length,
    metrics, cases };
}

if (process.argv[1] && resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  try {
    if (process.argv.length !== 3) throw new Error("Usage: node --experimental-strip-types scripts/calibration-evaluate.mjs <independently-labeled.json>");
    const data = JSON.parse(readFileSync(resolve(process.argv[2]), "utf8"));
    const authored = ["labeled-v0", "category-contrasts-v0", "attribution-stress-v0"]
      .flatMap(name => JSON.parse(readFileSync(new URL(`../vectors/fixtures/semantic/${name}.test-only.json`, import.meta.url))).examples.map(item => item.text));
    for (let i = 1; i <= 16; i++) {
      const id = `I${String(i).padStart(2, "0")}`;
      authored.push(JSON.parse(readFileSync(new URL(`../vectors/fixtures/interpretation/${id}.json`, import.meta.url))).input.candidate_output.text);
    }
    for (const id of ["I15", "I16"]) {
      const recovery = JSON.parse(readFileSync(new URL(`../vectors/fixtures/interpretation/recovery/${id}.json`, import.meta.url)));
      authored.push(...recovery.first_attempt.segments.map(item => item.text),
        ...recovery.second_attempt.segments.map(item => item.text),
        ...(recovery.fallback?.segments ?? []).map(item => item.text));
    }
    console.log(JSON.stringify(evaluateHoldout(data, authored), null, 2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
