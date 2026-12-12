import test from "node:test";
import assert from "node:assert/strict";
import {familyModel} from "../lib/providers.ts";

const keys = {GOOGLE_GENERATIVE_AI_API_KEY:"test",GROQ_API_KEY:"test"};
const input = {prompt:[{role:"user",content:[{type:"text",text:"Synthetic 1234 5678 9012"}]}]};

test("no keys gives offline guidance", async () => {
  await assert.rejects(familyModel({}).doGenerate(input), /offline demo/);
});

test("Gemini throttling falls back in order and masks digits before network",async t=>{
  const calls=[];
  t.mock.method(globalThis,"fetch",async (url,init)=>{
    const payload=JSON.parse(init.body);
    calls.push([String(url),payload.model,init.body]);
    if(calls.length<3) return Response.json({error:{message:"busy"}},{status:429});
    return Response.json({choices:[{index:0,message:{role:"assistant",content:"ok"},finish_reason:"stop"}],
      usage:{prompt_tokens:1,completion_tokens:1,total_tokens:2}});
  });
  const result=await familyModel(keys).doGenerate(input);
  assert.equal(result.content[0].text,"ok");
  assert.match(calls[0][0],/gemini-3.1-flash-lite/);
  assert.deepEqual(calls.slice(1).map(c=>c[1]),["openai/gpt-oss-20b","openai/gpt-oss-120b"]);
  assert.ok(calls.every(c=>c[2].includes("[redacted]")&&!c[2].includes("5678")));
});

test("Groq never receives image prompts",async t=>{
  const fetch=t.mock.method(globalThis,"fetch",async()=>{throw Error("unexpected")});
  const image={type:"file",mediaType:"image/png",data:new Uint8Array([0])};
  await assert.rejects(familyModel({GROQ_API_KEY:"test"}).doStream({
    prompt:[{role:"user",content:[image]}]
  }),/require Gemini/);
  assert.equal(fetch.mock.callCount(),0);
});
