import {PDFDocument} from "pdf-lib";
import {screen,type Family} from "../lib/screen";
import {documents,indiaToday,type Papers} from "../lib/documents";
import {plan,readiness,waitingFor} from "../lib/plan";
import {translate} from "./translate";

export async function saveChecklist(f:Family,papers:Papers,done:Set<string>,hi:boolean){
  const t=translate(hi);
  const r=screen(f);
  const model=plan(f,[...r.shortlist,...r.other]);
  const today=indiaToday();
  const rows=documents(papers,f,today);
  if(hi && !(await document.fonts.load('24px "Noto Sans Devanagari"',"योजना")).length)
    throw Error("Hindi font unavailable");
  const canvas=document.createElement("canvas");
  canvas.width=1488;canvas.height=2105;
  const c=canvas.getContext("2d")!;
  const green="#075e54", ink="#173932",amber="#984600";
  const font='Arial, "Noto Sans Devanagari", sans-serif';
  function draw(size:number,split:number){
    c.fillStyle="white";c.fillRect(0,0,1488,2105);
    let x=62,y=72,width=1360;
    function text(value:string,color=ink,px=size,bold=false){
      c.font=(bold?"bold ":"")+px+"px "+font;
      c.fillStyle=color;
      let line="";
      for(const word of value.split(" ")){
        const next=line?line+" "+word:word;
        if(c.measureText(next).width>width){
          c.fillText(line,x,y);y+=px*1.45;line=word;
        }else line=next;
      }
      c.fillText(line,x,y);y+=px*1.45+5;
    }
    function heading(label:string){
      y+=14;text(label,green,size+4,true);
    }
    text("HaqMitra AI   /   "+(hi?"परिवार की चेकलिस्ट":"Family checklist")+"     "+today,green,40,true);
    text(hi?"तैयारी का प्रतिशत केवल पूरे किए गए काम दिखाता है।":"Readiness measures completed tasks only. Tick each box as you finish.",ink,25);
    c.fillStyle="#cdded9";c.fillRect(62,188,1360,3);
    width=648;y=248;
    heading(hi?"आवेदन और ज़रूरी कागज़":"Applications and documents");
    let left=0;
    function secondColumn(){
      left=y;
      x=780;y=248;
    }
    for(const [index,m] of model.applications.entries()){
      if(index===split)secondColumn();
      const person=m.rules.includes("student")?["Student","छात्रा"]:m.rules.includes("senior")?["Senior","बुज़ुर्ग"]:m.rules.includes("widowed")?["Widow","विधवा"]:["Household","परिवार"];
      heading(t(m.scheme)+"   "+readiness(m.ids,done)+"%");
      text(person[hi?1:0]+"  /  "+t(m.desk),amber);
      text((hi?"साथ लें — ":"Carry — ")+t(m.carry));
      for(const [i,id] of m.ids.entries()){
        const step=model.steps.find(s=>s.id===id)!;
        const wait=waitingFor(step,m.ids,done);
        const hint=wait.length?(hi?" (पहले चरण ":wait.length===1?" (After step ":" (After steps ")+wait.join(", ")+")":"";
        c.strokeStyle=green;c.lineWidth=2;c.strokeRect(x,y-size*.7,size*.65,size*.65);
        if(done.has(id)){c.fillStyle=green;c.fillRect(x+4,y-size*.7+4,size*.65-8,size*.65-8)}
        x+=size;width-=size;
        text((i+1)+". "+t(step.label)+hint);
        width+=size;x-=size;
      }
    }
    if(!model.applications.length)text(hi?"अभी कोई योजना नहीं मिली। परिवार की जानकारी जाँचें।":"No current matches. Review the household answers.");
    if(split===model.applications.length)secondColumn();
    heading(hi?"यात्रा से पहले जाँचें":"Before travelling");
    text(hi?"पहले फ़ोन करें। क्या एक ही जगह कई काम हो सकते हैं? तारीख, मूल कागज़ और प्रतियाँ पूछें।":"Call first. Can visits be combined? Ask about dates, originals and copies.");
    for(const row of rows){
      text(t(row.title)+" — "+t(row.advice),row.ok?green:ink);
    }
    if(f.homebound)text(hi?"घर पर सत्यापन या प्रतिनिधि का विकल्प पूछें।":"Ask about home verification or a representative.",amber);
    if(r.pending.length)heading(hi?"अभी पूछना है":"Still to confirm");
    for(const m of r.pending)text(t(m.scheme)+" — "+m.unknown.map(t).join(" "));
    if(r.excluded.length)heading(hi?"अधूरी शर्तें":"Unmet conditions");
    for(const m of r.excluded)text(t(m.scheme)+" — "+m.failed.map(t).join(", "));
    if(Math.max(left,y)>1980)return false;
    x=62;y=2020;width=1360;
    text(hi?"स्रोत — समस्या 37 के काल्पनिक नियम। अंतिम निर्णय अधिकृत अधिकारी लेते हैं।":"Source — Problem 37, fictional demonstration rules. Only authorised officials decide eligibility.",green,24,true);
    return true;
  }
  // Move whole applications above the travel notes before shrinking the text.
  function fit(){
    const count=model.applications.length;
    for(let size=30;size>=16;size--){
      for(let split=count;split>=Math.min(count,1);split--){
        if(draw(size,split))return;
      }
    }
    throw Error("Content overflow");
  }
  fit();
  const pdf=await PDFDocument.create();
  const page=pdf.addPage([595.28,841.89]);
  const image=await pdf.embedPng(canvas.toDataURL("image/png"));
  page.drawImage(image,{x:0,y:0,...page.getSize()});
  const url=URL.createObjectURL(new Blob([new Uint8Array(await pdf.save())],{type:"application/pdf"}));
  const a=document.createElement("a");
  a.href=url;a.download="HaqMitra-"+(hi?"hi":"en")+".pdf";a.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
