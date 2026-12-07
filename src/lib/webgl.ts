"use client";

import { useSyncExternalStore } from "react";

let webglSupport: boolean | undefined;
function hasWebGL() {
  if (webglSupport === undefined) {
    const c = document.createElement("canvas");
    webglSupport = !!(c.getContext("webgl2") || c.getContext("webgl"));
  }
  return webglSupport;
}
const noopSubscribe = () => () => {};

/** True when WebGL is available (assumed true during SSR). Sections show an image fallback otherwise. */
export function useHasWebGL() {
  return useSyncExternalStore(noopSubscribe, hasWebGL, () => true);
}
