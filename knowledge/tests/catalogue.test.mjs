import test from "node:test";
import assert from "node:assert/strict";
import {contentHash,loadApproved,compose,concerns} from "../schemas/catalogue.mjs";
import {releasedEntries} from "../schemas/release-gate.mjs";
import v15 from "../interpretations/consolidated.v15.remediation-review.json" with {type:"json"};
const founder="SYNTHETIC_TEST_FOUNDER";
function fixture(concern="relationships"){
 const e={id:"K001",revision:1,methodology_version:"loshu-v1",status:"APPROVED",theme:"IDENTITY",concern,question:"What matters to you?",rationale:"Synthetic test only",sources:[{id:"TEST",author:"Synthetic",title:"Synthetic",edition:"Test",tradition:"Test",location:"Test",evidence:"Test"}],exclusions:[],contradictions:[]};
 e.content_hash=contentHash(e);
 const ledger=[{id:e.id,revision:e.revision,content_hash:e.content_hash,reviewer:founder,decision:"APPROVED",date:"2026-12-04"}];
 return {e,ledger};
}
test("draft and blocked entries excluded",()=>{for(const status of ["DRAFT_TEST_ONLY","BLOCKED_PROVENANCE"]){const {e,ledger}=fixture();assert.deepEqual(loadApproved([{...e,status}],ledger,founder),[]);}});
test("valid synthetic approval",()=>{const {e,ledger}=fixture();assert.equal(loadApproved([e],ledger,founder).length,1);});
test("tampered content rejected",()=>{const {e,ledger}=fixture();assert.throws(()=>loadApproved([{...e,question:"Different?"}],ledger,founder));});
test("missing, duplicate and wrong reviewer approvals rejected",()=>{const {e,ledger}=fixture();for(const l of [[],[...ledger,...ledger],[{...ledger[0],reviewer:"agent"}]])assert.throws(()=>loadApproved([e],l,founder));});
test("unresolved contradiction rejected",()=>{const {e,ledger}=fixture();e.contradictions=[{resolution:"OPEN"}];e.content_hash=contentHash(e);ledger[0].content_hash=e.content_hash;assert.throws(()=>loadApproved([e],ledger,founder));});
test("canonical hash ignores property ordering",()=>{const {e}=fixture();assert.equal(contentHash(e),contentHash(Object.fromEntries(Object.entries(e).reverse())));});
test("duplicate identity rejected",()=>{const {e,ledger}=fixture();assert.throws(()=>loadApproved([e,e],ledger,founder));});
for(const concern of concerns)test("composition scope: "+concern,()=>{const {e,ledger}=fixture(concern);const c={category:"CONTEXTUAL",context_focus:concern,theme:"IDENTITY",methodology_version:"loshu-v1",signal_refs:["synthetic-signal"],claim_id:"synthetic-claim"};const result=compose([e],[c],concern,ledger,founder);assert.equal(result.length,1);assert.equal(result[0].claim_ref,c.claim_id);assert.deepEqual(result[0].signal_refs,c.signal_refs);assert.deepEqual(compose([e],[{...c,theme:"VISION"}],concern,ledger,founder),[]);assert.deepEqual(compose([e],[{...c,signal_refs:[]}],concern,ledger,founder),[]);});

test("the current V15 draft catalogue exposes no released entries", () => {
 assert.deepEqual(releasedEntries(v15.entries, [], founder), []);
});

test("release requires verified provenance, unchanged content and exact founder approval", () => {
 const {e,ledger} = fixture();
 const entry = {...e, status:"RELEASED", provenance_status:"COMPLETE",
  composition_status:"PASSED", source_verification:[
   {id:"TEST", independent_check:"VERIFIED", reviewer:"SYNTHETIC_REVIEWER", location:"Test"}
  ]};
 entry.content_hash = contentHash(entry);
 const approval = {...ledger[0], content_hash:entry.content_hash};
 assert.equal(releasedEntries([entry], [approval], founder).length, 1);
 assert.throws(() => releasedEntries([{...entry, question:"Modified?"}], [approval], founder));
 assert.throws(() => releasedEntries([entry], [ledger[0]], founder));
 assert.throws(() => releasedEntries([entry], [], founder));
 assert.throws(() => releasedEntries([{...entry, source_verification:[]}], [approval], founder));
 const mismatched = {...entry, source_verification:[{...entry.source_verification[0], id:"OTHER"}]};
 mismatched.content_hash = contentHash(mismatched);
 assert.throws(() => releasedEntries([mismatched], [{...approval, content_hash:mismatched.content_hash}], founder), /Missing source verification/);
});
