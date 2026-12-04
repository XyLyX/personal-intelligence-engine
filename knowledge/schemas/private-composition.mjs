import {applicable} from "./applicability.mjs";
// Private editorial experiment only; never import from a public reading endpoint.
const focusThemes={
 "Career and business":["STRUCTURE","ACTION","RESOURCE","ADAPTABILITY","EXPRESSION","VISION"],
 "Relationships":["RELATIONSHIP","HARMONY","RESPONSIBILITY","EXPRESSION","IDENTITY"],
 "Personal growth":["LEARNING","REFLECTION","IDENTITY","ADAPTABILITY","EXPRESSION"],
 "Family and harmony":["RESPONSIBILITY","RELATIONSHIP","HARMONY"],
 "Money and resources":["RESOURCE","STRUCTURE","RESPONSIBILITY"],
 "Life direction":["VISION","ACTION","ADAPTABILITY","REFLECTION"]
};
export function composeDrafts(reading,entries,concern){
 const themes=focusThemes[reading.focus];if(!themes||reading.status!=="TEST_ONLY")throw Error("Private focus required");
 const byId=new Map(entries.map(e=>[e.id,e]));
 const signals=reading.signals;
 const out=[],used=new Set();
 const add=(id,theme,refs,question)=>{
  if(!byId.has(id)||!themes.includes(theme)||used.has(theme)||!refs.length)return;
  const entry=byId.get(id);
  used.add(theme);out.push({id,revision:entry.revision,theme,signal_refs:refs,question,editorial_content:entry.editorial_content??null,private_only:true});
 };
 for(const e of entries.filter(e=>e.number&&e.concern===concern)){
  const ss=signals.filter(s=>(s.source==="GRID"&&s.frequency>0&&s.digit===e.number)||(["DRIVER","CONDUCTOR"].includes(s.source)&&s.value===e.number));
  const theme=themes.find(t=>ss.some(s=>s.themes.includes(t)));
  if(theme)add(e.id,theme,ss.filter(s=>s.themes.includes(theme)).map(s=>s.signal_id),e.editorial_content?.reflection_question??e.question);
 }
 const matches=applicable(reading);
 for(const m of matches.filter(m=>m.id==="K011")){
  const s=signals.find(s=>s.signal_id===m.signal_refs[0]);
  const t=themes.find(t=>s.themes.includes(t)&&!used.has(t));
  if(t)add(m.id,t,m.signal_refs,"Your grid contains "+s.frequency+" instances of "+s.digit+". Using "+t.toLowerCase()+" as a symbolic theme, what example from "+reading.focus.toLowerCase()+" would help you assess its relevance?");
 }
 for(const id of ["K012","K014","K015"])for(const m of matches.filter(m=>m.id===id)){
  if(!themes.includes(m.theme))continue;
  add(id,m.theme,m.signal_refs,"The calculation "+(id==="K012"?"core numbers":"layers")+" share the symbolic theme of "+m.theme.toLowerCase()+". What specific situation in "+reading.focus.toLowerCase()+" would help you explore it?");
 }
 return {status:"TEST_ONLY",notes:byId.has("K010")?["Grid presence or absence is not a measure of ability."]:[],reflections:out.slice(0,3),unavailable:out.length===0};
}
