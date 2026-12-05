import acceptance from "../../knowledge/reviews/production-dictionary-v0.1.0-founder-acceptance.json" with {type:"json"};
import { createReleasedReader, readProfile } from "../../prototype/reading.mjs";
const headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Content-Type":"application/json"};
const deferredConcerns = new Set(["Family and harmony","Money and resources"]);
export function createReadingEndpoint(expectedDictionaryHash){
  if(!/^sha256:[a-f0-9]{64}$/.test(expectedDictionaryHash))throw Error("Invalid dictionary release pin");
  let releasedReader;
  return async function(req,context){
    const mode=process.env.LOSHUTALK_READING_MODE;
    const releaseMode=mode==="release"||mode==="protected-release";
    if(mode!=="release"&&!context.user) return new Response('{"error":"Team login required"}',{status:401,headers});
    if(req.method!=="POST") return new Response(null,{status:405,headers});
    try {
      let size=0; const chunks=[];
      for await(const chunk of req.body){size+=chunk.byteLength;if(size>2048)throw Error("Invalid request");chunks.push(Buffer.from(chunk));}
      const body=Buffer.concat(chunks).toString("utf8");
      if(releaseMode && deferredConcerns.has(JSON.parse(body).focus)){
        return new Response(JSON.stringify({code:"CONCERN_IN_DEVELOPMENT",error:"This concern is in development."}),{status:422,headers});
      }
      let reader=readProfile;
      if(releaseMode){
        try{
          releasedReader ??= createReleasedReader({
            dictionaryStream:process.env.LOSHUTALK_RELEASE_DICTIONARY,
            dictionaryVersion:process.env.LOSHUTALK_RELEASE_DICTIONARY_VERSION,
            expectedDictionaryHash,
            entries:JSON.parse(process.env.LOSHUTALK_RELEASE_ENTRIES ?? "null"),
            ledger:JSON.parse(process.env.LOSHUTALK_RELEASE_LEDGER ?? "null"),
            founderId:process.env.LOSHUTALK_FOUNDER_ID,
          });
          reader=releasedReader;
        }catch{
          return new Response('{"error":"Released readings are unavailable."}',{status:503,headers});
        }
      }
      return new Response(JSON.stringify(reader(body)),{headers});
    } catch {return new Response('{"error":"Enter a valid adult birth date and choose a question."}',{status:400,headers});}
  };
}
export default createReadingEndpoint(acceptance.completed_hash);
export const config={path:"/reading"};
