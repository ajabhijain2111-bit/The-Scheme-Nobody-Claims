import test from "node:test";
import assert from "node:assert/strict";
import {understand,advice} from "../lib/chat.ts";

test("one message produces a shared preparation list without the questionnaire",()=>{
  const {family,inventory}=understand("I am a widow. My daughter is in class 9. Annual income is ₹72,000. I have a ration card and Aadhaar but no death certificate.");
  assert.deepEqual(family,{widowed:true,student:true,lowIncome:true,deathProof:false});
  assert.deepEqual(inventory,{identity:true,ration:true,death:false});
  const a=advice(family,inventory);
  assert.deepEqual(a.matches.map(m=>m.scheme),["Girls scholarship","Widow pension"]);
  assert.deepEqual(a.needed,["death","identity","income","bank","school"]);
  assert.equal(a.question,undefined);
});
test("Hindi and Hinglish give immediate preparation help before income is known",()=>{
  for(const message of ["मैं विधवा हूँ। मेरे पास राशन कार्ड है। मृत्यु प्रमाण पत्र नहीं है।","Main vidhwa hoon. Ration card hai. Death certificate nahi hai."]){
    const {family,inventory}=understand(message);
    const a=advice(family,inventory);
    assert.equal(inventory.ration,true);
    assert.equal(family.deathProof,false);
    assert.equal(a.matches.length,0);
    assert.equal(a.question,"lowIncome");
    assert.equal(a.needed[0],"death");
  }
});
test("paper possession cannot establish eligibility or acceptance",()=>{
  const {family,inventory}=understand("I have an income certificate and a ration card.");
  assert.deepEqual(family,{});
  assert.equal(advice(family,inventory).matches.length,0);
  assert.equal(advice(family,inventory).question,"priority");
  assert.deepEqual(understand("Do I need a death certificate?").family,{});
  assert.equal(understand("I am not a widow").family.widowed,false);
  assert.equal(advice({widowed:true,lowIncome:false},{}).needed.length,0);
});
