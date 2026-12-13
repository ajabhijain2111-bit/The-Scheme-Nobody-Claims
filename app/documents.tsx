import {lazy,Suspense,useState} from "react";
import {translate} from "./translate";

import {documents,indiaToday,type Papers} from "../lib/documents";
import type {Family} from "../lib/screen";

const Upload=process.env.NEXT_PUBLIC_TEST_DEMO==="1"?null:lazy(()=>import("./upload").then(m=>({default:m.Upload})));
const fields = [
  ["identity","Identity card name"],["ration","Ration card name"],
  ["birth","Identity birth date"],["otherBirth","Second record birth date"],
  ["issued","Income certificate issued"],["expires","Printed valid through"]
] as const;

export function samplePapers(): Papers {
  const issued = new Date(indiaToday());
  issued.setUTCMonth(issued.getUTCMonth()-14,1);
  return {identity:"Savitri Devi", ration:"Savitree Devi", birth:"1979-01-01",
    disputed:true, issued:issued.toISOString().slice(0,10)};
}

export function DocumentReport({family,sample,hi,papers,set}:{papers:Papers,set:(value:Papers)=>void,hi:boolean,family:Family,sample:boolean}){

  const [opened,open]=useState(false);
  const t=translate(hi);
  const rows=documents(papers,family,indiaToday());
  return <article id="papers" tabIndex={-1} className="papers">
    <small>{hi?"कागज़ों की जाँच":"DOCUMENT HEALTH"}</small>
    <h2>{rows.filter(row=>!row.ok).length} {hi?"बातें जाँचें":"items to check"}</h2>
    <details onToggle={e=>{if(e.currentTarget.open)open(true)}}>
      <summary>{hi?"काल्पनिक कागज़ मिलाएँ":"Compare fictional records"}</summary>
      <p>{hi?"काल्पनिक जानकारी ही दें। ये विवरण इसी टैब में रहते हैं। अनजान तारीख खाली छोड़ें।":"Use made-up details only. These fields stay in this tab. Leave unknown dates blank."}
      {sample && (hi?" जारी होने की तारीख उदाहरण है।":" The sample issue day is illustrative.")}</p>
      {Upload&&opened&&<Suspense fallback={<p role="status">{hi?"लोड हो रहा है…":"Loading…"}</p>}>
      <Upload hi={hi} labels={Object.fromEntries(fields.map(([k,v])=>[k,t(v)]))} apply={patch=>set({...papers,...patch})}/>
      </Suspense>}
      <div className="fields">
      {fields.map(([key,label])=>{
        const name=key==="identity"||key==="ration";
        return <label key={key}>{t(label)}
          <input type={name?"text":"date"} autoComplete="off" maxLength={60}
            value={papers[key]??""} onChange={e=>set({...papers,[key]:name?
              e.target.value.replace(/[^\p{L}\p{M} .'-]/gu,""):e.target.value})}/>
        </label>
      })}
      <label>{hi?"जन्मतिथि पक्की नहीं":"Birth date uncertain"}
        <input type="checkbox" checked={!!papers.disputed}
          onChange={e=>set({...papers,disputed:e.target.checked})}/>
      </label></div>
    </details>
    <div aria-live="polite">{rows.map(r=><div key={t(r.title)} className="finding">
      <b className={r.ok?"good":"check"}>{r.ok?(hi?"सही":"OK"):(hi?"जाँचें":"Check")} · {t(r.title)}</b> {t(r.advice)}
    </div>)}</div>
  </article>
}
