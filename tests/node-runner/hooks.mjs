import { existsSync, statSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
const ROOT = process.env.PROJ_ROOT;
function tryResolve(base) {
  for (const c of [base, base + ".ts", base + ".tsx", path.join(base, "index.ts")]) {
    if (existsSync(c) && statSync(c).isFile()) return pathToFileURL(c).href;
  }
  return null;
}
export async function resolve(spec, ctx, next) {
  let base = null;
  if (spec.startsWith("@/")) base = path.join(ROOT, "src", spec.slice(2));
  else if ((spec.startsWith("./") || spec.startsWith("../")) && ctx.parentURL?.startsWith("file:")) base = path.resolve(path.dirname(fileURLToPath(ctx.parentURL)), spec);
  if (base) { const r = tryResolve(base); if (r) return next(r, ctx); }
  return next(spec, ctx);
}
