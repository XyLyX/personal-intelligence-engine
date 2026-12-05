import test from "node:test";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFileSync,mkdirSync,writeFileSync} from "node:fs";
import {loadDictionary,parseDictionaryStream,semanticHash} from "../../vectors/adapters/dictionaryLoader.ts";

const git=(...args)=>execFileSync("git",args,{encoding:"utf8"}).trim();
const pin="2458d686b0d181530d65d9c06d5c76cfa3a14abf";
const reviewedCommit="c60db4fd192a24e74750d94366874a97101cee50";
const candidatePath="knowledge/interpretations/production-dictionary-v0.1.0-candidate.yaml";
const fixturePath="vectors/fixtures/dictionary/D01.yaml";
const phasePath="docs/methodology/interpretation-dictionary-loader-spec-v0.1-reconstituted.md";
const recordPath="knowledge/reviews/production-dictionary-v0.1.0-condition-satisfaction.md";

test("dictionary completion preserves every substantive mapping and verifies nine pinned sources",()=>{
 const original=parseDictionaryStream(git("show",reviewedCommit+":"+candidatePath));
 const finished=parseDictionaryStream(readFileSync("knowledge/interpretations/production-dictionary-v0.1.0-completed-test-only.yaml","utf8"));
 const [oldManifest,oldMappings,oldRegistry]=original;
 const [manifest,mappings,registry]=finished;
 const [,,fixtureRegistry]=parseDictionaryStream(git("show",pin+":"+fixturePath));
 const fixtureMappings=parseDictionaryStream(git("show",pin+":"+fixturePath))[1];
 const phase=git("show",pin+":"+phasePath);
 const record=readFileSync(recordPath,"utf8");
 const review=JSON.parse(readFileSync("knowledge/reviews/production-dictionary-v0.1.0-independent-verdict.json","utf8"));
 assert.equal(review.verdict.dictionary_hash,oldManifest.content_hash);
 assert.equal(review.commit,reviewedCommit);
 assert.equal(review.verdict.verdict,"CONDITIONAL");
 assert.equal(semanticHash(oldMappings,oldRegistry),oldManifest.content_hash);
 assert.equal(semanticHash(mappings,registry),manifest.content_hash);
 assert.notEqual(manifest.content_hash,oldManifest.content_hash);
 assert.deepEqual(manifest,{...oldManifest,content_hash:manifest.content_hash});
 assert.equal(manifest.release_status,"TEST_ONLY");
 assert.deepEqual(mappings,oldMappings);
 assert.equal(mappings.numbers.length,9);
 assert.equal(registry.sources.length,9);
 assert.deepEqual(registry,{sources:oldRegistry.sources.map(source=>{
  assert.equal(source.provenance_reviewed,false);
  return {...source,provenance_reviewed:true};
 })});
 const sources=mappings.numbers.map(mapping=>{
  const digit=mapping.number;
  const id="LOSHUTALK-CONVENTION-"+digit;
  assert.deepEqual(mapping.source_refs,[id]);
  const source=registry.sources.find(s=>s.source_id===id);
  const pinnedMapping=fixtureMappings.numbers.find(n=>n.number===digit);
  assert.deepEqual(mapping.themes,pinnedMapping.themes);
  assert.deepEqual(source.methodology_scope,[mapping.methodology_scope]);
  assert.deepEqual(pinnedMapping.source_refs,["INTERNAL-ARTIFACT-1R"]);
  assert.equal(fixtureRegistry.sources.length,1);
  assert.equal(fixtureRegistry.sources[0].source_id,"INTERNAL-ARTIFACT-1R");
  assert.equal(fixtureRegistry.sources[0].locator,"docs/spec-changelog.md");
  git("cat-file","-e",pin+":"+fixtureRegistry.sources[0].locator);
  const phaseBacked=digit===3||digit===5;
  const path=phaseBacked?phasePath:fixturePath;
  assert.equal(source.locator,pin+":"+path+" (digit "+digit+")");
  if(phaseBacked){
   assert.ok(phase.includes(digit+" → ["+mapping.themes.join(", ")+"]"));
   assert.match(record,/original full locked Artifact 6 contract is unavailable/);
   assert.ok(record.includes(id));
  }
  if(digit===6||digit===8){
   assert.doesNotMatch(JSON.stringify([mapping,source,pinnedMapping,fixtureRegistry]),/Johari|Phillips|Independence|K00[68]/i);
   assert.ok(record.includes(id));
  }
  return {id,digit,locator:source.locator,source_blob:git("rev-parse",pin+":"+path),
   changes:{"provenance_reviewed":{before:false,after:true}},evidence:recordPath};
 });
 const config={expectedVersion:manifest.dictionary_version,engineVersion:"loshu-v1"};
 assert.equal(loadDictionary(...finished,{...config,allowTestOnly:true}).ok,true);
 assert.equal(loadDictionary(...finished,config).ok,false);
 mkdirSync("ci",{recursive:true});
 writeFileSync("ci/dictionary-attestation-verification.json",JSON.stringify({
  verifier:"GitHub Actions knowledge validation",reviewed_commit:reviewedCommit,
  checked_commit:git("rev-parse","HEAD"),reviewed_hash:oldManifest.content_hash,completed_hash:manifest.content_hash,
  classification:"Attestation-only; no new independent review",independent_verdict:"CONDITIONAL",
  release_status:"TEST_ONLY",founder_acceptance:"PENDING",sources
 },null,2)+"\n");
});
