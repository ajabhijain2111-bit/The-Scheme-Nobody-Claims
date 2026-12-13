import type { Family, screen } from "./screen.ts";

type Match = ReturnType<typeof screen>["shortlist"][number];
export type Step = {id:string; label:string; needs:string[]};

export function waitingFor(step:Step,ids:string[],done:Set<string>){
  return step.needs.filter(dep=>!done.has(dep)).map(dep=>ids.indexOf(dep)+1);
}

export function resolveSteps(steps:Step[], selected:Set<string>){
  // Only unlock from reachable roots. Missing links and cycles stay blocked.
  const done=new Set<string>();
  const ready=(step:Step)=>step.needs.every(id=>done.has(id));
  let size;
  do {
    size=done.size;
    for(const step of steps) if(selected.has(step.id)&&ready(step)) done.add(step.id);
  } while(size!==done.size);
  return steps.map(step=>({...step,done:done.has(step.id),blocked:!ready(step)}));
}

export function plan(f:Family,matches:Match[]){
  const tasks=new Map<string,Step>();
  function add(id:string,label:string,needs:string[]=[]){
    tasks.set(id,{id,label,needs});
    return id;
  }
  const applications=matches.map(m=>{
    const has=(rule:string)=>m.rules.includes(rule);
    const ids=[add(m.scheme,m.action)];
    if(has("widowed") && !f.deathProof){
      ids.push(add("registration","Ask the registrar whether the death was registered."));
      ids.push(add("proof","Obtain the certificate or an accepted alternative.",["registration",m.scheme]));
    }
    if(has("lowIncome") && !f.incomeValid)
      ids.push(add("income",f.incomeValid===false?"Obtain replacement income proof accepted by all relevant desks.":"Confirm which income proof each desk accepts and obtain it if needed."));
    if(has("senior") && f.homebound)
      ids.push(add("access","Confirm home verification or representative options before arranging transport."));
    if(has("senior")||has("widowed")){
      ids.push(add(m.scheme+"-payment",f.bankIssue?"Resolve payment arrangements for this applicant with the bank and pension desk.":"Verify this applicant’s payment arrangements.",[m.scheme,...(ids.includes("proof")?["proof"]:[])]));
    }
    if(f.identityIssue && (has("widowed")||has("priority")))
      ids.push(add("identity","Confirm which spelling or birth date corrections are required and resolve them."));
    if(has("priority") && f.rosterIssue)
      ids.push(add("roster","Confirm or correct the household list with the ration office.",[m.scheme]));
    if(has("rural") && f.landIssue)
      ids.push(add("land","Confirm accepted ownership or occupancy evidence.",[m.scheme]));
    const final=add(m.scheme+"-pack","Check the form and pack the accepted documents.",[...ids]);
    return {...m,ids:[...ids,final]};
  });
  return {steps:[...tasks.values()],applications};
}

export function readiness(ids:string[],done:Set<string>){
  return ids.length?Math.round(100*ids.filter(id=>done.has(id)).length/ids.length):0;
}
