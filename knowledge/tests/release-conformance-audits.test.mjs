import test from "node:test";
import assert from "node:assert/strict";
import {readProfile} from "../../prototype/reading.mjs";
import {assertTraceClosure,calculateTraceRegistry} from "../../vectors/adapters/traceRegistry.ts";
import {detectRelationships} from "../../vectors/adapters/relationships.ts";
import {readFileSync} from "node:fs";
import endpoint, {createReadingEndpoint} from "../../netlify/functions/reading.mjs";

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

test("Audits C and G: invalid production approval bundles return no partial reading",async t=>{
 const read=(path)=>readFileSync(new URL(path,import.meta.url),"utf8");
 const acceptance=JSON.parse(read("../reviews/production-dictionary-v0.1.0-founder-acceptance.json"));
 const completed=JSON.parse(read("../interpretations/v15-first-slot-completed-records.json"));
 const ledger=JSON.parse(read("../reviews/v15-first-slot-founder-approval-ledger.json"));
 const dictionary=read("../interpretations/production-dictionary-v0.1.0-completed-test-only.yaml")
  .replace(/^release_status: TEST_ONLY$/m,"release_status: REVIEWED");
 const entries=completed.entries.map(entry=>({...entry,status:"RELEASED"}));
 const configuration={
  LOSHUTALK_READING_MODE:"release",LOSHUTALK_RELEASE_DICTIONARY:dictionary,
  LOSHUTALK_RELEASE_DICTIONARY_VERSION:acceptance.dictionary_version,
  LOSHUTALK_RELEASE_ENTRIES:JSON.stringify(entries),LOSHUTALK_RELEASE_LEDGER:JSON.stringify(ledger),
  LOSHUTALK_FOUNDER_ID:acceptance.founder,
 };
 const previous=Object.fromEntries(Object.keys(configuration).map(key=>[key,process.env[key]]));
 t.after(()=>{for(const [key,value] of Object.entries(previous))if(value===undefined)delete process.env[key];else process.env[key]=value;});
 const request=()=>new Request("https://example.test/reading",{method:"POST",body:JSON.stringify({
  dob:profiles[0],timezone:"Asia/Dubai",focus:concerns[0],
 })});
 for(const patch of [
  {LOSHUTALK_RELEASE_LEDGER:"null"},
  {LOSHUTALK_RELEASE_LEDGER:JSON.stringify(ledger.slice(1))},
  {LOSHUTALK_RELEASE_LEDGER:JSON.stringify([{...ledger[0],reviewer:"Not founder"},...ledger.slice(1)])},
  {LOSHUTALK_RELEASE_LEDGER:JSON.stringify([{...ledger[0],content_hash:"wrong"},...ledger.slice(1)])},
  {LOSHUTALK_RELEASE_ENTRIES:JSON.stringify(completed.entries)},
  {LOSHUTALK_RELEASE_ENTRIES:JSON.stringify([{...entries[0],question:"Changed question?"},...entries.slice(1)])},
 ]){
  Object.assign(process.env,configuration,patch);
  const response=await createReadingEndpoint(acceptance.completed_hash)(request(),{});
  assert.equal(response.status,503);
  assert.equal(response.headers.get("Cache-Control"),"no-store");
  assert.deepEqual(await response.json(),{error:"Released readings are unavailable."});
 }
 Object.assign(process.env,configuration);
 const response=await createReadingEndpoint(acceptance.completed_hash)(request(),{});
 assert.equal(response.status,200);
 assert.equal((await response.json()).dictionaryHash,acceptance.completed_hash);

 // Model a fresh runtime after restoring the previous manifest.
 process.env.LOSHUTALK_RELEASE_DICTIONARY=dictionary.replace(/^release_status: REVIEWED$/m,"release_status: TEST_ONLY");
 const rolledBack=await createReadingEndpoint(acceptance.completed_hash)(request(),{});
 assert.equal(rolledBack.status,503);
 assert.equal(rolledBack.headers.get("Cache-Control"),"no-store");
 assert.deepEqual(await rolledBack.json(),{error:"Released readings are unavailable."});
 const deferred=await createReadingEndpoint(acceptance.completed_hash)(new Request("https://example.test/reading",{
  method:"POST",body:JSON.stringify({dob:profiles[0],timezone:"Asia/Dubai",focus:"Money and resources"}),
 }),{});
 assert.equal(deferred.status,422);
});
