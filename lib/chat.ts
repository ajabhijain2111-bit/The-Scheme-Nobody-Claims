import {screen,type Family} from "./screen.ts";

// Inventory is separate from eligibility. A paper can be present but unusable.
export const papers={
  identity:["Identity proof","पहचान पत्र","Ask the desk which ID it accepts. Compare the name and birth date with other records.","कार्यालय से मान्य पहचान पत्र पूछें। नाम और जन्मतिथि दूसरे कागज़ों से मिलाएँ।"],
  income:["Income certificate","आय प्रमाण पत्र","Ask the scheme desk which proof and dates it accepts. Ask the local revenue office how to get or renew it.","योजना कार्यालय से मान्य प्रमाण और तारीख पूछें। नया प्रमाण पत्र या नवीनीकरण के लिए राजस्व कार्यालय से बात करें।"],
  death:["Death certificate","मृत्यु प्रमाण पत्र","Ask the registrar if the death was registered. If yes, request a copy. If no, ask about late registration and whether a hospital slip helps.","रजिस्ट्रार से मृत्यु का पंजीकरण पूछें। हुआ है तो प्रति माँगें। नहीं हुआ तो देर से पंजीकरण और अस्पताल की पर्ची के बारे में पूछें।"],
  bank:["Bank passbook","बैंक पासबुक","Call the bank to check the account is active. Ask the pension desk about joint accounts or alternatives.","बैंक से खाता चालू होने की पुष्टि करें। पेंशन कार्यालय से संयुक्त खाते या दूसरे विकल्प पूछें।"],
  school:["School ID and report card","स्कूल आईडी और अंकपत्र","Ask the teacher for the current form, closing date, school ID and last report card.","शिक्षक से फ़ॉर्म, अंतिम तारीख, स्कूल आईडी और पिछला अंकपत्र माँगें।"],
  ration:["Ration card","राशन कार्ड","Check everyone listed. Ask the ration office how to correct names or update the family list.","सदस्यों की सूची देखें। नाम या सूची बदलने का तरीका राशन कार्यालय से पूछें।"],
  age:["Age and address proof","उम्र और पते का प्रमाण","Call the pension desk for accepted proofs. Ask about a home visit if travel is difficult.","पेंशन कार्यालय से मान्य प्रमाण पूछें। यात्रा कठिन हो तो घर पर जाँच का विकल्प पूछें।"],
  home:["Residence and occupancy proof","निवास और रहने का प्रमाण","Ask the village office what proves residence if the land is in another name.","ज़मीन दूसरे के नाम है तो ग्राम कार्यालय से निवास का मान्य प्रमाण पूछें।"]
} as const;
export type Paper=keyof typeof papers;
export type Inventory=Partial<Record<Paper,boolean>>;
const terms:Partial<Record<Paper,RegExp>>={
  identity:/aadhaa?r|aadhar|identity (?:card|proof)|आधार|पहचान पत्र/,
  income:/income (?:certificate|proof)|aay praman|आय प्रमाण/,
  death:/death (?:certificate|proof)|mrityu praman|मृत्यु प्रमाण|डेथ सर्टिफिकेट/,
  bank:/passbook|पासबुक/,
  ration:/ration card|राशन कार्ड/,
  school:/school id and (?:last )?report card|स्कूल आईडी और अंकपत्र/
};
export function understand(message:string){
  const text=message.toLowerCase().replace(/[’]/g,"'").replace(/[०-९]/g,d=>String(d.charCodeAt(0)-2406));
  const family:Family={},inventory:Inventory={};
  for(const part of text.replace(/[^.!?।\n]*\?/g,".").split(/[.!?।;\n]|\bbut\b|लेकिन/)){
    if(!part.trim()||/maybe|unsure|not sure|पता नहीं|शायद/.test(part))continue;
    if(/\bwidow(?:ed)?\b|husband (?:died|passed away)|विधवा|vidhwa/.test(part)){
      if(/not (?:a )?widow|(?:विधवा|vidhwa) (?:नहीं|nahi)/.test(part))family.widowed=false;
      else if(!/widow pension|विधवा पेंशन/.test(part))family.widowed=true;
    }
    if(/daughter|girl|बेटी|beti/.test(part)&&/class (?:9|10)\b|कक्षा (?:9|10)|(?:9|10)वीं/.test(part)&&!/\bnot\b|नहीं/.test(part))family.student=true;
    if(/(?:annual|yearly|सालाना|वार्षिक)/.test(part)&&/income|आय|कमाई/.test(part)&&!/over|above|more than|से अधिक|से ज़्यादा/.test(part)){
      const amount=part.match(/(?:income|आय|कमाई)[^\d]{0,16}([\d,]{4,9})(?![\d,.]\d)/);
      if(amount)family.lowIncome=Number(amount[1].replaceAll(",",""))<=100000;
    }
    if(/(?:aged? |am |is )([6-9]\d)(?![\d,])|\b[6-9]\d (?:years old|साल|वर्ष)/.test(part))family.senior=true;
    if(/no pension|doesn't (?:get|receive) (?:a )?pension|पेंशन नहीं/.test(part)&&family.senior)family.uncovered=true;
    let possession:boolean|undefined;
    for(const clause of part.split(/,|\band\b|और/)){
      if(/\b(no|without|missing|lost|don't have|do not have|not available|nahi)\b|नहीं|गुम/.test(clause))possession=false;
      else if(/\b(have|got|available|has|hai|paas)\b|पास|है/.test(clause))possession=true;
      for(const [key,term] of Object.entries(terms)){
        if(term.test(clause)&&possession!==undefined)inventory[key as Paper]=possession;
      }
    }
  }
  if(inventory.death!==undefined)family.deathProof=inventory.death;
  return {family,inventory};
}

const paths:{role:keyof Family; needs:Paper[]}[]=[
  {role:"widowed",needs:["death","identity","income","bank"]},
  {role:"student",needs:["school","income"]},
  {role:"senior",needs:["age","bank"]},
  {role:"priority",needs:["ration"]},
  {role:"rural",needs:["home","income"]}
];
export function advice(f:Family,inventory:Inventory){
  const result=screen(f);
  const matches=[...result.shortlist,...result.other];
  const needed=new Set<Paper>();
  const possible=[];
  let question:keyof Family|undefined;
  for(const {role,needs} of paths){
    const candidate=[...matches,...result.pending].find(m=>m.rules.includes(role));
    if(!candidate||!f[role])continue;
    if(candidate.unknown.length){
      possible.push(candidate);
      question??=candidate.rules.find(k=>!Object.hasOwn(f,k)) as keyof Family|undefined;
    }
    needs.forEach(k=>needed.add(k));
  }
  if(!question&&!matches.length&&!possible.length){
    if(inventory.ration&&!Object.hasOwn(f,"priority"))question="priority";
    else if(inventory.death!==undefined&&!Object.hasOwn(f,"widowed"))question="widowed";
  }
  return {matches,possible,needed:[...needed],question};
}
