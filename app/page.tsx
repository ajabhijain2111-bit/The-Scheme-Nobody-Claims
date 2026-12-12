"use client";
import {Roadmap} from "./roadmap";
import {DocumentReport} from "./documents";
import {Guide} from "./guide";
import {useState} from "react";
import {HeartHandshake, Printer, RotateCcw, ArrowRight, ClipboardCheck, Users} from "lucide-react";
import {screen, type Family} from "../lib/screen";
import data from "../data/fictional.json";
import sample from "../data/savitri.json";

const questions: Record<keyof Family,string> = {
  ...Object.fromEntries(Object.entries(data.rules).map(([key,r])=>[key,r.question])) as Record<keyof typeof data.rules,string>,
  deathProof:"Is an official death certificate available?",
  homebound:"Does anyone need help travelling?",
  bankIssue:"Is an account missing or its status unclear?",
  identityIssue:"Do names or birth dates differ across records?",
  rosterIssue:"Is the household list out of date?",
  landIssue:"Is land ownership unresolved?",
  incomeValid:"Is the income certificate confirmed valid?"
};

export default function Home(){
  const [family,setFamily]=useState<Family|null>(null);
  const [example,selectExample]=useState(false);
  const report=screen(family??{});
  const matches=[...report.shortlist,...report.other];
  return <main>
    <header><strong><HeartHandshake/> HaqMitra AI</strong>
    {family && <button onClick={()=>setFamily(null)}><RotateCcw size={16}/>Reset</button>}</header>
    {!family ? <section>
      <small>FAMILY BENEFITS GUIDE</small>
      <h1>Discover the benefits your family deserves.</h1>
      <p>Explore five fictional schemes, spot paperwork issues and plan what to carry before you travel.</p>
      <nav><button className="primary" onClick={()=>{selectExample(false);setFamily({})}}>Check my eligibility <ArrowRight size={18}/></button>
      <button onClick={()=>{selectExample(true);setFamily(sample)}}><Users size={18}/>Load Savitri’s family</button></nav>
    </section> : <>
      <header><h1>Family checklist</h1><button onClick={()=>window.print()}><Printer size={18}/>Print / Save PDF</button></header>
      <Guide family={family} update={setFamily} questions={questions}/>
      <DocumentReport family={family} sample={example}/>
      {matches.length>0 && <Roadmap family={family} matches={matches}/>}
      <div className="grid">
      <aside><h2>Family &amp; documents</h2>
      {Object.entries(questions).map(([key,label])=>{
        const value=family[key as keyof Family];
        return <label key={key}>{label}
          <select value={String(value)} onChange={e=>setFamily({...family,[key]:e.target.value==="undefined"?undefined:e.target.value==="true"})}>
            <option value="undefined">Unsure</option><option value="true">Yes</option><option value="false">No</option>
          </select></label>
      })}</aside>
      <div aria-live="polite">
        <h2>Potential matches ({matches.length})</h2>
        {!matches.length && <p>Review the questions below to see what still needs checking.</p>}
        {matches.map((m,i)=><article key={m.scheme}>
          <small>{i<3?"PRIORITY "+(i+1):"ALSO WORTH CHECKING"}</small>
          <h3>{m.scheme}</h3>{m.why.join(" · ")}
          <p>{m.action}</p><b>Carry if available</b> — {m.carry}
        </article>)}
        <h2><ClipboardCheck/>Before travelling</h2>
        <ul><li>Call first to confirm local rules, dates and accepted proof.</li>
        {report.checks.map(c=><li key={c}>{c}</li>)}</ul>
        {[...report.pending,...report.excluded].map(m=><article key={m.scheme}>
          <small>{m.status}</small><h3>{m.scheme}</h3>
          {m.failed.length?"Unmet criteria — "+m.failed.join(", "):m.unknown.join(" ")}
        </article>)}
      </div></div></>}
    <footer>Demo · Problem 37 · Fictional rules only. Use synthetic answers. Guided buttons run locally. Only authorised officials decide eligibility.</footer>
  </main>
}
