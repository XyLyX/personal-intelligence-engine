import {detectRelationships} from "../../vectors/adapters/relationships.ts";
// Internal only: input must originate from validated readProfile, never a client payload.
export function applicable(reading){
 if(reading.methodology!=="loshu-v1"||reading.status!=="TEST_ONLY")throw Error("Expected private reading");
 const signals=reading.signals;
 const {evidence}=detectRelationships(signals);
 const out=[];
 const add=(id,ss,theme=null,evidence_ref=null)=>out.push({id,theme,evidence_ref,signal_refs:ss.map(s=>s.signal_id)});
 for(const s of signals.filter(s=>s.source==="GRID")){
  if(!Number.isSafeInteger(s.frequency)||s.frequency<0)throw Error("Invalid frequency");
  add("K010",[s]);
  if(s.frequency>=2)add("K011",[s]);
 }
 const d=signals.find(s=>s.source==="DRIVER"),c=signals.find(s=>s.source==="CONDUCTOR");
 if(!d||!c)throw Error("Missing core signals");
 for(const t of d.themes.filter(t=>c.themes.includes(t)))add("K012",[d,c],t);
 if(d.themes.some(t=>!c.themes.includes(t))&&c.themes.some(t=>!d.themes.includes(t)))add("K013",[d,c]);
 for(const e of evidence){
  const ss=signals.filter(s=>s.state!=="UNDERREPRESENTED"&&s.themes.includes(e.theme));
  if(e.qualifying_layers.includes("FOUNDATION")&&e.qualifying_layers.includes("LONG_CYCLE"))add("K014",ss.filter(s=>["FOUNDATION","LONG_CYCLE"].includes(s.layer)),e.theme,e.evidence_id);
  if(e.display==="REINFORCED")add("K015",ss,e.theme,e.evidence_id);
 }
 return out;
}
