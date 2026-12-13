const bytes=s=>new TextEncoder().encode(s);
const fingerprint=async s=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes(s))),b=>b.toString(16).padStart(2,"0")).join("");
const send=(data,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store"}});
export function ready(env){
  return ["WA_TOKEN","WA_PHONE_ID","WA_APP_SECRET","WA_VERIFY_TOKEN","WA_TEMPLATE","WA_LANGUAGE","WA_GRAPH_VERSION","DIGEST_SECRET"].every(k=>!!env[k])
    &&/^\d{8,15}$/.test(env.WA_NUMBER)&&/^\d+$/.test(env.WA_PHONE_ID)&&/^v\d+\.\d+$/.test(env.WA_GRAPH_VERSION);
}
export function extractNews(html){
  const items=new Map();
  for(const match of html.matchAll(/<a\s+title=['"]([^<>]{3,350}?)['"]\s+href=['"]\/PressReleaseDetail\.aspx\?PRID=(\d{5,12})['"]/gi)){
    const title=match[1].replaceAll("&amp;","&").replaceAll("&#39;","'").replaceAll("&quot;",'"');
    if(/\b(schemes?|pensions?|scholarships?|yojana|welfare|ration cards?|housing assistance|social security|ayushman|pm-kisan|ujjwala)\b/i.test(title))
      items.set(match[2],{id:match[2],title});
  }
  return [...items.values()].slice(0,20);
}
export async function news(db){
  const now=Date.now();
  const lock=await db.prepare("INSERT INTO jobs(job,stamp) VALUES('news',?) ON CONFLICT(job) DO UPDATE SET stamp=excluded.stamp WHERE stamp<?").bind(now,now-3600000).run();
  if(lock.meta.changes){
    try{
      const r=await fetch("https://www.pib.gov.in/allRel.aspx?reg=3&lang=1",{signal:AbortSignal.timeout(5500)});
      if(!r.ok)throw Error();
      const items=extractNews(await r.text());
      if(items.length)await db.batch(items.map(x=>db.prepare("INSERT OR IGNORE INTO bulletins(id,title,seen) VALUES(?,?,?)").bind(x.id,x.title,now)));
    }catch{/* Keep previously seen announcements available during upstream outages. */}
  }
  return (await db.prepare("SELECT id,title FROM bulletins WHERE seen>? ORDER BY seen DESC,id DESC LIMIT 8").bind(now-30*86400000).all()).results;
}
export async function webhook(request,env){
  if(!ready(env))return send({},503);
  if(request.method==="GET"){
    const p=new URL(request.url).searchParams;
    if(p.get("hub.mode")==="subscribe"&&p.get("hub.verify_token")===env.WA_VERIFY_TOKEN)return new Response(p.get("hub.challenge"),{headers:{"Content-Type":"text/plain"}});
    return send({},403);
  }
  const sig=request.headers.get("x-hub-signature-256")||"";
  if(request.method!=="POST"||!/^sha256=[0-9a-f]{64}$/.test(sig)||Number(request.headers.get("content-length"))>131072)return send({},403);
  const raw=await request.arrayBuffer();
  const key=await crypto.subtle.importKey("raw",bytes(env.WA_APP_SECRET),{name:"HMAC",hash:"SHA-256"},false,["verify"]);
  if(!await crypto.subtle.verify("HMAC",key,Uint8Array.from(sig.slice(7).match(/../g),b=>parseInt(b,16)),raw))return send({},403);
  const data=JSON.parse(new TextDecoder().decode(raw));
  for(const entry of data.entry??[])for(const {value} of entry.changes??[]){
    if(value?.metadata?.phone_number_id!==env.WA_PHONE_ID)continue;
    for(const msg of value.messages??[]){
      const text=msg.text?.body?.trim()??"";
      if(!/^\d{8,15}$/.test(msg.from))continue;
      if(/^(stop|unsubscribe|बंद)$/i.test(text)){
        await env.DB.prepare("UPDATE access SET phone=NULL,linked=NULL,last_digest=NULL,consent=NULL,until_ms=NULL WHERE phone=?").bind(msg.from).run();
      }else if(/^START [a-f0-9]{32}$/.test(text)){
        await env.DB.prepare("UPDATE OR IGNORE access SET phone=?,linked=?,consent=NULL,until_ms=NULL WHERE consent=? AND until_ms>? AND phone IS NULL")
          .bind(msg.from,Date.now(),await fingerprint(text.slice(6)),Date.now()).run();
      }
    }
  }
  return send({ok:true});
}
// Each window stays open until the next one, so a missed run can catch up.
// Ignore undated entries and old expiries. The inbox still displays them.
const windows=[-1,0,1,3,7,14,30];
export async function reminderState(alerts,stories,previous){
  const keys=new Set(stories.map(s=>"news:"+s.id));
  for(const alert of alerts){
    let window="match";
    if(alert.kind!=="match"){
      if(alert.days===null||alert.days< -1||alert.days>30)continue;
      window=windows.find(n=>alert.days<=n);
    }
    const key=await fingerprint(JSON.stringify([alert.member,alert.kind,alert.title,alert.date,window]));
    keys.add(key);
  }
  const current=[...keys].sort();
  const saved=previous?.startsWith("[")?new Set(JSON.parse(previous)):new Set();
  return {state:JSON.stringify(current),notify:current.some(key=>!saved.has(key))};
}

// The approved template contains a fixed link to the signed-in inbox. No profile data leaves the Site.
export async function digest(request,env,notices){
  if(!ready(env)||request.method!=="POST"||request.headers.get("authorization")!=="Bearer "+env.DIGEST_SECRET)return send({},403);
  const db=env.DB;
  const today=new Date(Date.now()+19800000).toISOString().slice(0,10);
  const stories=await news(db);
  const rows=(await db.prepare("SELECT a.handle,a.phone,a.last_digest,h.members FROM access a JOIN households h ON a.owner=h.owner WHERE a.phone IS NOT NULL").all()).results;
  let accepted=0,failed=0;
  for(const row of rows){
    const alerts=notices(JSON.parse(row.members),today);
    const {state:signature,notify}=await reminderState(alerts,stories,row.last_digest);
    if(row.last_digest===signature)continue;
    const claim=await db.prepare("UPDATE access SET last_digest=? WHERE handle=? AND phone=? AND last_digest IS ?").bind(signature,row.handle,row.phone,row.last_digest).run();
    if(!claim.meta.changes||!notify)continue;
    try{
      const res=await fetch("https://graph.facebook.com/"+env.WA_GRAPH_VERSION+"/"+env.WA_PHONE_ID+"/messages",{
        method:"POST",headers:{Authorization:"Bearer "+env.WA_TOKEN,"Content-Type":"application/json"},
        body:JSON.stringify({messaging_product:"whatsapp",to:row.phone,type:"template",template:{name:env.WA_TEMPLATE,language:{code:env.WA_LANGUAGE}}}),
        signal:AbortSignal.timeout(8000)
      });
      if(!res.ok)throw Error();
      accepted++;
    }catch{
      failed++;
      await db.prepare("UPDATE access SET last_digest=? WHERE handle=? AND last_digest=?").bind(row.last_digest,row.handle,signature).run();
    }
  }
  return send({accepted,failed},failed?502:200);
}
