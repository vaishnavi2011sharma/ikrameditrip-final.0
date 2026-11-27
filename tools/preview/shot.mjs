import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
import fs from "node:fs"; import http from "node:http"; import path from "node:path";
const P="/home/claude/work/proj/medtrip-connect-main", H=process.cwd();
const all=fs.readFileSync(H+"/data.json","utf8");
const html=`<!doctype html><html><head><meta name=viewport content="width=device-width,initial-scale=1"><link rel=stylesheet href="/out/app.css"></head><body><div id=root></div><script>window.__ALL__=${all}</script><script src="/out/app.js"></script></body></html>`;
const srv=http.createServer((q,r)=>{const u=new URL(q.url,"http://x");if(u.pathname==="/"){r.setHeader("content-type","text/html");return r.end(html)}
 let f=u.pathname.startsWith("/out/")?H+u.pathname:P+"/public"+decodeURIComponent(u.pathname);
 if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()}
 const ext=path.extname(f);r.setHeader("content-type",{".js":"text/javascript",".css":"text/css",".webp":"image/webp",".jpg":"image/jpeg",".png":"image/png"}[ext]||"application/octet-stream");r.end(fs.readFileSync(f))}).listen(4599);
const b=await chromium.launch();
const sizes={desktop:[1440,900],tablet:[820,1100],mobile:[390,844]};
const errs=[];
for(const pg of ["treatments","doctors","hospitals"])for(const [n,[w,h]] of Object.entries(sizes)){
 const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1});const p=await c.newPage();
 p.on("pageerror",e=>errs.push(pg+n+" "+e.message));p.on("console",m=>{if(m.type()==="error")errs.push(pg+n+" console "+m.text())});
 p.on("response",r=>{if(r.status()>=400)errs.push("HTTP "+r.status()+" "+r.url())});
 await p.goto("http://localhost:4599/?page="+pg,{waitUntil:"networkidle"});
 await p.waitForTimeout(300);
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth);
 console.log(pg,n,"h-overflow:",ov);
 await p.screenshot({path:H+"/shots/"+pg+"-"+n+".png",fullPage:n==="desktop"&&false});
 if(n!=="mobile")await p.screenshot({path:H+"/shots/"+pg+"-"+n+"-full.png",fullPage:true});else await p.screenshot({path:H+"/shots/"+pg+"-"+n+"-full.png",fullPage:true});
 await c.close();}
console.log("errors:",[...new Set(errs)]);
await b.close();srv.close();
