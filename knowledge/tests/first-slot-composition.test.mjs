import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import candidates from "../interpretations/v15-first-slot-release-candidates.json" with {type:"json"};
import manifest from "../interpretations/v15-first-slot-release-candidates.manifest.json" with {type:"json"};
import { contentHash } from "../schemas/catalogue.mjs";
import { createReleasedReader } from "../../prototype/reading.mjs";
import { testDictionaryStream } from "../../vectors/adapters/testDictionaryData.ts";

const focuses = ["Relationships","Career and business","Family and harmony","Money and resources","Life direction","Personal growth"];
const profiles = ["1990-01-01","1990-01-04","1994-01-04","1988-08-08","2000-02-29","1999-09-09","1973-05-26","1983-07-25","1975-03-24"];
const concernOf = focus => focus.toLowerCase().replace(" and ","-").replaceAll(" ","-");

test("first-slot composition coverage with synthetic release credentials", (t) => {
 t.mock.timers.enable({apis:["Date"],now:new Date("2026-12-05T19:55:00Z")});
 const founderId = "SYNTHETIC_COMPOSITION_TEST";
 const entries = candidates.entries.map(candidate => {
  assert.equal(contentHash(candidate),manifest[candidate.id].release_content_hash);
  assert.equal(candidate.revision,manifest[candidate.id].revision);
  const entry = {...candidate,status:"RELEASED",provenance_status:"COMPLETE",composition_status:"PASSED",
   source_verification:candidate.sources.map(source=>({id:source.id,location:source.location,
    reviewer:founderId,independent_check:"VERIFIED"}))};
  return {...entry,content_hash:contentHash(entry)};
 });
 // Only these in-memory test copies carry synthetic verification and approval.
 const ledger = entries.map(entry=>({id:entry.id,revision:entry.revision,content_hash:entry.content_hash,
  reviewer:founderId,decision:"APPROVED",date:"2000-01-01"}));
 const read = createReleasedReader({
  dictionaryStream:testDictionaryStream.replace("release_status: TEST_ONLY","release_status: REVIEWED"),
  dictionaryVersion:"interpretation-dictionary-v1.0.0-test",entries,ledger,founderId,
 });
 const readings = profiles.flatMap((dob,index)=>focuses.map(focus=>{
  const result = read(JSON.stringify({dob,focus,timezone:"Asia/Dubai"}));
  const visible = [...result.approvedGuidance,...result.methodologyNotes];
  const texts = visible.map(item=>item.question??item.text);
  assert.equal(new Set(visible.map(item=>item.entry_id)).size,visible.length);
  assert.equal(new Set(texts.map(text=>text.trim().toLowerCase())).size,texts.length);
  for(const item of result.approvedGuidance){
   const entry = entries.find(e=>e.id===item.entry_id);
   assert.equal(entry.concern,concernOf(focus));
   assert.ok(item.signal_refs.length);
  }
  return {profile:index+1,focus,entries:visible.map(item=>({id:item.entry_id,text:item.question??item.text}))};
 }));
 const coverage = candidates.entries.map(entry=>{
  const present = readings.filter(reading=>reading.entries.some(item=>item.id===entry.id));
  const concerns = [...new Set(present.map(reading=>reading.focus))];
  const distinctProfiles = new Set(present.map(reading=>reading.profile)).size;
  const composedWith = [...new Set(present.flatMap(reading=>reading.entries.filter(item=>item.id!==entry.id).map(item=>item.id)))];
  assert.ok(distinctProfiles>=3,entry.id+" requires retrieval on at least three profiles");
  assert.ok(present.every(reading=>reading.entries.length>1),entry.id+" must compose with a peer");
  if(entry.entry_type==="methodology"){
   assert.ok(concerns.filter(focus=>new Set(present.filter(r=>r.focus===focus).map(r=>r.profile)).size>=3).length>=2);
  }else{
   assert.deepEqual(concerns.map(concernOf),[entry.concern]);
   assert.ok(readings.filter(reading=>concernOf(reading.focus)!==entry.concern).length>=3);
  }
  return {id:entry.id,revision:entry.revision,content_hash:manifest[entry.id].release_content_hash,
   retrieved_on_profiles:distinctProfiles,concerns,retrievals:present.length,composed_with:composedWith,
   other_concern_exclusions:entry.entry_type==="product_convention"?readings.filter(r=>concernOf(r.focus)!==entry.concern).length:0};
 });
 const targeted = readings.filter(reading=>reading.focus==="Personal growth"
  && reading.entries.some(entry=>entry.id==="K007"));
 assert.equal(targeted.length,5,"K007 retains its five reading placements");
 const candidateK007=candidates.entries.find(entry=>entry.id==="K007");
 const paired=targeted.filter(reading=>reading.entries.some(entry=>entry.id==="K003"));
 assert.ok(paired.length>0,"K003 and K007 must co-occur in the targeted check");
 for(const reading of targeted){
  const k007=reading.entries.find(entry=>entry.id==="K007");
  const k003=reading.entries.find(entry=>entry.id==="K003");
  assert.equal(k007.text,candidateK007.question);
  if(k003)assert.notEqual(k003.text,k007.text);
 }
 mkdirSync("ci",{recursive:true});
 writeFileSync("ci/first-slot-composition-evidence.json",JSON.stringify({
  fixture_only:true,synthetic_dictionary_and_approvals:true,
  automated_checks:["candidate identity","retrieval and scope","peer composition","unique entry IDs and exact text","signal references"],
  semantic_editorial_signoff:"PENDING",coverage,readings,
  targeted_k007:{revision:candidateK007.revision,content_hash:manifest.K007.release_content_hash,
   placement_count:targeted.length,paired_with_k003:paired.length,readings:targeted},
 },null,2)+"\n");
});
