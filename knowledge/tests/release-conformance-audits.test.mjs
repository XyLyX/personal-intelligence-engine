import test from "node:test";
import assert from "node:assert/strict";
import {readProfile} from "../../prototype/reading.mjs";
import {assertTraceClosure,calculateTraceRegistry} from "../../vectors/adapters/traceRegistry.ts";
import {detectRelationships} from "../../vectors/adapters/relationships.ts";
import endpoint from "../../netlify/functions/reading.mjs";

const concerns=["Relationships","Career and business","Family and harmony","Money and resources","Life direction","Personal growth"];
const profiles=["1990-01-01","1990-01-04","1994-01-04","1988-08-08","2000-02-29","1999-09-09",
 "1973-05-26","1983-07-25","1975-03-24","1984-04-24","1985-05-15","1992-12-22"];
const instant=Date.parse("2026-12-04T20:00:00Z");
const reading=(dob,timezone,focus)=>readProfile(JSON.stringify({dob,timezone,focus}));
const calculation=({grid,core,cycles,signals,relationships,evidence})=>({grid,core,cycles,signals,relationships,evidence});

test("Audit H: compare all six internal concerns on an explicit rollover instant", t=>{
 t.mock.timers.enable({apis:["Date"],now:instant});
 for(const dob of profiles){
  for(const timezone of ["Asia/Dubai","America/New_York"]){
   const baseline=calculation(reading(dob,timezone,concerns[0]));
   assert.equal(baseline.cycles.reading_date,timezone==="Asia/Dubai"?"2026-12-05":"2026-12-04");
   for(const focus of concerns){
    const current=reading(dob,timezone,focus);
    assert.equal(current.focus,focus);
    assert.deepEqual(calculation(current),baseline,dob+" "+timezone+" "+focus);
   }
  }
 }
});

test("Audits D–F: invalid relationship input and broken calculation ancestry fail closed",t=>{
 t.mock.timers.enable({apis:["Date"],now:instant});
 const dob=profiles[0],timezone="Asia/Dubai";
 const result=reading(dob,timezone,concerns[0]);
 const parent=calculateTraceRegistry(dob,result.cycles.reading_date,timezone,"prototype");
 assert.doesNotThrow(()=>assertTraceClosure(result.signals,parent));
 const signal=result.signals.find(s=>s.source==="GRID");
 for(const changed of [{...signal,state:"UNKNOWN"},{...signal,layer:"UNKNOWN"},{...signal,themes:["UNKNOWN"]}]){
  assert.throws(()=>detectRelationships([changed]),RangeError);
 }
 assert.throws(()=>detectRelationships([signal,{...signal,content_hash:"wrong"}]),RangeError);
 assert.throws(()=>detectRelationships([signal,{...signal,dictionary_version:"wrong"}]),RangeError);
 assert.throws(()=>assertTraceClosure([{...signal,trace_ref:"orphan"}],parent),RangeError);
 assert.throws(()=>assertTraceClosure([signal],[...parent,parent[0]]),RangeError);
 assert.ok(result.relationships.every(r=>["ALIGNED","REINFORCED"].includes(r.display)));
 assert.ok(result.evidence.every(r=>r.tension===false&&(r.display!=="NEUTRAL"||r.relationship_ref===null)));
});

test("Audit G: protected preview rejects malformed, oversize and invalid readings",async()=>{
 const invoke=(body,user={})=>endpoint(new Request("https://example.test/reading",{method:"POST",body}),{user});
 const payload={dob:profiles[0],timezone:"Asia/Dubai",focus:concerns[0]};
 assert.equal((await endpoint(new Request("https://example.test/reading",{method:"POST",body:"{}"}),{})).status,401);
 for(const body of ["{","x".repeat(2049),JSON.stringify({...payload,dob:"1990-02-30"}),
   JSON.stringify({...payload,timezone:"Invalid/Zone"})]){
  const result=await invoke(body);
  assert.equal(result.status,400);
  assert.equal(result.headers.get("Cache-Control"),"no-store");
  assert.equal((await result.json()).grid,undefined);
 }
});
