import {useEffect,useRef,useState} from "react";
import {kind,limit,mime,paperPatch} from "../lib/extraction";
import type {Papers} from "../lib/documents";

export function Upload({hi,apply,labels}:{hi:boolean,apply:(p:Papers,type:typeof kind.options[number])=>void,labels:Record<string,string>}){
  const [type,choose]=useState<typeof kind.options[number]>("identity");
  const [file,select]=useState<File>();
  const [draft,review]=useState<Record<string,string>>();
  const [busy,loading]=useState(false);
  const [error,fail]=useState(0);
  const input=useRef<HTMLInputElement>(null);
  const request=useRef<AbortController|null>(null);
  useEffect(()=>()=>request.current?.abort(),[]);
  function reset(){
    if(input.current)input.current.value="";
    review(undefined);select(undefined);fail(0);
  }
  async function scan(){
    if(!file||busy)return;
    loading(true);fail(0);
    const controller=new AbortController();
    request.current=controller;
    try{
      const response=await fetch("/api/document",{method:"POST",body:file,
        headers:{"x-document":type,"x-fictional":"yes","content-type":file.type},
        signal:AbortSignal.any([controller.signal,AbortSignal.timeout(35000)])});
      if(!response.ok){fail(response.status);return}
      review(paperPatch(await response.json(),type));
    }catch{fail(422)}finally{loading(false)}
  }
  const names=hi?["पहचान पत्र","राशन कार्ड","आय प्रमाण पत्र"]:["Identity card","Ration card","Income certificate"];
  return <div className="upload">
    <h3>{hi?"कागज़ चुनें, फिर उसकी फ़ोटो भेजें":"Choose a document type, then a photo"}</h3>
    <p>{hi?"असली कागज़ न भेजें। केवल नाम या तारीख वाला हिस्सा चुनें। सभी नंबर छिपाएँ। चित्र Google Gemini को भेजा जाएगा।":"Never upload real documents. Crop to fictional names or dates and cover all identifiers. The image will be sent to Google Gemini."}</p>
    <label>{hi?"दस्तावेज़":"Document"}
      <select disabled={busy} value={type} onChange={e=>{reset();choose(kind.parse(e.target.value))}}>
        {kind.options.map((v,i)=><option key={v} value={v}>{names[i]}</option>)}
      </select>
    </label>
    <label>PNG / JPEG · ≤ 3 MB
      <input ref={input} type="file" disabled={busy} accept="image/jpeg,image/png" onChange={e=>{
        const next=e.target.files?.[0];
        review(undefined);fail(0);select(undefined);
        if(!next)return;
        if(!mime.safeParse(next.type).success||next.size>limit||next.size<8){e.target.value="";fail(400);return}
        select(next);
      }}/>
    </label>
    {draft?<div aria-live="polite">
      <b>{hi?"मिली जानकारी जाँचें। केवल ये फ़ील्ड बदलेंगे।":"Check the extracted values. Only these fields will change."}</b>
      {Object.entries(draft).map(([k,v])=><p key={k}>{labels[k]} · {v}</p>)}
      <nav><button onClick={()=>{apply(draft,type);reset()}}>{hi?"लागू करें":"Apply fields"}</button>
      <button onClick={reset}>{hi?"हटाएँ":"Discard"}</button></nav>
    </div>:<button disabled={busy||!file} onClick={scan}>{busy?(hi?"पढ़ रहे हैं…":"Reading…"):(hi?"काल्पनिक चित्र भेजें":"Send synthetic image")}</button>}
    {!!error&&<p role="alert">{error===503?(hi?"फ़ोटो अभी नहीं पढ़ सकते। कागज़ हाथ से चुनें।":"Scanning is unavailable. Select your papers manually."):
      error===400?(hi?"सही आकार का PNG या JPEG चुनें।":"Choose a valid PNG or JPEG within the size limit."):
      (hi?"चित्र नहीं पढ़ पाए। फिर कोशिश करें या नीचे भरें।":"Could not read this image. Retry or enter fields below.")}</p>}
  </div>
}
