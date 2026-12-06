import catalogue from "../knowledge/interpretations/consolidated.v15.remediation-review.json" with {type:"json"};
import {composeConsolidated} from "../knowledge/schemas/consolidated-composition.mjs";
import { compose } from "../knowledge/schemas/catalogue.mjs";
import { releasedEntries } from "../knowledge/schemas/release-gate.mjs";
import { loadDictionary, parseDictionaryStream } from "../vectors/adapters/dictionaryLoader.ts";
import { readingGuidance } from "../knowledge/schemas/reading-guidance.mjs";
import { validateInput } from "../vectors/adapters/validation.ts";
import { buildGrid } from "../vectors/adapters/grid.ts";
import { calculateCoreNumbers } from "../vectors/adapters/coreNumbers.ts";
import { calculateCycles, localReadingDate } from "../vectors/adapters/cycles.ts";
import { loadTestDictionary } from "../vectors/adapters/dictionaryFixtures.ts";
import { calculateTraceRegistry, assertTraceClosure } from "../vectors/adapters/traceRegistry.ts";
import { deriveGridSignal, deriveValueSignal } from "../vectors/adapters/signals.ts";
import { detectRelationships } from "../vectors/adapters/relationships.ts";
import { buildClaims } from "../vectors/adapters/claims.ts";
import { renderDeterministic } from "../vectors/adapters/narration.ts";
function calculateReading(body, dictionary, scope){
    const {dob,timezone,focus}=JSON.parse(body);
    const focuses=["Relationships","Career and business","Family and harmony","Money and resources","Life direction","Personal growth"];
    if(!focuses.includes(focus))throw Error("Choose a question");
    const reference_date=localReadingDate(new Date().toISOString(),timezone);
    const v=validateInput({dob,timezone,reference_date,live_cycle:true});
    if(!v.valid)throw Error(v.violation);
    const age=Number(reference_date.slice(0,4))-Number(v.normalized.slice(0,4))-Number(reference_date.slice(5)<v.normalized.slice(5));
    if(age<18)throw Error("Private prototype is for adults only");
    const grid=buildGrid(v.normalized),core=calculateCoreNumbers(v.normalized),cycles=calculateCycles(v.normalized,reference_date,timezone);
    const registry=calculateTraceRegistry(v.normalized,reference_date,timezone,scope);
    const signals=registry.flatMap(parent=>parent.operation==="COUNT_FREQUENCY"
      ? Array.from({length:9},(_,i)=>deriveGridSignal(i+1,parent.frequencies[i+1],dictionary,parent))
      : [deriveValueSignal(parent.operation.slice("CALCULATE_".length),parent.output,dictionary,parent)]);
    assertTraceClosure(signals,registry);
    const {relationships,evidence}=detectRelationships(signals);
    const concern=focus.toLowerCase().replace(" and ","-").replaceAll(" ","-");
    const claims=buildClaims(signals,relationships,dictionary,{focus:scope==="prototype" ? focus : concern});
    return {focus,concern,grid,core,cycles,signals,relationships,evidence,claims,methodology:"loshu-v1"};
}

export function readProfile(body){
    const {concern,...calculation}=calculateReading(body,loadTestDictionary(),"prototype");
    const reading={...calculation,narrative:renderDeterministic(calculation.claims),status:"TEST_ONLY"};
    return {...reading,guidance:readingGuidance(reading),composition:composeConsolidated(reading,catalogue,concern)};
}

export function createReleasedReader(inputs){
    return createDeterministicReader(inputs,false);
}

export function createProtectedBetaReader(inputs){
    if(!/^sha256:[a-f0-9]{64}$/.test(inputs.expectedDictionaryHash??""))throw Error("Missing protected beta dictionary pin");
    return createDeterministicReader(inputs,true);
}

function createDeterministicReader({dictionaryStream,dictionaryVersion,expectedDictionaryHash,entries,ledger,founderId},protectedBeta){
    if (typeof dictionaryVersion!=="string" || !dictionaryVersion.trim()
        || typeof dictionaryStream!=="string" || !dictionaryStream.trim()) throw Error("Missing release dictionary");
    const [manifest,interpretations,sources]=parseDictionaryStream(dictionaryStream);
    const result=loadDictionary(manifest,interpretations,sources,
        {expectedVersion:dictionaryVersion,engineVersion:"loshu-v1",allowTestOnly:protectedBeta});
    if(!result.ok||(protectedBeta&&manifest.release_status!=="TEST_ONLY"))throw Error("Invalid release dictionary");
    if(expectedDictionaryHash!==undefined && result.dictionary.content_hash!==expectedDictionaryHash)
        throw Error("Release dictionary does not match the accepted hash");

    const trustedLedger=structuredClone(ledger);
    const candidates=protectedBeta?entries.map(entry=>({...entry,status:"RELEASED"})):entries;
    const approved=releasedEntries(candidates,trustedLedger,founderId);
    if(!approved.length)throw Error("No released entries");
    const entryById=new Map(approved.map(entry=>[entry.id,entry]));
    const mappingByDigit=new Map(result.dictionary.interpretations.numbers.map(mapping=>[mapping.number,mapping]));
    const sourceById=new Map(result.dictionary.sources.sources.map(source=>[source.source_id,source]));
    const methodologyNotes=approved.filter(entry=>entry.entry_type==="methodology").map(entry=>({
        entry_id:entry.id,revision:entry.revision,content_hash:entry.content_hash,text:entry.observation,
        sources:entry.sources.map(({id,location})=>({id,location})),
    }));

    return body=>{
        const {focus,concern,grid,core,cycles,methodology,claims,signals}=calculateReading(body,result.dictionary,"release");
        const claimById=new Map(claims.map(claim=>[claim.claim_id,claim]));
        const approvedGuidance=compose(approved,claims,concern,trustedLedger,founderId).map(item=>({
            ...item,theme:claimById.get(item.claim_ref).theme,plain_question:entryById.get(item.entry_id).editorial_content?.reflection_question??null,
            sources:entryById.get(item.entry_id).sources.map(({id,location})=>({id,location})),
        }));
        const gridThemes = new Map();
        if (!approvedGuidance.length) {
            for (const signal of signals) {
                if (signal.source!=="GRID" || signal.frequency<1) continue;
                for (const theme of signal.themes) {
                    if (!gridThemes.has(theme)) gridThemes.set(theme,{
                        theme,digit:signal.digit,frequency:signal.frequency,signal_ref:signal.signal_id,
                        dictionary_hash:signal.content_hash,
                    });
                }
            }
        }
        const displayedRefs=new Set([
            ...approvedGuidance.flatMap(item=>item.signal_refs),
            ...[...gridThemes.values()].map(theme=>theme.signal_ref),
        ]);
        const signalEvidence=signals.filter(signal=>displayedRefs.has(signal.signal_id)).map(signal=>{
            const digit=signal.digit??signal.value;
            const mapping=mappingByDigit.get(digit);
            return {
                signal_ref:signal.signal_id,source:signal.source,layer:signal.layer,digit,
                themes:signal.themes,calculation_ref:signal.trace_ref,
                calculation_rule:signal.parent_trace.rule_version,calculation:signal.parent_trace,
                signal_rule:signal.rule_id,
                dictionary_version:signal.dictionary_version,dictionary_hash:signal.content_hash,
                mapping:{digit,sources:mapping.source_refs.map(id=>({id,locator:sourceById.get(id).locator}))},
            };
        });
        if(signalEvidence.length!==displayedRefs.size)throw Error("Unresolved displayed evidence");
        return {focus,grid,core,cycles,methodology,status:protectedBeta?"PROTECTED_BETA":"RELEASED",dictionaryVersion:result.dictionary.manifest.dictionary_version,
            dictionaryHash:result.dictionary.content_hash,approvedGuidance,methodologyNotes,signalEvidence,
            fallback:approvedGuidance.length ? null : {
                notice:"No contextual prompt matched this reading.",themes:[...gridThemes.values()],
            }};
    };
}
