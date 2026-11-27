import * as React from "react";
declare const window: any;
export const createFileRoute = (_p: string) => (opts: any) => ({ options: opts, fullPath: _p, useLoaderData: () => window.__DATA__, useSearch: () => window.__SEARCH__ ?? {}, useNavigate: () => () => {} });
export const useNavigate = () => () => {};
export const notFound = () => new Error("nf");
export const redirect = (x: any) => x;
export const Link = ({ to, params, hash, children, ...r }: any) => {
  let href = String(to); if (params) for (const k of Object.keys(params)) href = href.replace("$" + k, params[k]); if (hash) href += "#" + hash;
  return React.createElement("a", { href, ...r }, children);
};
