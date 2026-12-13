// Run against a locally built Sites Worker only. Test identities never reach the public host.
import {chromium} from "playwright-core";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import assert from "node:assert/strict";
const worker=(await import(pathToFileURL(resolve(process.argv[2],"dist/server/index.js")).href)).default;
const db=new DatabaseSync(":memory:");
db.exec(readFileSync("hosting/drizzle/0000_family.sql","utf8"));
const DB={
  prepare(sql){
    const stmt=db.prepare(sql);
    let args=[];
    return {bind(...values){args=values;return this},run(){return {meta:stmt.run(...args)}},
      first(){return stmt.get(...args)},all(){return {results:stmt.all(...args)}}};
  },
  batch(statements){return statements.map(s=>s.run())}
};
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||"msedge",headless:true});
try{
  const page=await browser.newPage({viewport:{width:360,height:800}});
  page.setDefaultTimeout(6500);
  const url="https://family.invalid/?family=1";
  let uid="";
  await page.route("**/*",async route=>{
    const req=route.request();
    if(!req.url().startsWith("https://family.invalid/"))return route.abort();
    if(req.url().endsWith("/family-news"))return route.fulfill({json:[]});
    const headers=req.headers();
    if(uid)headers["oai-authenticated-user-id"]=uid;
    const result=await worker.fetch(new Request(req.url(),{method:req.method(),headers,body:req.postData()}),{DB});
    await route.fulfill({status:result.status,headers:Object.fromEntries(result.headers),body:Buffer.from(await result.arrayBuffer())});
  });
  const click=name=>page.getByRole("button",{name,exact:true}).click();
  const check=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.goto(url);
  await page.getByText("Sign in with ChatGPT").waitFor();
  uid="owner";
  await page.reload();
  await click("Create my family");
  await click("Add family member");
  await page.getByLabel("Nickname").fill("Dadi");
  await page.getByLabel("Is someone 60 or older?").selectOption("true");
  await page.getByLabel("Does that senior receive no pension?").selectOption("true");
  await page.getByPlaceholder("Income certificate").fill("Income certificate");
  await page.getByLabel("Valid through").fill("2026-01-01");
  await check();
  await click("Save member");
  await page.getByText(/Possible match under demo rules/).waitFor();
  await page.getByText(/Date passed/).waitFor();
  await click("Create invite code");
  const code=await page.locator(".invite").innerText();
  await check();
  uid="viewer";
  await page.reload();
  await page.getByLabel("Your nickname").fill("Helper");
  await page.getByLabel("One-time code").fill(code);
  await click("Join as viewer");
  await page.getByText(/View only/).waitFor();
  assert.equal(await page.getByRole("button",{name:"Edit",exact:true}).count(),0);
  await click("View checklist");
  await page.getByText("Potential matches (1)").waitFor();
  uid="owner";
  await page.goto(url);
  const revoke=page.getByText("Revoke access",{exact:true});
  await revoke.click();
  await revoke.waitFor({state:"detached"});
  uid="viewer";
  await page.reload();
  await page.getByText("Create my family").waitFor();
  console.log("Signed-out, owner, reminder, single-use invitation, viewer checklist and revocation verified");
}finally{await browser.close()}
