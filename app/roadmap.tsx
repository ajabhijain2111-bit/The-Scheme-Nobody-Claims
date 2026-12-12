import {translate} from "./translate";
import {useState} from "react";
import {plan,readiness,resolveSteps} from "../lib/plan";

export function Roadmap({family,matches,hi}:{hi:boolean,family:Parameters<typeof plan>[0],matches:Parameters<typeof plan>[1]}){
  const model=plan(family,matches);
  return <Checklist hi={hi} key={JSON.stringify(model.steps)} {...model}/>;
}

function Checklist({steps,applications,hi}:ReturnType<typeof plan> & {hi:boolean}){
  const t=translate(hi);
  const [selected,set]=useState(new Set<string>());
  const rows=resolveSteps(steps,selected);
  const done=new Set(rows.filter(r=>r.done).map(r=>r.id));
  function toggle(id:string){
    const next=new Set(done);
    if(next.has(id)) next.delete(id); else next.add(id);
    set(new Set(resolveSteps(steps,next).filter(r=>r.done).map(r=>r.id)));
  }
  const desks=Array.from(new Set(applications.map(a=>a.desk)));
  return <article className="roadmap">
    <small>{hi?"आवेदन की योजना":"APPLICATION ROADMAP"}</small>
    <h2>{hi?"आज क्या कर सकते हैं?":"What can you do today?"}</h2>
    <p>{hi?"कोई भी खुला काम शुरू करें। साझा काम सभी संबंधित योजनाओं में गिने जाते हैं। प्रतिशत केवल तैयारी दिखाता है। योजना बदलने पर प्रगति मिटती है।":"Start any unlocked step. Shared checks count across schemes. Readiness measures checklist completion only. Changing the plan resets progress."}</p>
    <div className="paths">{applications.map(a=>{
      const pct=readiness(a.ids,done);
      return <section key={a.scheme}>
        <h3>{t(a.scheme)} · {pct}%</h3>
        <progress aria-label={t(a.scheme)} value={pct} max={100}/>
        {a.ids.map((id,index)=>{
          const step=rows.find(r=>r.id===id)!;
          const wait=step.needs.filter(dep=>!done.has(dep)).map(dep=>a.ids.indexOf(dep)+1);
          return <label key={id}>
            <input type="checkbox" checked={step.done} disabled={step.blocked} onChange={()=>toggle(id)}/>
            <span>{index+1}. {t(step.label)}
              {step.blocked && <em>{hi?"पहले ये चरण पूरे करें":"Waiting for steps"} {wait.join(", ")}</em>}
            </span>
          </label>
        })}
      </section>
    })}</div>
    <h2>{hi?"एक यात्रा की तैयारी":"One-trip planner"}</h2>
    <p>{hi?"जाने से पहले फ़ोन करें। क्या दोनों काम एक जगह हो सकते हैं? समय, मूल कागज़ और प्रतियों की पुष्टि करें।":"Call before leaving. Can the same desk handle both requests? Ask about appointments, original documents and copies. Combine visits only after confirming locations and times."}</p>
    {desks.map(desk=><div key={desk} className="trip">
      <b>{t(desk)}</b>
      {applications.filter(a=>a.desk===desk).map(a=><div key={a.scheme}>
        <strong>{t(a.scheme)}</strong> · {a.ids.every(id=>done.has(id))?(hi?"कागज़ तैयार":"Packed"):(hi?"पहले जाँच पूरी करें":"Finish checks first")} — {t(a.carry)}
      </div>)}
    </div>)}
  </article>
}
