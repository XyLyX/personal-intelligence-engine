import test from "node:test";
import assert from "node:assert/strict";
import {contentHash,loadApproved,compose,concerns} from "../schemas/catalogue.mjs";
import {releasedEntries} from "../schemas/release-gate.mjs";
import v15 from "../interpretations/consolidated.v15.remediation-review.json" with {type:"json"};
import {createReleasedReader} from "../../prototype/reading.mjs";
import readingEndpoint from "../../netlify/functions/reading.mjs";
import {testDictionaryStream} from "../../vectors/adapters/testDictionaryData.ts";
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

test("released reading uses exact approved prompts and rejects a test-only dictionary", () => {
 const {e,ledger} = fixture();
 const releaseEntry = {...e, status:"RELEASED", provenance_status:"COMPLETE",
  composition_status:"PASSED", source_verification:[
   {id:"TEST", independent_check:"VERIFIED", reviewer:"SYNTHETIC_REVIEWER", location:"Test"}
  ]};
 releaseEntry.content_hash = contentHash(releaseEntry);
 const configuration = {
  dictionaryVersion:"interpretation-dictionary-v1.0.0-test",
  dictionaryStream:testDictionaryStream,
  entries:[releaseEntry], ledger:[{...ledger[0],content_hash:releaseEntry.content_hash}], founderId:founder
 };
 assert.throws(() => createReleasedReader(configuration), /Invalid release dictionary/);
 // Synthetic reviewed-status fixture for testing the production entry point only.
 const dictionaryStream = testDictionaryStream.replace("release_status: TEST_ONLY","release_status: REVIEWED");
 assert.throws(() => createReleasedReader({...configuration,dictionaryStream,entries:v15.entries}), /No released entries/);
 const read = createReleasedReader({...configuration,dictionaryStream});
 const request = {dob:"1990-01-01",timezone:"Asia/Dubai",focus:"Relationships"};
 const reading = read(JSON.stringify(request));
 assert.equal(reading.status,"RELEASED");
 assert.deepEqual(reading.approvedGuidance.map(({question})=>question),[releaseEntry.question]);
 assert.equal(reading.composition,undefined);
 assert.equal(read(JSON.stringify({...request,focus:"Money and resources"})).approvedGuidance.length,0);
});

test("reading endpoint preserves team authentication and never falls back to drafts in release mode", async t => {
 const request = new Request("https://example.test/reading",{method:"POST",body:"{}"});
 const previous = process.env.LOSHUTALK_READING_MODE;
 t.after(() => {
  if(previous===undefined)delete process.env.LOSHUTALK_READING_MODE;
  else process.env.LOSHUTALK_READING_MODE=previous;
 });
 delete process.env.LOSHUTALK_READING_MODE;
 assert.equal((await readingEndpoint(request,{})).status,401);
 process.env.LOSHUTALK_READING_MODE="release";
 assert.equal((await readingEndpoint(request,{})).status,503);
});

test("release types retain verified sources and revision-bound founder approval", () => {
 const {e,ledger} = fixture();
 for(const kind of ["product_convention","methodology"]){
  const {theme,concern,...base}=e;
  const entry={...base,entry_type:kind,status:"RELEASED",provenance_status:"COMPLETE",composition_status:"PASSED",
   sources:[{id:"TEST",title:"Synthetic evidence",location:"Test",evidence:"Synthetic evidence only",
    kind:kind==="methodology"?"locked_specification":"internal_editorial_record"}],
   source_verification:[{id:"TEST",independent_check:"VERIFIED",reviewer:"SYNTHETIC",location:"Test"}],
   ...(kind==="methodology"?{scope:"methodology",observation:"Frequency is a count."}
    :{themes:[theme,"ACTION"],concern,provenance:{kind:"LOSHUTALK_EDITORIAL_CONVENTION",editorial_basis:"Synthetic convention"}})};
  entry.content_hash=contentHash(entry);
  const approvals=[{...ledger[0],content_hash:entry.content_hash}];
  const approved=releasedEntries([entry],approvals,founder);
  assert.equal(approved.length,1);
  assert.throws(()=>releasedEntries([entry],ledger,founder));
  const claim={category:"CONTEXTUAL",context_focus:"relationships",theme:"ACTION",methodology_version:"loshu-v1",signal_refs:["synthetic"],claim_id:"synthetic"};
  assert.equal(compose(approved,[claim],"relationships",approvals,founder).length,kind==="methodology"?0:1);
 }
});
