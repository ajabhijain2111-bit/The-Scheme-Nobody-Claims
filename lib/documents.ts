import type { Family } from "./screen.ts";

export type Papers = Partial<Record<"identity" | "ration" | "birth" | "otherBirth" |
  "issued" | "expires", string>> & { disputed?: boolean };

export function indiaToday(now = new Date()) {
  return new Date(now.getTime() + 330 * 60000).toISOString().slice(0,10);
}

function valid(date: string) {
  return /^[1-9]\d{3}-\d\d-\d\d$/.test(date)
    && Number.isFinite(Date.parse(date))
    && new Date(date).toISOString().slice(0,10) === date;
}

export function certificate(p: Papers, today: string) {
  const {issued, expires} = p;
  if ((issued && (!valid(issued) || issued > today)) ||
      (expires && (!valid(expires) || (issued && expires < issued)))) return "invalid";
  if (!expires) return "unknown";
  return expires < today ? "expired" : "current";
}

export function documents(p: Papers, f: Family, today: string) {
  const normalize = (s = "") => s.normalize("NFC").trim().replace(/\s+/g," ").toLowerCase();
  const a = normalize(p.identity), b = normalize(p.ration);
  const name = !a || !b ? "missing" : a === b ? "match" : "different";
  const dates = [p.birth,p.otherBirth].filter((d): d is string => !!d);
  const birth = dates.some(d=>!valid(d) || d > today) ? "invalid"
    : dates.length === 2 && dates[0] !== dates[1] ? "different"
    : p.disputed ? "disputed" : dates.length < 2 ? "missing" : "match";
  const expiry = certificate(p,today);
  const rows: {title:string, ok:boolean, advice:string}[] = [];
  function add(title:string,ok:boolean,advice:string){ rows.push({title,ok,advice}); }
  add("Names",name==="match",{
    missing:"Enter both spellings to compare them.",
    match:"Spellings match after spacing and case checks.",
    different:"Spellings differ. Ask which record needs correction. This alone does not rule out a scheme."
  }[name]);
  add("Birth dates",birth==="match",{
    invalid:"Check the date. A birth date cannot be in the future.",
    different:"Dates disagree. Confirm the correct date before relying on age.",
    disputed:"Birth date disputed. Verify it before using it for age.",
    missing:"A date is missing. Compare both records when available.",
    match:"The dates agree."
  }[birth]);
  add("Income certificate",expiry==="current" && f.incomeValid!==false,{
    invalid:"Check the certificate dates and their order.",
    expired:"Past the printed expiry date. Ask about renewal or other accepted proof.",
    unknown:"Validity unknown. Issue date alone cannot establish expiry. Confirm with the desk.",
    current:"Within the printed date range. Confirm acceptance for this scheme."
  }[expiry] + (f.incomeValid===false?" You marked this proof as not accepted.":""));
  if(f.widowed) add("Death certificate",f.deathProof===true,f.deathProof?"Available.":
    (f.deathProof===false?"Missing. ":"Availability unknown. ")+"Check the registration first. Ask whether a hospital slip helps.");
  if(f.bankIssue) add("Bank account",false,"Confirm account status and payment options for anyone without a personal account.");
  if(f.rosterIssue) add("Household list",false,"Confirm current members and how to correct the ration card.");
  if(f.landIssue) add("Land record",false,"Check ownership before using the extract.");
  return rows;
}
