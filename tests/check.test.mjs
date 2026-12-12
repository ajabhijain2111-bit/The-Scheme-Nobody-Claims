import test from "node:test";
import assert from "node:assert/strict";
import { check } from "../web/check.js";

test("only ask for the next missing answer", () => {
  assert.equal(check().key, "adultWoman");
  assert.equal(check({adultWoman:"yes"}).key, "hasGas");
  assert.equal(check({adultWoman:"yes",hasGas:"no"}).key, "declaration");
});
test("all 27 answer paths respect the first unresolved condition", () => {
  const options = ["yes","no","unsure"];
  for (const adultWoman of options) for (const hasGas of options)
    for (const declaration of options) {
      const first = [adultWoman,hasGas,declaration].find((v,i)=>v!==["yes","no","yes"][i]);
      const expected = !first ? "possible_match" : first==="unsure" ? "unknown" : "possible_mismatch";
      assert.equal(check({adultWoman,hasGas,declaration}).status, expected);
    }
});
