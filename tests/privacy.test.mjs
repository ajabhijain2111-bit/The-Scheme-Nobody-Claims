import test from "node:test";
import assert from "node:assert/strict";
import {redact} from "../lib/privacy.ts";

test("mask separated digits, passcodes and email addresses before transport",()=>{
  for(const value of ["1234  5678-9012","१२३४ ५६७८ ९०१२","1234\u200b5678\u20119012","OTP: 456789","पिन १२३४","demo@example.org"]){
    assert.equal(redact(value),"[redacted]");
  }
});
test("ordinary screening facts survive repeated masking",()=>{
  const value="Class 9, age 68, income 72,000, certificate 14 months old";
  assert.equal(redact(redact(value)),value);
});
