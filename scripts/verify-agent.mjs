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
for(const key of ["GROQ_API_KEY","GOOGLE_GENERATIVE_AI_API_KEY","EVE_BASE_URL"])delete env[key];
const child=spawn(process.execPath,["node_modules/eve/bin/eve.js","dev","--no-ui","--host","127.0.0.1","--port",String(port)],{env,windowsHide:true,stdio:["ignore","ignore","inherit"]});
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
}finally{
  child.kill();
}
