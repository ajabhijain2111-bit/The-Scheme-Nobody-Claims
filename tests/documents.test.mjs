import test from "node:test";
import assert from "node:assert/strict";
import {certificate,documents,indiaToday} from "../lib/documents.ts";
import {family} from "../demo.js";

const today="2026-12-12";
const rows=p=>documents(p,family,today);

test("certificate age alone never determines expiry",()=>{
  assert.equal(certificate({issued:"2025-10-12"},today),"unknown");
  assert.equal(certificate({expires:today},today),"current");
  assert.equal(certificate({expires:"2026-12-11"},today),"expired");
  assert.equal(indiaToday(new Date("2026-12-11T18:30:00Z")),today);
});
test("contradictory dates require verification",()=>{
  assert.equal(certificate({issued:"2026-01-01",expires:"2025-01-01"},today),"invalid");
  assert.equal(certificate({issued:"2027-01-01"},today),"invalid");
  assert.match(rows({birth:"2025-02-29"})[1].advice,/Check/);
  assert.match(rows({birth:"1979-01-01",otherBirth:"1979-02-01"})[1].advice,/disagree/);
  assert.match(rows({birth:"1979-01-01",disputed:true})[1].advice,/disputed/);
});
test("normalisation keeps genuine spelling differences and suppresses raw names",()=>{
  assert.ok(rows({identity:" Savitri   DEVI ",ration:"savitri devi"})[0].ok);
  const report=rows({identity:"Savitri Devi",ration:"Savitree Devi"});
  assert.match(report[0].advice,/differ/);
  assert.doesNotMatch(JSON.stringify(report),/Savitri|Savitree/);
  assert.match(report[3].advice,/Missing/);
  assert.equal(rows({})[0].ok,false);
});
