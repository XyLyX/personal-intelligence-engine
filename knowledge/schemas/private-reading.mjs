import {readProfile} from "../../prototype/reading.mjs";
import {composeDrafts} from "./private-composition.mjs";
import catalogue from "../interpretations/initial-15.content-review.json" with {type:"json"};
const concerns={"Relationships":"relationships","Career and business":"career-business","Family and harmony":"family-harmony","Money and resources":"money-resources","Life direction":"life-direction","Personal growth":"personal-growth"};
// Internal editorial entry point only. Not registered as a web endpoint.
export function readPrivateCatalogue(body){
 const reading=readProfile(body);
 if(catalogue.release_status!=="TEST_ONLY"||catalogue.entries.length!==15||catalogue.entries.some(e=>e.status!=="DRAFT"||!e.editorial_content))throw Error("Invalid private catalogue");
 return {...reading,private_guidance:composeDrafts(reading,catalogue.entries,concerns[reading.focus])};
}
