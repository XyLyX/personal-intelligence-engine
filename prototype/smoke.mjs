import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
const child=spawn(process.execPath,["--experimental-strip-types","prototype/server.mjs"],{stdio:["ignore","pipe","inherit"]});
try {
  await Promise.race([once(child.stdout,"data"),once(child,"exit").then(()=>{throw Error("Server exited");}),new Promise((_,reject)=>setTimeout(()=>reject(Error("Startup timeout")),5000).unref())]);
  const base="http://127.0.0.1:4173";
  const page=await fetch(base);
  assert.equal(page.status,200);
  assert.equal(page.headers.get("cache-control"),"no-store");
  assert.match(await page.text(),/What would you like to understand today/);
  const read=body=>fetch(base+"/reading",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  const input={dob:"1974-08-24",timezone:"Asia/Dubai",focus:"Relationships"};
  const response=await read(input);assert.equal(response.status,200);
  const r=await response.json();assert.equal(r.status,"TEST_ONLY");assert.equal(r.core.driver.operational,6);assert.equal(r.core.conductor.operational,8);assert.equal(r.grid.frequencies[4],2);assert.equal(r.grid.frequencies[6],0);
  assert.ok(r.claims.length>0);assert.ok(r.narrative.disclaimer);
  for(const claim of r.claims)for(const ref of claim.signal_refs)assert.ok(r.signals.some(s=>s.signal_id===ref));
  const other=await (await read({...input,focus:"Personal growth"})).json();
  for(const key of ["grid","core","cycles","signals","relationships","evidence"])assert.deepEqual(r[key],other[key]);
  for(const bad of [{dob:"2001-02-29"},{dob:"2999-01-01"},{timezone:"Invalid/Zone"},{focus:"Unknown"}])assert.equal((await read({...input,...bad})).status,400);
  console.log("Prototype smoke passed");
}finally{child.kill();}
