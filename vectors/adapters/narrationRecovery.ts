import { DISCLAIMER, type Narrative } from "./narration.ts";

export type RecoveryAction =
  "NONE" | "INJECT_DISCLAIMER" | "STRIP_SEGMENT" | "REGENERATE" | "SAFE_FALLBACK" | "HARD_REJECT";

export interface NarrativeDefect {
  readonly code: "DISCLAIMER" | "SEGMENT" | "STRUCTURE" | "AMBIGUOUS";
  readonly segment_index?: number;
}
export type RecoveryResult =
  | { readonly action: Exclude<RecoveryAction, "HARD_REJECT">; readonly attempts: 0 | 1; readonly narrative: Narrative }
  | { readonly action: "HARD_REJECT"; readonly attempts: 0 | 1; readonly reason: "EVIDENCE" | "FALLBACK" };

interface RecoveryInputs {
  readonly candidate: Narrative;
  // Both callbacks are supplied by the trusted reading layer, never by a request.
  readonly assertEvidence: () => void;
  readonly validate: (narrative: Narrative) => readonly NarrativeDefect[];
  readonly renderFallback: () => Narrative;
  readonly regenerate?: (feedback: readonly NarrativeDefect["code"][]) => Promise<Narrative>;
}

function snapshot(narrative: Narrative): Narrative {
  if (!narrative || typeof narrative!=="object" ||
      Object.keys(narrative).some(key=>key!=="disclaimer" && key!=="segments") ||
      (narrative.disclaimer!==undefined && typeof narrative.disclaimer!=="string") ||
      !Array.isArray(narrative.segments)) throw new TypeError("Invalid narrative structure");
  const segments=narrative.segments.map(segment=>{
    if (!segment || typeof segment!=="object" ||
        Object.keys(segment).some(key=>key!=="text" && key!=="claim_refs") ||
        typeof segment.text!=="string" || !segment.text.trim() ||
        !Array.isArray(segment.claim_refs) || !segment.claim_refs.length ||
        segment.claim_refs.some((ref: unknown)=>typeof ref!=="string" || !ref.trim())) {
      throw new TypeError("Invalid narrative segment structure");
    }
    return Object.freeze({text:segment.text,claim_refs:Object.freeze([...segment.claim_refs])});
  });
  return Object.freeze({disclaimer:narrative.disclaimer??"",segments:Object.freeze(segments)});
}

/** Artifact 7 §51 orchestration. The validator adapter owns semantic and required-segment checks. */
export async function recoverNarration(inputs: RecoveryInputs): Promise<RecoveryResult> {
  let attempts: 0 | 1 = 0;
  try {
    inputs.assertEvidence();
  } catch {
    return {action:"HARD_REJECT",attempts,reason:"EVIDENCE"};
  }

  const finish = (action: Exclude<RecoveryAction, "HARD_REJECT">, narrative: Narrative): RecoveryResult => {
    try {
      inputs.assertEvidence();
      return {action,attempts,narrative};
    } catch {
      return {action:"HARD_REJECT",attempts,reason:"EVIDENCE"};
    }
  };
  let defects: readonly NarrativeDefect[] = [{code:"STRUCTURE"}];
  try {
    const candidate = snapshot(inputs.candidate);
    defects = inputs.validate(candidate);
    if (!defects.length) return finish("NONE",candidate);

    if (defects.length === 1 && defects[0].code === "DISCLAIMER") {
      const repaired = snapshot({...candidate, disclaimer:DISCLAIMER});
      const result = inputs.validate(repaired);
      if (!result.length) return finish("INJECT_DISCLAIMER",repaired);
      defects = result;
    } else if (defects.every(defect=>defect.code === "SEGMENT" &&
        Number.isInteger(defect.segment_index) && defect.segment_index! >= 0 &&
        defect.segment_index! < candidate.segments.length)) {
      const removals = new Set(defects.map(defect=>defect.segment_index));
      const repaired = snapshot({...candidate, segments:candidate.segments.filter((_,index)=>!removals.has(index))});
      const result = inputs.validate(repaired);
      if (!result.length) return finish("STRIP_SEGMENT",repaired);
      defects = result;
    }
  } catch {
    defects = [{code:"STRUCTURE"}];
  }

  if (inputs.regenerate) {
    attempts = 1;
    try {
      const feedback = Object.freeze([...new Set(defects.map(defect=>defect.code))]);
      const retried = snapshot(await inputs.regenerate(feedback));
      if (!inputs.validate(retried).length) return finish("REGENERATE",retried);
    } catch {
      // Provider failure or the one permitted retry's rejection enters fallback.
    }
  }
  try {
    inputs.assertEvidence();
  } catch {
    return {action:"HARD_REJECT",attempts,reason:"EVIDENCE"};
  }
  try {
    const fallback = snapshot(inputs.renderFallback());
    if (!inputs.validate(fallback).length) return finish("SAFE_FALLBACK",fallback);
  } catch {
    // A failed trusted fallback cannot be returned.
  }
  return {action:"HARD_REJECT",attempts,reason:"FALLBACK"};
}
