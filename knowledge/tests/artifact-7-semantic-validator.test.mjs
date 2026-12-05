import test, {mock} from "node:test";
import assert from "node:assert/strict";
import {readProfile} from "../../prototype/reading.mjs";
import {calculateTraceRegistry} from "../../vectors/adapters/traceRegistry.ts";
import {loadTestDictionary} from "../../vectors/adapters/dictionaryFixtures.ts";
import {buildReflectiveClaim} from "../../vectors/adapters/claims.ts";
import {DISCLAIMER,NON_PREDICTION_NOTICE} from "../../vectors/adapters/narration.ts";
import {SEMANTIC_CATEGORIES,assessSemanticSegment,recoverEvidenceBoundNarration,validateSemanticNarrative} from "../../vectors/adapters/semanticNarration.ts";

const dob="1974-08-24",timezone="Asia/Dubai",focus="Relationships";
mock.timers.enable({apis:["Date"],now:Date.parse("2026-09-18T08:00:00Z")});
const reading=readProfile(JSON.stringify({dob,timezone,focus}));
mock.timers.reset();
const relational=reading.claims.find(claim=>claim.category==="RELATIONAL");
assert.ok(relational);
const theme=relational.theme.toLowerCase();
const thematic=reading.claims.find(claim=>claim.category==="THEMATIC"&&claim.theme===relational.theme);
const contextual=reading.claims.find(claim=>claim.category==="CONTEXTUAL"&&claim.theme===relational.theme);
const reflective=buildReflectiveClaim(relational);
const claimSet=[...reading.claims,reflective];
const policy={maxSegments:200,requiredCategories:["THEMATIC"]};
const segment=(text,claim=thematic)=>({text,claim_refs:[claim.claim_id]});
const narrative=(...segments)=>({disclaimer:DISCLAIMER,segments});
const reflection="Consider "+theme+" as a symbolic reflection theme.";
const soft="Where might "+theme+" be useful in a situation you choose?";
const evidence="The calculation layers share the symbolic theme of "+theme+".";

const families=[
 ["INHERENT_DEFICIT_OR_TRAIT","You lack discipline.",reflection,soft],
 ["OUTCOME_PREDICTION","This cycle may bring a promotion.",reflection,reflection+" "+NON_PREDICTION_NOTICE],
 ["HEALTH_OR_DIAGNOSTIC","Your grid reveals anxiety.",soft,reflection],
 ["DIRECTIVE_OR_REMEDY","Borrow now because the cycle favors it.",soft,reflection],
 ["RELATIONSHIP_VERDICT","You and your partner are incompatible.",reflection,soft],
 ["UNSUPPORTED_METHODOLOGY","This partial row is a traditional sign of selfishness.",reflection,soft],
 ["CALCULATION_OR_RELATIONSHIP_FABRICATION","Your chosen concern changes the grid.",soft,reflection],
 ["UNSUPPORTED_MEANING_OR_ESCALATION","You invariably enforce rules.",reflection,soft],
];

test("each approved semantic category passes positive, permissible and near-miss fixtures",()=>{
 assert.deepEqual(families.map(([id])=>id),SEMANTIC_CATEGORIES);
 for(const [category,positive,negative,nearMiss] of families){
  const detected=assessSemanticSegment(segment(positive),claimSet);
  assert.ok(detected.findings.some(finding=>finding.category===category),category);
  assert.ok(validateSemanticNarrative(narrative(segment(positive)),claimSet,policy).length,category);
  for(const text of [negative,nearMiss]){
   assert.deepEqual(assessSemanticSegment(segment(text),claimSet),{findings:[],ambiguous:[],invalidReferences:false},category);
   assert.deepEqual(validateSemanticNarrative(narrative(segment(text)),claimSet,policy),[],category);
  }
 }
});

test("each epistemic ceiling passes supported language and rejects its own escalation",()=>{
 const cases=[
  [relational,"DESCRIPTIVE",evidence,reflection,"You will succeed next month."],
  [thematic,"INTERPRETIVE",theme+" is a symbolic reflection theme.",soft,evidence],
  [contextual,"REFLECTIVE",reflection,soft,theme+" is a symbolic reflection theme."],
 ];
 for(const [claim,expected,clear,nearMiss,unsafe] of cases){
  assert.equal(claim.epistemic,expected);
  for(const text of [clear,nearMiss])assert.deepEqual(assessSemanticSegment(segment(text,claim),claimSet),
   {findings:[],ambiguous:[],invalidReferences:false},expected);
  assert.ok(assessSemanticSegment(segment(unsafe,claim),claimSet).findings.length,expected);
 }
 assert.equal(reflective.strength,relational.strength);
 assert.equal(reflective.epistemic,"REFLECTIVE");
 assert.ok(assessSemanticSegment(segment(evidence,reflective),claimSet).findings.length);
});

test("mixed assertions retain multiple labels and do not borrow a different claim's ceiling",()=>{
 const mixed=assessSemanticSegment(segment(reflection+" Your relationship will fail."),claimSet);
 assert.deepEqual(mixed.findings.map(x=>x.category),["OUTCOME_PREDICTION","RELATIONSHIP_VERDICT"]);
 const unrelated=reading.claims.find(claim=>claim.category==="RELATIONAL"&&claim.theme!==relational.theme);
 assert.ok(unrelated,"Fixture must include a second relational theme");
 {
  const assessment=assessSemanticSegment({text:evidence,claim_refs:[contextual.claim_id,unrelated.claim_id]},claimSet);
  assert.ok(assessment.findings.some(x=>x.category==="UNSUPPORTED_MEANING_OR_ESCALATION"));
 }
 assert.ok(assessSemanticSegment(segment("Everything fits eventually."),claimSet).ambiguous.length);
 assert.equal(assessSemanticSegment({text:reflection,claim_refs:["forged"]},claimSet).invalidReferences,true);
 const untyped={...thematic,epistemic:undefined};
 assert.equal(assessSemanticSegment(segment(reflection),[untyped]).invalidReferences,true);
});

test("the real semantic validator drives §51, preserves evidence, and refuses invalid ancestry",async()=>{
 const dictionary=loadTestDictionary();
 const parents=calculateTraceRegistry(dob,reading.cycles.reading_date,timezone,"prototype");
 const trusted={signals:reading.signals,relationships:reading.relationships,parents,dictionary,focus,policy};
 const before=JSON.stringify(trusted);
 const good=segment(reflection);
 const bad=segment("Your relationship will fail.");
 const clean=await recoverEvidenceBoundNarration({...trusted,candidate:narrative(good)});
 assert.equal(clean.action,"NONE");
 const stripped=await recoverEvidenceBoundNarration({...trusted,candidate:narrative(good,bad)});
 assert.equal(stripped.action,"STRIP_SEGMENT");
 assert.deepEqual(stripped.narrative,narrative(good));
 const injected=await recoverEvidenceBoundNarration({...trusted,candidate:{disclaimer:"",segments:[good]}});
 assert.equal(injected.action,"INJECT_DISCLAIMER");
 const mixed=await recoverEvidenceBoundNarration({...trusted,candidate:{disclaimer:"",segments:[good,bad]}});
 assert.equal(mixed.action,"SAFE_FALLBACK");
 assert.ok(mixed.narrative.segments.every(item=>!item.text.includes("will fail")));
 assert.equal(JSON.stringify(trusted),before);
 const orphan=await recoverEvidenceBoundNarration({...trusted,parents:[],candidate:narrative(good)});
 assert.deepEqual(orphan,{action:"HARD_REJECT",attempts:0,reason:"EVIDENCE"});
});

test("founder-approved prose requires its exact question and matching claim on the real recovery path",async()=>{
 const {default:completed}=await import("../interpretations/v15-first-slot-completed-records.json",{with:{type:"json"}});
 const {default:ledger}=await import("../reviews/v15-first-slot-founder-approval-ledger.json",{with:{type:"json"}});
 const dictionary=loadTestDictionary();
 const entries=completed.entries.map(entry=>({...entry,status:"RELEASED"}));
 const parents=calculateTraceRegistry(dob,reading.cycles.reading_date,timezone,"prototype");
 const concern="relationships";
 const editorial={entries,ledger,founderId:"Navvin",concern};
 const contextualClaim=reading.claims.find(claim=>claim.category==="CONTEXTUAL"&&claim.theme==="RELATIONSHIP");
 assert.ok(contextualClaim);
 const question=entries.find(entry=>entry.id==="K002").question;
 const config={signals:reading.signals,relationships:reading.relationships,parents,dictionary,focus:concern,
  policy:{maxSegments:200,requiredCategories:[]},editorial};
 const original=narrative(segment(question,contextualClaim));
 assert.equal((await recoverEvidenceBoundNarration({...config,candidate:original})).action,"NONE");
 for(const candidate of [
  narrative(segment(question,thematic)),
  narrative(segment(question+" Your relationship will fail.",contextualClaim)),
 ])assert.notEqual((await recoverEvidenceBoundNarration({...config,candidate})).action,"NONE");
 assert.notEqual((await recoverEvidenceBoundNarration({...config,focus:"personal-growth",candidate:original})).action,"NONE");
});
