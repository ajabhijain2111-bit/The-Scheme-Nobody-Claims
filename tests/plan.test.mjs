import test from "node:test";
import assert from "node:assert/strict";
import {family} from "../demo.js";
import {screen} from "../lib/screen.ts";
import {plan,resolveSteps,readiness} from "../lib/plan.ts";

const result=screen(family);
const {steps,applications}=plan(family,[...result.shortlist,...result.other]);
const all=new Set(steps.map(s=>s.id));
const completed=chosen=>new Set(resolveSteps(steps,chosen).filter(s=>s.done).map(s=>s.id));

test("registration blocks only dependent tasks",()=>{
  const chosen=new Set(all);
  chosen.delete("registration");
  const done=completed(chosen);
  assert.ok(!done.has("proof"));
  assert.ok(!done.has("Widow pension-payment"));
  assert.ok(!done.has("Widow pension-pack"));
  assert.ok(done.has("Girls scholarship-pack"));
  assert.ok(done.has("Senior pension-pack"));
  assert.ok(done.has("access"));
  assert.equal(completed(all).size,steps.length);
});
test("shared tasks count once per checklist and pensions share a desk",()=>{
  assert.equal(steps.filter(s=>s.id==="income").length,1);
  assert.equal(applications.filter(a=>a.desk==="Pension desk").length,2);
  for(const a of applications){
    assert.equal(readiness(a.ids,new Set()),0);
    assert.equal(readiness(a.ids,completed(all)),100);
    assert.equal(readiness(a.ids,new Set(["income"])),a.ids.includes("income")?Math.round(100/a.ids.length):0);
  }
  assert.ok(!applications.some(a=>a.scheme==="Housing support"));
});
test("cycles and missing links cannot complete",()=>{
  const bad=[["a","b"],["b","a"],["c","absent"]].map(([id,dep])=>({id,label:id,needs:[dep]}));
  assert.ok(resolveSteps(bad,new Set(["a","b","c","absent"])).every(r=>r.blocked&&!r.done));
});
