import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {once} from "node:events";
import {mkdir,readFile} from "node:fs/promises";
import {createServer} from "node:net";
import {setTimeout as sleep} from "node:timers/promises";
import {chromium} from "playwright-core";
import {PDFDocument} from "pdf-lib";

const live=process.argv.includes("--live");
const testing=process.argv.includes("--testing");
const samples=process.argv.includes("--save-samples");
const fallback=process.argv.includes("--live-fallback");
if([testing,live,fallback].filter(Boolean).length>1)throw Error("Choose one browser mode");
if(fallback&&!process.env.GROQ_API_KEY)throw Error("Live fallback requires Groq");
if(live&&!process.env.GOOGLE_GENERATIVE_AI_API_KEY)throw Error("Live browser check requires Gemini");
const socket=createServer();
socket.listen(0,"127.0.0.1");
await once(socket,"listening");
const port=socket.address().port;
socket.close();
await once(socket,"close");
const origin="http://127.0.0.1:"+port;
const preload=fallback?["--import","./scripts/simulate-gemini-limit.mjs"]:[];
const server=testing?spawn("python",["-m","http.server",String(port),"--bind","127.0.0.1","--directory",".test-site/out"],{windowsHide:true,stdio:"ignore"}):spawn(process.execPath,[...preload,"node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p",String(port)],{
  windowsHide:true,stdio:fallback?["ignore","inherit","inherit","ipc"]:"inherit",
  env:{...process.env,EVE_BASE_URL:"",
    GOOGLE_GENERATIVE_AI_API_KEY:fallback?"simulated-limit":live?process.env.GOOGLE_GENERATIVE_AI_API_KEY:"",
    GROQ_API_KEY:fallback?process.env.GROQ_API_KEY:""}
});
const attempts=[];
server.on("message",message=>{if(typeof message==="string")attempts.push(message)});
let browser;
try {
  for(let i=0;i<60;i++){
    assert.equal(server.exitCode,null,"Run npm run build first");
    if(await fetch(origin).then(r=>r.ok).catch(()=>false))break;
    await sleep(250);
  }
  browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||"msedge",headless:true});
  const page=await browser.newPage({viewport:{width:375,height:812},acceptDownloads:true});
  page.setDefaultTimeout(12000);
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",msg=>{if(msg.type()==="error")errors.push(msg.location().url+" "+msg.text())});
  let allowed="";
  page.on("request",req=>{
    if(allowed&&req.url()===origin+allowed&&req.method()==="POST"){allowed="";return}
    if(req.url().startsWith("http") && (!req.url().startsWith(origin+"/")||req.url().includes("/api/")))errors.push("Unexpected browser request");
  });
  const at=selector=>page.locator(selector);
  const reset=()=>at("main > header:first-child button:last-child").click();
  await page.goto(origin,{waitUntil:"networkidle"});
  const chat=at(".chat");
  const full=()=>chat.getByRole("button",{name:"See full checklist"}).click();
  await chat.getByText("I’m a widow",{exact:true}).click();
  assert.match(await at(".reply").innerText(),/registrar/);
  await at(".one").getByText("Yes",{exact:true}).click();
  await chat.getByText("Choose my papers").click();
  await at(".picker").getByText("Ration card",{exact:true}).click();
  await at(".picker button").click();
  assert.match(await at(".have").innerText(),/Ration card/);
  await full();
  await page.getByText("Potential matches (1)",{exact:true}).waitFor();
  await reset();
  if(testing){
    assert.equal(await chat.getByText("Upload a document").count(),0);
    await at(".lang").click();
    await chat.locator("textarea").fill("मैं विधवा हूँ। मेरे पास राशन कार्ड है। मृत्यु प्रमाण पत्र नहीं है।");
    await chat.locator("form button").click();
    await at(".reply").waitFor();
    assert.match(await at(".reply").innerText(),/रजिस्ट्रार/);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await at(".lang").click();
    await reset();
  }
  // Keep only the final layout pass of the rasterised PDF.
  await page.evaluate(()=>{
    const proto=CanvasRenderingContext2D.prototype;
    const original=proto.fillText;
    proto.fillText=function(value,...args){
      if(value.startsWith("HaqMitra AI"))window.checklistLines=[];
      window.checklistLines?.push(value);
      return original.call(this,value,...args);
    };
  });
  for(const [i,count] of [4,2,0,5].entries()){
    await at(".samples button").nth(count===5?0:i).click();
    if(count===5)await page.getByLabel("Does the family lack a permanent home?").selectOption("true");
    await page.getByText("Potential matches ("+count+")",{exact:true}).waitFor();
    assert.equal(await at(".paths section").count(),count);
    if(i===0){
      await at("#papers summary").click();
      if(testing){
        assert.equal(await at('input[type="file"],.guide form').count(),0);
        await at("#papers .fields").waitFor();
      }else await at(".upload").waitFor();
      const report=await at("#papers").innerText();
      for(const pattern of [/Spellings differ/,/Validity unknown/,/Missing\./])assert.match(report,pattern);
      const tasks=at(".paths section").first().locator("input");
      assert.ok(await tasks.last().isDisabled());
      await tasks.first().check();
      assert.equal(await at("progress").first().getAttribute("value"),"33");
    }
    for(const lang of ["en","hi"]){
      assert.equal(await at("main").getAttribute("lang"),lang);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      if(i===0)assert.equal(await at("progress").first().getAttribute("value"),"33");
      const [download]=await Promise.all([page.waitForEvent("download"),at(".pdf").click()]);
      assert.equal(download.suggestedFilename(),"HaqMitra-"+lang+".pdf");
      const pdf=await PDFDocument.load(await readFile(await download.path()));
      assert.equal(pdf.getPageCount(),1);
      const {width,height}=pdf.getPage(0).getSize();
      assert.equal(Math.round(width),595);
      assert.equal(Math.round(height),842);
      const lines=await page.evaluate(()=>window.checklistLines);
      assert.equal(lines.filter(line=>/^\d+\. /.test(line)).length,await at(".paths input").count());
      if(i===0)assert.ok(lines.join(" ").includes(lang==="en"?"(After step 2)":"(पहले चरण 2)"));
      assert.ok(lines.join(" ").includes(lang==="en"?"Source —":"स्रोत —"));
      if(samples&&i===0){
        assert.ok(lines.join(" ").includes("33%"));
        await mkdir("demo-pdfs",{recursive:true});
        await download.saveAs("demo-pdfs/HaqMitra-"+lang+".pdf");
      }
      console.log("Sample",i+1,lang,"A4 download verified");
      await at(".lang").click();
    }
    if(i===0){
      await at("#answers select").first().selectOption("false");
      await page.getByText("Potential matches (2)",{exact:true}).waitFor();
      assert.equal(await at(".paths input:checked").count(),0);
    }
    await reset();
  }
  await at(".guided").click();
  assert.equal(await at("#results article small").first().innerText().then(s=>s.toLowerCase()),"more information required");
  await at("#papers summary").click();
  assert.equal(await at("#papers .fields input").first().inputValue(),"");
  if(testing)await page.getByRole("button",{name:"Yes",exact:true}).click();
  else{
    await at(".guide input").fill("haan");
    await at(".guide form button").click();
  }
  assert.equal(await at("#answers select").nth(1).inputValue(),"true");
  await reset();
  assert.deepEqual(errors,[]);
  console.log("Offline journey passed without console errors or AI requests");
  if(live||fallback){
    async function submit(path,button){
      allowed=path;
      const [response]=await Promise.all([
        page.waitForResponse(r=>r.url()===origin+path,{timeout:55000}),button.click()
      ]);
      assert.equal(response.status(),200,path);
      assert.match(response.headers()["cache-control"],/no-store/);
    }
    await at(".guided").click();
    await at(".guide input").fill("I am widowed. I do not have an official death certificate.");
    await submit("/api/extract",at(".guide form button"));
    const confirm=page.getByRole("button",{name:"Confirm",exact:true});
    await confirm.waitFor();
    const widow=page.getByLabel("Is the applicant widowed?");
    const proof=page.getByLabel("Is an official death certificate available?");
    assert.equal(await widow.inputValue(),"undefined");
    assert.equal(await proof.inputValue(),"undefined");
    await confirm.click();
    assert.equal(await widow.inputValue(),"true");
    assert.equal(await proof.inputValue(),"false");
    if(fallback){
      assert.deepEqual(attempts,["Gemini 429 (simulated)","Groq 200"]);
      assert.deepEqual(errors,[]);
      console.log("Simulated Gemini 429 followed by live Groq text review verified");
    }else{
      const {image}=await import("./sample-certificate.mjs");
      await at("#papers summary").click();
      await at(".upload select").selectOption("income");
      await at(".upload input").setInputFiles({name:"sample.png",mimeType:"image/png",buffer:image});
      await submit("/api/document",page.getByRole("button",{name:"Send synthetic image"}));
      const apply=page.getByRole("button",{name:"Apply fields"});
      await apply.waitFor();
      const issued=page.getByLabel("Income certificate issued");
      const expires=page.getByLabel("Printed valid through");
      assert.equal(await issued.inputValue(),"");
      assert.equal(await expires.inputValue(),"");
      await apply.click();
      assert.equal(await issued.inputValue(),"2026-01-12");
      assert.equal(await expires.inputValue(),"2027-01-11");
      assert.deepEqual(errors,[]);
      console.log("Live Gemini text and document review verified");
      await reset();
      await chat.getByText("Upload a document").click();
      await at(".upload select").selectOption("income");
      await at(".upload input").setInputFiles({name:"sample.png",mimeType:"image/png",buffer:image});
      await submit("/api/document",page.getByRole("button",{name:"Send synthetic image"}));
      await apply.click();
      assert.match(await at(".have").innerText(),/Income certificate/);
      await chat.locator("textarea").fill("I am a widow. Annual household income is Rs 72000. I have no death certificate.");
      await submit("/api/extract",chat.locator("form button"));
      await chat.getByText("Widow pension",{exact:true}).waitFor();
      assert.match(await at(".reply").innerText(),/registrar/);
      await full();
      await at("#papers summary").click();
      assert.equal(await issued.inputValue(),"2026-01-12");
      assert.equal(await expires.inputValue(),"2027-01-11");
      assert.deepEqual(errors,[]);
      console.log("Direct upload, chat advice and checklist handoff verified");
    }
  }
}finally{
  await browser?.close();
  server.kill();
}
