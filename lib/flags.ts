import { z } from "zod";
const flag = z.boolean().optional();
export const flags = z.object({
    lowIncome: flag.describe("Annual household income <= INR 100000"),
    student: flag.describe("Girl enrolled in class 9 or 10"),
    senior: flag.describe("Age 60 or older"),
    uncovered: flag.describe("Same senior receives no pension"),
    widowed: flag.describe("Applicant is widowed"), priority: flag.describe("Priority ration household"),
    rural: flag.describe("Lives in a rural area"),
    noPermanentHome: flag.describe("Household has no permanent home"),
    homebound: flag.describe("Someone needs travel assistance"),
    bankIssue: flag.describe("Bank account missing or status unclear"),
    identityIssue: flag.describe("Names or birth dates differ across records"),
    rosterIssue: flag.describe("Household list is outdated"),
    landIssue: flag.describe("Land ownership unresolved"),
    deathProof: flag.describe("Official death certificate available"),
    incomeValid: flag.describe("True if accepted, false only if confirmed invalid, otherwise omit")
  }).strict();
