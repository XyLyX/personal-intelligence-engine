import {contentHash,loadApproved} from "./catalogue.mjs";
export function releasedEntries(entries,ledger,founderId){
 if(!Array.isArray(entries)||!Array.isArray(ledger))throw Error("Invalid release inputs");
 const eligible=entries.filter(e=>e.status==="RELEASED");
 for(const e of eligible){
  if(e.provenance_status!=="COMPLETE"||e.composition_status!=="PASSED"||e.content_hash!==contentHash(e))throw Error("Incomplete release");
  if(!Array.isArray(e.source_verification)||!e.source_verification.length||e.source_verification.some(s=>s.independent_check!=="VERIFIED"||!s.reviewer||!s.location))throw Error("Unverified provenance");
  if(!Array.isArray(e.sources)||e.sources.some(s=>!e.source_verification.some(v=>v.id===s.id)))throw Error("Missing source verification");
 }
 return loadApproved(eligible.map(e=>({...e,status:"APPROVED"})),ledger,founderId);
}
