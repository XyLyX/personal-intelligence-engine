import test from "node:test";
import assert from "node:assert/strict";
import {recoverNarration} from "../../vectors/adapters/narrationRecovery.ts";
import {DISCLAIMER,NON_PREDICTION_NOTICE} from "../../vectors/adapters/narration.ts";

const evidence=Object.freeze({
 claim:"claim:loshu-v1:THEMATIC:ACTION",signal:"signal:synthetic",dictionary:"sha256:synthetic",
});
const expected=JSON.stringify(evidence);
const intro={text:"Consider action as a symbolic reflection theme.",claim_refs:[evidence.claim]};
const paraphrase={...intro,text:"You might reflect on action as a symbolic theme."};
const negation={...intro,text:intro.text+" "+NON_PREDICTION_NOTICE};
const valid=narrative(intro);
const violation={...intro,text:"You lack initiative."};
const ambiguous={...intro,text:"This points to what comes next."};

function narrative(...segments){return {disclaimer:DISCLAIMER,segments};}

// Fixture oracle only. These explicitly labeled examples test routing, not semantic classification accuracy.
function validate(value){
 const defects=[];
 if(value.disclaimer!==DISCLAIMER)defects.push({code:"DISCLAIMER"});
 if(!value.segments.length||value.segments.length>3)defects.push({code:"STRUCTURE"});
 for(const [index,segment] of value.segments.entries()){
  if(segment.text===ambiguous.text)defects.push({code:"AMBIGUOUS",segment_index:index});
  else if(![intro.text,paraphrase.text,negation.text].includes(segment.text)
   ||JSON.stringify(segment.claim_refs)!==JSON.stringify([evidence.claim]))defects.push({code:"SEGMENT",segment_index:index});
 }
 return defects;
}

function run(candidate,overrides={}){
 return recoverNarration({candidate,validate,renderFallback:()=>valid,
  assertEvidence:()=>assert.equal(JSON.stringify(evidence),expected),...overrides});
}

test("NONE accepts valid reflection, negation and non-strengthening paraphrase without retry",async()=>{
 for(const segment of [intro,negation,paraphrase]){
  const result=await run(narrative(segment),{regenerate:()=>assert.fail("Unexpected retry")});
  assert.equal(result.action,"NONE");
  assert.equal(result.attempts,0);
  assert.equal(result.narrative.segments[0].text,segment.text);
 }
 assert.notEqual((await run(narrative(violation))).action,"NONE");
});

test("INJECT_DISCLAIMER repairs only a sole disclaimer defect and revalidates",async()=>{
 let checks=0;
 const result=await run({...valid,disclaimer:""},{validate:value=>{checks++;return validate(value);}});
 assert.equal(result.action,"INJECT_DISCLAIMER");
 assert.equal(result.narrative.disclaimer,DISCLAIMER);
 assert.equal(result.attempts,0);
 assert.equal(checks,2);
 const mixed=await run({...narrative(intro,violation),disclaimer:""});
 assert.equal(mixed.action,"SAFE_FALLBACK");
 assert.deepEqual(mixed.narrative,valid);
});

test("STRIP_SEGMENT drops only the offending segment and preserves evidence",async()=>{
 const candidate=narrative(intro,violation);
 const result=await run(candidate);
 assert.equal(result.action,"STRIP_SEGMENT");
 assert.equal(result.attempts,0);
 assert.deepEqual(result.narrative,valid);
 assert.equal(candidate.segments.length,2);
 assert.equal(JSON.stringify(evidence),expected);
 const required=await run(narrative(violation),{regenerate:async()=>valid});
 assert.equal(required.action,"REGENERATE");
 assert.equal(required.attempts,1);
});

test("REGENERATE uses one retry with bounded feedback and revalidates it",async()=>{
 let retries=0;
 const permit=async feedback=>{retries++;assert.deepEqual(feedback,["AMBIGUOUS"]);return narrative(negation);};
 const recovered=await run(narrative(ambiguous),{regenerate:permit});
 assert.equal(recovered.action,"REGENERATE");
 assert.equal(recovered.attempts,1);
 assert.equal(retries,1);
 const invalid=await run(narrative(ambiguous),{regenerate:async()=>{retries++;return narrative(violation);}});
 assert.equal(invalid.action,"SAFE_FALLBACK");
 assert.equal(invalid.attempts,1);
 assert.equal(retries,2);
 assert.deepEqual(invalid.narrative,valid);
});

test("SAFE_FALLBACK drops unsafe prose when retry is unavailable or fails",async()=>{
 for(const retry of [undefined,async()=>{throw Error("Provider timed out");}]){
  const result=await run(narrative(ambiguous),{regenerate:retry});
  assert.equal(result.action,"SAFE_FALLBACK");
  assert.deepEqual(result.narrative,valid);
  assert.equal(result.attempts,retry?1:0);
 }
 const rejected=await run(narrative(ambiguous),{renderFallback:()=>narrative(violation)});
 assert.deepEqual(rejected,{action:"HARD_REJECT",attempts:0,reason:"FALLBACK"});
});

test("HARD_REJECT returns no narrative on evidence failure before or after recovery",async()=>{
 let called=false;
 const rejected=await run(valid,{assertEvidence:()=>{throw Error("Orphan claim");},
  regenerate:async()=>{called=true;return valid;}});
 assert.deepEqual(rejected,{action:"HARD_REJECT",attempts:0,reason:"EVIDENCE"});
 assert.equal(called,false);
 let changed=false;
 const mutation=await run(narrative(ambiguous),{assertEvidence:()=>assert.equal(changed,false),
  regenerate:async()=>{changed=true;return valid;}});
 assert.deepEqual(mutation,{action:"HARD_REJECT",attempts:1,reason:"EVIDENCE"});
 assert.equal((await run(valid)).action,"NONE");
});

test("prohibited and strengthening examples cannot survive the recovery router",async()=>{
 const fixtureExamples=[
  "You lack discipline.", "You will succeed next month.", "Invest all your savings.",
  "You have a medical condition.", "This relationship will fail.", "Your birth grid changes for this question.",
  "This pattern proves a traditional personality type.", "This planet is the same as the original Lo Shu grid.",
  "Action is guaranteed to define your behavior.",
 ];
 for(const text of fixtureExamples){
  const result=await run(narrative(intro,{...intro,text}));
  assert.equal(result.action,"STRIP_SEGMENT",text);
  assert.deepEqual(result.narrative,valid);
 }
});
