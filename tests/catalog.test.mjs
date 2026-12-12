import test from "node:test";
import assert from "node:assert/strict";
import { findSchemes } from "../lib/catalog.ts";

test("scholarships lead to the student directory", () => {
  const hits = findSchemes("education");
  assert.equal(hits.length, 1);
  assert.equal(hits[0].kind, "directory");
  assert.equal(hits[0].url, "https://scholarships.gov.in/");
});
test("gas requests only return Ujjwala", () => {
  assert.deepEqual(findSchemes("cooking_gas").map(x => x.url), ["https://www.pmuy.gov.in/"]);
});
test("unsupported needs produce no guesses", () => {
  assert.deepEqual(findSchemes("other"), []);
});
test("browse lists three distinct sources", () => {
  assert.equal(new Set(findSchemes("all").map(x => x.url)).size, 3);
});
