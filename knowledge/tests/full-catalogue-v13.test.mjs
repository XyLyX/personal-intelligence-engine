import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../interpretations/consolidated.v15.remediation-review.json" with {type:"json"};
import {readProfile} from "../../prototype/reading.mjs";
import {composeConsolidated} from "../schemas/consolidated-composition.mjs";
test("V15 complete draft inventory",()=>{
 assert.equal(catalogue.entries.length,186);
 assert.equal(new Set(catalogue.entries.map(e=>e.id)).size,186);
 for(const e of catalogue.entries){assert.equal(e.status,"DRAFT");assert.ok(e.editorial_content.editorial_standard);assert.ok(e.sources.length);assert.ok(e.editorial_content.knowledge_classification);assert.ok(e.sources.every(s=>s.verification_disposition));assert.equal(e.editorial_content.empirical_claim,false);}
});
for(const dob of ["1990-01-01","1990-01-04","1994-01-04","1984-04-24","1988-08-08","1999-09-09","2000-02-29","1974-08-24","1985-05-15","1992-12-22","1987-07-17","1996-06-16"]){
 for(const [focus,concern] of [["Career and business","career-business"],["Money and resources","money-resources"],["Relationships","relationships"],["Family and harmony","family-harmony"],["Life direction","life-direction"],["Personal growth","personal-growth"]]){
 test("V15 "+dob+" "+concern,()=>{
 const reading=readProfile(JSON.stringify({dob,timezone:"Asia/Dubai",focus}));
 const result=composeConsolidated(reading,catalogue,concern);
 assert.equal(result.status,"TEST_ONLY");
 assert.equal(result.patterns.length,8);
 const ids=new Set(reading.signals.map(s=>s.signal_id));
 for(const item of [...result.observations,...result.patterns,...result.reflections,...result.worked_examples,...result.cycle_guidance,...result.original_applicable,...result.interactions])assert.ok(item.signal_refs.every(id=>ids.has(id)));
 for(const item of [...result.observations,...result.reflections,...result.original_applicable])if(item.content.practical_exercise?.concern)assert.equal(item.content.practical_exercise.concern,concern);
 });
 }
}

test("V15 all reachable core pairs across six concerns",()=>{
 const pairs=new Map();
 for(let y=1970;y<=1999&&pairs.size<81;y++)for(let m=1;m<=12&&pairs.size<81;m++)for(let day=1;day<=28&&pairs.size<81;day++){
  const dob=[y,String(m).padStart(2,"0"),String(day).padStart(2,"0")].join("-");
  const reduce=n=>1+(n-1)%9;
  const key=reduce(day)+":"+reduce([...dob.replaceAll("-","")].reduce((a,b)=>a+Number(b),0));
  if(!pairs.has(key))pairs.set(key,dob);
 }
 assert.equal(pairs.size,81);
 let count=0;
 for(const [key,dob] of pairs)for(const [focus,concern] of [["Career and business","career-business"],["Money and resources","money-resources"],["Relationships","relationships"],["Family and harmony","family-harmony"],["Life direction","life-direction"],["Personal growth","personal-growth"]]){
  const reading=readProfile(JSON.stringify({dob,timezone:"Asia/Dubai",focus}));
  const core=reading.signals.filter(s=>["DRIVER","CONDUCTOR"].includes(s.source));
  assert.equal(["DRIVER","CONDUCTOR"].map(source=>core.find(s=>s.source===source).value).join(":"),key);
  const result=composeConsolidated(reading,catalogue,concern);
  const ids=new Set(reading.signals.map(s=>s.signal_id));
  assert.ok(result.core_guidance||result.worked_examples.some(w=>core.every(s=>w.signal_refs.includes(s.signal_id))));
  for(const item of [...result.observations,...result.original_applicable,...result.reflections,...result.worked_examples,...result.cycle_guidance,...result.interactions])assert.ok(item.signal_refs.every(id=>ids.has(id)));
  const questions=[...result.worked_examples.map(w=>w.question),...(result.core_guidance?.components.map(c=>c.question)??[]),...result.reflections.map(r=>r.content.reflection_question),...result.cycle_guidance.map(c=>c.question)];
  assert.equal(new Set(questions).size,questions.length,key+" "+concern);
  count++;
 }
 assert.equal(count,486);
});

test("V15 provenance scope and research isolation",()=>{
 for(const e of catalogue.entries){assert.equal(e.provenance_requirements.internal_spec_verification,"PENDING");assert.equal(e.approval,null);if(e.research_only){assert.equal(e.traditional_association,undefined);assert.ok(e.sources.every(s=>s.id==="INTERNAL-D01"));assert.equal(e.research_only.status,"UNAUTHENTICATED_NOT_FOR_READER_DISPLAY");}if(e.kind==="LINE"){assert.deepEqual(e.themes,[]);assert.equal(e.editorial_content.reflection_question,null);assert.ok(e.sources.every(s=>s.id==="INTERNAL-GEOMETRY"));}}
});
