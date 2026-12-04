import test from "node:test";
import assert from "node:assert/strict";
import {readProfile} from "../../prototype/reading.mjs";
import {composeConsolidated} from "../schemas/consolidated-composition.mjs";
import catalogue from "../interpretations/consolidated.v8.pilot.json" with {type:"json"};
for(const [dob,id] of [["1990-01-01","K043"],["1990-01-04","K044"],["1994-01-04","K045"]]){
 test("editorial pilot "+dob,()=>{
 const reading=readProfile({dob,timezone:"Asia/Dubai",focus:"Career and business"});
 const result=composeConsolidated(reading,catalogue,"career-business");
 const matches=result.observations.filter(o=>["K043","K044","K045"].includes(o.entry_id));
 assert.deepEqual(matches.map(o=>o.entry_id),[id]);
 assert.equal(matches[0].content.practical_exercise.classification,"ORIGINAL_EDITORIAL_GUIDANCE");
 assert.ok(matches[0].signal_refs.every(ref=>reading.signals.some(s=>s.signal_id===ref)));
 assert.ok(matches[0].content_hash);
 assert.equal(result.status,"TEST_ONLY");
 });
}
