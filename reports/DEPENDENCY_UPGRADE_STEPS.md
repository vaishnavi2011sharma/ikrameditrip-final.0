# TanStack security upgrade: NOT yet applied (needs network)

Blocked: @tanstack/react-start 1.168.32 -> need >= 1.168.60; @tanstack/start-server-core 1.169.17 -> need >= 1.169.39.
The work environment has no registry access, so versions could not be resolved, `npm ls` could not be run, and no build was run.
`package.json` was deliberately NOT edited blindly: react-start pins exact versions of react-router, start-client-core, start-plugin-core and
start-server-core, and the project pins react-router 1.170.18 exactly, so a one-line bump risks two router copies at runtime.

Run on a machine with network (project uses bun.lock; there is no package-lock.json):
1. `npm view @tanstack/react-start@1.168.60 dependencies`   (note the exact react-router, start-plugin-core, start-server-core versions)
2. Set in package.json to those exact versions: @tanstack/react-start 1.168.60, @tanstack/react-router, @tanstack/router-plugin (use the same release train as start-plugin-core).
3. Add "@tanstack/start-server-core": "1.169.39" (or newer) under "overrides" (npm) and "resolutions" (bun/yarn) so the transitive copy is patched.
4. `rm -rf node_modules bun.lock && bun install` (or `npm install` to also create package-lock.json; keep only the lockfile Vercel uses).
5. `npm ls @tanstack/react-start @tanstack/start-server-core @tanstack/react-router @tanstack/router-core` must show ONE version of each, all >= the minimums.
6. `bun run typecheck && bun run lint && bun run build` (the build includes Nitro) and `node --test` for the tests.
Do not set the Vercel vulnerability-bypass environment variable.
