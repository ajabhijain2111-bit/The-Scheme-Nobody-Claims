// Loaded only into the local Next server by journey.mjs --live-fallback.
if(!process.send||process.env.GOOGLE_GENERATIVE_AI_API_KEY!=="simulated-limit"){
  throw Error("Run through the fallback journey");
}
const original=globalThis.fetch;
globalThis.fetch=async(input,init)=>{
  const host=new URL(input instanceof Request?input.url:input).hostname;
  if(host==="generativelanguage.googleapis.com"){
    process.send("Gemini 429 (simulated)");
    return Response.json({error:{code:429,message:"Resource exhausted",status:"RESOURCE_EXHAUSTED"}},{status:429});
  }
  const response=await original(input,init);
  if(host==="api.groq.com")process.send("Groq "+response.status);
  return response;
};
