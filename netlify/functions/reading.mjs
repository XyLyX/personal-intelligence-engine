import { readProfile } from "../../prototype/reading.mjs";
const headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Content-Type":"application/json"};
export default async function(req,context){
  if(!context.user) return new Response('{"error":"Team login required"}',{status:401,headers});
  if(req.method!=="POST") return new Response(null,{status:405,headers});
  try {
    let size=0; const chunks=[];
    for await(const chunk of req.body){size+=chunk.byteLength;if(size>2048)throw Error("Invalid request");chunks.push(Buffer.from(chunk));}
    return new Response(JSON.stringify(readProfile(Buffer.concat(chunks).toString("utf8"))),{headers});
  } catch {return new Response('{"error":"Enter a valid adult birth date and choose a question."}',{status:400,headers});}
}
export const config={path:"/reading"};
