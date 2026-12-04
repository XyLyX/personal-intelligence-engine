import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {readProfile} from "../../prototype/reading.mjs";
import {applicable} from "../schemas/applicability.mjs";
import {releasedEntries} from "../schemas/release-gate.mjs";
const {entries}=JSON.parse(readFileSync(new URL("../interpretations/initial-15.review.json",import.meta.url)));
test("all actual drafts invisible to release gate",()=>assert.deepEqual(releasedEntries(entries,[],"TEST_FOUNDER"),[]));
test("status promotion alone rejected",()=>assert.throws(()=>releasedEntries([{...entries[0],status:"RELEASED"}],[],"TEST_FOUNDER")));
const profiles=["1984-04-24","1990-01-01","1988-08-08","1999-09-09","2000-02-29"];
const focuses=[["Career and business","career-business"],["Relationships","relationships"],["Personal growth","personal-growth"]];
for(const dob of profiles)for(const [focus,concern] of focuses)test(dob+" "+focus,()=>{
 const r=readProfile(JSON.stringify({dob,timezone:"Asia/Kolkata",focus}));
 const matches=applicable(r);
 const selected=entries.flatMap(e=>{
  if(e.number){
   if(e.concern!==concern)return [];
   const ss=r.signals.filter(s=>(s.source==="GRID"&&s.frequency>0&&s.digit===e.number)||(["DRIVER","CONDUCTOR"].includes(s.source)&&s.value===e.number));
   return ss.length?[{id:e.id,question:e.question,signal_refs:ss.map(s=>s.signal_id)}]:[];
  }
  const ms=matches.filter(m=>m.id===e.id);
  return ms.length?[{id:e.id,question:e.question,signal_refs:[...new Set(ms.flatMap(m=>m.signal_refs))]}]:[];
 });
 assert.ok(selected.length);
 assert.equal(new Set(selected.map(e=>e.question)).size,selected.length);
 for(const e of selected)assert.ok(e.signal_refs.length&&e.signal_refs.every(ref=>r.signals.some(s=>s.signal_id===ref)));
 console.log(JSON.stringify({dob,focus,private_only:true,selected,coherence:"HUMAN_REVIEW_PENDING",semantic_contradiction:"HUMAN_REVIEW_PENDING",personal_relevance:"HUMAN_REVIEW_PENDING"}));
});
