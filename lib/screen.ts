import data from "../data/fictional.json" with { type: "json" };

type Criterion = keyof typeof data.rules;
type DocumentFlag = "deathProof" | "homebound" | "bankIssue" | "identityIssue"
  | "rosterIssue" | "landIssue" | "incomeValid";
export type Family = Partial<Record<Criterion | DocumentFlag, boolean>>;

function evaluate(f: Family, entry: typeof data.schemes[number]) {
  const why: string[] = [];
  const failed: string[] = [];
  const unknown: string[] = [];
  for (const key of entry.rules) {
    if (!Object.hasOwn(data.rules, key)) throw new Error("Unknown demo rule " + key);
    const rule = data.rules[key as Criterion];
    const answer = f[key as Criterion];
    if (answer === true) why.push(rule.condition);
    else if (answer === false) failed.push(rule.condition);
    else unknown.push(rule.question);
  }
  const status = failed.length ? "Does not meet known criteria"
    : unknown.length ? "More information required" : "Potentially eligible";
  return { ...entry, status, why, failed, unknown };
}

export function screen(f: Family) {
  // Catalogue order breaks ties. Paperwork affects preparation only.
  const results = data.schemes.map(entry => evaluate(f, entry));
  const matches = results.filter(r => r.status === "Potentially eligible");
  const pending = results.filter(r => r.status === "More information required");
  const excluded = results.filter(r => r.failed.length);
  const checks: string[] = [];
  function check(when: boolean | undefined, action: string) {
    if (when) checks.push(action);
  }
  check(f.widowed && f.deathProof !== true,'Call the local registrar to check for a death entry. Ask about a copy or delayed registration and whether a hospital slip helps.')
  check(f.homebound,'Ask the pension desk about home verification or a representative before arranging travel.')
  check(f.bankIssue,'Ask the bank about account status and individual payments for each applicant. Confirm options for anyone without an account.')
  check(f.identityIssue,'Compare names and birth dates across records. Ask which differences need correction and what evidence is accepted.')
  check(f.rosterIssue,'Ask the ration office how to update deceased members and confirm the current household list.')
  check(f.landIssue,'Ask the land office about succession records before relying on the land extract.')
  check(f.incomeValid === false, "Income proof was not accepted. Ask what replacement proof is allowed.")
  check(f.incomeValid === undefined && f.lowIncome !== false && (f.widowed || f.student || f.noPermanentHome),'Check the certificate issue date and accepted validity with each desk before renewing.')
  return {
    demo: data.isFictional, source: data.source,
    shortlist: matches.slice(0, 3), other: matches.slice(3),
    pending, excluded, checks,
  };
}
