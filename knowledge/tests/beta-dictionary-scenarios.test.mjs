import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,mkdirSync,writeFileSync} from "node:fs";
import {loadDictionary,parseDictionaryStream} from "../../vectors/adapters/dictionaryLoader.ts";
import {calculateTraceRegistry} from "../../vectors/adapters/traceRegistry.ts";
import {deriveGridSignal} from "../../vectors/adapters/signals.ts";
import endpoint from "../../netlify/functions/reading.mjs";
import completed from "../interpretations/v15-first-slot-completed-records.json" with {type:"json"};
import ledger from "../reviews/v15-first-slot-founder-approval-ledger.json" with {type:"json"};

const enabled=["Relationships","Career and business","Life direction","Personal growth"];
const deferred=["Family and harmony","Money and resources"];
const profiles=[
 ["1990-01-01","Asia/Dubai"],["1990-01-04","America/New_York"],["1994-01-04","Asia/Kolkata"],
 ["1988-08-08","Asia/Dubai"],["2000-02-29","Pacific/Auckland"],["1999-09-09","America/New_York"],
 ["1973-05-26","Asia/Kolkata"],["1983-07-25","Asia/Dubai"],["1975-03-24","America/New_York"],
 ["1984-04-24","Asia/Dubai"],["1985-05-15","Asia/Kolkata"],["1992-12-22","Pacific/Auckland"],
];

test("approved beta selector and 72 dictionary candidate endpoint scenarios",async t=>{
 const html=readFileSync(new URL("../../prototype/index.html",import.meta.url),"utf8");
 assert.deepEqual(JSON.parse(html.match(/const betaConcerns=(\[[^\n]+\]);/)[1]),enabled);
 assert.match(html,/for\(const focus of betaConcerns\)/);
 assert.match(html,/Family and harmony and Money and resources are in development/);
 const useAccepted=process.env.LOSHUTALK_VERIFY_ACCEPTED_DICTIONARY==="1";
 const dictionaryFile=useAccepted?"production-dictionary-v0.1.0-completed-test-only.yaml":"production-dictionary-v0.1.0-candidate.yaml";
 const dictionary=readFileSync(new URL("../interpretations/"+dictionaryFile,import.meta.url),"utf8");
 const hash=dictionary.match(/^content_hash: (sha256:[a-f0-9]+)$/m)[1];
 const version="loshutalk-dictionary-v0.1.0-candidate";
 if(useAccepted){
  const acceptance=JSON.parse(readFileSync(new URL("../reviews/production-dictionary-v0.1.0-founder-acceptance.json",import.meta.url),"utf8"));
  assert.equal(acceptance.decision,"EDITORIAL_ACCEPTED");
  assert.equal(hash,acceptance.completed_hash);
  assert.equal(version,acceptance.dictionary_version);
  assert.equal(acceptance.release_disposition,"HOLD");
 }
 const checked=loadDictionary(...parseDictionaryStream(dictionary),{expectedVersion:version,engineVersion:"loshu-v1",allowTestOnly:true});
 assert.equal(checked.ok,true);
 assert.match(html,/r\.fallback\.themes/);
 assert.match(html,/r\.fallback\.notice/);
 const scope={
  LOSHUTALK_READING_MODE:"release",
  LOSHUTALK_RELEASE_DICTIONARY:dictionary.replace(/^release_status: TEST_ONLY$/m,"release_status: REVIEWED"),
  LOSHUTALK_RELEASE_DICTIONARY_VERSION:version,
  LOSHUTALK_RELEASE_ENTRIES:JSON.stringify(completed.entries.map(entry=>({...entry,status:"RELEASED"}))),
  LOSHUTALK_RELEASE_LEDGER:JSON.stringify(ledger),
  LOSHUTALK_FOUNDER_ID:"Navvin",
 };
 const previous=Object.fromEntries(Object.keys(scope).map(key=>[key,process.env[key]]));
 t.after(()=>{for(const [key,value] of Object.entries(previous))if(value===undefined)delete process.env[key];else process.env[key]=value;});
 Object.assign(process.env,scope);
 const scenarios=[];
 for(const [index,[dob,timezone]] of profiles.entries()){
  for(const focus of [...enabled,...deferred]){
   const response=await endpoint(new Request("https://example.test/reading",{method:"POST",
    body:JSON.stringify({dob,timezone,focus})}),{});
   const data=await response.json();
   const visible=[...(data.approvedGuidance??[]),...(data.methodologyNotes??[])];
   const flags=[];
   if(deferred.includes(focus)){
    if(response.status!==422||data.code!=="CONCERN_IN_DEVELOPMENT"||visible.length||data.grid)flags.push("DEFERRED_NOT_REJECTED");
   }else{
    if(response.status!==200||data.status!=="RELEASED")flags.push("READING_UNAVAILABLE");
    if(data.dictionaryHash!==hash||data.dictionaryVersion!==version)flags.push("DICTIONARY_IDENTITY");
    if(!data.approvedGuidance?.length){
     const fallback=data.fallback;
     const notes=data.methodologyNotes??[];
     if(!data.grid?.frequencies||!notes.length||fallback?.notice!=="No contextual prompt matched this reading."){
      flags.push("FALLBACK_GRID_NOTES_OR_NOTICE");
     }
     const themes=fallback?.themes??[];
     if(themes.length<2||new Set(themes.map(theme=>theme.theme)).size!==themes.length)flags.push("FALLBACK_THEME_COUNT");
     if(data.cycles?.reading_date&&data.grid?.frequencies){
      const trace=calculateTraceRegistry(dob,data.cycles.reading_date,timezone,"release").find(t=>t.operation==="COUNT_FREQUENCY");
      for(const item of themes){
       const count=data.grid.frequencies[item.digit];
       const mapping=checked.dictionary.interpretations.numbers.find(n=>n.number===item.digit);
       if(!Number.isInteger(count)||count<1||item.frequency!==count||item.dictionary_hash!==hash
        ||!mapping?.themes.includes(item.theme)
        ||deriveGridSignal(item.digit,count,checked.dictionary,trace).signal_id!==item.signal_ref){
        flags.push("FALLBACK_THEME_TRACE");
       }
      }
     }else flags.push("FALLBACK_THEME_TRACE");
    }else if(data.fallback!==null)flags.push("UNEXPECTED_FALLBACK");
    if(new Set(visible.map(item=>item.entry_id)).size!==visible.length)flags.push("DUPLICATE_ENTRY");
    if(new Set(visible.map(item=>(item.question??item.text).trim().toLowerCase())).size!==visible.length)flags.push("DUPLICATE_TEXT");
    const concern=focus.toLowerCase().replace(" and ","-").replaceAll(" ","-");
    for(const item of visible){
     const entry=completed.entries.find(e=>e.id===item.entry_id);
     if(!entry||entry.content_hash!==item.content_hash)flags.push("UNAPPROVED_ENTRY");
     if(item.question&&(entry?.concern!==concern||!item.signal_refs?.length))flags.push("GUIDANCE_SCOPE_OR_TRACE");
    }
   }
   scenarios.push({profile:index+1,timezone,focus,http_status:response.status,dictionary_hash:data.dictionaryHash,
    code:data.code,flags,contextual_count:data.approvedGuidance?.length??0,fallback:data.fallback,grid:data.grid,visible:visible.map(item=>({id:item.entry_id,text:item.question??item.text}))});
  }
 }
 mkdirSync("ci",{recursive:true});
 writeFileSync(useAccepted?"ci/accepted-dictionary-release-preflight.json":"ci/beta-dictionary-72-scenarios.json",JSON.stringify({dictionary_version:version,dictionary_hash:hash,
  synthetic_release_status:true,enabled, deferred,scenarios},null,2)+"\n");
 assert.equal(scenarios.filter(s=>enabled.includes(s.focus)).length,48);
 assert.equal(scenarios.filter(s=>deferred.includes(s.focus)).length,24);
 const fallbackCases=scenarios.filter(s=>s.fallback).map(s=>[s.profile,s.focus]);
 assert.deepEqual(fallbackCases,[[2,"Personal growth"],[6,"Relationships"],[6,"Personal growth"]]);
 assert.deepEqual(scenarios.filter(s=>s.flags.length).map(({profile,focus,flags})=>({profile,focus,flags})),[]);
});
