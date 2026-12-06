import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
const server=spawn(process.execPath,["--experimental-strip-types","prototype/server.mjs"],{stdio:["ignore","pipe","inherit"]});
let browser;
try{
 await Promise.race([once(server.stdout,"data"),once(server,"exit").then(()=>{throw Error("Server exited");}),new Promise((_,reject)=>setTimeout(()=>reject(Error("Startup timeout")),5000).unref())]);
 browser=await chromium.launch({headless:true});
 await mkdir("ci/screenshots",{recursive:true});
 for(const [name,width,height] of [["desktop",1440,1000],["mobile",390,844],["small-mobile",320,720]]){
  const page=await browser.newPage({viewport:{width,height},timezoneId:"Asia/Dubai",reducedMotion:"reduce"});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.goto("http://127.0.0.1:4173");
  assert.equal(await page.locator("#birth").isVisible(),false);
  await page.screenshot({path:"ci/screenshots/"+name+"-home.png",fullPage:true});
  await page.getByRole("radio",{name:/relationships/i}).check();
  assert.equal(await page.locator("#birth").isVisible(),true);
  await page.locator("#dob").click();
  assert.equal(await page.locator("#calendar").isVisible(),true);
  await page.locator("#birth-year").selectOption("1984");
  await page.locator("#birth-month").selectOption("3");
  await page.locator("#calendar").screenshot({path:"ci/screenshots/"+name+"-calendar.png"});
  await page.locator("#birth-days").getByRole("button",{name:"24",exact:true}).click();
  assert.equal(await page.locator("#dob").inputValue(),"24/04/1984");
  assert.equal(await page.locator("#calendar").isVisible(),false);
  await page.locator("#full-name").fill("Beta Example");
  await page.locator("#submit").click();
  await page.locator("#result").waitFor({state:"visible"});
  assert.equal(await page.locator("#grid .cell").count(),9);
  assert.equal(await page.locator("#grid .cell strong").allTextContents().then(a=>a.join("")),"492357816");
  assert.match(await page.locator("#grid .cell").first().innerText(),/×3/);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await page.locator("#result").screenshot({path:"ci/screenshots/"+name+"-result.png"});
  await page.locator("#reading-details > summary").click();
  assert.match(await page.locator("#trace").innerText(),/methodology: loshu-v1/);
  await page.locator("#themes summary").first().click();
  await page.locator("#clear").click();
  assert.equal(await page.locator("#result").isVisible(),false);
  assert.equal(await page.locator("#dob").inputValue(),"");
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log("Browser checks passed");
}finally{await browser?.close();server.kill();}
