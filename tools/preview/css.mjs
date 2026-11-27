import { compile } from "/opt/npm-tools/node_modules/tailwindcss/dist/lib.mjs";
import fs from "node:fs"; import path from "node:path";
const P="/home/claude/work/proj/medtrip-connect-main";
const css=fs.readFileSync(P+"/src/styles.css","utf8");
const T="/opt/npm-tools/node_modules/tailwindcss/";
const c=await compile(css,{base:P+"/src",onDependency(){},loadStylesheet:async(id,base)=>{
  if(id==="tailwindcss") return {path:T+"index.css",base:T,content:fs.readFileSync(T+"index.css","utf8")};
  if(id.startsWith("tailwindcss/")){const f=T+id.slice(12)+(id.endsWith(".css")?"":".css");return {path:f,base:T,content:fs.readFileSync(f,"utf8")};}
  return {path:id,base,content:""};
}});
const cands=new Set();
(function walk(d){for(const f of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,f.name);if(f.isDirectory())walk(p);else if(/\.(tsx?|css)$/.test(f.name))for(const t of fs.readFileSync(p,"utf8").split(/[\s"'`<>{}()=;,]+/))if(t)cands.add(t);}})(P+"/src");
fs.writeFileSync("out/app.css",c.build([...cands]));
console.log(fs.statSync("out/app.css").size);
