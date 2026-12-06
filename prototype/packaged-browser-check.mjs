import { chromium } from "playwright";
import { createServer } from "node:http";
import { once } from "node:events";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { mock } from "node:test";
import assert from "node:assert/strict";
import endpoint from "../netlify/functions/reading.mjs";
import acceptance from "../knowledge/reviews/production-dictionary-v0.1.0-founder-acceptance.json" with {type:"json"};
import completed from "../knowledge/interpretations/v15-first-slot-completed-records.json" with {type:"json"};
import ledger from "../knowledge/reviews/v15-first-slot-founder-approval-ledger.json" with {type:"json"};

const files = new Map(await Promise.all([
 ["/", "index.html", "text/html; charset=utf-8"],
 ["/about.html", "about.html", "text/html; charset=utf-8"],
 ["/faq.html", "faq.html", "text/html; charset=utf-8"],
 ["/contact.html", "contact.html", "text/html; charset=utf-8"],
 ["/privacy.html", "privacy.html", "text/html; charset=utf-8"],
 ["/terms.html", "terms.html", "text/html; charset=utf-8"],
 ["/founder.html", "founder.html", "text/html; charset=utf-8"],
 ["/pricing.html", "pricing.html", "text/html; charset=utf-8"],
 ["/numbers.html", "numbers.html", "text/html; charset=utf-8"],
 ["/number-1.html", "number-1.html", "text/html; charset=utf-8"],
 ["/number-2.html", "number-2.html", "text/html; charset=utf-8"],
 ["/number-3.html", "number-3.html", "text/html; charset=utf-8"],
 ["/number-4.html", "number-4.html", "text/html; charset=utf-8"],
 ["/number-5.html", "number-5.html", "text/html; charset=utf-8"],
 ["/number-6.html", "number-6.html", "text/html; charset=utf-8"],
 ["/number-7.html", "number-7.html", "text/html; charset=utf-8"],
 ["/number-8.html", "number-8.html", "text/html; charset=utf-8"],
 ["/number-9.html", "number-9.html", "text/html; charset=utf-8"],
 ["/feedback.html", "feedback.html", "text/html; charset=utf-8"],
 ["/brand/loshunine-mark.svg", "brand/loshunine-mark.svg", "image/svg+xml"],
 ["/brand/loshunine-reverse.svg", "brand/loshunine-reverse.svg", "image/svg+xml"],
 ["/brand/loshunine-light.svg", "brand/loshunine-light.svg", "image/svg+xml"],
 ["/brand/loshunine-mono.svg", "brand/loshunine-mono.svg", "image/svg+xml"],
 ["/brand/loshunine-wordmark.svg", "brand/loshunine-wordmark.svg", "image/svg+xml"],
 ["/brand/loshunine-lockup.svg", "brand/loshunine-lockup.svg", "image/svg+xml"],
 ["/brand/loshunine-16.png", "brand/loshunine-16.png", "image/png"],
 ["/brand/loshunine-32.png", "brand/loshunine-32.png", "image/png"],
 ["/brand/loshunine-180.png", "brand/loshunine-180.png", "image/png"],
 ["/brand/loshunine-512.png", "brand/loshunine-512.png", "image/png"],
 ["/inter.woff", "inter.woff", "font/woff"],
 ["/fraunces.woff", "fraunces.woff", "font/woff"],
 ["/inter.woff2", "inter.woff2", "font/woff2"],
 ["/fraunces.woff2", "fraunces.woff2", "font/woff2"],
].map(async ([path,name,type])=>[path,{type,body:await readFile("staging-dist/"+name)}])));
const [accepted,other]=await Promise.all([
 readFile("knowledge/interpretations/production-dictionary-v0.1.0-completed-test-only.yaml","utf8"),
 readFile("knowledge/interpretations/production-dictionary-v0.1.0-candidate.yaml","utf8"),
]);
const reviewed=stream=>stream.replace(/^release_status: TEST_ONLY$/m,"release_status: REVIEWED");
Object.assign(process.env,{
 LOSHUTALK_READING_MODE:"release",LOSHUTALK_RELEASE_DICTIONARY_VERSION:acceptance.dictionary_version,
 LOSHUTALK_RELEASE_ENTRIES:JSON.stringify(completed.entries.map(entry=>({...entry,status:"RELEASED"}))),
 LOSHUTALK_RELEASE_LEDGER:JSON.stringify(ledger),LOSHUTALK_FOUNDER_ID:"Navvin",
});
mock.timers.enable({apis:["Date"],now:Date.parse("2026-12-05T08:00:00Z")});
const server=createServer(async(req,res)=>{
 const file=files.get(req.url);
 if(req.method==="GET"&&file){
  res.writeHead(200,{"Content-Type":file.type,"Cache-Control":"no-store",
   "Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; img-src 'self'; font-src 'self'; form-action 'self'; frame-ancestors 'none'"});
  res.end(file.body);
  return;
 }
 if(req.method!=="POST"||req.url!=="/reading"){res.writeHead(404).end();return;}
 const chunks=[];
 for await(const chunk of req)chunks.push(chunk);
 const result=await endpoint(new Request("https://local.test/reading",{method:"POST",body:Buffer.concat(chunks)}),{});
 res.writeHead(result.status,Object.fromEntries(result.headers));
 res.end(await result.text());
});
server.listen(0,"127.0.0.1");
await once(server,"listening");
const url="http://127.0.0.1:"+server.address().port;
const folder="ci/screenshots";
await mkdir(folder,{recursive:true});
const checks=[];
let browser;
const request=(focus,dob="1990-01-01")=>fetch(url+"/reading",{method:"POST",body:JSON.stringify({
 dob,timezone:"Asia/Dubai",focus})});
try{
 for(const [label,dictionary] of [["wrong semantic hash",reviewed(other)],["accepted TEST_ONLY",accepted]]){
  process.env.LOSHUTALK_RELEASE_DICTIONARY=dictionary;
  const response=await request("Relationships");
  assert.equal(response.status,503,label);
  assert.equal(response.headers.get("cache-control"),"no-store");
  assert.equal((await response.json()).grid,undefined);
  checks.push({label,status:503});
 }
 const originalMode=process.env.LOSHUTALK_READING_MODE;
 process.env.LOSHUTALK_READING_MODE="public-beta";
 process.env.LOSHUTALK_PUBLIC_BETA_SITE_ID="synthetic-public-site";
 const publicContext={site:{id:"synthetic-public-site"},account:{id:"6b11ef5f8ded50ea1a71d515"},deploy:{context:"production"}};
 const publicRequest=(host,context,focus="Relationships",extra={})=>endpoint(new Request("https://"+host+"/reading",{method:"POST",body:JSON.stringify({
   dob:"1990-01-01",timezone:"Asia/Dubai",focus,...extra,
 })}),context);
 try{
  const result=await publicRequest("loshunine.com",publicContext);
  assert.equal(result.status,200);
  assert.equal(result.headers.get("cache-control"),"no-store");
  const reading=await result.json();
  assert.equal(reading.status,"PUBLIC_BETA");
  assert.equal(reading.dictionaryHash,acceptance.completed_hash);
  assert.ok(reading.approvedGuidance.length||reading.fallback);
  for(const [host,context] of [
   ["example.test",publicContext],
   ["loshunine.com",{...publicContext,site:{id:"wrong-site"}}],
   ["loshunine.com",{...publicContext,account:{id:"wrong-team"}}],
   ["loshunine.com",{...publicContext,deploy:{context:"deploy-preview"}}],
  ])assert.equal((await publicRequest(host,context)).status,403);
  for(const focus of ["Family and harmony","Money and resources"]){
   const deferred=await publicRequest("loshunine.com",publicContext,focus);
   assert.equal(deferred.status,422);
   assert.equal((await deferred.json()).grid,undefined);
  }
  assert.equal((await publicRequest("loshunine.com",publicContext,"Relationships",{narration:"generated"})).status,400);
 }finally{
  process.env.LOSHUTALK_READING_MODE=originalMode;
  delete process.env.LOSHUTALK_PUBLIC_BETA_SITE_ID;
 }
 process.env.LOSHUTALK_RELEASE_DICTIONARY=reviewed(accepted);
 for(const focus of ["Family and harmony","Money and resources"]){
  const response=await request(focus);
  assert.equal(response.status,422);
  const data=await response.json();
  assert.equal(data.code,"CONCERN_IN_DEVELOPMENT");
  assert.equal(data.grid,undefined);
 }
 let fallbackCase;
 for(const [focus,dob] of [["Personal growth","1990-01-04"],["Relationships","1999-09-09"],["Personal growth","1999-09-09"]]){
  const response=await request(focus,dob);
  assert.equal(response.status,200);
  const reading=await response.json();
  if(reading.fallback){
   const [year,month,day]=dob.split("-");
   fallbackCase=["fallback",focus,[day,month,year].join("/")];
   break;
  }
 }
 assert.ok(fallbackCase,"No fallback among the three evidence cohort cases at the fixed browser instant");
 browser=await chromium.launch({headless:true});
 const mobile=await browser.newPage({viewport:{width:390,height:844}});
 const cdp=await mobile.context().newCDPSession(mobile);
 await cdp.send("Network.enable");
 await cdp.send("Network.emulateNetworkConditions",{
  offline:false,latency:400,downloadThroughput:50000,uploadThroughput:50000,
 });
 await mobile.addInitScript(()=>{
  new PerformanceObserver(list=>{
   globalThis.betaLcp=list.getEntries().at(-1)?.startTime;
  }).observe({type:"largest-contentful-paint",buffered:true});
 });
 await mobile.goto(url);
 await mobile.evaluate(()=>document.fonts.ready.then(()=>true));
 await mobile.waitForFunction(()=>globalThis.betaLcp>0);
 const throttledLcpMs=Math.round(await mobile.evaluate(()=>globalThis.betaLcp));
 console.log("Throttled 3G mobile LCP:",throttledLcpMs,"ms");
 checks.push({label:"throttled mobile LCP",latency_ms:400,download_bytes_per_second:50000,lcp_ms:throttledLcpMs});
 await mobile.close();
 for(const [name,width,height] of [["desktop",1440,1000],["mobile",390,844],["small-mobile",320,720]]){
  const page=await browser.newPage({viewport:{width,height},timezoneId:"Asia/Dubai",reducedMotion:"reduce"});
  const errors=[];
  page.on("pageerror",error=>errors.push(error.message));
  await page.goto(url);
  await page.waitForFunction(()=>document.querySelector('header .wordmark img').naturalWidth>0);
  assert.deepEqual(await page.getByRole("radio").evaluateAll(radios=>radios.map(radio=>radio.value)),
   ["Relationships","Career and business","Life direction","Personal growth"]);
  assert.equal(await page.locator("#choices .deferred-concern").count(),2);
  for(const name of ["Family & harmony","Money & resources"]){
   const card=page.locator(".deferred-concern").filter({hasText:name});
   assert.equal(await card.getByText("In development",{exact:true}).isVisible(),true);
   assert.equal(await card.getByRole("radio").count(),0);
  }
  await page.evaluate(()=>document.fonts.ready.then(()=>true));
  assert.ok(await page.evaluate(()=>[...document.fonts].filter(font=>font.status==="loaded").length>=2));
  await page.screenshot({path:folder+"/release-"+name+"-onboarding.png",fullPage:true});
  for(const [kind,focus,dob] of [["contextual","Relationships","01/01/1990"],fallbackCase]){
   await page.getByRole("radio",{name:new RegExp(focus.replace(' and ',' & '),'i')}).check();
   await page.locator("#full-name").fill("Beta Example");
   await page.locator("#dob").fill(dob);
   const response=page.waitForResponse(r=>r.url()===url+"/reading");
   await page.locator("#submit").click();
   const result=await response;
   assert.equal(result.status(),200);
   assert.equal((await result.allHeaders())["cache-control"],"no-store");
   const reading=await result.json();
   assert.equal(reading.dictionaryHash,acceptance.completed_hash);
   await page.locator("#result").waitFor({state:"visible"});
   assert.equal((await page.locator("#grid .cell strong").allTextContents()).join(""),"492357816");
   if(kind==="fallback"){
    assert.ok(reading.fallback?.themes.length>=2,"One of the evidence cohort cases must show a fallback");
    assert.equal(await page.getByText(reading.fallback.notice,{exact:true}).isVisible(),true);
    for(const theme of reading.fallback.themes)
      assert.equal(await page.getByText(theme.theme.toLowerCase()+" · digit "+theme.digit,{exact:true}).isVisible(),true);
   }else{
    assert.ok(reading.approvedGuidance.length);
    assert.equal(await page.getByText(reading.approvedGuidance[0].question,{exact:true}).isVisible(),true);
   }
   const faq=page.locator("#reading-details > summary");
   if(!await faq.evaluate(summary=>summary.parentElement.open))await faq.click();
   for(const note of reading.methodologyNotes)
    assert.equal(await page.getByText(note.text,{exact:true}).isVisible(),true);
   const summary=page.locator("#released-evidence summary");
   await summary.focus();
   await page.keyboard.press("Enter");
   const details=page.locator("#released-evidence[open]");
   assert.equal(await details.isVisible(),true);
   const text=await details.innerText();
   assert.ok(text.includes(acceptance.completed_hash));
   for(const signal of reading.signalEvidence)
    for(const value of [signal.signal_ref,signal.calculation_ref,"Mapping digit "+signal.mapping.digit,...signal.mapping.sources.map(s=>s.locator)])
      assert.ok(text.includes(value),value);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   await page.screenshot({path:folder+"/release-"+name+"-"+kind+".png",fullPage:true});
   await page.getByRole("button",{name:"Start reflection"}).click();
   const reply=page.locator("#reflection-reply");
   for(const [index,answer] of ["First synthetic reply","Second synthetic reply","Third synthetic reply"].entries()){
    assert.equal(await page.locator("#reflection-progress").innerText(), "Question "+(index+1)+" of 3");
    await reply.fill(answer);
    await page.getByRole("button",{name:index===2?"Finish reflection":"Continue",exact:true}).click();
   }
   assert.equal(await page.locator("#reflection-summary li").count(),3);
   const feedback=await page.request.get(url+"/feedback.html");
   assert.equal(feedback.status(),200);
   assert.match(await feedback.text(),/Email beta feedback/);
   assert.equal(await page.getByRole("link",{name:"Share beta feedback"}).isVisible(),true);
   await page.locator("#clear").click();
   assert.equal(await page.locator("#reflection-summary li").count(),0);
   assert.equal(await page.locator("#result").isVisible(),false);
   assert.equal(await page.locator("#dob").inputValue(),"");
   assert.equal(await page.locator("#released-evidence").count(),0);
   assert.deepEqual(await page.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0]);
   checks.push({name,kind,status:200,displayed_signals:reading.signalEvidence.length});
  }
  assert.deepEqual(errors,[]);
  await page.close();
 }
 await writeFile(folder+"/packaged-browser-check.json",JSON.stringify({dictionary_hash:acceptance.completed_hash,
  environment:"local CI HTTP harness, no Netlify deployment",checks},null,2)+"\n");
 console.log("Packaged browser checks passed across three viewports.");
}finally{
 await browser?.close();
 server.close();
 mock.timers.reset();
}
