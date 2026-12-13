import {useEffect,useState} from "react";
import {Bell,Users,Plus} from "lucide-react";
import {notices,type Member,type Reminder} from "../lib/household";
import {indiaToday} from "../lib/documents";
import type {Family} from "../lib/screen";
import {hindi} from "../lib/guide";
import data from "../data/fictional.json";
import {translate} from "./translate";

type State={signedIn:boolean;joined:boolean;owner:boolean;members:Member[];revision:number;
  viewers:{label:string;handle:string}[];whatsapp:boolean;linked:boolean};
type Story={title:string;id:string};
const empty=():Member=>({alias:"",facts:{},reminders:[]});
const blank=():Reminder=>({title:"",date:"",kind:"document"});
const auth="/signin-with-chatgpt?return_to=%2F%3Ffamily%3D1";
export function FamilySpace({hi,current,close,open}:{hi:boolean;current:Family|null;close:()=>void;open:(f:Family)=>void}){
  const [state,set]=useState<State>();
  const [busy,wait]=useState(false);
  const [error,warn]=useState("");
  const [index,edit]=useState<number|null>(null);
  const [draft,change]=useState<Member>(empty);
  const [reminder,record]=useState<Reminder>(blank);
  const [invite,share]=useState("");
  const [code,enter]=useState("");
  const [alias,identify]=useState("");
  const [link,connect]=useState("");
  const [stories,publish]=useState<Story[]>([]);
  const tr=(en:string,h:string)=>hi?h:en;
  const t=translate(hi);
  async function load(body?:Record<string,unknown>){
    if(busy)return;
    wait(true);warn("");
    try{
      const r=await fetch("/family-api",body?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{cache:"no-store"});
      if(!r.ok){
        if(r.status===401)set(undefined);
        warn(r.status===409?tr("Code expired, already used, or the record changed. Refresh and try again.","कोड पुराना है या जानकारी बदली है। पेज फिर खोलें।"):
          tr("Could not save. Use distinct nicknames and short labels without numbers.","सहेज नहीं पाए। अलग उपनाम और बिना अंक वाले छोटे नाम लिखें।"));
        return;
      }
      const result=await r.json();
      if(result.code){share(result.code);return}
      if(result.link){connect(result.link);return}
      set(result);edit(null);share("");connect("");enter("");
      if(result.joined)fetch("/family-news",{cache:"no-store"}).then(r=>r.ok?r.json():[]).then(publish).catch(()=>publish([]));
    }catch{warn(tr("Could not connect. Please try again.","कनेक्शन नहीं मिला। दोबारा कोशिश करें।"))}
    finally{wait(false)}
  }
  useEffect(()=>{void load()},[]);
  const alerts=notices(state?.members??[],indiaToday());
  const save=(members:Member[])=>load({op:"save",members,revision:state?.revision});
  function begin(i:number){
    edit(i);change(state?.members[i]??empty());record(blank());warn("");window.scrollTo(0,0);
  }
  const when=(days:number|null)=>days===null?tr("Confirm the date","तारीख पूछें"):days<0?tr("Date passed","तारीख बीत गई"):days===0?tr("Today","आज"):tr("In "+days+" days",days+" दिन में");
  return <div className="familySpace">
    <nav><button onClick={close}>{tr("Back to chat","वापस जाएँ")}</button>
      {state?.signedIn&&<a target="_top" href="/signout-with-chatgpt?return_to=%2F">{tr("Sign out","साइन आउट")}</a>}</nav>
    <h1>{tr("My family","मेरा परिवार")}</h1>
    <p>{tr("Test with fictional profiles only. Save nicknames and dates, never IDs or photos. Sign out on a shared phone.","केवल काल्पनिक जानकारी दें। उपनाम और तारीख रखें, नंबर या फ़ोटो नहीं। साझा फ़ोन पर साइन आउट करें।")}</p>
    {error&&<p role="alert">{error}</p>}
    {busy&&<p role="status">{tr("Please wait…","कृपया रुकें…")}</p>}
    {!state&&!busy&&<button onClick={()=>load()}>{tr("Retry","फिर कोशिश करें")}</button>}
    {state&&!state.signedIn&&<article>
      <h2><Users/>{tr("Keep everyone’s dates together","सबकी तारीखें एक जगह")}</h2>
      <p>{tr("Sign in to save separate profiles, track applications and share reminders with family. Guest chat still works without an account.","अलग प्रोफ़ाइल, आवेदन और रिमाइंडर सहेजने के लिए साइन इन करें। बिना खाते के भी चैट कर सकते हैं।")}</p>
      <a className="login" target="_top" href={auth}>{tr("Sign in with ChatGPT","ChatGPT से साइन इन करें")}</a>
      <p>{tr("Sign in before entering details. Unsaved chat answers clear on sign-in.","पहले साइन इन करें। साइन इन पर बिना सहेजे जवाब मिट जाएँगे।")}</p>
    </article>}
    {state?.signedIn&&!state.joined&&<article>
      <button disabled={busy} className="primary" onClick={()=>load({op:"create"})}>{tr("Create my family","मेरा परिवार बनाएँ")}</button>
      <h3>{tr("Have a family code?","परिवार का कोड है?")}</h3>
      <label>{tr("Your nickname","आपका उपनाम")}<input maxLength={40} value={alias} onChange={e=>identify(e.target.value)}/></label>
      <label>{tr("One-time code","एक बार का कोड")}<input autoComplete="off" value={code} onChange={e=>enter(e.target.value.trim())}/></label>
      <button disabled={busy||!alias.trim()||!code} onClick={()=>load({op:"join",label:alias,code})}>{tr("Join as viewer","देखने के लिए जुड़ें")}</button>
    </article>}
    {state?.joined&&index!==null&&<article>
      <h2>{tr("Member details","सदस्य की जानकारी")}</h2>
      <label>{tr("Nickname","उपनाम")}<input maxLength={40} autoComplete="off" value={draft.alias} placeholder={tr("Grandma","दादी")} onChange={e=>change({...draft,alias:e.target.value})}/></label>
      {current&&<button onClick={()=>change({...draft,facts:{...current}})}>{tr("Copy current answers","अभी के जवाब भरें")}</button>}
      <p>{tr("Use only this person’s answers. Remove any facts about another relative. Everyone you invite can see saved details.","केवल इस सदस्य के जवाब रखें। दूसरे व्यक्ति की जानकारी हटाएँ। आमंत्रित लोग सहेजी जानकारी देख सकते हैं।")}</p>
      <details open><summary>{tr("Check possible schemes","संभावित योजनाएँ जाँचें")}</summary>
      {Object.entries(data.rules).map(([k,rule])=>{
        const key=k as keyof Family;
        return <label key={key}>{hi?hindi[key]:rule.question}
          <select value={String(draft.facts[key])} onChange={e=>change({...draft,facts:{...draft.facts,[key]:e.target.value==="undefined"?undefined:e.target.value==="true"}})}>
            <option value="undefined">{tr("Unsure","पता नहीं")}</option><option value="true">{tr("Yes","हाँ")}</option><option value="false">{tr("No","नहीं")}</option>
          </select></label>
      })}</details>
      <h3>{tr("Documents and applications","कागज़ और आवेदन")}</h3>
      {draft.reminders.map((r,i)=><label key={i}>{t(r.title)} · {r.date||"?"}
        <button onClick={()=>{record(r);change({...draft,reminders:draft.reminders.filter((_,j)=>j!==i)})}}>{tr("Change","बदलें")}</button>
        <button onClick={()=>change({...draft,reminders:draft.reminders.filter((_,j)=>j!==i)})}>{tr("Remove","हटाएँ")}</button></label>)}
      <label>{tr("Track","क्या जोड़ें")}<select value={reminder.kind} onChange={e=>record({...blank(),kind:e.target.value as Reminder["kind"]})}>
        <option value="document">{tr("Document expiry","कागज़ की अवधि")}</option><option value="application">{tr("Applied scheme","किया हुआ आवेदन")}</option></select></label>
      <label>{tr("Name","नाम")}<input value={reminder.title} maxLength={70} list="names" placeholder={tr("Income certificate","आय प्रमाण पत्र")} onChange={e=>record({...reminder,title:e.target.value})}/></label>
      <datalist id="names">{(reminder.kind==="application"?data.schemes.map(s=>s.scheme):["Income certificate","Ration card","Identity card"]).map(n=><option key={n} value={n}>{t(n)}</option>)}</datalist>
      <label>{reminder.kind==="application"?tr("Renew by","नवीनीकरण की तारीख"):tr("Valid through","अंतिम मान्य तारीख")}
        <input type="date" value={reminder.date} onChange={e=>record({...reminder,date:e.target.value})}/></label>
      <p>{tr("Leave blank if unknown. Confirm dates with the office. Reminders start 30 days before the date.","तारीख पता न हो तो खाली छोड़ें। कार्यालय से पूछें। याद दिलाना 30 दिन पहले शुरू होता है।")}</p>
      <button disabled={!reminder.title.trim()} onClick={()=>{change({...draft,reminders:[...draft.reminders,reminder]});record(blank())}}><Plus/>{tr("Add another","एक और जोड़ें")}</button>
      <nav><button className="primary" disabled={busy||!draft.alias.trim()||!!(reminder.date&&!reminder.title.trim())} onClick={()=>{
        const members=[...state.members];
        members[index]=reminder.title.trim()?{...draft,reminders:[...draft.reminders,reminder]}:draft;
        void save(members);
      }}>{tr("Save member","सदस्य सहेजें")}</button><button onClick={()=>edit(null)}>{tr("Cancel","रद्द करें")}</button></nav>
    </article>}
    {state?.joined&&index===null&&<>
      <article><h2><Bell/>{tr("Family reminders","परिवार के रिमाइंडर")}</h2>
        {!alerts.length&&<p>{tr("No upcoming dates or matches yet.","अभी कोई तारीख या संभावित योजना नहीं है।")}</p>}
        {alerts.map((n,i)=><p key={i}><b>{n.member}</b> · {t(n.title)}<br/>{n.kind==="match"?tr("Possible match under demo rules","काल्पनिक नियमों से संभावित योजना"):
          (n.kind==="application"?tr("Renewal","नवीनीकरण"):tr("Expiry","अवधि"))+" · "+when(n.days)+" "+n.date}</p>)}
      </article>
      <article><h2>{tr("Family members","परिवार के सदस्य")}</h2>
        {state.members.map((m,i)=><div className="person" key={i}><h3>{m.alias}</h3>
          {m.reminders.map((r,j)=><p key={j}>{r.kind==="application"?tr("Applied","आवेदन किया"):tr("Document","कागज़")} · {t(r.title)} · {r.date||when(null)}</p>)}
          <nav><button onClick={()=>open(m.facts)}>{tr("View checklist","चेकलिस्ट देखें")}</button>
          {state.owner&&<><button onClick={()=>begin(i)}>{tr("Edit","बदलें")}</button>
          <button disabled={busy} onClick={()=>confirm(tr("Remove this profile and its dates?","सदस्य और तारीखें हटाएँ?"))&&save(state.members.filter((_,j)=>j!==i))}>{tr("Remove","हटाएँ")}</button></>}</nav>
        </div>)}
        {state.owner?<button className="primary" onClick={()=>begin(state.members.length)} disabled={state.members.length>=12}><Plus/>{tr("Add family member","सदस्य जोड़ें")}</button>:<p>{tr("View only. The family owner can make changes.","केवल देखें। बदलाव परिवार का मालिक कर सकता है।")}</p>}
      </article>
      <article><h2>{tr("Policy news","योजनाओं की खबरें")}</h2>
        <p>{tr("Selected national press releases in English. Check the official notice for local rules.","चुनी हुई राष्ट्रीय प्रेस विज्ञप्तियाँ अंग्रेज़ी में। स्थानीय नियमों के लिए आधिकारिक सूचना देखें।")}</p>
        {stories.map(s=><p key={s.id}><a href={"https://www.pib.gov.in/PressReleaseDetail.aspx?PRID="+s.id} target="_blank" rel="noreferrer">{s.title}</a></p>)}
        <a href="https://www.pib.gov.in/allRel.aspx?reg=3&lang=1" target="_blank" rel="noreferrer">{tr("All PIB releases","सभी पीआईबी विज्ञप्तियाँ")}</a>
      </article>
      <article><h2>WhatsApp</h2>
        {!state.whatsapp?<p>{tr("WhatsApp is not connected yet. Check reminders here.","WhatsApp अभी जुड़ा नहीं है। रिमाइंडर यहाँ देखें।")}</p>:
          state.linked?<p>{tr("Alerts enabled for your number. Reply STOP at any time.","आपके नंबर पर सूचना चालू है। बंद करने के लिए STOP लिखें।")}</p>:<>
          <p>{tr("Get WhatsApp reminders about family deadlines, possible matches and policy news. Send START from your own number to consent. We store that number until you disconnect. Reply STOP to opt out.","तारीखों, संभावित योजनाओं और खबरों की सूचना के लिए अपने नंबर से START भेजें। बंद करने तक नंबर सहेजा जाएगा। रोकने के लिए STOP भेजें।")}</p>
          {link?<><a href={link} target="_blank" rel="noreferrer">{tr("Open WhatsApp and send this message","WhatsApp खोलकर संदेश भेजें")}</a><button onClick={()=>load()}>{tr("Check connection","जाँचें")}</button></>:<button disabled={busy} onClick={()=>load({op:"subscribe"})}>{tr("Connect my WhatsApp","मेरा WhatsApp जोड़ें")}</button>}
        </>}
        {(state.linked||link)&&<button disabled={busy} onClick={()=>load({op:"unsubscribe"})}>{tr("Disconnect WhatsApp","WhatsApp हटाएँ")}</button>}
      </article>
      <article><h2>{tr("Who can see this family?","यह जानकारी कौन देख सकता है?")}</h2>
      {state.owner?<><p>{tr("Share the code privately with one trusted person. They can view all profiles and dates with their own login. It expires in 15 minutes.","कोड किसी एक भरोसेमंद व्यक्ति को दें। वह अपने खाते से सभी प्रोफ़ाइल और तारीखें देख सकता है। कोड 15 मिनट चलेगा।")}</p>
        {invite&&<p className="invite">{invite}</p>}
        <nav><button disabled={busy} onClick={()=>load({op:"invite"})}>{tr("Create invite code","कोड बनाएँ")}</button>
        <button disabled={busy} onClick={()=>load({op:"cancel"})}>{tr("Cancel code","कोड रद्द करें")}</button></nav>
        {state.viewers.map(v=><label key={v.handle}>{v.label}<button disabled={busy} onClick={()=>load({op:"remove",handle:v.handle})}>{tr("Revoke access","पहुँच हटाएँ")}</button></label>)}
      </>:<p>{tr("The owner and invited relatives can view this family.","मालिक और आमंत्रित लोग यह परिवार देख सकते हैं।")}</p>}
      <button disabled={busy} onClick={()=>confirm(state.owner?tr("Delete all profiles, invitations and reminders for everyone?","सबकी प्रोफ़ाइल, कोड और रिमाइंडर हटाएँ?"):tr("Leave this family?","परिवार छोड़ें?"))&&load({op:state.owner?"delete":"leave"})}>
        {state.owner?tr("Delete family","परिवार मिटाएँ"):tr("Leave family","परिवार छोड़ें")}</button></article>
    </>}
  </div>
}
