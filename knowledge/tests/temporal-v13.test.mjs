import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../interpretations/consolidated.v15.remediation-review.json" with {type:"json"};
import {readProfile} from "../../prototype/reading.mjs";
import {composeConsolidated} from "../schemas/consolidated-composition.mjs";
import {calculateCycles} from "../../vectors/adapters/cycles.ts";
import {calculateTraceRegistry,assertTraceClosure} from "../../vectors/adapters/traceRegistry.ts";
import {deriveGridSignal,deriveValueSignal} from "../../vectors/adapters/signals.ts";
import {loadTestDictionary} from "../../vectors/adapters/dictionaryFixtures.ts";
import {detectRelationships} from "../../vectors/adapters/relationships.ts";
test("V15 all temporal triples using real dates",()=>{
 const dob="1984-04-24",timezone="Asia/Dubai",focus="Career and business",concern="career-business";
 const base=readProfile(JSON.stringify({dob,timezone,focus}));
 const dictionary=loadTestDictionary(),seen=new Set(),reduce=n=>1+(n-1)%9;
 for(let y=2026;y<=2034;y++)for(let m=1;m<=9;m++)for(let day=1;day<=9;day++){
 const date=[y,String(m).padStart(2,"0"),String(day).padStart(2,"0")].join("-");
 const py=reduce(28+[...String(y)].reduce((a,b)=>a+Number(b),0)),pm=reduce(py+m),pd=reduce(pm+day);
 const cycles=calculateCycles(dob,date,timezone);
 assert.deepEqual([cycles.personal_year,cycles.personal_month,cycles.personal_day],[py,pm,pd]);
 seen.add([py,pm,pd].join(":"));
 const registry=calculateTraceRegistry(dob,date,timezone,"temporal-test");
 const signals=registry.flatMap(parent=>parent.operation==="COUNT_FREQUENCY"?Array.from({length:9},(_,i)=>deriveGridSignal(i+1,parent.frequencies[i+1],dictionary,parent)):[deriveValueSignal(parent.operation.slice("CALCULATE_".length),parent.output,dictionary,parent)]);
 assertTraceClosure(signals,registry);
 const {relationships,evidence}=detectRelationships(signals);
 const result=composeConsolidated({...base,cycles,signals,relationships,evidence},catalogue,concern);
 for(const [source,value] of [["PERSONAL_YEAR",py],["PERSONAL_MONTH",pm],["PERSONAL_DAY",pd]]){
 const s=signals.find(s=>s.source===source);
 assert.equal(s.value,value);
 const o=result.observations.filter(o=>o.signal_refs.includes(s.signal_id));
 assert.equal(o.length,1);
 assert.equal(catalogue.entries.find(e=>e.id===o[0].entry_id).applicability.value,value);
 }
 for(const g of result.cycle_guidance){assert.ok(evidence.some(e=>e.evidence_id===g.evidence_ref&&e.display!=="NEUTRAL"));assert.ok(g.signal_refs.every(id=>signals.some(s=>s.signal_id===id)));}
 }
 assert.equal(seen.size,729);
});
