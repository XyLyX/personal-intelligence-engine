import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { readProfile } from "./reading.mjs";
const pages = new Map(await Promise.all([
  ["/", "index.html", "text/html; charset=utf-8"],
  ["/about.html", "about.html", "text/html; charset=utf-8"],
 ["/faq.html", "faq.html", "text/html; charset=utf-8"],
 ["/contact.html", "contact.html", "text/html; charset=utf-8"],
 ["/privacy.html", "privacy.html", "text/html; charset=utf-8"],
 ["/feedback.html", "feedback.html", "text/html; charset=utf-8"],
 ["/inter.woff", "inter.woff", "font/woff"],
 ["/fraunces.woff", "fraunces.woff", "font/woff"],
].map(async ([path, filename, type]) => [
  path, { type, body: await readFile(new URL(filename, import.meta.url)) },
])));
const server = createServer(async (req,res) => {
  res.setHeader("Cache-Control","no-store");
  res.setHeader("X-Content-Type-Options","nosniff");
  res.setHeader("Content-Security-Policy","default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; img-src 'self'; font-src 'self'; form-action 'self'; frame-ancestors 'none'");
  const page = pages.get(req.url);
  if (req.method === "GET" && page) {
    res.setHeader("Content-Type", page.type);
    return res.end(page.body);
  }
  if(req.method!=="POST" || req.url!=="/reading"){res.statusCode=404;return res.end();}
  res.setHeader("Content-Type","application/json");
  try {
    let body="";for await(const chunk of req){body+=chunk;if(body.length>2048)throw Error("Invalid request");}
    res.end(JSON.stringify(readProfile(body)));
  } catch {res.statusCode=400;res.end(JSON.stringify({error:"Enter a valid adult birth date and choose a question."}));}
});
server.listen(4173,"127.0.0.1",()=>console.log("Private prototype: http://127.0.0.1:4173"));
