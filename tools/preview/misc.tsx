import * as React from "react";
export const Slot = (p: any) => React.cloneElement(p.children, p);
export const Root = (p: any) => React.createElement("label", p);
export const createServerFn = () => ({ handler: () => async () => null, inputValidator: () => ({ handler: () => async () => null }) });
