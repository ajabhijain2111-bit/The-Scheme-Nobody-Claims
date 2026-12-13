import assert from "node:assert/strict";
import test from "node:test";
import {runDigest} from "../scripts/send-digest.mjs";

test("the reminder runner makes no request without explicit activation and a secret",async()=>{
  const never=()=>assert.fail("unexpected request");
  for(const env of [{},{DIGEST_SECRET:"test"},{HAQMITRA_SEND_REMINDERS:"false"}]){
    assert.deepEqual(await runDigest(env,never),{enabled:false});
  }
  await assert.rejects(runDigest({HAQMITRA_SEND_REMINDERS:"true"},never),/DIGEST_SECRET/);
});

test("an enabled job checks acceptance and reports failures without retrying a send",async()=>{
  const env={HAQMITRA_SEND_REMINDERS:"true",DIGEST_SECRET:"test"};
  let calls=0;
  const result=await runDigest(env,async(url,options)=>{
    calls++;
    assert.equal(new URL(url).pathname,"/daily-alerts");
    assert.equal(options.method,"POST");
    assert.equal(options.redirect,"error");
    assert.equal(options.headers.Authorization,"Bearer test");
    return Response.json({accepted:2,failed:0});
  });
  assert.equal(calls,1);
  assert.deepEqual(result,{enabled:true,accepted:2});
  await assert.rejects(runDigest(env,async()=>new Response(null,{status:503})),/503/);
  await assert.rejects(runDigest(env,async()=>Response.json({accepted:1,failed:1})),/Unexpected/);
});
