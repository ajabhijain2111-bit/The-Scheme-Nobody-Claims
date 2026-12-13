// Hosted exclusively behind Sites identity. Never trust these headers on a bare server.
const json=(value,status=200)=>Response.json(value,{status,headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
const fail=status=>json({error:status},status);
const id=()=>crypto.randomUUID().replaceAll("-","");
const hex=bytes=>Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,"0")).join("");
const hash=async value=>hex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value)));
const label=value=>typeof value==="string"&&/^[\p{L}\p{M} .'-]{1,40}$/u.test(value)&&value.trim().length>0;
const validDate=d=>typeof d==="string"&&/^(19|20|21)\d\d-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
const object=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
function validMembers(members,catalogue){
  const keys=new Set([...Object.keys(catalogue.rules),"deathProof","homebound","bankIssue","identityIssue","rosterIssue","landIssue","incomeValid"]);
  return Array.isArray(members)&&members.length<=12&&members.every(m=>
    object(m)&&Object.keys(m).length===3&&label(m.alias)&&object(m.facts)&&
    Object.entries(m.facts).every(([k,v])=>keys.has(k)&&typeof v==="boolean")&&
    Array.isArray(m.reminders)&&m.reminders.length<=24&&m.reminders.every(r=>
      object(r)&&Object.keys(r).length===3&&["document","application"].includes(r.kind)&&
      typeof r.title==="string"&&r.title.trim()&&/^[\p{L}\p{M} .()'-]{1,70}$/u.test(r.title)&&
      (r.date===""||validDate(r.date))))&&
    new Set(members.map(m=>m.alias.trim().toLowerCase())).size===members.length;
}

export async function account(request,env,catalogue,notifications){
  const uid=request.headers.get("oai-authenticated-user-id");
  if(!uid)return request.method==="GET"?json({signedIn:false}):fail(401);
  const db=env.DB;
  const q=(sql,...args)=>args.length?db.prepare(sql).bind(...args):db.prepare(sql);
  const lookup=()=>q("SELECT a.*,h.members,h.revision FROM access a JOIN households h ON h.owner=a.owner WHERE a.uid=?",uid).first();
  let row=await lookup();
  if(request.method==="POST"){
    if(request.headers.get("origin")!==new URL(request.url).origin||request.headers.get("content-type")!=="application/json")return fail(403);
    if(Number(request.headers.get("content-length"))>65536)return fail(413);
    const raw=await request.text();
    if(raw.length>65536)return fail(413);
    let b;
    try{b=JSON.parse(raw)}catch{return fail(400)}
    if(!object(b))return fail(400);
    if(!row){
      if(b.op==="create"){
        await db.batch([q("INSERT INTO households(owner) VALUES(?)",uid),q("INSERT INTO access(uid,owner,handle,label) VALUES(?,?,?,'Owner')",uid,uid,id())]);
      }else if(b.op==="join"&&label(b.label)&&typeof b.code==="string"&&/^[a-f0-9]{32}$/.test(b.code)){
        const token=await hash(b.code);
        const [insert]=await db.batch([
          q("INSERT INTO access(uid,owner,handle,label) SELECT ?,owner,?,? FROM households WHERE invitation=? AND expires>?",uid,id(),b.label,token,Date.now()),
          q("UPDATE households SET invitation=NULL,expires=NULL WHERE invitation=?",token)
        ]);
        if(!insert.meta.changes)return fail(409);
      }else return fail(400);
    }else if(b.op==="unsubscribe"){
      await q("UPDATE access SET phone=NULL,linked=NULL,consent=NULL,until_ms=NULL,last_digest=NULL WHERE uid=?",uid).run();
    }else if(b.op==="subscribe"&&notifications.ready(env)){
      const code=id();
      await q("UPDATE access SET consent=?,until_ms=? WHERE uid=? AND phone IS NULL",await hash(code),Date.now()+600000,uid).run();
      return json({link:"https://wa.me/"+env.WA_NUMBER+"?text="+encodeURIComponent("START "+code)});
    }else if(row.owner!==uid){
      if(b.op!=="leave")return fail(403);
      await q("DELETE FROM access WHERE uid=? AND owner<>uid",uid).run();
    }else if(b.op==="save"&&validMembers(b.members,catalogue)&&Number.isSafeInteger(b.revision)){
      const saved=await q("UPDATE households SET members=?,revision=revision+1 WHERE owner=? AND revision=?",JSON.stringify(b.members),uid,b.revision).run();
      if(!saved.meta.changes)return fail(409);
    }else if(b.op==="invite"){
      const code=id();
      await q("UPDATE households SET invitation=?,expires=? WHERE owner=?",await hash(code),Date.now()+900000,uid).run();
      return json({code});
    }else if(b.op==="cancel"){
      await q("UPDATE households SET invitation=NULL,expires=NULL WHERE owner=?",uid).run();
    }else if(b.op==="remove"&&typeof b.handle==="string"){
      await q("DELETE FROM access WHERE owner=? AND uid<>owner AND handle=?",uid,b.handle).run();
    }else if(b.op==="delete"){
      await db.batch([q("DELETE FROM access WHERE owner=?",uid),q("DELETE FROM households WHERE owner=?",uid)]);
    }else return fail(400);
    row=await lookup();
  }else if(request.method!=="GET")return fail(405);
  if(!row)return json({signedIn:true,joined:false});
  const owner=row.owner===uid;
  const viewers=owner?(await q("SELECT handle,label FROM access WHERE owner=? AND uid<>owner",uid).all()).results:[];
  return json({signedIn:true,joined:true,owner,viewers,members:JSON.parse(row.members),revision:row.revision,
    whatsapp:notifications.ready(env),linked:!!row.phone});
}
