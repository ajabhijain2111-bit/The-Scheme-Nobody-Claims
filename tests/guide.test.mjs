import test from "node:test";
import assert from "node:assert/strict";
import {answer,nextQuestion} from "../lib/guide.ts";

test("guided answers distinguish uncertainty from denial",()=>{
  assert.equal(answer(" Haan "),true);
  assert.equal(answer("नहीं"),false);
  assert.equal(answer("pata nahi"),null);
  assert.equal(answer("haan but not sure"),undefined);
});
test("skip answered unknowns and unrelated follow-ups",()=>{
  const f={student:undefined,lowIncome:true,senior:false};
  assert.equal(nextQuestion(f),"widowed");
  assert.equal(nextQuestion({...f,senior:true}),"uncovered");
});
