import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import completed from "../interpretations/v15-first-slot-completed-records.json" with {type:"json"};
import { contentHash } from "../schemas/catalogue.mjs";

const git = (...args) => execFileSync("git",args,{encoding:"utf8"}).trim();
const sourcePath = "knowledge/interpretations/v15-first-slot-release-candidates";
const reviewed = JSON.parse(git("show",`${completed.reviewed_commit}:${sourcePath}.json`)).entries;
const pinned = JSON.parse(git("show",`${completed.reviewed_commit}:${sourcePath}.manifest.json`));
const composition = JSON.parse(readFileSync("ci/first-slot-composition-evidence.json","utf8"));
const allow = ["composition_status","provenance_status","source_verification"];
assert.equal(completed.review_run,47404377071);
assert.equal(composition.fixture_only,true);
assert.equal(composition.readings.length,54);
assert.equal(composition.targeted_k007.paired_with_k003,5);
const ids = values => values.map(record=>record.id).sort();
assert.equal(reviewed.length,13);
for(const set of [completed.entries,completed.manifest,composition.coverage])assert.deepEqual(ids(set),ids(reviewed));

const records = completed.entries.map(entry=>{
 const original=reviewed.find(x=>x.id===entry.id);
 const ref=completed.manifest.find(x=>x.id===entry.id);
 const coverage=composition.coverage.find(x=>x.id===entry.id);
 assert.deepEqual(pinned[entry.id],{revision:entry.revision,release_content_hash:ref.reviewed_hash});
 assert.equal(ref.revision,entry.revision);
 assert.equal(contentHash(original),ref.reviewed_hash);
 assert.equal(contentHash(entry),ref.completed_hash);
 assert.equal(entry.content_hash,ref.completed_hash);
 assert.equal(coverage.content_hash,ref.reviewed_hash);
 assert.equal(coverage.revision,entry.revision);
 assert.ok(coverage.retrieved_on_profiles>=3);
 assert.equal(entry.status,"DRAFT");
 const fields = [...new Set([...Object.keys(original),...Object.keys(entry)])]
  .filter(key=>key!=="content_hash" && JSON.stringify(original[key])!==JSON.stringify(entry[key])).sort();
 assert.deepEqual(fields,allow);
 assert.equal(entry.provenance_status,"COMPLETE");
 assert.equal(entry.composition_status,"PASSED");
 assert.deepEqual(ids(entry.source_verification),ids(original.sources));
 for(const verification of entry.source_verification){
  assert.equal(verification.independent_check,"VERIFIED");
  assert.equal(verification.reviewer,"GitHub Actions knowledge validation");
  assert.equal(verification.verification_kind,"DETERMINISTIC_ATTESTATION_CHECK");
  assert.equal(verification.location,original.sources.find(s=>s.id===verification.id).location);
  const evidence=verification.evidence;
  const provenance=readFileSync(evidence.provenance,"utf8");
  const compositionRecord=readFileSync(evidence.composition,"utf8");
  assert.ok(provenance.includes(entry.id));
  assert.ok(compositionRecord.includes(entry.id));
  for(const path of [verification.location,evidence.provenance,evidence.composition])git("cat-file","-e",`HEAD:${path}`);
  assert.deepEqual(evidence.runs,entry.id==="K007"?[47396315130,47398568893]:[47396315130]);
  assert.ok(evidence.runs.every(run=>compositionRecord.includes(String(run))||run===47398568893));
  if(["K003","K005"].includes(entry.id)){
   const phase=evidence.phase0;
   assert.equal(phase.version,"v0.1 reconstituted");
   const ref=`${phase.commit}:${phase.path}`;
   assert.equal(git("rev-parse",ref),phase.blob);
   assert.ok(git("show",ref).includes(entry.id==="K005"?"5 → [ADAPTABILITY, EXPRESSION]":"3 → [EXPRESSION, LEARNING]"));
  }else assert.equal(evidence.phase0,undefined);
 }
 const evidence=entry.source_verification.map(record=>record.evidence);
 return {...ref,changes:Object.fromEntries(fields.map(field=>[field,{before:original[field],after:entry[field],
  evidence:field==="composition_status"?evidence.map(item=>({path:item.composition,runs:item.runs})):
  evidence.map(item=>({path:item.provenance,phase0:item.phase0}))}]))};
});
writeFileSync("ci/first-slot-attestation-verification.json",JSON.stringify({
 verifier:"GitHub Actions knowledge validation",
 verification:"Deterministic field diff and evidence link check. No independent review was rerun.",
 independent_verdict:"CONDITIONAL",
 founder_publication_approval:"PENDING",
 reviewed_commit:completed.reviewed_commit,
 checked_commit:git("rev-parse","HEAD"),
 records,
},null,2)+"\n");
console.log("Verified 13 attestation-only diffs and wrote original/final hashes and evidence links.");
