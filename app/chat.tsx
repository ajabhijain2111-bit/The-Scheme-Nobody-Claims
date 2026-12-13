import {lazy,Suspense,useEffect,useRef,useState} from "react";
import {Camera,Check,MessageCircle,Send,FileText} from "lucide-react";
import {advice,papers,understand,type Paper,type Inventory} from "../lib/chat";
import {answer,hindi} from "../lib/guide";
import {documents,indiaToday,type Papers} from "../lib/documents";
import {redact} from "../lib/privacy";
import type {Family} from "../lib/screen";
import {translate} from "./translate";

const offline=process.env.NEXT_PUBLIC_TEST_DEMO==="1";
const Upload=process.env.NEXT_PUBLIC_TEST_DEMO==="1"?null:lazy(()=>import("./upload").then(m=>({default:m.Upload})));
const roles=[
  ["widowed","I’m a widow","मैं विधवा हूँ"],
  ["student","Girl in class 9 or 10","बेटी 9वीं या 10वीं में है"],
  ["senior","Age 60 or older","उम्र 60 साल या ज़्यादा"],
  ["priority","Priority ration card","प्राथमिकता राशन कार्ड"],
  ["rural","Rural home","गाँव में घर"]
] as const;

export function Chat({hi,open,questions}:{hi:boolean;open:(f:Family,p:Papers)=>void;questions:Record<keyof Family,string>}){
  const t=translate(hi);
  const [facts,update]=useState<Family>({});
  const [inventory,mark]=useState<Inventory>({});
  const [records,save]=useState<Papers>({});
  const [message,edit]=useState("");
  const [last,remember]=useState("");
  const [panel,show]=useState<"papers"|"upload"|null>(null);
  const [busy,loading]=useState(false);
  const [fallback,local]=useState(false);
  const [active,start]=useState(false);
  const [turn,advance]=useState(0);
  const box=useRef<HTMLDivElement>(null);
  const actions=useRef<HTMLElement>(null);
  const composer=useRef<HTMLTextAreaElement>(null);
  const request=useRef<AbortController|null>(null);
  useEffect(()=>()=>request.current?.abort(),[]);
  useEffect(()=>{if(turn)box.current?.scrollIntoView({block:"start"})},[turn]);
  useEffect(()=>{if(panel)actions.current?.scrollIntoView({block:"start"})},[panel]);
  const {matches,possible,question,needed}=advice(facts,inventory);
  const listed=(Object.keys(papers) as Paper[]).filter(k=>inventory[k]===true);
  const labels=hi?hindi:questions;
  const choices=hi?["हाँ","नहीं","पता नहीं"]:["Yes","No","Unsure"];
  function reply(patch:Family,items:Inventory={},text=""){
    if(patch.deathProof!==undefined)items.death=patch.deathProof;
    else if(items.death!==undefined)patch={...patch,deathProof:items.death};
    update(prev=>({...prev,...patch}));mark(prev=>({...prev,...items}));
    show(null);remember(text);start(true);advance(n=>n+1);
  }
  function toggle(key:Paper){
    const value=!inventory[key];
    mark({...inventory,[key]:value});
    if(key==="death")update({...facts,deathProof:value});
  }
  async function send(){
    const text=redact(message.trim());
    if(!text||busy)return;
    edit("");local(false);
    const short=answer(text);
    if(question&&short!==undefined)return reply({[question]:short??undefined},{},text);
    const guessed=understand(text);
    if(process.env.NEXT_PUBLIC_TEST_DEMO==="1")return reply(guessed.family,guessed.inventory,text);
    const controller=new AbortController();
    request.current=controller;
    loading(true);
    try{
      const r=await fetch("/api/extract",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({text}),signal:AbortSignal.any([controller.signal,AbortSignal.timeout(48000)])});
      if(!r.ok)throw Error();
      const patch=await r.json();
      reply(patch,guessed.inventory,text);
    }catch{
      if(!controller.signal.aborted){local(true);reply(guessed.family,guessed.inventory,text)}
    }finally{loading(false)}
  }
  const name=(k:Paper)=>papers[k][hi?1:0];
  const how=(k:Paper)=>papers[k][hi?3:2];
  const first=needed.find(k=>!inventory[k]);
  const checks=documents(records,facts,indiaToday()).filter((_,i)=>
    [records.identity||records.ration,records.birth||records.otherBirth,records.issued||records.expires][i]);
  return <div className="chat">
    <div className="welcome"><MessageCircle aria-hidden="true"/><div>
      <h1>{hi?"आपको किस मदद की ज़रूरत है?":"How can I help your family?"}</h1>
      {hi?"अपने परिवार और कागज़ों के बारे में लिखें या नीचे चुनें। मैं बताऊँगा कि पहले क्या करें।":"Tell me about your family and the papers you have, or tap a choice. I’ll show you what to do first."}
    </div></div>
    {active&&<div ref={box} className="reply" aria-live="polite">
      {last&&<p className="sent">{last}</p>}
      {fallback&&<p>{hi?"AI से जवाब नहीं मिला। नीचे दिए विकल्पों से जाँचें।":"AI is unavailable. Check the details I picked up locally."}</p>}
      {Object.keys(facts).length>0&&<details><summary>{hi?"मैंने क्या समझा? जवाब बदलें":"Check or correct what I understood"}</summary>
        {(Object.keys(facts) as (keyof Family)[]).map(k=><label key={k}>{labels[k]}
          <select value={String(facts[k])} onChange={e=>{
            const value=e.target.value==="undefined"?undefined:e.target.value==="true";
            update({...facts,[k]:value});if(k==="deathProof")mark({...inventory,death:value});
          }}>{["true","false","undefined"].map((v,i)=><option key={v} value={v}>{choices[i]}</option>)}</select></label>)}
      </details>}
      {listed.length>0&&<p className="have"><Check size={18}/> {hi?"आपके पास है":"You have"} — {listed.map(name).join(", ")}</p>}
      {checks.map(c=><p key={c.title}><b>{t(c.title)}</b> — {t(c.advice)}</p>)}
      {matches.length>0&&<h2>{hi?"संभावित योजनाएँ":"Possible matches"}</h2>}
      {matches.map(m=><p key={m.scheme}><b>{t(m.scheme)}</b> · {t(m.desk)}<br/>{t(m.action)}</p>)}
      {possible.map(m=><p key={m.scheme}><b>{t(m.scheme)}</b> · {hi?"अभी पुष्टि बाकी है":"Still to check"}</p>)}
      {!matches.length&&!possible.length&&<p>{hi?"अभी कोई योजना तय नहीं है। नीचे अपने परिवार का विकल्प चुनें।":"I can’t confirm a match yet. Tap a family choice below."}</p>}
      {first&&<p><b>{hi?"पहला काम":"Start here"} · {name(first)}</b><br/>{how(first)}</p>}
      {question&&<div className="one"><b>{labels[question]}</b><nav>{choices.map((c,i)=><button disabled={busy} key={i} onClick={()=>reply({[question]:[true,false,undefined][i]})}>{c}</button>)}</nav></div>}
      <nav className="options"><button disabled={busy} className="primary" onClick={()=>open(facts,records)}><FileText size={18}/>{hi?"पूरी चेकलिस्ट देखें":"See full checklist"}</button>
        <button onClick={()=>{composer.current?.scrollIntoView({block:"center"});composer.current?.focus()}}>{hi?"और बताएं":"Add a message"}</button></nav>
      {needed.length>0&&<><h2>{hi?"ये कागज़ तैयार करें":"Papers to prepare"}</h2>
        <p>{hi?"जो कागज़ हैं उन पर निशान लगाएँ।":"Tick the papers you already have."}</p></>}
      {[...new Set([...needed,...listed])].map(k=><div className="paperStep" key={k}>
        <label><input type="checkbox" checked={!!inventory[k]} onChange={()=>toggle(k)}/>{name(k)}</label>
        {first!==k&&(!inventory[k]||k!=="death"?how(k):(hi?"पेंशन कार्यालय से मान्य प्रति की पुष्टि करें।":"Check which copy the pension desk accepts."))}
      </div>)}
    </div>}
    <nav ref={actions} className="options">
      {Upload&&<button className="primary" disabled={busy} aria-expanded={panel==="upload"} onClick={()=>show(panel==="upload"?null:"upload")}><Camera size={20}/>{hi?"फ़ोटो अपलोड करें":"Upload a document"}</button>}
      <button disabled={busy} aria-expanded={panel==="papers"} onClick={()=>show(panel==="papers"?null:"papers")}><FileText size={20}/>{hi?"मेरे कागज़ चुनें":"Choose my papers"}</button>
    </nav>
    {panel==="papers"&&<div className="picker">{(Object.keys(papers) as Paper[]).map(k=><label key={k}><input type="checkbox" checked={!!inventory[k]} onChange={()=>toggle(k)}/>{name(k)}</label>)}
      <button className="primary" onClick={()=>reply({})}>{hi?"आगे क्या करूँ?":"Show next steps"}</button></div>}
    {panel==="upload"&&Upload&&<Suspense fallback={<p>…</p>}><Upload hi={hi} labels={{identity:name("identity"),ration:name("ration"),birth:t("Birth dates"),otherBirth:t("Birth dates"),issued:hi?"जारी":"Issued",expires:hi?"समाप्ति":"Expires"}}
      apply={(patch,type)=>{save(prev=>({...prev,...patch}));reply({},{[type]:true})}}/></Suspense>}
    <nav className="roles">{roles.map(([key,en,h])=><button key={key} disabled={busy} aria-pressed={facts[key]===true}
      onClick={()=>reply({[key]:!facts[key]})}>{facts[key]&&<Check size={16}/>}{hi?h:en}</button>)}</nav>
    <form onSubmit={e=>{e.preventDefault();send()}}>
      <textarea ref={composer} aria-label={hi?"अपना संदेश":"Your message"} disabled={busy} rows={3} maxLength={500} value={message}
        onChange={e=>edit(e.target.value)} placeholder={hi?"जैसे, मैं विधवा हूँ। मेरे पास राशन कार्ड है। मृत्यु प्रमाण पत्र नहीं है।":"I’m a widow. I have a ration card but no death certificate."}/>
      <button className="primary" disabled={busy||!message.trim()}><Send size={18}/>{busy?(hi?"पढ़ रहा हूँ…":"Reading…"):(hi?"भेजें":"Send")}</button>
    </form>
    <p className="privacy">{hi?"केवल काल्पनिक जानकारी दें। नाम या नंबर न लिखें।":"Fictional details only. Leave out names and IDs."} {offline?(hi?"यहाँ आसान वाक्य या विकल्प चुनें। जवाब इसी टैब में रहते हैं।":"Use short phrases or tap choices. Answers stay in this tab."):(hi?"संदेश Gemini या Groq को जा सकते हैं।":"Messages may go to Gemini or Groq.")}</p>
  </div>
}
