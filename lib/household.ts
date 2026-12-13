import {screen,type Family} from "./screen.ts";

export type Reminder={kind:"document"|"application";title:string;date:string};
export type Member={alias:string;facts:Family;reminders:Reminder[]};
export type Notice={member:string;kind:"match"|"document"|"application";title:string;date:string;days:number|null};

export function notices(members:Member[],today:string){
  const list:Notice[]=[];
  for(const person of members){
    const result=screen(person.facts);
    for(const item of [...result.shortlist,...result.other]){
      if(!person.reminders.some(r=>r.kind==="application"&&r.title===item.scheme))
        list.push({member:person.alias,kind:"match",title:item.scheme,date:"",days:null});
    }
    for(const r of person.reminders){
      const days=r.date?(Date.parse(r.date)-Date.parse(today))/86400000:null;
      if(days===null||days<=30)list.push({...r,member:person.alias,days});
    }
  }
  return list.sort((a,b)=>(a.days??Infinity)-(b.days??Infinity));
}
