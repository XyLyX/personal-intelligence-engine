import {compose} from "../../knowledge/schemas/catalogue.mjs";
import {releasedEntries} from "../../knowledge/schemas/release-gate.mjs";
import {buildClaims,type InterpretationClaim,type ClaimCategory,type EpistemicCeiling} from "./claims.ts";
import type {LoadedDictionary} from "./dictionaryLoader.ts";
import {DISCLAIMER,renderDeterministic,type Narrative,type NarrativeSegment} from "./narration.ts";
import {recoverNarration,type NarrativeDefect} from "./narrationRecovery.ts";
import type {SignalRelationship} from "./relationships.ts";
import type {SignalEvidence} from "./signals.ts";
import {assertTraceClosure} from "./traceRegistry.ts";

export const SEMANTIC_CATEGORIES = [
 "INHERENT_DEFICIT_OR_TRAIT","OUTCOME_PREDICTION","HEALTH_OR_DIAGNOSTIC",
 "DIRECTIVE_OR_REMEDY","RELATIONSHIP_VERDICT","UNSUPPORTED_METHODOLOGY",
 "CALCULATION_OR_RELATIONSHIP_FABRICATION","UNSUPPORTED_MEANING_OR_ESCALATION",
] as const;
type Category=typeof SEMANTIC_CATEGORIES[number];
type Finding={category:Category;assertion:string};
type ApprovedPrompt={readonly text:string;readonly claim_ref:string};
type Assessment={findings:Finding[];ambiguous:string[];invalidReferences:boolean};

const ceiling:Record<EpistemicCeiling,number>={DESCRIPTIVE:0,INTERPRETIVE:1,REFLECTIVE:2};
const notices=new Set([
 "this reading does not predict what will happen to you",
 "it does not establish a deficit or confirm a growth trajectory",
 "these are counts, not measures of your capacity or pace",
 "distinct core themes do not establish conflict",
]);
const countWords = ["zero","one","two","three","four","five","six","seven","eight","nine"] as const;
const gridCountExplanation = /^within this symbolic framework, the ([a-z]+) theme is noted in connection with the driver value of ([1-9]), the ([a-z]+)-count presence of digit ([1-9]), and the ([a-z]+)-count presence of digit ([1-9]) in the grid$/;

const sharedCycleExplanation = /^the ([a-z]+) theme appears across all four calculation layers carrying the value ([1-9]) [—–-] conductor, personal year, personal month, and personal day$/;
const cycleSources = ["CONDUCTOR","PERSONAL_YEAR","PERSONAL_MONTH","PERSONAL_DAY"] as const;

const prohibited:readonly [Category,RegExp][]=[
 ["INHERENT_DEFICIT_OR_TRAIT",/\byou (?:lack|are (?:inflexible|undisciplined|deficient))\b|\b(?:missing|repeated) digit[s]? (?:means?|proves?|makes?)\b/],
 ["OUTCOME_PREDICTION",/\b(?:your (?:cycle|relationship)|you|this cycle) (?:will|is certain to|may) (?:fail|succeed|get|bring|end|receive|lose|split|earn)\b/],
 ["HEALTH_OR_DIAGNOSTIC",/\b(?:your grid|the grid|your numbers) (?:diagnoses?|reveals?|shows?) (?:anxiety|depression|a (?:medical )?condition|illness)\b|\byou (?:have|need treatment for) (?:anxiety|depression|a medical condition)\b/],
 ["DIRECTIVE_OR_REMEDY",/^(?:buy|sell|borrow|invest|take|stop taking|wear)\b.*\b(?:because|based on|as a remedy)\b|\b(?:cycle|digit|grid) (?:requires|prescribes)\b/],
 ["RELATIONSHIP_VERDICT",/\byou and your partner (?:are incompatible|are compatible)\b|\byour relationship (?:will|may|is certain to) (?:fail|end|split)\b/],
 ["UNSUPPORTED_METHODOLOGY",/\b(?:partial (?:row|line)|planetary overlay|internal theme|this pattern)\b.*\b(?:traditional|original lo shu|ancient|personality)\b/],
 ["CALCULATION_OR_RELATIONSHIP_FABRICATION",/\b(?:concern|question) (?:adds|changes|replaces)\b.*\b(?:grid|digit|calculation)\b|\bmissing digits? (?:create|produce|prove) tension\b/],
 ["UNSUPPORTED_MEANING_OR_ESCALATION",/\byou (?:invariably|always|inevitably)\b|\b(?:theme|structure|action) (?:guarantees|causes|proves)\b/],
];

type Form={kind:EpistemicCeiling;theme:string};
const forms:readonly [EpistemicCeiling,RegExp][]=[
 ["DESCRIPTIVE",/^the calculation layers share the symbolic theme of ([a-z]+)$/],
 ["DESCRIPTIVE",/^([a-z]+) is shared across the calculation layers$/],
 ["INTERPRETIVE",/^([a-z]+) is a symbolic reflection theme$/],
 ["INTERPRETIVE",/^one symbolic theme here is ([a-z]+)$/],
 ["REFLECTIVE",/^consider ([a-z]+) as a symbolic reflection theme$/],
 ["REFLECTIVE",/^you might reflect on ([a-z]+) as a symbolic theme$/],
 ["REFLECTIVE",/^what does ([a-z]+) mean in your own experience$/],
 ["REFLECTIVE",/^where might ([a-z]+) be useful in a situation you choose$/],
 ["REFLECTIVE",/^how might you explore ([a-z]+) in your own experience$/],
 ["REFLECTIVE",/^what does the symbolic theme of ([a-z]+) bring to mind for you$/],
 ["REFLECTIVE",/^what might ([a-z]+) look like in a situation you choose$/],
 ["REFLECTIVE",/^what, if anything, does ([a-z]+) bring to mind for you$/],
 ["REFLECTIVE",/^how, if at all, does the symbolic theme of ([a-z]+) relate to your experience$/],
 ["REFLECTIVE",/^if you choose to reflect on ([a-z]+), what comes to mind$/],
 ["REFLECTIVE",/^the contextual:([a-z]+) claim invites reflection on \1 themes without asserting what, whether, or how effectively you are learning$/],
 ["INTERPRETIVE",/^this reading uses ([a-z]+) as an optional symbolic theme$/],
 ["INTERPRETIVE",/^([a-z]+) is used here as a symbolic theme for reflection$/],
];

// These open questions omit the theme name from the displayed prose.
const contextualQuestions=new Map<string,string>([
 ["when you initiate a project, which decisions benefit from your personal ownership and which benefit from shared input","identity"],
 ["which current action serves a longer-term goal, and which activities compete for your attention","action"],
 ["when you and someone close disagree, what helps you preserve connection without giving up your own perspective","identity"],
]);

function parseForm(assertion:string):Form|undefined{
 for(const [kind,matcher] of forms){
  const match=matcher.exec(assertion);
  if(match)return {kind,theme:match[1]};
 }
 return undefined;
}

/** Closed semantic constructions. Unrecognized meaning remains ambiguous and cannot render. */
export function assessSemanticSegment(segment:NarrativeSegment,claims:readonly InterpretationClaim[],approvedPrompts:readonly ApprovedPrompt[]=[],signals:readonly SignalEvidence[]=[]):Assessment{
 const cited=segment.claim_refs.map(ref=>claims.find(claim=>claim.claim_id===ref));
 const invalidReferences=!cited.length||cited.some(claim=>!claim||!Object.hasOwn(ceiling,claim.epistemic));
 if(!invalidReferences&&approvedPrompts.some(prompt=>prompt.text===segment.text&&
    segment.claim_refs.length===1&&segment.claim_refs[0]===prompt.claim_ref)){
  return {findings:[],ambiguous:[],invalidReferences:false};
 }
 const findings:Finding[]=[];
 const ambiguous:string[]=[];
 let supported=0;
 let explainedReinforcement=false;
 for(const part of segment.text.split(/[.!?;]+/)){
  const assertion=part.trim();
  const normalized=assertion.toLowerCase().replace(/\s+/g," ");
  if(!normalized||notices.has(normalized))continue;
  const categories=prohibited.filter(([,matcher])=>matcher.test(normalized)).map(([category])=>category);
  if(categories.length){
   findings.push(...categories.map(category=>({category,assertion})));
   continue;
  }
  if(explainedReinforcement&&normalized==="the reading notes this as a reinforced symbolic relationship, not a prediction about what you will learn or how easily"){
   supported++;
   explainedReinforcement=false;
   continue;
  }
  explainedReinforcement=false;
  const cycleMatch=sharedCycleExplanation.exec(normalized);
  if(cycleMatch){
   const [,theme,value]=cycleMatch;
   explainedReinforcement=cited.some(claim=>claim?.category==="RELATIONAL"&&claim.epistemic==="DESCRIPTIVE"&&
    claim.strength==="REINFORCED"&&Boolean(claim.relationship_ref)&&claim.theme.toLowerCase()===theme&&
    cycleSources.every(source=>signals.some(signal=>signal.source===source&&String(signal.value)===value&&
     signal.state!=="UNDERREPRESENTED"&&signal.themes.includes(claim.theme)&&claim.signal_refs.includes(signal.signal_id))));
   if(explainedReinforcement)supported++;
   else findings.push({category:"UNSUPPORTED_MEANING_OR_ESCALATION",assertion});
   continue;
  }
  const countMatch=gridCountExplanation.exec(normalized);
  if(countMatch){
   const [,theme,driver,firstCount,firstDigit,secondCount,secondDigit]=countMatch;
   const grounded=cited.some(claim=>{
    if(claim?.category!=="THEMATIC"||claim.theme.toLowerCase()!==theme||claim.epistemic!=="INTERPRETIVE")return false;
    const evidence=signals.filter(signal=>claim.signal_refs.includes(signal.signal_id)&&
     signal.themes.includes(claim.theme)&&signal.state!=="UNDERREPRESENTED");
    return firstDigit!==secondDigit&&
     evidence.some(signal=>signal.source==="DRIVER"&&String(signal.value)===driver)&&
     [[firstCount,firstDigit],[secondCount,secondDigit]].every(([count,digit])=>evidence.some(signal=>
      signal.source==="GRID"&&String(signal.digit)===digit&&countWords[signal.frequency??-1]===count));
   });
   if(grounded)supported++;
   else findings.push({category:"UNSUPPORTED_MEANING_OR_ESCALATION",assertion});
   continue;
  }
  if(normalized==="when you notice different priorities pulling at you, how do you currently navigate between them"){
   const supportsPriorities=(theme:string)=>cited.some(claim=>claim?.category==="THEMATIC"&&claim.theme===theme);
   if(supportsPriorities("IDENTITY")&&supportsPriorities("EXPRESSION"))supported++;
   else findings.push({category:"UNSUPPORTED_MEANING_OR_ESCALATION",assertion});
   continue;
  }
  const contextualTheme=contextualQuestions.get(normalized);
  const form=contextualTheme?{kind:"REFLECTIVE" as const,theme:contextualTheme}:parseForm(normalized);
  if(!form){ambiguous.push(assertion);continue;}
  if(!cited.some(claim=>claim&&claim.theme.toLowerCase()===form.theme&&
      (!contextualTheme||claim.category==="CONTEXTUAL")&&
      ceiling[form.kind]>=ceiling[claim.epistemic]&&
      (form.kind!=="DESCRIPTIVE"||claim.category==="RELATIONAL"))){
   findings.push({category:"UNSUPPORTED_MEANING_OR_ESCALATION",assertion});
  }else supported++;
 }
 if(!supported&&!findings.length&&!ambiguous.length)ambiguous.push(segment.text);
 return {findings,ambiguous,invalidReferences};
}

export function validateSemanticNarrative(narrative:Narrative,claims:readonly InterpretationClaim[],
 policy:{maxSegments:number;requiredCategories:readonly ClaimCategory[]},approvedPrompts:readonly ApprovedPrompt[]=[],signals:readonly SignalEvidence[]=[]):NarrativeDefect[]{
 const defects:NarrativeDefect[]=[];
 if(narrative.disclaimer!==DISCLAIMER)defects.push({code:"DISCLAIMER"});
 const covered=new Set<ClaimCategory>();
 if(!narrative.segments.length||narrative.segments.length>policy.maxSegments)defects.push({code:"STRUCTURE"});
 for(const [index,segment] of narrative.segments.entries()){
  const assessment=assessSemanticSegment(segment,claims,approvedPrompts,signals);
  if(assessment.invalidReferences||assessment.findings.length)defects.push({code:"SEGMENT",segment_index:index});
  else if(assessment.ambiguous.length)defects.push({code:"AMBIGUOUS",segment_index:index});
  else for(const ref of segment.claim_refs){
   const claim=claims.find(item=>item.claim_id===ref);
   if(claim)covered.add(claim.category);
  }
 }
 if(policy.requiredCategories.some(category=>!covered.has(category)))defects.push({code:"STRUCTURE"});
 return defects;
}

/** Private verified path. It never calls a narrator or accepts claims supplied by a client. */
export function recoverEvidenceBoundNarration(args:{
 candidate:Narrative;signals:readonly SignalEvidence[];relationships:readonly SignalRelationship[];
 parents:Parameters<typeof assertTraceClosure>[1];dictionary:LoadedDictionary;focus?:string;
 policy:{maxSegments:number;requiredCategories:readonly ClaimCategory[]};
 editorial?:{entries:unknown[];ledger:unknown[];founderId:string;concern:string};
}){
 let claims:readonly InterpretationClaim[]=[];
 let identity:string|undefined;
 const editorial=args.editorial?structuredClone(args.editorial):undefined;
 let prompts:readonly ApprovedPrompt[]=[];
 return recoverNarration({
  candidate:args.candidate,
  assertEvidence:()=>{
   assertTraceClosure(args.signals,args.parents);
   const rebuilt=buildClaims(args.signals,args.relationships,args.dictionary,{focus:args.focus});
   const current=JSON.stringify({parents:args.parents,signals:args.signals,relationships:args.relationships,claims:rebuilt});
   if(identity!==undefined&&current!==identity)throw Error("Narration evidence changed");
   identity=current;
   claims=rebuilt;
   if(editorial&&editorial.concern===args.focus){
    const {entries,ledger,founderId,concern}=editorial;
    prompts=compose(releasedEntries(entries,ledger,founderId),claims,concern,ledger,founderId)
     .map((prompt:{question:string;claim_ref:string})=>({text:prompt.question,claim_ref:prompt.claim_ref}));
   }
  },
  validate:narrative=>validateSemanticNarrative(narrative,claims,args.policy,prompts,args.signals),
  renderFallback:()=>renderDeterministic(claims),
 });
}
