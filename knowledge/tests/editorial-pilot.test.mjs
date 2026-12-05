import test from "node:test";
import assert from "node:assert/strict";
import {readProfile} from "../../prototype/reading.mjs";
import {composeConsolidated} from "../schemas/consolidated-composition.mjs";
import catalogue from "../interpretations/consolidated.v8.pilot.json" with {type:"json"};
for(const [dob,id] of [["1990-01-01","K043"],["1990-01-04","K044"],["1994-01-04","K045"]]){
 test("editorial pilot "+dob,()=>{
 const reading=readProfile(JSON.stringify({dob,timezone:"Asia/Dubai",focus:"Career and business"}));
 const result=composeConsolidated(reading,catalogue,"career-business");
 const matches=result.observations.filter(o=>["K043","K044","K045"].includes(o.entry_id));
 assert.deepEqual(matches.map(o=>o.entry_id),[id]);
 const integrated=result.worked_examples.filter(w=>w.guidance);
 assert.equal(integrated.length,1);
 const w=integrated[0];
 assert.equal(w.guidance.classification,"ORIGINAL_EDITORIAL_GUIDANCE");
 assert.equal(w.signal_refs.length,3);
 assert.ok(w.signal_refs.every(ref=>reading.signals.some(s=>s.signal_id===ref)));
 assert.ok(w.entry_refs.some(e=>e.entry_id===id));
 assert.equal(matches[0].content.practical_exercise,null);
 assert.equal(result.core_guidance,null);
 const questions=[...result.worked_examples.map(w=>w.question),...result.reflections.map(x=>x.content.reflection_question),...result.cycle_guidance.map(x=>x.question)];
 assert.equal(new Set(questions).size,questions.length);
 assert.ok(result.cycle_guidance.every(g=>g.question!==w.question&&g.local_signal_refs.every(ref=>reading.signals.some(s=>s.signal_id===ref))));
 assert.ok(matches[0].signal_refs.every(ref=>reading.signals.some(s=>s.signal_id===ref)));
 assert.ok(matches[0].content_hash);
 assert.equal(result.status,"TEST_ONLY");
 console.log("PILOT_READING "+JSON.stringify({dob,observation:matches[0],worked:result.worked_examples,core:result.core_guidance,cycles:result.cycle_guidance,reflections:result.reflections}));

 });
}

for(const [focus,concern] of [["Relationships","relationships"],["Money and resources","money-resources"],["Family and harmony","family-harmony"],["Life direction","life-direction"],["Personal growth","personal-growth"]]){
 test("no career exercise leakage "+focus,()=>{
 const reading=readProfile(JSON.stringify({dob:"1994-01-04",timezone:"Asia/Dubai",focus}));
 const result=composeConsolidated(reading,catalogue,concern);
 const item=result.observations.find(o=>o.entry_id==="K045");
 assert.ok(item);
 assert.equal(item.content.practical_exercise,null);
 assert.equal(item.content.contextual_relevance,null);
 assert.equal(item.content.reflection_question,null);
 assert.equal(item.content.balanced_lens,undefined);
 });
}
