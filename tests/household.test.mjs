import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
import {createHmac} from "node:crypto";
import {notices} from "../lib/household.ts";
import {account} from "../hosting/account.mjs";
import * as notifications from "../hosting/alerts.mjs";
import data from "../data/fictional.json" with {type:"json"};
function database(){
  const db=new DatabaseSync(":memory:");
  db.exec(readFileSync("hosting/drizzle/0000_family.sql","utf8"));
  return {
    prepare(sql){
      const query=db.prepare(sql);
      let args=[];
      return {
        bind(...values){args=values;return this},
        run(){return {meta:query.run(...args)}},
        first(){return query.get(...args)},
        all(){return {results:query.all(...args)}}
      };
    },
    batch(list){return list.map(x=>x.run())}
  };
}
const people=[
  {alias:"Asha",facts:{student:true,lowIncome:true},reminders:[
    {kind:"document",title:"Proof",date:"2027-01-12"},
    {kind:"document",title:"Later",date:"2027-01-13"}]},
  {alias:"Dadi",facts:{senior:true,uncovered:true},reminders:[
    {kind:"application",title:"Senior pension",date:"2026-12-13"},
    {kind:"document",title:"Card",date:"2026-12-12"},
    {kind:"application",title:"Other",date:""}]}
];
test("member-specific matches and 30-day window distinguish missing, expired and due today",()=>{
  const list=notices(people,"2026-12-13");
  assert.deepEqual(list.map(n=>[n.member,n.title,n.days]),[
    ["Dadi","Card",-1],["Dadi","Senior pension",0],["Asha","Proof",30],["Asha","Girls scholarship",null],["Dadi","Other",null]
  ]);
});
const origin="https://test.invalid";
const user=env=>async(uid,body,site=origin)=>{
  const headers={"content-type":"application/json",origin:site};
  if(uid)headers["oai-authenticated-user-id"]=uid;
  const r=await account(new Request(origin+"/family-api",{headers,method:body?"POST":"GET",body:JSON.stringify(body)}),env,data,notifications);
  assert.match(r.headers.get("cache-control"),/no-store/);
  return r.json();
};
test("households enforce consent, isolation, single use, read-only sharing and deletion",async()=>{
  const env={DB:database()},ask=user(env);
  assert.equal((await ask("",{op:"create"})).error,401);
  assert.equal((await ask("me",{op:"create"},"https://other.invalid")).error,403);
  await ask("me",{op:"create"});
  const save={op:"save",members:people,revision:0};
  assert.equal((await ask("me",{...save,members:[{...people[0],facts:{accountNumber:"123"}}]})).error,400);
  assert.deepEqual((await ask("me",save)).members,people);
  assert.equal((await ask("me",save)).error,409);
  assert.equal((await ask("stranger")).members,undefined);
  const invite=async()=>({op:"join",label:"Sibling",code:(await ask("me",{op:"invite"})).code});
  const old=await invite();
  env.DB.prepare("UPDATE households SET expires=0").run();
  assert.equal((await ask("guest",old)).error,409);
  const join=await invite();
  assert.deepEqual((await ask("guest",join)).members,people);
  assert.equal((await ask("other",join)).error,409);
  assert.equal((await ask("guest",save)).error,403);
  assert.equal((await ask("guest",{op:"delete"})).error,403);
  const {viewers}=await ask("me");
  await ask("me",{op:"remove",handle:viewers[0].handle});
  assert.equal((await ask("guest")).joined,false);
  await ask("guest",await invite());
  await ask("me",{op:"delete"});
  assert.equal((await ask("guest")).joined,false);
});
test("news links use official IDs and filter unrelated press releases",()=>{
  assert.deepEqual(notifications.extractNews("<a title='Scholarship scheme opens' href='/PressReleaseDetail.aspx?PRID=123456'><a title='Sports' href='/PressReleaseDetail.aspx?PRID=555555'>"),[{id:"123456",title:"Scholarship scheme opens"}]);
});
test("missed runs catch up once per window without alerting on removal, reordering or unknown dates",async()=>{
  const reminder={kind:"document",member:"Dadi",title:"Certificate",date:"2027-01-01"};
  const run=(days,previous,news=[])=>notifications.reminderState([{...reminder,days}],news,previous);
  const first=await run(29,null,[{id:"23"},{id:"45"}]);
  assert.equal(first.notify,true);
  assert.doesNotMatch(first.state,/Dadi|Certificate/);
  assert.equal((await run(28,first.state,[{id:"45"},{id:"23"}])).notify,false);
  assert.equal((await run(15,first.state)).notify,false);
  const next=await run(12,first.state);
  assert.equal(next.notify,true);
  assert.equal((await run(9,next.state)).notify,false);
  assert.equal((await run(9,next.state,[{id:"99"}])).notify,true);
  assert.equal((await run(6,next.state)).notify,true);
  for(const days of [31,null,-2])assert.equal((await run(days,null)).notify,false);
  for(const days of [30,14,7,3,1,0,-1])assert.equal((await run(days,null)).notify,true);
});
test("WhatsApp requires signed opt-in, skips duplicates, keeps member details out and handles STOP",async t=>{
  const env={DB:database(),WA_TOKEN:"test",WA_PHONE_ID:"123",WA_APP_SECRET:"test",WA_VERIFY_TOKEN:"test",WA_TEMPLATE:"notice",WA_LANGUAGE:"en",WA_GRAPH_VERSION:"v1.0",WA_NUMBER:"123456789",DIGEST_SECRET:"test"};
  const ask=user(env);
  await ask("me",{op:"create"});
  await ask("me",{op:"save",members:people,revision:0});
  const link=new URL((await ask("me",{op:"subscribe"})).link);
  const webhook=(text,secret)=>{
    const body=JSON.stringify({entry:[{changes:[{value:{metadata:{phone_number_id:"123"},messages:[{from:"1234567890",text:{body:text}}]}}]}]});
    const signature=createHmac("sha256",secret).update(body).digest("hex");
    return notifications.webhook(new Request(origin,{method:"POST",body,headers:{"x-hub-signature-256":"sha256="+signature}}),env);
  };
  const start=link.searchParams.get("text");
  assert.equal((await webhook(start,"wrong")).status,403);
  assert.equal((await ask("me")).linked,false);
  await webhook(start,"test");
  assert.equal((await ask("me")).linked,true);
  let sent=0,attempts=0;
  t.mock.method(globalThis,"fetch",async(url,init)=>{
    if(url.includes("pib.gov.in"))return new Response("");
    assert.ok(!init.body.includes("Asha")&&!init.body.includes("pension"));
    if(++attempts===1)return new Response("",{status:503});
    sent++;
    return Response.json({});
  });
  const run=()=>notifications.digest(new Request(origin,{method:"POST",headers:{authorization:"Bearer test"}}),env,notices);
  assert.equal((await run()).status,502);
  await run();await run();
  assert.equal(attempts,2);
  assert.equal(sent,1);
  await webhook("STOP","test");
  await webhook(start,"test");
  assert.equal((await ask("me")).linked,false);
  await run();
  assert.equal(sent,1);
});
