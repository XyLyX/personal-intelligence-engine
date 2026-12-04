import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../interpretations/consolidated.v15.remediation-review.json" with {type:"json"};
import {readProfile} from "../../prototype/reading.mjs";
import {composeConsolidated} from "../schemas/consolidated-composition.mjs";
test("V15 complete synthetic reading evidence",()=>{
 for(const dob of ["1990-01-01","1990-01-04","1994-01-04","1988-08-08","2000-02-29"]){
 for(const [focus,concern] of [["Career and business","career-business"],["Relationships","relationships"],["Money and resources","money-resources"]]){
 const reading=readProfile(JSON.stringify({dob,timezone:"Asia/Dubai",focus}));
 const composition=composeConsolidated(reading,catalogue,concern);
 assert.equal(composition.status,"TEST_ONLY");
 console.log("V15_READING_EVIDENCE "+JSON.stringify({synthetic:true,dob,concern,reading,composition}));
 }
 }
});
