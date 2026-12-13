import test from "node:test";
import assert from "node:assert/strict";
import samples from "../data/families.json" with {type:"json"};
import hi from "../data/hi.json" with {type:"json"};
import {family} from "../demo.js";
import {screen} from "../lib/screen.ts";
import {plan} from "../lib/plan.ts";
import {documents} from "../lib/documents.ts";

test("farm worker and higher income family have distinct outcomes",()=>{
  assert.deepEqual(screen(samples[0]).shortlist.map(m=>m.scheme),["Senior pension","Housing support"]);
  const high=screen(samples[1]);
  assert.equal(high.shortlist.length,0);
  assert.deepEqual(high.excluded.find(m=>m.scheme==="Girls scholarship").failed,["Within demo income limit"]);
});
test("sample advice, tasks and rule labels have Hindi translations",()=>{
  for(const f of [family,...samples]){
    const r=screen(f);
    const labels=[...r.checks,...plan(f,[...r.shortlist,...r.other]).steps.map(s=>s.label)];
    for(const m of [...r.shortlist,...r.other,...r.excluded,...r.pending])
      labels.push(m.scheme,m.action,m.carry,m.desk,...m.why,...m.failed);
    for(const row of documents({},f,"2026-12-12"))labels.push(row.advice,row.title);
    for(const label of labels)assert.ok(hi[label],label);
  }
});
