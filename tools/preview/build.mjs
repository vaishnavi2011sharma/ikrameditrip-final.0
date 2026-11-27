import { build } from "/opt/npm-tools/node_modules/esbuild/lib/main.js";
const P="/home/claude/work/proj/medtrip-connect-main", H=process.cwd();
await build({ entryPoints:[H+"/entry.tsx"], bundle:true, outfile:H+"/out/app.js", jsx:"automatic", format:"iife", logLevel:"error",
  nodePaths:["/opt/npm-tools/node_modules"], loader:{".jpg":"dataurl",".png":"dataurl",".webp":"dataurl"}, define:{"process.env.NODE_ENV":'"production"',"import.meta.env":"{}"},
  alias:{"@/lib/data-fns":H+"/datafns.tsx","@":P+"/src","@tanstack/react-router":H+"/router.tsx","lucide-react":H+"/lucide.tsx","@radix-ui/react-slot":H+"/misc.tsx","@radix-ui/react-label":H+"/misc.tsx","@tanstack/react-start":H+"/misc.tsx"} });
