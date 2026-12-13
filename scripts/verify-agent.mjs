import {Client} from "eve/client";
import {spawn} from "node:child_process";
import {setTimeout as sleep} from "node:timers/promises";
import assert from "node:assert/strict";
import {createServer} from "node:net";
import {once} from "node:events";

const socket=createServer();
socket.listen(0,"127.0.0.1");
await once(socket,"listening");
const port=socket.address().port;
socket.close();
await once(socket,"close");
const env={...process.env};
const live=process.argv.includes("--live");
delete env.EVE_BASE_URL;
if(!live){
  env.GROQ_API_KEY="";
  env.GOOGLE_GENERATIVE_AI_API_KEY="";
}else if(!env.GROQ_API_KEY&&!env.GOOGLE_GENERATIVE_AI_API_KEY){
  throw Error("Live Eve verification requires a provider key");
}
const child=spawn(process.execPath,["node_modules/eve/bin/eve.js","dev","--no-ui","--host","127.0.0.1","--port",String(port)],{env,windowsHide:true,stdio:"ignore"});
const client=new Client({baseUrl:"http://127.0.0.1:"+port});
try{
  for(let i=0;i<60;i++){
    assert.equal(child.exitCode,null,"Eve exited before readiness");
    const health=await client.health({signal:AbortSignal.timeout(1500)}).catch(()=>null);
    if(health?.status==="ready")break;
    await sleep(500);
  }
  const health=await client.health({signal:AbortSignal.timeout(3000)});
  assert.equal(health.status,"ready");
  console.log("Eve health ready");
  const info=await client.info({signal:AbortSignal.timeout(5000)});
  for(const name of ["screen_family","check_ujjwala","find_schemes"]){
    assert.ok(JSON.stringify(info.tools.static).includes(name),"Missing tool "+name);
  }
  for(const name of ["application-planning","document-verification","eligibility-explanation","multilingual","privacy","welfare-schemes"]){
    assert.ok(JSON.stringify(info.skills.static).includes(name),"Missing skill "+name);
  }
  console.log("Three project tools and six skill definitions found");
  const {session}=await client.sessions.create({signal:AbortSignal.timeout(5000)});
  await session.clear({signal:AbortSignal.timeout(5000)});
  console.log("Empty session created and clear accepted");
  if(live){
    const signal=AbortSignal.timeout(150000);
    async function verifiedReply(delivery,lowIncome){
      const result=await delivery.result({signal});
      assert.equal(result.status,"completed");
      let call,report;
      for await(const event of delivery.stream({signal})){
        if(event.type==="call.requested"&&event.data.capability.name==="screen_family"){
          call=event.data;
          report=undefined;
        }
        if(event.type==="call.settled"&&event.data.callId===call?.callId)report=event.data.output;
      }
      assert.deepEqual(call?.input,{widowed:true,student:true,deathProof:false,lowIncome});
      const expected=["Girls scholarship","Widow pension"];
      assert.deepEqual(report.shortlist.map(m=>m.scheme),lowIncome?expected:[]);
      if(!lowIncome)assert.ok(expected.every(s=>report.excluded.some(m=>m.scheme===s)));
      console.log("Verified screen_family shortlist",report.shortlist.length);
      console.log(result.reply);
      return result;
    }
    const chat=await client.sessions.create({signal,message:
      "Fictional demo in English. I am widowed and my daughter is in class 9. Family income is within the demo limit. I have no death certificate. Use screen_family. Which schemes and what should I do first?"});
    try{
      const first=await verifiedReply(chat.delivery,true);
      assert.match(first.reply,/scholarship/i);
      assert.match(first.reply,/widow/i);
      assert.match(first.reply,/regist/i);
      const followup=await chat.session.send("Correction for this fictional family. Income exceeds the demo limit. Recheck both schemes and explain what changed.",{signal});
      const second=await verifiedReply(followup,false);
      assert.match(second.reply,/income/i);
      assert.match(second.reply,/no longer|not eligible|do not|does not|above|exceed|over the|ineligible|disqualif/i);
    }finally{
      await chat.session.clear({signal:AbortSignal.timeout(5000)});
    }
  }
}catch(error){
  console.error("Eve verification failed",error.name,error.code??"",error instanceof assert.AssertionError?error.message:"");
  process.exitCode=1;
}finally{
  child.kill();
}
