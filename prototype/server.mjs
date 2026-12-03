import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { readProfile } from "./reading.mjs";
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
    res.end(JSON.stringify(readProfile(body)));
  } catch {res.statusCode=400;res.end(JSON.stringify({error:"Enter a valid adult birth date and choose a question."}));}
});
server.listen(4173,"127.0.0.1",()=>console.log("Private prototype: http://127.0.0.1:4173"));
