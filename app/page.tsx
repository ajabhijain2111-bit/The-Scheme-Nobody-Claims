"use client";
import {translate} from "./translate";
import {hindi} from "../lib/guide";
import examples from "../data/families.json";
import {Languages, Sprout, GraduationCap} from "lucide-react";
import {Roadmap} from "./roadmap";
import "@fontsource/noto-sans-devanagari/devanagari-400.css";
import {plan} from "../lib/plan";
import type {Papers} from "../lib/documents";
import {DocumentReport,samplePapers} from "./documents";
import {Guide} from "./guide";
import {Chat} from "./chat";
import {lazy,Suspense,useEffect,useState} from "react";
const FamilySpace=lazy(()=>import("./family").then(m=>({default:m.FamilySpace})));
import {HeartHandshake, Printer, RotateCcw, ClipboardCheck, Users} from "lucide-react";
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
  const [account,showAccount]=useState(false);
  useEffect(()=>{
    if(process.env.NEXT_PUBLIC_FAMILY_SPACE==="1"&&new URLSearchParams(location.search).has("family"))showAccount(true);
  },[]);
  function navigate(value:boolean){
    showAccount(value);window.scrollTo(0,0);
    history.replaceState(null,"",value?"/?family=1":"/");
  }
  const [hi,language]=useState(false);
  const t=translate(hi);
  const [family,changeFamily]=useState<Family|null>(null);
  const [example,selectExample]=useState(false);
  const [chatId,restart]=useState(0);
  const report=screen(family??{});
  const matches=[...report.shortlist,...report.other];
  const model=plan(family??{},matches);
  const [papers,setPapers]=useState<Papers>({});
  const [selected,setSelected]=useState(new Set<string>());
  const [exporting,setExporting]=useState(false);
  const [error,setError]=useState(false);
  function setFamily(next:Family|null){
    if(!next){setPapers({});setError(false);restart(i=>i+1)}
    if(!next||!family)window.scrollTo(0,0);
    const r=screen(next??{});
    if(!next||JSON.stringify(plan(next,[...r.shortlist,...r.other]).steps)!==JSON.stringify(model.steps))
      setSelected(new Set());
    changeFamily(next);
  }
  async function download(){
    if(!family||exporting)return;
    setExporting(true);setError(false);
    try{
      const {saveChecklist}=await import("./pdf");
      await saveChecklist(family,papers,selected,hi);
    }catch{setError(true)}finally{setExporting(false)}
  }
  return <main lang={hi?"hi":"en"}>
    <header><strong><HeartHandshake/> HaqMitra AI</strong><button className="lang" onClick={()=>language(!hi)}><Languages size={18}/>{hi?"English":"हिन्दी"}</button>
    {!account&&(process.env.NEXT_PUBLIC_FAMILY_SPACE==="1"?
      <button className="familyButton" onClick={()=>navigate(true)}><Users size={18}/>{hi?"मेरा परिवार":"My family · Sign in"}</button>:
      <a className="familyButton" href="https://haqmitra-family-demo.intentcrystal64.chatgpt.site/?family=1">{hi?"मेरा परिवार":"My family · Sign in"}</a>)}
    <button onClick={()=>{navigate(false);setFamily(null)}}><RotateCcw size={16}/>{hi?"फिर शुरू करें":"Reset"}</button></header>
    {account&&<Suspense fallback={<p>…</p>}><FamilySpace hi={hi} current={family} close={()=>navigate(false)}
      open={f=>{setFamily(null);selectExample(false);setFamily(f);navigate(false)}}/></Suspense>}
    <div hidden={account} className="workspace">
    {!family ? <section className="landing">
      <div className="hero">
        <small>{hi?"परिवार सहायता गाइड · काल्पनिक उदाहरण":"FAMILY BENEFITS GUIDE · FICTIONAL DEMO"}</small>
        <Chat key={chatId} hi={hi} questions={questions} open={(f,p)=>{selectExample(false);setPapers(p);setFamily(f)}}/>
        <nav><button className="guided" onClick={()=>{selectExample(false);setFamily({})}}>{hi?"एक बार में एक सवाल पूछें":"Ask me one question at a time"}</button></nav>
      </div>
      <div className="samples">
        <h2>{hi?"एक उदाहरण चुनें":"Try a sample family"}</h2>
        {([
          [Users,"Savitri’s family","सावित्री का परिवार","Widow, student and homebound elder","विधवा, छात्रा और घर से बाहर न जा सकने वाली बुज़ुर्ग"],
          [Sprout,"Hari’s family","हरि का परिवार","Older farm worker with limited records","बुज़ुर्ग खेत मज़दूर, कम कागज़"],
          [GraduationCap,"Neha’s family","नेहा का परिवार","Single parent, two pupils, higher income","एकल अभिभावक, दो स्कूली बच्चे, अधिक आय"]
        ] as const).map(([Icon,en,name,info,desc],i)=><button key={i} onClick={()=>{selectExample(i===0);setPapers(i===0?samplePapers():{});setFamily(i===0?sample:examples[i-1])}}>
          <Icon/><span><b>{hi?name:en}</b>{hi?desc:info}</span>
        </button>)}
      </div>
    </section> : <>
      <header><h1>{hi?"परिवार की चेकलिस्ट":"Family checklist"}</h1><nav>
      <button className="primary pdf" disabled={exporting} onClick={download}>{exporting?"…":hi?"पीडीएफ़ डाउनलोड करें":"Download PDF"}</button>
      <button onClick={()=>window.print()}><Printer size={18}/>{hi?"प्रिंट":"Print"}</button></nav></header>
      {error&&<p role="alert">{hi?"पीडीएफ़ नहीं बन सकी। प्रिंट विकल्प आज़माएँ।":"Could not create PDF. Try Print instead."}</p>}
      <nav className="jump" aria-label={hi?"चेकलिस्ट के भाग":"Checklist sections"}>
        <a href="#guide">{hi?"सवाल":"Questions"}</a>
        <a href="#results">{hi?"योजनाएँ":"Matches"} ({matches.length})</a>
        <a href="#papers">{hi?"कागज़":"Documents"}</a>
        {matches.length>0&&<a href="#plan">{hi?"कार्य योजना":"Roadmap"}</a>}
        <a href="#answers">{hi?"जवाब बदलें":"Edit answers"}</a>
      </nav>
      <Guide hi={hi} language={language} family={family} update={setFamily} questions={questions}/>
      <DocumentReport papers={papers} set={setPapers} hi={hi} family={family} sample={example}/>
      {matches.length>0 && <Roadmap hi={hi} {...model} selected={selected} set={setSelected}/>}
      <div className="grid">
      <aside id="answers" tabIndex={-1}><h2>{hi?"परिवार और कागज़":"Family & documents"}</h2>
      {Object.entries(questions).map(([key,label])=>{
        const value=family[key as keyof Family];
        return <label key={key}>{hi?hindi[key as keyof Family]:label}
          <select value={String(value)} onChange={e=>setFamily({...family,[key]:e.target.value==="undefined"?undefined:e.target.value==="true"})}>
            <option value="undefined">{hi?"पता नहीं":"Unsure"}</option><option value="true">{hi?"हाँ":"Yes"}</option><option value="false">{hi?"नहीं":"No"}</option>
          </select></label>
      })}</aside>
      <div id="results" tabIndex={-1} aria-live="polite">
        <h2>{hi?"संभावित योजनाएँ":"Potential matches"} ({matches.length})</h2>
        {!matches.length && <p>{hi?"नीचे दिए गए सवाल और शर्तें देखें।":"Review the questions below to see what still needs checking."}</p>}
        {matches.map((m,i)=><article key={m.scheme}>
          <small>{i<3?(hi?"प्राथमिकता ":"PRIORITY ")+(i+1):hi?"यह भी जाँचें":"ALSO WORTH CHECKING"}</small>
          <h3>{t(m.scheme)}</h3>{m.why.map(t).join(" · ")}
          <p>{t(m.action)}</p><b>{hi?"उपलब्ध हो तो साथ लें":"Carry if available"}</b> — {t(m.carry)}
        </article>)}
        <h2><ClipboardCheck/>{hi?"यात्रा से पहले":"Before travelling"}</h2>
        <ul><li>{hi?"फ़ोन पर स्थानीय नियम, तारीखें और मान्य प्रमाण पूछें।":"Call first to confirm local rules, dates and accepted proof."}</li>
        {report.checks.map(c=><li key={c}>{t(c)}</li>)}</ul>
        {[...report.pending,...report.excluded].map(m=><article key={m.scheme}>
          <small>{t(m.status)}</small><h3>{t(m.scheme)}</h3>
          {m.failed.length?(hi?"अधूरी शर्तें — ":"Unmet criteria — ")+m.failed.map(t).join(", "):m.unknown.map(t).join(" ")}
        </article>)}
      </div></div></>}
    </div>
    <footer>{hi?"काल्पनिक उदाहरण · समस्या 37 · केवल काल्पनिक उत्तर दें। अंतिम निर्णय अधिकृत अधिकारी लेते हैं।":"Demo · Problem 37 · Fictional rules only. Use synthetic answers. Guided buttons run locally. Only authorised officials decide eligibility."}</footer>
  </main>
}
