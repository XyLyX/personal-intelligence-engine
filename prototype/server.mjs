import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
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
const html = await readFile(new URL("./index.html", import.meta.url));
const server = createServer(async (req,res) => {
  res.setHeader("Cache-Control","no-store");
  res.setHeader("X-Content-Type-Options","nosniff");
  res.setHeader("Content-Security-Policy","default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'");
  if(req.method==="GET" && req.url==="/"){res.setHeader("Content-Type","text/html; charset=utf-8");return res.end(html);}
  if(req.method!=="POST" || req.url!=="/reading"){res.statusCode=404;return res.end();}
  res.setHeader("Content-Type","application/json");
  try {
    let body="";for await(const chunk of req){body+=chunk;if(body.length>2048)throw Error("Invalid request");}
    const {dob,timezone,focus}=JSON.parse(body);
    const focuses=["Relationships","Career and business","Family and harmony","Money and resources","Life direction","Personal growth"];
    if(!focuses.includes(focus))throw Error("Choose a question");
    const reference_date=localReadingDate(new Date().toISOString(),timezone);
    const v=validateInput({dob,timezone,reference_date,live_cycle:true});
    if(!v.valid)throw Error(v.violation);
    const age=Number(reference_date.slice(0,4))-Number(v.normalized.slice(0,4))-Number(reference_date.slice(5)<v.normalized.slice(5));
    if(age<18)throw Error("Private prototype is for adults only");
    const grid=buildGrid(v.normalized),core=calculateCoreNumbers(v.normalized),cycles=calculateCycles(v.normalized,reference_date,timezone);
    const dictionary=loadTestDictionary();
    const registry=calculateTraceRegistry(v.normalized,reference_date,timezone,"prototype");
    const signals=registry.flatMap(parent=>parent.operation==="COUNT_FREQUENCY"
      ? Array.from({length:9},(_,i)=>deriveGridSignal(i+1,parent.frequencies[i+1],dictionary,parent))
      : [deriveValueSignal(parent.operation.slice("CALCULATE_".length),parent.output,dictionary,parent)]);
    assertTraceClosure(signals,registry);
    const {relationships,evidence}=detectRelationships(signals);
    const claims=buildClaims(signals,relationships,dictionary,{focus});
    const narrative=renderDeterministic(claims);
    res.end(JSON.stringify({focus,grid,core,cycles,signals,relationships,evidence,claims,narrative,methodology:"loshu-v1",status:"TEST_ONLY"}));
  } catch {res.statusCode=400;res.end(JSON.stringify({error:"Enter a valid adult birth date and choose a question."}));}
});
server.listen(4173,"127.0.0.1",()=>console.log("Private prototype: http://127.0.0.1:4173"));
