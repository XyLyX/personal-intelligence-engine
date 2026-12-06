import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import stagingEntries from "../../knowledge/interpretations/v15-first-slot-completed-records.json" with {type:"json"};
import stagingLedger from "../../knowledge/reviews/v15-first-slot-founder-approval-ledger.json" with {type:"json"};
import acceptance from "../../knowledge/reviews/production-dictionary-v0.1.0-founder-acceptance.json" with {type:"json"};
import { createProtectedBetaReader, createReleasedReader, readProfile } from "../../prototype/reading.mjs";
const protectedBetaHost="deploy-preview-4--loshutalk-staging.netlify.app";
const protectedSiteId="60b7e4e9-848a-41be-b208-40f534f2b16f";
const publicBetaHosts=new Set(["loshunine.com","www.loshunine.com"]);
const protectedTeamId="6b11ef5f8ded50ea1a71d515";
const betaLedgerHash="9ec586db1ac06e5edef970b61a94b3a1e23642338abc6184e62b95adc02c3daf";
const headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Content-Type":"application/json"};
const deferredConcerns = new Set(["Family and harmony","Money and resources"]);
export function createReadingEndpoint(expectedDictionaryHash){
  if(!/^sha256:[a-f0-9]{64}$/.test(expectedDictionaryHash))throw Error("Invalid dictionary release pin");
  const readers=new Map();
  return async function(req,context){
    const mode=process.env.LOSHUTALK_READING_MODE;
    const protectedBeta=mode==="protected-beta";
    const publicBeta=mode==="public-beta";
    const deterministicBeta=protectedBeta||publicBeta;
    const releaseMode=mode==="release"||mode==="protected-release"||deterministicBeta;
    if(publicBeta&&(
      !publicBetaHosts.has(new URL(req.url).hostname)||
      context.deploy?.context!=="production"||
      context.account?.id!==protectedTeamId||
      !process.env.LOSHUTALK_PUBLIC_BETA_SITE_ID||
      context.site?.id!==process.env.LOSHUTALK_PUBLIC_BETA_SITE_ID
    )){
      return new Response('{"error":"Public beta target required"}',{status:403,headers});
    }
    if(mode!=="release"&&!publicBeta&&!context.user) return new Response('{"error":"Team login required"}',{status:401,headers});
    if(protectedBeta&&(new URL(req.url).hostname!==protectedBetaHost||context.site?.id!==protectedSiteId||context.account?.id!==protectedTeamId||context.deploy?.context!=="deploy-preview")){
      return new Response('{"error":"Protected beta target required"}',{status:403,headers});
    }
    if(req.method!=="POST") return new Response(null,{status:405,headers});
    try {
      let size=0; const chunks=[];
      for await(const chunk of req.body){size+=chunk.byteLength;if(size>2048)throw Error("Invalid request");chunks.push(Buffer.from(chunk));}
      const body=Buffer.concat(chunks).toString("utf8");
      const input=releaseMode?JSON.parse(body):null;
      if(deterministicBeta&&(!input||typeof input!=="object"||Array.isArray(input)||Object.keys(input).some(key=>!["dob","timezone","focus"].includes(key)))){
        return new Response('{"error":"Beta accepts deterministic reading inputs only."}',{status:400,headers});
      }
      if(releaseMode && deferredConcerns.has(input.focus)){
        return new Response(JSON.stringify({code:"CONCERN_IN_DEVELOPMENT",error:"This concern is in development."}),{status:422,headers});
      }
      let reader=readProfile;
      if(releaseMode){
        try{
          if(!readers.has(mode)){
          const protectedInputs=mode==="protected-release"||deterministicBeta?{
            dictionaryStream:readFileSync(resolve("knowledge/interpretations/production-dictionary-v0.1.0-completed-test-only.yaml"),"utf8"),
            dictionaryVersion:acceptance.dictionary_version,
            entries:stagingEntries.entries,
            ledger:stagingLedger,
            founderId:acceptance.founder,
          }:null;
          if(deterministicBeta){
            if(expectedDictionaryHash!==acceptance.completed_hash)throw Error("Wrong beta dictionary pin");
            const ledgerBytes=readFileSync(resolve("knowledge/reviews/v15-first-slot-founder-approval-ledger.json"));
            if(createHash("sha256").update(ledgerBytes).digest("hex")!==betaLedgerHash)throw Error("Wrong beta ledger pin");
            readers.set(mode,createProtectedBetaReader({...protectedInputs,ledger:JSON.parse(ledgerBytes.toString("utf8")),expectedDictionaryHash}));
          }else readers.set(mode,createReleasedReader(protectedInputs?{...protectedInputs,expectedDictionaryHash}:{
            dictionaryStream:process.env.LOSHUTALK_RELEASE_DICTIONARY,
            dictionaryVersion:process.env.LOSHUTALK_RELEASE_DICTIONARY_VERSION,
            expectedDictionaryHash,
            entries:JSON.parse(process.env.LOSHUTALK_RELEASE_ENTRIES ?? "null"),
            ledger:JSON.parse(process.env.LOSHUTALK_RELEASE_LEDGER ?? "null"),
            founderId:process.env.LOSHUTALK_FOUNDER_ID,
          }));
          }
          reader=readers.get(mode);
        }catch{
          return new Response('{"error":"Released readings are unavailable."}',{status:503,headers});
        }
      }
      const reading=reader(body);
      if(publicBeta)reading.status="PUBLIC_BETA";
      return new Response(JSON.stringify(reading),{headers});
    } catch {return new Response('{"error":"Enter a valid adult birth date and choose a question."}',{status:400,headers});}
  };
}
export default createReadingEndpoint(acceptance.completed_hash);
export const config={path:"/reading"};
