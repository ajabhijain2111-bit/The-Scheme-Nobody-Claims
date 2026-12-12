import test from 'node:test'
import assert from 'node:assert/strict'
import {screen} from '../lib/screen.ts'
import {family} from '../demo.js'
test('sample household',()=>{
  const result=screen(family)
  assert.deepEqual(result.shortlist.map(x=>x.scheme),['Girls scholarship','Senior pension','Widow pension'])
  assert.equal(result.checks.length,7)
  assert.equal(result.other[0].scheme,'Health card')
})
test('unknown facts never qualify',()=>assert.deepEqual(screen({}).shortlist,[]))
test('exclusions and independent health coverage',()=>{
  const result=screen({...family, lowIncome:false,uncovered:false,noPermanentHome:true})
  assert.deepEqual(result.shortlist.map(x=>x.scheme),['Health card'])
})
test('no raw input echoed',()=>assert.ok(!JSON.stringify(screen({id:'123456789012'})).includes('123456789012')))

test("land records do not establish housing status", () => {
  const { pending } = screen(family)
  assert.deepEqual(pending.map(r => r.scheme), ["Housing support"])
  assert.deepEqual(pending[0].unknown, ["Does the family lack a permanent home?"])
})
test("unverified proof and rejected proof give different advice without excluding a widow", () => {
  const uncertain = screen({widowed:true,lowIncome:true,identityIssue:true})
  const rejected = screen({widowed:true,lowIncome:true,incomeValid:false})
  assert.deepEqual(uncertain.shortlist, rejected.shortlist)
  assert.equal(uncertain.shortlist[0].scheme, "Widow pension")
  assert.match(uncertain.checks.join(" "), /validity/)
  assert.doesNotMatch(uncertain.checks.join(" "), /expired|not accepted/)
  assert.match(rejected.checks.join(" "), /replacement/)
})
test("known failure overrides missing facts", () => {
  const result = screen({lowIncome:false})
  assert.equal(result.excluded.length, 3)
  assert.ok(result.excluded.every(r => r.failed.includes("Within demo income limit")))
  assert.equal(result.pending.length, 2)
})

test("Eve validates synthetic flags before running the same offline evaluator", async () => {
  const { default: tool } = await import("../agent/tools/screen_family.ts")
  assert.equal(tool.inputSchema.safeParse({ ...family, accountNumber: "123" }).success, false)
  assert.equal(tool.inputSchema.safeParse({ widowed: "maybe" }).success, false)
  assert.deepEqual(await tool.execute(tool.inputSchema.parse(family)), screen(family))
})
