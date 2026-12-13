import {redact} from "../lib/privacy";
import {useState,useRef,useEffect} from "react";
import {answer,hindi,nextQuestion} from "../lib/guide";
import type {Family} from "../lib/screen";

export function Guide({family,update,questions,hi,language}:{hi:boolean,language:(v:boolean)=>void,family:Family,update:(f:Family)=>void,questions:typeof hindi}){

  const [text,edit]=useState("");
  const [draft,review]=useState<Family|null>(null);
  const [error,failed]=useState(false);
  const [busy,loading]=useState(false);
  const request=useRef<AbortController|null>(null);
  useEffect(()=>()=>request.current?.abort(),[]);
  const key=nextQuestion(family);
  const labels=hi?hindi:questions;
  const choices=hi?["हाँ","नहीं","पता नहीं"]:["Yes","No","Unsure"];
  function apply(patch:Family){
    update({...family,...patch});review(null);edit("");failed(false);
  }
  async function send(value:string){
    if(busy||!key)return;
    const reply=answer(value);
    if(reply!==undefined)return apply({[key]:reply??undefined});
    if(process.env.NEXT_PUBLIC_TEST_DEMO==="1")return;
    const masked=redact(value);
    edit(masked);
    loading(true);failed(false);
    const controller=new AbortController();
    request.current=controller;
    try{
      const r=await fetch("/api/extract",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({text:masked}),signal:AbortSignal.any([controller.signal,AbortSignal.timeout(50000)])});
      if(!r.ok)throw Error();
      const facts=await r.json();
      if(!Object.keys(facts).length)throw Error();
      review(facts);
    }catch{failed(true)}finally{loading(false)}
  }
  return <article id="guide" tabIndex={-1} className="guide" lang={hi?"hi":"en"}>
    <header><h2>{hi?"परिवार की जानकारी":"Guided family check"}</h2>
      <button onClick={()=>language(!hi)}>{hi?"English":"हिन्दी"}</button></header>
    <div aria-live="polite">
    {draft?<><p>{hi?"क्या ये बातें सही हैं?":"Are these details correct?"}</p>
      {Object.entries(draft).map(([k,v])=><p key={k}>{labels[k as keyof Family]} <b>{choices[v?0:1]}</b></p>)}
      <nav><button onClick={()=>apply(draft)}>{hi?"सही है":"Confirm"}</button>
      <button onClick={()=>review(null)}>{hi?"बदलें":"Revise"}</button></nav></>:key?<><p>{labels[key]}</p>
      <nav>{choices.map(c=><button disabled={busy} key={c} onClick={()=>send(c)}>{c}</button>)}</nav>
      {process.env.NEXT_PUBLIC_TEST_DEMO==="1"?<p>{hi?"केवल काल्पनिक जवाब दें। जवाब इसी टैब में रहते हैं।":"Use fictional answers only. Answers stay in this tab."}</p>:<>
      <form onSubmit={e=>{e.preventDefault();send(text)}}>
      <input autoComplete="off" spellCheck={false} aria-label={hi?"जवाब":"Family answer"} disabled={busy} required maxLength={500}
        placeholder={hi?"हाँ, नहीं या परिवार की जानकारी":"Haan, nahi, or describe a fictional family"} value={text} onChange={e=>edit(e.target.value)}/>
      <button className="primary" disabled={busy||!text.trim()}>{busy?"…":hi?"भेजें":"Send"}</button></form>
      <div>{hi?"बटन ऑफलाइन चलते हैं। विवरण Gemini या Groq को भेजा जा सकता है। केवल काल्पनिक जानकारी दें।":"Buttons work offline. Descriptions may go to Gemini or Groq. Use fictional details only. No names or identifiers."}</div>
      {error&&<p role="alert">{hi?"जानकारी पढ़ नहीं पाए। फिर भेजें या ऊपर बटन चुनें।":"Couldn’t extract facts. Send again or use the buttons above."}</p>}
      </>}
    </>:<p>{hi?"जवाब नीचे जाँचें।":"Review your answers below."}</p>}
    </div></article>
}
