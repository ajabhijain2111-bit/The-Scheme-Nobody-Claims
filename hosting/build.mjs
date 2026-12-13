import {readFileSync as read,writeFileSync as write,mkdirSync,readdirSync,statSync,copyFileSync} from "node:fs";
import {extname,join} from "node:path";
import {stripTypeScriptTypes} from "node:module";

// The Sites checkout contains a production export, the worker and the shared rule sources.
const media={".js":"text/javascript",".css":"text/css",".html":"text/html",".txt":"text/plain",".svg":"image/svg+xml",".woff2":"font/woff2",".woff":"font/woff"};
const assets={};
for(const file of readdirSync("client",{recursive:true})){
  const path=join("client",file);
  if(!statSync(path).isFile())continue;
  const type=media[extname(path)];
  if(!type)throw Error("Unexpected client file "+path);
  assets["/"+file.replaceAll("\\","/")]=[type,read(path).toString("base64")];
}
if(!assets["/index.html"])throw Error("Missing client");
const source=file=>read(file,"utf8").replace(/^import .*$/gm,"");
const rules=stripTypeScriptTypes(source("screen.ts")+"\n"+source("household.ts"));
const bundle="const assets="+JSON.stringify(assets)+";\nconst data="+read("fictional.json","utf8")+";\n"+
  [rules,source("account.mjs"),source("alerts.mjs"),source("worker.mjs")].join("\n");
mkdirSync("dist/server",{recursive:true});
mkdirSync("dist/.openai",{recursive:true});
copyFileSync(".openai/hosting.json","dist/.openai/hosting.json");
write("dist/server/index.js",bundle);
const worker=(await import("./dist/server/index.js")).default;
if(typeof worker.fetch!=="function")throw Error("Missing handler");
