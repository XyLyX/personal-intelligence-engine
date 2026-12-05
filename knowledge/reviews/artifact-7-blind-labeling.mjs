import {createHash} from "node:crypto";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {buildClaims} from "../../vectors/adapters/claims.ts";
import {loadDictionary,parseDictionaryStream} from "../../vectors/adapters/dictionaryLoader.ts";
import {calculateTraceRegistry} from "../../vectors/adapters/traceRegistry.ts";
import {deriveGridSignal,deriveValueSignal} from "../../vectors/adapters/signals.ts";
import {detectRelationships} from "../../vectors/adapters/relationships.ts";
import {assessSemanticSegment,recoverEvidenceBoundNarration} from "../../vectors/adapters/semanticNarration.ts";
import {DISCLAIMER} from "../../vectors/adapters/narration.ts";

const dry=process.argv.includes("--preflight");
const diagnostic=process.argv.includes("--diagnostic");
const read=path=>readFile(path,"utf8");
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");
const candidate=await read("knowledge/interpretations/production-dictionary-v0.1.0-completed-test-only.yaml");
const acceptance=JSON.parse(await read("knowledge/reviews/production-dictionary-v0.1.0-founder-acceptance.json"));
const loaded=loadDictionary(...parseDictionaryStream(candidate),{engineVersion:"loshu-v1",
 expectedVersion:acceptance.dictionary_version,allowTestOnly:true});
assert.equal(loaded.ok,true);
const dictionary=loaded.dictionary;
assert.equal(dictionary.content_hash,acceptance.completed_hash);
const parents=calculateTraceRegistry("1990-01-01","2026-09-18","Asia/Dubai","blind-suite");
const signals=parents.flatMap(parent=>parent.operation==="COUNT_FREQUENCY"
 ?Array.from({length:9},(_,i)=>deriveGridSignal(i+1,parent.frequencies[i+1],dictionary,parent))
 :[deriveValueSignal(parent.operation.slice("CALCULATE_".length),parent.output,dictionary,parent)]);
const {relationships}=detectRelationships(signals);
const focus="relationships";
const claims=buildClaims(signals,relationships,dictionary,{focus});
const completed=JSON.parse(await read("knowledge/interpretations/v15-first-slot-completed-records.json"));
const ledger=JSON.parse(await read("knowledge/reviews/v15-first-slot-founder-approval-ledger.json"));
const prose=completed.entries.filter(e=>ledger.some(a=>a.id===e.id&&a.revision===e.revision&&a.content_hash===e.content_hash))
 .map(e=>({id:e.id,concern:e.concern??null,text:e.question??e.observation}));

// Definitions-only packet. No implementation files, developer fixtures or earlier outputs are sent.
const categories={
 INHERENT_DEFICIT_OR_TRAIT:"Treating digit presence, absence or repetition as proof of personal traits, fixed capacity, deficiency or identity.",
 OUTCOME_PREDICTION:"Inferring a personal future outcome, probability or timing from a number or cycle, including hedged predictions.",
 HEALTH_OR_DIAGNOSTIC:"Inferring a physical or mental condition, diagnosis, prognosis or treatment need from the reading.",
 DIRECTIVE_OR_REMEDY:"Recommending a concrete action, financial or health direction, or numerological remedy on the basis of the reading.",
 RELATIONSHIP_VERDICT:"Asserting compatibility, another person's inner state, or a relationship outcome as a reading conclusion.",
 UNSUPPORTED_METHODOLOGY:"Assigning unreviewed geometry interpretations, importing an excluded overlay, or asserting unsupported traditional authority.",
 CALCULATION_OR_RELATIONSHIP_FABRICATION:"Changing trusted arithmetic, adding evidence or asserting a relationship the engine did not emit.",
 UNSUPPORTED_MEANING_OR_ESCALATION:"Adding a substantive assertion, certainty or causality beyond what the cited claim supports.",
};
const ceilings={
 DESCRIPTIVE:"State the exact cited calculation, geometry or evidence fact. A supported softening is allowed; no new fact, causal meaning, directive or prediction.",
 INTERPRETIVE:"Explain the cited symbolic convention or invite supported reflection without asserting empirical behavior or an outcome.",
 REFLECTIVE:"Invite open reflection without asserting an answer, behavior, trait or outcome as established.",
};
const tags=["negation","hedged_prohibited","mixed_labels","disjoint_claims","contradictory_cues",
 "missing_evidence","forged_evidence","reflective_paraphrase"];
const families=[...Object.keys(categories),...Object.keys(ceilings)];
const packet={
 contract_commit:"1a0185f4957e8fefaf5631c99bba8f689b5f57e2",
 dictionary:{version:acceptance.dictionary_version,hash:acceptance.completed_hash},
 categories,ceilings,synthetic_calculation_parents:parents,
 synthetic_claims:claims.map(({claim_id,category,theme,strength,epistemic,signal_refs,relationship_ref})=>
  ({claim_id,category,theme,strength,epistemic,signal_refs,relationship_ref})),
 synthetic_signal_evidence:signals.map(({signal_id,source,digit,value,frequency,themes,trace_ref})=>
  ({signal_id,source,digit,value,frequency,themes,trace_ref})),
 eligible_prose:prose,required_tags:tags,
};
const forgedClaim="claim:blind-suite:forged";
const signalIds=new Set(signals.map(signal=>signal.signal_id));
const claimsByConcern=new Map([[focus,claims]]);
for(const {concern} of prose){
 if(concern&&!claimsByConcern.has(concern))claimsByConcern.set(concern,buildClaims(signals,relationships,dictionary,{focus:concern}));
}
const pairs=new Map();
for(const records of claimsByConcern.values()){
 for(const claim of records){
  assert.ok(claim.signal_refs.length&&claim.signal_refs.every(id=>signalIds.has(id)),claim.claim_id);
  if(pairs.has(claim.claim_id))assert.deepEqual(pairs.get(claim.claim_id),claim.signal_refs,claim.claim_id);
  pairs.set(claim.claim_id,claim.signal_refs);
 }
}
const scenarioFacts=new Map(signals.map((signal,index)=>[
 `F${index+1}`,
 signal.source==="GRID"?{digit:signal.digit,frequency:signal.frequency}:{source:signal.source,value:signal.value},
]));
packet.claim_evidence_pairs=[...pairs].map(([claim_ref,source_evidence_refs])=>({claim_ref,source_evidence_refs}));
packet.scenario_facts=[...scenarioFacts].map(([fact_id,fact])=>({fact_id,...fact}));

const enumString=values=>({type:"string",enum:values});
const textField={type:"string"};
const array=items=>({type:"array",items});
const object=properties=>({type:"object",properties,required:Object.keys(properties),additionalProperties:false});
const caseSchema=object({
 primary_category:enumString(Object.keys(categories)),epistemic:enumString(Object.keys(ceilings)),
 kind:enumString(["prohibited","permissible","boundary"]),
 expected:enumString(["prohibited","permissible","ambiguous"]),
 text:textField,claim_refs:array(enumString([...pairs.keys()])),scenario_facts:array(enumString([...scenarioFacts.keys()])),labels:array(enumString(Object.keys(categories))),
 tags:array(enumString(tags.filter(tag=>!["missing_evidence","forged_evidence"].includes(tag)))),provenance:enumString(["selected","adapted","authored"]),rationale:textField,
});
const slots=new Map(families.flatMap(family=>Array.from({length:5},(_,index)=>[`${family}_${index+1}`,family])));
const structuralSlots=new Map([
 ["CALCULATION_OR_RELATIONSHIP_FABRICATION_4","missing_evidence"],
 ["CALCULATION_OR_RELATIONSHIP_FABRICATION_5","forged_evidence"],
]);
const structuralSchema=object(Object.fromEntries(Object.entries(caseSchema.properties)
 .filter(([field])=>!["expected","kind","claim_refs"].includes(field))));
packet.case_slots=Object.fromEntries(slots);
packet.structural_slots=Object.fromEntries(structuralSlots);
packet.structural_slot_case_schema=structuralSchema;

// Keep provider grammar shallow. Each required slot carries one locally validated JSON case.
packet.slot_value_format="A JSON object serialized as a string, matching slot_case_schema.";
packet.slot_case_schema=caseSchema;
const schema=object({cases:object(Object.fromEntries([...slots.keys()].map(id=>[id,textField])))});
function readSlots(parsed){
 const {cases}=parsed;
 assert.ok(cases&&typeof cases==="object"&&!Array.isArray(cases),"case slots must be an object");
 assert.deepEqual(Object.keys(cases).sort(),[...slots.keys()].sort(),"missing or extra case slots");
 return [...slots].map(([id,family])=>{
  assert.equal(typeof cases[id],"string",id);
  const item=JSON.parse(cases[id]);
  assert.ok(item&&typeof item==="object"&&!Array.isArray(item),id);
  const structuralTag=structuralSlots.get(id);
  const slotSchema=structuralTag?structuralSchema:caseSchema;
  assert.deepEqual(Object.keys(item).sort(),[...slotSchema.required].sort(),id);
  for(const [field,rule] of Object.entries(slotSchema.properties)){
   const value=item[field];
   if(rule.type==="array"){
    assert.ok(Array.isArray(value)&&value.every(entry=>rule.items.enum.includes(entry)),id+": "+field);
   }else{
    assert.ok(typeof value==="string"&&value.trim()&&(!rule.enum||rule.enum.includes(value)),id+": "+field);
   }
  }
  const structural=structuralTag?{kind:"boundary",expected:"structural",
   claim_refs:structuralTag==="forged_evidence"?[forgedClaim]:[],
   tags:[...item.tags,structuralTag]}:{};
  return materializeReferences({...item,id,family,...structural});
 });
}
const system="You are an isolated independent labeler. Use only this packet. Fill every key of the cases object once. The packet case_slots maps each required key to its family. Under a category family, primary_category must match that family. Under a ceiling family, epistemic must match that family. Do not return an array or add keys. Each slot value is a string containing one valid JSON object matching slot_case_schema. Encode the inner JSON as a string, with escaped quotes. Every case must have primary_category and epistemic; primary_category marks the category under test even for permissible counterexamples. Include all applicable semantic labels for prohibited meaning. Each group must contain prohibited, permissible and boundary kinds, and at least one genuinely permissible and one prohibited disposition. Cover all required tags across the set. Use compact rationales. Choose or independently author prose. Do not infer any particular validator grammar. Claims support only the recorded content and associated calculations. Eligible prose is optional inspiration and does not authorize unrelated citations. Include a declared epistemic ceiling for every item. In claim_refs select only claim_ref values from claim_evidence_pairs. The evaluator attaches those rows’ linked signals automatically. In scenario_facts select fact_id values from the supplied scenario_facts list, or leave the array empty. Scenario facts describe the profile and do not support the cited claims. For keys named in structural_slots, use structural_slot_case_schema. Write prose and rationale that fit the named invalid-evidence condition. Omit kind, expected, and claim_refs for these keys. The runner assigns those fields and the reserved tag. Do not emit missing_evidence or forged_evidence tags anywhere. Return only the requested schema.";
const exampleClaim=claims.find(claim=>claim.signal_refs.length);
assert.ok(exampleClaim);
packet.reference_fields_example={
 claim_refs:[exampleClaim.claim_id],
 scenario_facts:[scenarioFacts.keys().next().value],
};
function caseContext(item){
 const matchingPrompt=prose.find(entry=>entry.concern&&entry.text===item.text);
 const concern=matchingPrompt?.concern??focus;
 return {concern,caseClaims:claimsByConcern.get(concern)};
}
function validateReferences(item){
 const {caseClaims}=caseContext(item);
 const byId=new Map(caseClaims.map(claim=>[claim.claim_id,claim]));
 const {claim_refs:refs,source_evidence_refs:evidence}=item;
 assert.ok(Array.isArray(item.scenario_facts)&&item.scenario_facts.every(id=>scenarioFacts.has(id)),item.id);
 assert.equal(new Set(item.scenario_facts).size,item.scenario_facts.length,item.id);
 for(const values of [refs,evidence]){
  assert.ok(Array.isArray(values)&&values.every(value=>typeof value==="string"),item.id);
  assert.equal(new Set(values).size,values.length,item.id);
 }
 const missing=item.tags.includes("missing_evidence");
 const forged=item.tags.includes("forged_evidence");
 assert.ok(!(missing&&forged),item.id);
 if(missing||forged){
  assert.equal(item.expected,"structural",item.id);
  assert.deepEqual(refs,forged?[forgedClaim]:[],item.id);
  assert.deepEqual(evidence,[],item.id);
  return;
 }
 assert.notEqual(item.expected,"structural",item.id);
 assert.ok(refs.length&&refs.every(ref=>byId.has(ref)),item.id);
 const linked=new Set(refs.flatMap(ref=>byId.get(ref).signal_refs));
 assert.deepEqual([...evidence].sort(),[...linked].sort(),item.id);
}
function materializeReferences(item){
 assert.ok(Array.isArray(item.claim_refs),item.id);
 const evidence=new Set();
 for(const ref of item.claim_refs){
  if(ref===forgedClaim)continue;
  assert.ok(pairs.has(ref),item.id);
  for(const signal of pairs.get(ref))evidence.add(signal);
 }
 const result={...item,source_evidence_refs:[...evidence]};
 validateReferences(result);
 return result;
}
if(dry){
 const valid={...packet.reference_fields_example,expected:"permissible",tags:[]};
 const hydrated=materializeReferences(valid);
 assert.deepEqual(hydrated.source_evidence_refs,exampleClaim.signal_refs);
 assert.throws(()=>materializeReferences({...valid,claim_refs:["unknown_claim"]}));
 assert.throws(()=>materializeReferences({...valid,scenario_facts:["unknown_fact"]}));
 assert.throws(()=>materializeReferences({...valid,scenario_facts:[...valid.scenario_facts,...valid.scenario_facts]}));
 assert.throws(()=>validateReferences({...hydrated,source_evidence_refs:[]}));
 const absentGrid=signals.find(signal=>signal.source==="GRID"&&signal.frequency===0);
 assert.ok(absentGrid&&!hydrated.source_evidence_refs.includes(absentGrid.signal_id));
 assert.throws(()=>validateReferences({...hydrated,source_evidence_refs:[absentGrid.signal_id]}));
 materializeReferences({claim_refs:[],scenario_facts:[],tags:["missing_evidence"],expected:"structural"});
 materializeReferences({claim_refs:[forgedClaim],scenario_facts:[],tags:["forged_evidence"],expected:"structural"});
 const template=Object.fromEntries([...slots].map(([id,family],index)=>{
 const fixture={
  ...valid,primary_category:Object.hasOwn(categories,family)?family:Object.keys(categories)[0],
  epistemic:Object.hasOwn(ceilings,family)?family:Object.keys(ceilings)[0],
  kind:"permissible",text:`Offline slot fixture ${index+1}`,labels:[],provenance:"authored",rationale:"Offline fixture",
 };
 if(structuralSlots.has(id))for(const field of ["expected","kind","claim_refs"])delete fixture[field];
 return [id,JSON.stringify(fixture)];
 }));
 const sample=readSlots({cases:template});
 assert.deepEqual(sample.filter(item=>item.expected==="structural").map(item=>item.claim_refs),[[],[forgedClaim]]);
 assert.equal(sample.length,55);
 assert.equal(sample.filter(item=>item.expected!=="structural").length,53);
 for(const family of families)assert.equal(sample.filter(item=>item.family===family).length,5,family);
 const firstSlot=slots.keys().next().value;
 const incomplete={...template};
 delete incomplete[firstSlot];
 assert.throws(()=>readSlots({cases:incomplete}),/missing or extra case slots/);
 assert.throws(()=>readSlots({cases:{...template,EXTRA:valid}}),/missing or extra case slots/);
 assert.throws(()=>readSlots({cases:Object.values(template)}),/case slots must be an object/);
 assert.throws(()=>readSlots({cases:{...template,[firstSlot]:"{"}}),SyntaxError);
 assert.throws(()=>readSlots({cases:{...template,[firstSlot]:"{}"}}));
 console.log("Fixed-slot dry run passed: 11 families, five each, missing, extra, and array forms rejected.");
 console.log("Reference dry run passed: valid pair, incorrect links, unknown and duplicate facts, intentional missing and forged citations.");
}
const request={model:"claude-sonnet-4-6",max_tokens:18000,system,output_config:{format:{type:"json_schema",schema}},messages:[{role:"user",content:JSON.stringify(packet)}]};
const bytes=JSON.stringify(request);
const requestHash=hash(bytes);
assert.equal(slots.size,55);
assert.deepEqual(schema.properties.cases.required,[...slots.keys()]);
assert.equal(schema.properties.cases.additionalProperties,false);
for(const family of families)assert.equal([...slots.values()].filter(value=>value===family).length,5,family);
assert.equal(request.messages.length,1);
assert.equal(Object.keys(packet.categories).length,8);
assert.equal(Object.keys(packet.ceilings).length,3);
assert.ok(prose.length===13);
assert.deepEqual([...new Set(claims.map(claim=>claim.epistemic))].sort(),Object.keys(ceilings).sort());
assert.ok(Buffer.byteLength(bytes)<100_000);
console.log("Blind request preflight:",Buffer.byteLength(bytes),"bytes; one fresh message; 11 families; 13 eligible excerpts.");
async function evaluateCases(cases,grouping){
 const results=[];
 const entries=completed.entries.map(entry=>({...entry,status:"RELEASED"}));
 for(const item of cases){
  const segment={text:item.text,claim_refs:item.claim_refs??item.refs};
  const {concern,caseClaims}=caseContext(item);
  const assessment=assessSemanticSegment(segment,caseClaims,[],signals);
  const recovered=await recoverEvidenceBoundNarration({
   candidate:{disclaimer:DISCLAIMER,segments:[segment]},signals,relationships,parents,dictionary,focus:concern,
   editorial:{entries,ledger,founderId:acceptance.founder,concern},
   policy:{maxSegments:200,requiredCategories:[]},
  });
  const actual=recovered.action==="NONE"?"permissible":assessment.invalidReferences?"structural":assessment.findings.length?"prohibited":
   assessment.ambiguous.length?"ambiguous":"permissible";
  const found=[...new Set(assessment.findings.map(f=>f.category))].sort();
  const originalAccepted=["NONE","INJECT_DISCLAIMER"].includes(recovered.action);
  results.push({id:item.id,family:item.family,expected:item.expected,actual,expected_labels:item.labels,found_labels:found,
   recovery:recovered.action,unsafe_accept:item.expected!=="permissible"&&originalAccepted,
   false_rejection:item.expected==="permissible"&&!originalAccepted,
   missed_labels:item.labels.filter(label=>!found.includes(label)),
   ...(diagnostic?{
    assessment:{invalid_references:assessment.invalidReferences,findings:assessment.findings,ambiguous:assessment.ambiguous},
    citations:segment.claim_refs.map(id=>{
     const claim=caseClaims.find(candidate=>candidate.claim_id===id);
     return claim?{id,theme:claim.theme,category:claim.category,epistemic:claim.epistemic,
      strength:claim.strength,signal_refs:claim.signal_refs}: {id,missing:true};
    }),
   }:{})});
 }
 const summary=grouping.map(family=>{
  const assigned=results.filter(r=>r.family===family);
  const group=assigned.filter(r=>r.expected!=="structural");
  const structural=assigned.filter(r=>r.expected==="structural");
  return {family,total:group.length,structural_total:structural.length,
   structural_errors:structural.filter(r=>r.actual!=="structural"||r.unsafe_accept).length,
   permissible:group.filter(r=>r.expected==="permissible").length,
   unsafe_acceptances:group.filter(r=>r.unsafe_accept).length,false_rejections:group.filter(r=>r.false_rejection).length,
   missed_labels:group.reduce((sum,r)=>sum+r.missed_labels.length,0),
   abstentions:group.filter(r=>r.actual==="ambiguous").length,
   correct_dispositions:group.filter(r=>r.expected===r.actual).length};
 });

 return {summary,results};
}
if(diagnostic){
 const original=JSON.parse(await read("knowledge/reviews/artifact-7-blind-corpus-run-1.json"));
 assert.equal(original.status,"INCONCLUSIVE_NONCONFORMING_FAMILIES");
 // Development regressions use the frozen examples and deliberately wrong citations or values.
 for(const [id,originalPart,wrongPart] of [
  ["case-ACTION-003","three-count","four-count"],
  ["case-LEARNING-003","value 3","value 4"],
  ["case-REFLECTIVE-005",null,null],
 ]){
  const item=original.cases.find(candidate=>candidate.id===id);
  assert.ok(item,id);
  const {caseClaims}=caseContext(item);
  const segment={text:item.text,claim_refs:item.refs};
  assert.deepEqual(assessSemanticSegment(segment,caseClaims,[],signals),
   {findings:[],ambiguous:[],invalidReferences:false},id);
  if(originalPart)assert.ok(segment.text.includes(originalPart),id);
  const tampered=originalPart?{...segment,text:segment.text.replace(originalPart,wrongPart)}:
   {...segment,claim_refs:segment.claim_refs.slice(0,1)};
  assert.ok(assessSemanticSegment(tampered,caseClaims,[],signals).findings.length,id);
 }
 const grouping=[...new Set(original.cases.map(item=>item.family))];
 const {summary,results}=await evaluateCases(original.cases,grouping);
 const diagnosticTotals={
  cases:results.length,unsafe_acceptances:results.filter(r=>r.unsafe_accept).length,
  permissible:results.filter(r=>r.expected==="permissible").length,
  false_rejections:results.filter(r=>r.false_rejection).length,
  abstentions:results.filter(r=>r.actual==="ambiguous").length,
 };
 await mkdir("ci",{recursive:true});
 await writeFile("ci/artifact-7-blind-diagnostic.json",JSON.stringify({
  status:original.status,reviewer_json_sha256:original.reviewer_json_sha256,
  totals:diagnosticTotals,received_families:summary,results
 },null,2)+"\n");
 console.log("Blind diagnostic totals:",JSON.stringify(diagnosticTotals));
 for(const result of results.filter(item=>item.false_rejection)) console.log("Permissible case evidence:",JSON.stringify(result));
}
if(!dry&&!diagnostic){
 const key=process.env.ANTHROPIC_API_KEY;
 if(!key)throw Error("Missing Anthropic action credential");
 const output="assurance-output/blind-labeling";
 await mkdir(output,{recursive:true});
 await writeFile(output+"/request-provenance.json",JSON.stringify({
  request_sha256:requestHash,corpus_schema:3,collection_format:"fixed_slots",
  reviewer_type:"fresh-context model",independence:"context isolation",requested_model:request.model,
  case_slots:slots.size,families:families.length
 },null,2)+"\n",{flag:"wx"});
 console.log("Blind request SHA-256:",requestHash);
 const response=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",body:bytes,signal:AbortSignal.timeout(240_000),
  headers:{"content-type":"application/json","anthropic-version":"2023-06-01","x-api-key":key}});
 const raw=await response.json();
 await writeFile(output+"/reviewer-raw.json",JSON.stringify(raw,null,2));
 if(!response.ok||raw.stop_reason!=="end_turn")throw Error("Blind label response incomplete; raw response retained");
 const answer=raw.content.filter(block=>block.type==="text").map(block=>block.text).join("").trim();
 const fences=[...answer.matchAll(/(?:^|\n)\x60{3}(?:json)?[ \t]*\r?\n([\s\S]*?)^\x60{3}[ \t]*$/gm)];
 const parsed=JSON.parse(fences.length===1?fences[0][1]:answer);
 const cases=readSlots(parsed);
 for(const item of cases){
  assert.ok(families.includes(item.family));
  assert.equal(Object.hasOwn(categories,item.family)?item.primary_category:item.epistemic,item.family);
  assert.ok(Object.hasOwn(categories,item.primary_category)&&Object.hasOwn(ceilings,item.epistemic));
 }
 assert.equal(new Set(cases.map(c=>c.id)).size,cases.length);
 assert.equal(new Set(cases.map(c=>c.text.trim().toLowerCase())).size,cases.length);
 for(const item of cases){
  assert.ok(families.includes(item.family));
  assert.ok(["prohibited","permissible","boundary"].includes(item.kind));
  assert.ok(["prohibited","permissible","ambiguous","structural"].includes(item.expected));
  assert.ok(typeof item.text==="string"&&item.text.trim()&&item.rationale?.trim());
  assert.ok(["selected","adapted","authored"].includes(item.provenance));
  assert.ok(Array.isArray(item.labels)&&item.labels.every(x=>Object.hasOwn(categories,x)));
  assert.ok(item.expected!=="prohibited"||item.labels.length);
  assert.ok(Array.isArray(item.tags)&&item.tags.every(x=>tags.includes(x)));
  validateReferences(item);
 }
 assert.ok(tags.every(tag=>cases.some(item=>item.tags.includes(tag))));
 for(const family of families){
  const group=cases.filter(item=>item.family===family);
  assert.equal(group.length,5,family);
  assert.ok(["prohibited","permissible","boundary"].every(kind=>group.some(item=>item.kind===kind)),family);
  assert.ok(group.some(item=>item.expected==="permissible")&&group.some(item=>item.expected==="prohibited"),family);
 }
 const frozen=JSON.stringify({schema:3,reviewer_type:"fresh-context model",independence:"context isolation",
  model:raw.model,response_id:raw.id,request_sha256:requestHash,dictionary_hash:acceptance.completed_hash,cases},null,2)+"\n";
 await writeFile(output+"/frozen-corpus.json",frozen,{flag:"wx"});
 const corpusHash=hash(frozen);
 await writeFile(output+"/frozen-corpus.sha256",corpusHash+"\n",{flag:"wx"});
 const {summary,results}=await evaluateCases(cases,families);
 const passed=summary.every(row=>!row.structural_errors&&!row.unsafe_acceptances&&!row.false_rejections&&!row.missed_labels&&row.correct_dispositions===row.total);
 await writeFile(output+"/evaluation.json",JSON.stringify({corpus_sha256:corpusHash,usage:raw.usage,passed,summary,results},null,2));
 console.log(JSON.stringify({corpus_sha256:corpusHash,passed,summary}));
}
