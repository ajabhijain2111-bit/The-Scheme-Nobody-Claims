import {readFileSync as read,writeFileSync as write,mkdirSync,readdirSync,statSync,copyFileSync} from "node:fs";
import {extname,join} from "node:path";
import {stripTypeScriptTypes} from "node:module";
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";

// A local check uses the public export and shared sources in the extracted project.
// Only the separate Sites checkout contains a deployment manifest.
const local=process.argv.includes("--local");
const client=local?".test-site/out":"client";
const output=local?".test-site/worker/dist":"dist";
const lib=local?"lib":".";
const hosting=local?"hosting":".";
const media={".js":"text/javascript",".css":"text/css",".html":"text/html",".txt":"text/plain",".svg":"image/svg+xml",".woff2":"font/woff2",".woff":"font/woff"};
const assets={};
for(const file of readdirSync(client,{recursive:true})){
  const path=join(client,file);
  if(!statSync(path).isFile())continue;
  const type=media[extname(path)];
  if(!type)throw Error("Unexpected client file "+path);
  assets["/"+file.replaceAll("\\","/")]=[type,read(path).toString("base64")];
}
if(!assets["/index.html"])throw Error("Missing client");
const source=file=>read(file,"utf8").replace(/^import .*$/gm,"");
const rules=stripTypeScriptTypes(source(join(lib,"screen.ts"))+"\n"+source(join(lib,"household.ts")));
const bundle="const assets="+JSON.stringify(assets)+";\nconst data="+read(local?"data/fictional.json":"fictional.json","utf8")+";\n"+
  [rules,...["account.mjs","alerts.mjs","worker.mjs"].map(file=>source(join(hosting,file)))].join("\n");
mkdirSync(join(output,"server"),{recursive:true});
if(!local){
  mkdirSync("dist/.openai",{recursive:true});
  copyFileSync(".openai/hosting.json","dist/.openai/hosting.json");
}
const entry=resolve(output,"server/index.js");
write(entry,bundle);
const worker=(await import(pathToFileURL(entry).href)).default;
if(typeof worker.fetch!=="function")throw Error("Missing handler");
