import { z } from "zod";
const flag = z.boolean().optional();
export const flags = z.object({
    lowIncome: flag.describe("Annual household income <= INR 100000"),
    student: flag.describe("Girl enrolled in class 9 or 10"),
    senior: flag.describe("Age 60 or older"),
    uncovered: flag.describe("Same senior receives no pension"),
    widowed: flag, priority: flag.describe("Priority ration household"),
    rural: flag, noPermanentHome: flag, homebound: flag,
    bankIssue: flag, identityIssue: flag, rosterIssue: flag, landIssue: flag,
    deathProof: flag.describe("Official death certificate available"),
    incomeValid: flag.describe("True if accepted, false only if confirmed invalid, otherwise omit")
  }).strict();
