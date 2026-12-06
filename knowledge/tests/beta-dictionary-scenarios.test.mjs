import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,mkdirSync,writeFileSync} from "node:fs";
import {loadDictionary,parseDictionaryStream} from "../../vectors/adapters/dictionaryLoader.ts";
import {calculateTraceRegistry} from "../../vectors/adapters/traceRegistry.ts";
import {deriveGridSignal,deriveValueSignal} from "../../vectors/adapters/signals.ts";
import endpoint, {createReadingEndpoint} from "../../netlify/functions/reading.mjs";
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

for(const protectedBeta of [false,true])test(
 protectedBeta?"protected TEST_ONLY beta 72 endpoint scenarios":"approved beta selector and 72 dictionary candidate endpoint scenarios",async t=>{
 t.mock.timers.enable({apis:["Date"],now:Date.parse("2026-12-05T00:00:00Z")});
 const html=readFileSync(new URL("../../prototype/index.html",import.meta.url),"utf8");
 const concernRows=html.match(/const concerns=\[\n([\s\S]*?)\n\];/)[1].trim().split("\n")
  .map(row=>JSON.parse(row.trim().replace(/,$/,"")));
 assert.deepEqual(concernRows.filter(row=>!row[3]).map(row=>row[0]),enabled);
 assert.deepEqual(concernRows.filter(row=>row[3]).map(row=>row[0]),deferred);
 assert.match(html,/if\(deferred\)\{card\.className="deferred-concern";\}else\{/);
 const useAccepted=protectedBeta||process.env.LOSHUTALK_VERIFY_ACCEPTED_DICTIONARY==="1";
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
 const readingUrl=protectedBeta?"https://deploy-preview-4--loshutalk-staging.netlify.app/reading":"https://example.test/reading";
 const request=(dob,timezone,focus)=>new Request(readingUrl,{method:"POST",
  body:JSON.stringify({dob,timezone,focus})});
 const servingEndpoint=useAccepted?endpoint:createReadingEndpoint(hash);
 if(useAccepted&&!protectedBeta){
  const wrong=readFileSync(new URL("../interpretations/production-dictionary-v0.1.0-candidate.yaml",import.meta.url),"utf8")
   .replace(/^release_status: TEST_ONLY$/m,"release_status: REVIEWED");
  const wrongLoaded=loadDictionary(...parseDictionaryStream(wrong),{expectedVersion:version,engineVersion:"loshu-v1"});
  assert.equal(wrongLoaded.ok,true);
  assert.notEqual(wrongLoaded.dictionary.content_hash,hash);
  process.env.LOSHUTALK_RELEASE_DICTIONARY=wrong;
  const rejected=await endpoint(request(...profiles[0],enabled[0]),{});
  assert.equal(rejected.status,503);
  assert.equal((await rejected.json()).grid,undefined);
  process.env.LOSHUTALK_RELEASE_DICTIONARY=dictionary;
  assert.equal((await endpoint(request(...profiles[0],enabled[0]),{})).status,503);
  process.env.LOSHUTALK_RELEASE_DICTIONARY=scope.LOSHUTALK_RELEASE_DICTIONARY;
 }
 const context=protectedBeta?{
  user:{id:"synthetic-team-member"},
  site:{id:"60b7e4e9-848a-41be-b208-40f534f2b16f"},
  account:{id:"6b11ef5f8ded50ea1a71d515"},
  deploy:{context:"deploy-preview"},
 }:{};
 if(protectedBeta){
  process.env.LOSHUTALK_READING_MODE="protected-beta";
  process.env.LOSHUTALK_RELEASE_DICTIONARY="must not be read in protected beta";
  process.env.LOSHUTALK_RELEASE_LEDGER="must not be read in protected beta";
  assert.equal((await endpoint(request(...profiles[0],enabled[0]),{...context,user:undefined})).status,401);
  assert.equal((await endpoint(request(...profiles[0],enabled[0]),{...context,site:{id:"wrong-site"}})).status,403);
  assert.equal((await endpoint(request(...profiles[0],enabled[0]),{...context,account:{id:"wrong-team"}})).status,403);
  assert.equal((await endpoint(request(...profiles[0],enabled[0]),{...context,deploy:{context:"production"}})).status,403);
  const wrongHost=new Request("https://other-preview.example/reading",{method:"POST"});
  assert.equal((await endpoint(wrongHost,context)).status,403);
  const generated=new Request(readingUrl,{method:"POST",body:JSON.stringify({
   dob:profiles[0][0],timezone:profiles[0][1],focus:enabled[0],narration:"generated",
  })});
  assert.equal((await endpoint(generated,context)).status,400);
 }
 const outbound=t.mock.method(globalThis,"fetch",()=>{throw Error("Beta reader must not call a narration provider");});
 const responseFields=["approvedGuidance","core","cycles","dictionaryHash","dictionaryVersion","fallback",
  "focus","grid","methodology","methodologyNotes","signalEvidence","status"].sort();
 const scenarios=[];
 for(const [index,[dob,timezone]] of profiles.entries()){
  for(const focus of [...enabled,...deferred]){
   const response=await servingEndpoint(request(dob,timezone,focus),context);
   const data=await response.json();
   const visible=[...(data.approvedGuidance??[]),...(data.methodologyNotes??[])];
   const flags=[];
   if(deferred.includes(focus)){
    if(response.status!==422||data.code!=="CONCERN_IN_DEVELOPMENT"||visible.length||data.grid)flags.push("DEFERRED_NOT_REJECTED");
   }else{
    if(response.status!==200||data.status!==(protectedBeta?"PROTECTED_BETA":"RELEASED"))flags.push("READING_UNAVAILABLE");
    if(JSON.stringify(Object.keys(data).sort())!==JSON.stringify(responseFields))flags.push("NONDETERMINISTIC_RESPONSE_SHAPE");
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
    if(data.cycles?.reading_date){
     const parents=calculateTraceRegistry(dob,data.cycles.reading_date,timezone,"release");
     const references=new Set([...(data.approvedGuidance??[]).flatMap(item=>item.signal_refs),
      ...(data.fallback?.themes??[]).map(item=>item.signal_ref)]);
     const ancestry=data.signalEvidence??[];
     const bySignal=new Map(ancestry.map(item=>[item.signal_ref,item]));
     if(bySignal.size!==ancestry.length||ancestry.length!==references.size)flags.push("PUBLIC_ANCESTRY_COUNT");
     for(const id of references){
      const item=bySignal.get(id);
      if(!item){flags.push("UNRESOLVED_PUBLIC_SIGNAL");continue;}
      const parent=parents.find(p=>p.trace_id===item.calculation_ref);
      const mapping=checked.dictionary.interpretations.numbers.find(x=>x.number===item.digit);
      if(!parent||!mapping||item.dictionary_hash!==hash||item.dictionary_version!==version
       ||JSON.stringify(item.calculation)!==JSON.stringify(parent)||item.calculation_rule!==parent.rule_version){
       flags.push("PUBLIC_PARENT_OR_MAPPING");continue;
      }
      const signal=item.source==="GRID"
       ? deriveGridSignal(item.digit,data.grid.frequencies[item.digit],checked.dictionary,parent)
       : deriveValueSignal(item.source,item.digit,checked.dictionary,parent);
      const sources=mapping.source_refs.map(id=>({
       id,locator:checked.dictionary.sources.sources.find(s=>s.source_id===id).locator,
      }));
      if(id!==signal.signal_id||item.layer!==signal.layer||item.signal_rule!==signal.rule_id
       ||JSON.stringify(item.themes)!==JSON.stringify(signal.themes)
       ||JSON.stringify(item.mapping)!==JSON.stringify({digit:mapping.number,sources})){
       flags.push("PUBLIC_SIGNAL_ANCESTRY");
      }
     }
     for(const item of (data.approvedGuidance??[])){
      if(!item.signal_refs.every(id=>bySignal.get(id)?.themes.includes(item.theme))
       ||item.claim_ref!=="claim:loshu-v1:CONTEXTUAL:"+item.theme)flags.push("UNRESOLVED_GUIDANCE_CLAIM");
     }
    }
    if(new Set(visible.map(item=>item.entry_id)).size!==visible.length)flags.push("DUPLICATE_ENTRY");
    if(new Set(visible.map(item=>(item.question??item.text).trim().toLowerCase())).size!==visible.length)flags.push("DUPLICATE_TEXT");
    const concern=focus.toLowerCase().replace(" and ","-").replaceAll(" ","-");
    for(const item of visible){
     const entry=completed.entries.find(e=>e.id===item.entry_id);
     if(!entry||entry.content_hash!==item.content_hash||entry.revision!==item.revision)flags.push("UNAPPROVED_ENTRY");
     if(entry&&(entry.entry_type==="methodology"?item.text!==entry.observation:item.question!==entry.question))flags.push("UNAPPROVED_VISIBLE_TEXT");
     if(entry&&JSON.stringify(item.sources)!==JSON.stringify(entry.sources.map(({id,location})=>({id,location}))))flags.push("PUBLIC_ENTRY_SOURCES");
     if(item.question&&(entry?.concern!==concern||!item.signal_refs?.length))flags.push("GUIDANCE_SCOPE_OR_TRACE");
    }
   }
   scenarios.push({profile:index+1,timezone,focus,http_status:response.status,dictionary_hash:data.dictionaryHash,
    code:data.code,flags,contextual_count:data.approvedGuidance?.length??0,fallback:data.fallback,grid:data.grid,visible:visible.map(item=>({id:item.entry_id,text:item.question??item.text}))});
  }
 }
 mkdirSync("ci",{recursive:true});
 writeFileSync(protectedBeta?"ci/protected-beta-72-scenarios.json":useAccepted?"ci/accepted-dictionary-release-preflight.json":"ci/beta-dictionary-72-scenarios.json",JSON.stringify({dictionary_version:version,dictionary_hash:hash,
  synthetic_release_status:!protectedBeta,synthetic_team_context:protectedBeta,accepted_hash_guard_tested:useAccepted,public_ancestry_checked:true,deterministic_response_checked:true,outbound_fetch_calls:outbound.mock.callCount(),enabled,deferred,scenarios},null,2)+"\n");
 assert.equal(outbound.mock.callCount(),0);
 assert.equal(scenarios.filter(s=>enabled.includes(s.focus)).length,48);
 assert.equal(scenarios.filter(s=>deferred.includes(s.focus)).length,24);
 const fallbackCases=scenarios.filter(s=>s.fallback).map(s=>[s.profile,s.focus]);
 assert.deepEqual(fallbackCases,[[2,"Personal growth"],[6,"Relationships"],[6,"Personal growth"]]);
 assert.deepEqual(scenarios.filter(s=>s.flags.length).map(({profile,focus,flags})=>({profile,focus,flags})),[]);
});
