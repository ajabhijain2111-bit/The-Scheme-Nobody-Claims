import {useState} from "react";
import {documents,indiaToday,type Papers} from "../lib/documents";
import type {Family} from "../lib/screen";

const fields = [
  ["identity","Identity card name"],["ration","Ration card name"],
  ["birth","Identity birth date"],["otherBirth","Second record birth date"],
  ["issued","Income certificate issued"],["expires","Printed valid through"]
] as const;

function example(): Papers {
  const issued = new Date(indiaToday());
  issued.setUTCMonth(issued.getUTCMonth()-14,1);
  return {identity:"Savitri Devi", ration:"Savitree Devi", birth:"1979-01-01",
    disputed:true, issued:issued.toISOString().slice(0,10)};
}

export function DocumentReport({family,sample}:{family:Family,sample:boolean}){
  const [papers,set]=useState<Papers>(()=>sample?example():{});
  const rows=documents(papers,family,indiaToday());
  return <article className="papers">
    <small>DOCUMENT HEALTH</small>
    <h2>{rows.filter(row=>!row.ok).length} items to check</h2>
    <details>
      <summary>Compare fictional records</summary>
      <p>Use made-up details only. These fields stay in this tab. Leave unknown dates blank.
      {sample && " The sample issue day is illustrative."}</p>
      <div className="fields">
      {fields.map(([key,label])=>{
        const name=key==="identity"||key==="ration";
        return <label key={key}>{label}
          <input type={name?"text":"date"} autoComplete="off" maxLength={60}
            value={papers[key]??""} onChange={e=>set({...papers,[key]:name?
              e.target.value.replace(/[^\p{L}\p{M} .'-]/gu,""):e.target.value})}/>
        </label>
      })}
      <label>Birth date uncertain
        <input type="checkbox" checked={!!papers.disputed}
          onChange={e=>set({...papers,disputed:e.target.checked})}/>
      </label></div>
    </details>
    <div aria-live="polite">{rows.map(r=><div key={r.title} className="finding">
      <b className={r.ok?"good":"check"}>{r.ok?"OK":"Check"} · {r.title}</b> {r.advice}
    </div>)}</div>
  </article>
}
