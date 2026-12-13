// Run explicitly with node --env-file=.env.local scripts/verify-live.mjs.
// Uses provider quota. Send only the fixed synthetic fixtures below.
import sharp from "sharp";
import {POST as extract} from "../app/api/extract/route.ts";
import {POST as document} from "../app/api/document/route.ts";

const google=process.env.GOOGLE_GENERATIVE_AI_API_KEY;
const groq=process.env.GROQ_API_KEY;
if(!google||!groq||process.env.EVE_BASE_URL)throw Error("Set both dashboard keys and leave EVE_BASE_URL empty");
const fetchProvider=globalThis.fetch;
globalThis.fetch=async(url,init)=>{
  const host=new URL(url).hostname;
  if(!["generativelanguage.googleapis.com","api.groq.com"].includes(host))throw Error("Unexpected destination");
  try{
    const response=await fetchProvider(url,init);
    console.log(host,response.status);
    if(!response.ok){
      const body=await response.clone().json().catch(()=>null);
      const code=body?.error?.status??body?.error?.code;
      if(typeof code==="string"&&/^[A-Za-z_]{2,50}$/.test(code))console.log(code);
    }
    return response;
  }catch(error){
    console.log(host,"transport failure",error.cause?.code??error.name);
    throw error;
  }
};
function request(body,type,headers={}){
  return new Request("http://localhost/",{method:"POST",body,
    headers:{"content-type":type,"content-length":String(Buffer.byteLength(body)),...headers}});
}
async function check(label,response,expected){
  const result=await response.json();
  const ok=response.ok&&Object.keys(result).length===Object.keys(expected).length&&
    Object.entries(expected).every(([key,value])=>result[key]===value);
  console.log(label,response.status,ok?"verified":"failed");
  if(!ok)process.exitCode=1;
}
const text=JSON.stringify({text:"I am widowed. I do not have an official death certificate."});
const facts={widowed:true,deathProof:false};
delete process.env.GROQ_API_KEY;
await check("Gemini text",await extract(request(text,"application/json")),facts);
delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
process.env.GROQ_API_KEY=groq;
await check("Groq text",await extract(request(text,"application/json")),facts);
process.env.GOOGLE_GENERATIVE_AI_API_KEY=google;
const image=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="960" height="300">
  <rect width="100%" height="100%" fill="white"/>
  <g font-family="Arial" font-size="44" fill="black">
    <text x="40" y="70">SAMPLE INCOME CERTIFICATE</text>
    <text x="40" y="155">Issue date: 2026-01-12</text>
    <text x="40" y="235">Expiry date: 2027-01-11</text>
  </g></svg>`)).png().toBuffer();
await check("Gemini document",await document(request(image,"image/png",{
  "x-fictional":"yes","x-document":"income"
})),{type:"income",name:null,birth:null,issued:"2026-01-12",expires:"2027-01-11"});
