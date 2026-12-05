import {releasedEntries} from "./release-gate.mjs";
import catalogue from "../interpretations/initial-15.review.json" with {type:"json"};
import ledger from "../reviews/approval-ledger.v1.json" with {type:"json"};
const concerns={"Relationships":"relationships","Career and business":"career-business","Family and harmony":"family-harmony","Money and resources":"money-resources","Life direction":"life-direction","Personal growth":"personal-growth"};
// Server-owned inputs only. No request can select a catalogue, reviewer or draft mode.
export function readingGuidance(reading){
 if(!concerns[reading.focus])throw Error("Unknown concern");
 // Current catalogue and ledger are explicitly test-only. Never expose draft wording.
 if(catalogue.release_status!=="RELEASED"||ledger.release_status!=="RELEASED")return {status:"UNAVAILABLE",reflections:[]};
 const founder=process.env.LOSHU_FOUNDER_REVIEWER_ID;
 const entries=releasedEntries(catalogue.entries,ledger.approvals,founder);
 // Composition templates are not approved release text. Until a reviewed production
 // composer exists, fail closed even if entries have been individually released.
 if(entries.length)return {status:"UNAVAILABLE",reflections:[]};
 return {status:"UNAVAILABLE",reflections:[]};
}
