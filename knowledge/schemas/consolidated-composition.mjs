import {contentHash} from "./catalogue.mjs";
import {detectRelationships} from "../../vectors/adapters/relationships.ts";
import {detectLines,lineGeometry} from "../../vectors/adapters/lines.ts";
import {applicable} from "./applicability.mjs";
const represented=s=>s.source!=="GRID"||s.frequency>0;
export function composeConsolidated(reading,catalogue,concern){
 if(reading.status!=="TEST_ONLY"||reading.methodology!=="loshu-v1"||catalogue.release_status!=="TEST_ONLY"||catalogue.entries.some(e=>e.status!=="DRAFT"))throw Error("Private catalogue only");
 const signals=reading.signals, core=signals.filter(s=>["DRIVER","CONDUCTOR"].includes(s.source)), grid=signals.filter(s=>s.source==="GRID");
 const foundation=signals.filter(s=>s.layer==="FOUNDATION"&&represented(s));
 const entries=catalogue.entries, interactions=[], reflections=[], used=new Set();
 const ref=e=>({entry_id:e.id,revision:e.revision,content_hash:contentHash(e),sources:e.sources??[],provenance_status:e.provenance_status});
 const add=(e,ss)=>{if(!e||!ss.length)return;const c=e.editorial_content;if(!c.reflection_question||used.has(c.reflection_question))return;used.add(c.reflection_question);reflections.push({...ref(e),signal_refs:ss.map(s=>s.signal_id),content:c,private_only:true});};
 for(const e of entries.filter(e=>e.kind==="CONTEXT"&&e.concern===concern)){
  const ss=foundation.filter(s=>(s.digit??s.value)===e.applicability.any_represented_grid_or_core);add(e,ss);
 }
 const observations=[];
 const scopedContent=e=>{
  const c=e.editorial_content;
  if(!c.practical_exercise?.concern||c.practical_exercise.concern===concern)return c;
  return {symbolic_association:c.symbolic_association,observation:c.observation,classification:c.classification,empirical_claim:false,contextual_relevance:null,interaction:null,reflection_question:null,practical_exercise:null};
 };
 for(const e of entries.filter(e=>["GRID","DRIVER","CONDUCTOR","PERSONAL_YEAR","PERSONAL_MONTH","PERSONAL_DAY"].includes(e.kind))){
  const a=e.applicability;
  const ss=signals.filter(s=>s.source===a.source&&(s.source==="GRID"?s.digit===a.digit&&(a.frequency.eq!==undefined?s.frequency===a.frequency.eq:s.frequency>=a.frequency.min):s.value===a.value));
  if(ss.length)observations.push({...ref(e),signal_refs:ss.map(s=>s.signal_id),content:scopedContent(e)});
 }
 const original=[];
 for(const e of entries.filter(e=>Number(e.id.slice(1))<=9)){
  const n=e.number??e.applicability?.number;
  const ss=foundation.filter(s=>(s.digit??s.value)===n);
  if(ss.length)original.push({...ref(e),signal_refs:ss.map(s=>s.signal_id),content:scopedContent(e),concern:e.concern??null});
 }
 for(const m of applicable(reading)){
  const e=entries.find(e=>e.id===m.id);
  if(!e)throw Error("Missing original catalogue entry");
  original.push({...ref(e),signal_refs:m.signal_refs,theme:m.theme,evidence_ref:m.evidence_ref,content:e.editorial_content});
 }
 const patterns=Object.entries(detectLines(reading.grid)).map(([line,state])=>{
  const e=entries.find(e=>e.kind==="LINE"&&e.applicability.line===line.replace("_","")&&e.applicability.state===state);
  const ss=grid.filter(s=>lineGeometry[line].includes(s.digit));
  if(!e||ss.length!==3)throw Error("Missing pattern evidence");
  return {...ref(e),line,state,signal_refs:ss.map(s=>s.signal_id),content:e.editorial_content,traditional_name:null,interpretation:null};
 });
 const pair=entries.find(e=>e.kind==="CORE_PAIR");
 if(core.length!==2||!pair)throw Error("Missing core evidence");
 const shared=core[0].themes.filter(t=>core[1].themes.includes(t));
 interactions.push({...ref(pair),rule:"IR02",shared_themes:shared,distinct_themes:core.map(s=>({source:s.source,themes:s.themes.filter(t=>!shared.includes(t))})),signal_refs:core.map(s=>s.signal_id),interpretation:"Shared or distinct foundation themes only; no conflict inferred."});
 for(const g of grid)for(const c of core){
  const themes=g.themes.filter(t=>c.themes.includes(t));if(!themes.length)continue;
  interactions.push({rule:represented(g)?"IR01":"IR03",themes,signal_refs:[g.signal_id,c.signal_id],interpretation:represented(g)?"Shared foundation theme, not cross-layer reinforcement.":"Absent digit and represented core association are separate; no compensation or alignment."});
 }
 for(const ev of detectRelationships(signals).evidence.filter(e=>e.display!=="NEUTRAL")){
  const e=entries.find(e=>e.kind==="RELATIONSHIP_EVIDENCE"&&e.applicability.display===ev.display);
  if(!e)throw Error("Missing relationship catalogue rule");
  interactions.push({...ref(e),rule:"IR04",theme:ev.theme,display:ev.display,evidence_ref:ev.evidence_id,qualifying_layers:ev.qualifying_layers,signal_refs:signals.filter(s=>represented(s)&&s.themes.includes(ev.theme)&&ev.qualifying_layers.includes(s.layer)).map(s=>s.signal_id)});
 }
 const worked=[];
 for(const ex of catalogue.interaction_rules.worked_examples){
  const w=ex.when;if(w.concern!==concern)continue;
  const ss=[];
  if(w.grid){const s=grid.find(s=>s.digit===w.grid.digit&&s.frequency===w.grid.frequency);if(!s)continue;ss.push(s);}
  if(w.driver!==undefined){const s=core.find(s=>s.source==="DRIVER"&&s.value===w.driver);if(!s)continue;ss.push(s);}
  if(w.conductor!==undefined){const s=core.find(s=>s.source==="CONDUCTOR"&&s.value===w.conductor);if(!s)continue;ss.push(s);}
  const matched=observations.filter(o=>o.signal_refs.some(id=>ss.some(s=>s.signal_id===id)));
  if(ss.length===1&&matched.some(o=>o.content.practical_exercise?.concern===concern))continue;
  worked.push({classification:"ORIGINAL_EDITORIAL_DRAFT",observation:ex.observation,question:ex.question,...(ex.guidance?{guidance:ex.guidance}:{}),signal_refs:ss.map(s=>s.signal_id),entry_refs:matched.map(o=>({entry_id:o.entry_id,revision:o.revision,content_hash:o.content_hash})),example_hash:contentHash(ex),provenance_status:"INCOMPLETE",private_only:true});
 }
 // Compose existing concern atoms for core pairs without bespoke guidance.
 const coreAtoms=core.map(s=>({signal:s,entry:entries.find(e=>e.kind==="CONTEXT"&&e.concern===concern&&e.applicability.any_represented_grid_or_core===s.value)}));
 const coreGuidance=coreAtoms.every(x=>x.entry)?{
  classification:"RULE_COMPOSED_EDITORIAL_DRAFT",private_only:true,
  shared_themes:shared,signal_refs:core.map(s=>s.signal_id),
  components:coreAtoms.map(({signal,entry})=>({...ref(entry),source:signal.source,signal_ref:signal.signal_id,question:entry.editorial_content.reflection_question,context:entry.editorial_content.contextual_relevance,balanced_lens:entry.editorial_content.balanced_lens,exercise:entry.editorial_content.practical_exercise})),
  synthesis_question:shared.length?"Where do these two perspectives address the same practical issue, and what concrete experience would help you assess their usefulness?":"Which of these two perspectives is more relevant to the situation you chose, and what would considering the other add?",
  exclusions:["No inferred conflict, compatibility, destiny or cross-layer reinforcement."],
  provenance_status:"INCOMPLETE"
 }:null;
 const cycleGuidance=[];
 const horizons={PERSONAL_YEAR:"year",PERSONAL_MONTH:"month",PERSONAL_DAY:"day"};
 for(const ev of detectRelationships(signals).evidence.filter(e=>e.display!=="NEUTRAL"&&e.qualifying_layers.includes("FOUNDATION"))){
  const fs=foundation.filter(s=>s.themes.includes(ev.theme));
  for(const cycle of signals.filter(s=>horizons[s.source]&&s.themes.includes(ev.theme))){
   const atom=entries.find(e=>e.kind==="CONTEXT"&&e.concern===concern&&fs.some(s=>(s.digit??s.value)===e.applicability.any_represented_grid_or_core)&&e.themes.includes(ev.theme));
   if(!atom)continue;
   const obs=observations.find(o=>o.signal_refs.includes(cycle.signal_id));
   if(!obs)continue;
   cycleGuidance.push({classification:"RULE_COMPOSED_EDITORIAL_DRAFT",theme:ev.theme,evidence_ref:ev.evidence_id,display:ev.display,qualifying_layers:ev.qualifying_layers,signal_refs:signals.filter(s=>represented(s)&&s.themes.includes(ev.theme)&&ev.qualifying_layers.includes(s.layer)).map(s=>s.signal_id),local_signal_refs:[...fs.map(s=>s.signal_id),cycle.signal_id],horizon:horizons[cycle.source],context_atom:ref(atom),cycle_atom:{entry_id:obs.entry_id,revision:obs.revision,content_hash:obs.content_hash},question:obs.content.reflection_question??atom.editorial_content.reflection_question,context:atom.editorial_content.contextual_relevance,temporal_context:obs.content.contextual_relevance,temporal_exercise:obs.content.practical_exercise,review_prompt:"Consider an actual example within your chosen "+horizons[cycle.source]+" review horizon; the cycle does not predict its occurrence.",private_only:true});
  }
 }
 const uniqueCycleGuidance=cycleGuidance.filter((g,i,a)=>a.findIndex(x=>x.theme===g.theme&&x.horizon===g.horizon&&x.question===g.question)===i);
 if(coreGuidance&&coreGuidance.components[0].question===coreGuidance.components[1].question){
  coreGuidance.components[0].signal_refs=coreGuidance.components.map(x=>x.signal_ref);
  coreGuidance.components[0].sources_roles=coreGuidance.components.map(x=>x.source);
  coreGuidance.components.splice(1,1);
 }
 const selected=[];
 const integrated=worked.filter(w=>w.guidance);
 const coveredSignals=new Set(integrated.flatMap(w=>w.signal_refs));
 for(const o of observations)if(o.content.practical_exercise&&o.signal_refs.every(id=>coveredSignals.has(id)))o.content={...o.content,practical_exercise:null,reflection_question:null,contextual_relevance:null,balanced_lens:null};
 const activeCore=worked.some(w=>core.every(s=>w.signal_refs.includes(s.signal_id)))?null:coreGuidance;
 const priorityQuestions=new Set([...worked.map(w=>w.question),...(activeCore?.components.map(x=>x.question)??[]),...observations.filter(o=>o.content.practical_exercise?.concern===concern).map(o=>o.content.reflection_question)]);
 const prioritySignals=new Set(worked.flatMap(w=>w.signal_refs));
 const rankedReflections=[...reflections].sort((a,b)=>{
  const score=x=>x.signal_refs.reduce((sum,id)=>sum+(core.some(s=>s.signal_id===id)?2:1),0);
  return score(b)-score(a)||a.entry_id.localeCompare(b.entry_id);
 });
 for(const item of rankedReflections){if(selected.length>=Math.max(0,3-worked.length))break;if(priorityQuestions.has(item.content.reflection_question)||item.signal_refs.some(id=>prioritySignals.has(id)))continue;const e=entries.find(e=>e.id===item.entry_id);if(selected.some(x=>x.themes.some(t=>e.themes.includes(t))))continue;selected.push({...item,themes:e.themes});if(selected.length>=Math.max(0,3-worked.length))break;}
 const emittedQuestions=new Set([...priorityQuestions,...selected.map(s=>s.content.reflection_question)]);
 const distinctCycles=[];
 for(const g of uniqueCycleGuidance){
  const existing=distinctCycles.find(x=>x.horizon===g.horizon&&x.question===g.question);
  if(existing){
   existing.related_evidence.push({theme:g.theme,evidence_ref:g.evidence_ref,signal_refs:g.signal_refs,context_atom:g.context_atom});
   continue;
  }
  if(emittedQuestions.has(g.question))continue;
  emittedQuestions.add(g.question);
  distinctCycles.push({...g,related_evidence:[{theme:g.theme,evidence_ref:g.evidence_ref,signal_refs:g.signal_refs,context_atom:g.context_atom}]});
 }
 return {status:"TEST_ONLY",private_only:true,concern,observations,original_applicable:original,patterns,interactions,worked_examples:worked,core_guidance:activeCore,cycle_guidance:distinctCycles,reflections:selected,unavailable:!selected.length&&!worked.length&&!activeCore&&!distinctCycles.length};
}
