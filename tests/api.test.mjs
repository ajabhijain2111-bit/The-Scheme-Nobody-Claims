import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import {POST as extract} from "../app/api/extract/route.ts";
import {POST as document} from "../app/api/document/route.ts";

// Node runs this test file in its own process. Never use developer credentials.
delete process.env.EVE_BASE_URL;
delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
delete process.env.GROQ_API_KEY;
const post=(body,type,headers={})=>new Request("http://localhost/",{
  method:"POST",body,headers:{"content-type":type,"content-length":String(Buffer.byteLength(body)),...headers}
});
const description=()=>post(JSON.stringify({text:"Widowed, no death certificate. 1234 5678 9012"}),"application/json");
const png=await sharp({create:{width:16,height:16,channels:3,background:"white"}}).png().toBuffer();
const upload=()=>post(png,"image/png",{"x-fictional":"yes","x-document":"identity"});
const facts={widowed:true,deathProof:false};
const gemini=value=>Response.json({candidates:[{content:{role:"model",parts:[{text:JSON.stringify(value)}]},finishReason:"STOP"}],
  usageMetadata:{promptTokenCount:5,candidatesTokenCount:8,totalTokenCount:13}});

test("dashboard APIs work without Eve and isolate image traffic",async t=>{
  const calls=[];
  let reply;
  t.mock.method(globalThis,"fetch",async(url,init)=>{
    calls.push({url:String(url),body:init.body});
    return reply(String(url));
  });
  assert.equal((await extract(description())).status,503);
  process.env.GROQ_API_KEY="test";
  assert.equal((await document(upload())).status,503);
  assert.equal((await extract(post('{"text":1}',"application/json"))).status,400);
  assert.equal(calls.length,0);
  const groq=()=>Response.json({choices:[{index:0,message:{role:"assistant",content:JSON.stringify(facts)},finish_reason:"stop"}],
    usage:{prompt_tokens:5,completion_tokens:8,total_tokens:13}});
  reply=groq;
  assert.deepEqual(await (await extract(description())).json(),facts);
  assert.match(calls[0].url,/api\.groq\.com/);
  process.env.GOOGLE_GENERATIVE_AI_API_KEY="test";
  reply=()=>gemini(facts);
  assert.deepEqual(await (await extract(description())).json(),facts);
  assert.match(calls[1].url,/googleapis\.com/);
  reply=url=>url.includes("googleapis.com")?Response.json({error:{message:"busy"}},{status:429}):groq();
  assert.deepEqual(await (await extract(description())).json(),facts);
  assert.equal(calls.length,4);
  for(const {body} of calls){
    assert.ok(body.includes("[redacted]")&&!body.includes("5678"));
  }
  reply=()=>gemini({widowed:"yes",name:"Demo"});
  assert.equal((await extract(description())).status,422);
  const record={type:"identity",name:"Demo",birth:null,issued:null,expires:null};
  reply=()=>gemini(record);
  assert.deepEqual(await (await document(upload())).json(),record);
  assert.match(calls.at(-1).body,/image\/jpeg/);
  reply=()=>Response.json({error:{message:"busy"}},{status:429});
  assert.equal((await document(upload())).status,422);
  assert.equal(calls.length,7);
  assert.ok(calls.slice(-2).every(call=>call.url.includes("googleapis.com")));
});
