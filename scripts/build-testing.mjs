import {cpSync,mkdirSync,readFileSync,readdirSync,writeFileSync} from "node:fs";
import {resolve,basename} from "node:path";
import {execFileSync} from "node:child_process";

// Use an isolated source directory so server routes and .env files never enter the export.
const cwd=resolve(".test-site");
mkdirSync(cwd,{recursive:true});
for(const name of ["app","lib","data","tsconfig.json"]){
  cpSync(name,resolve(cwd,name),{recursive:true,filter:path=>basename(path)!=="api"});
}
writeFileSync(resolve(cwd,"next.config.mjs"),'export default {output:"export",poweredByHeader:false};');
const env={...process.env,NEXT_PUBLIC_TEST_DEMO:"1",NEXT_PUBLIC_FAMILY_SPACE:"1",NEXT_TELEMETRY_DISABLED:"1"};
for(const key of ["GOOGLE_GENERATIVE_AI_API_KEY","GROQ_API_KEY","EVE_BASE_URL"])delete env[key];
execFileSync(process.execPath,[resolve("node_modules/next/dist/bin/next"),"build","--webpack"],{cwd,env,stdio:"inherit"});
const out=resolve(cwd,"out");
for(const file of readdirSync(out,{recursive:true})){
  if(/(^|[\\/])(?:api|\.env|\.git)([\\/]|$)|\.map$/.test(file))throw Error("Unexpected export file "+file);
  if(/\.(js|html|txt)$/.test(file)&&/\/api\/(document|extract)|GROQ_API_KEY|GOOGLE_GENERATIVE_AI_API_KEY/.test(readFileSync(resolve(out,file),"utf8")))
    throw Error("Unexpected provider reference in "+file);
}
if(!readFileSync(resolve(out,"index.html"),"utf8").includes("Answers stay in this tab"))throw Error("Wrong build mode");
writeFileSync(resolve(out,"robots.txt"),"User-agent: *\nDisallow: /\n");
