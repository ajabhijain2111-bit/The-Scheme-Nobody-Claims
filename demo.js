import {screen} from './lib/screen.ts'
export const family = {student:true,lowIncome:true,senior:true,uncovered:true,widowed:true,priority:true,rural:true,homebound:true,bankIssue:true,identityIssue:true,rosterIssue:true,landIssue:true,deathProof:false}
if (import.meta.main) console.log(JSON.stringify(screen(family), null, 2))
