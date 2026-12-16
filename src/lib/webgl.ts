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

let lowPower: boolean | undefined;
/** Phones / tablets (touch-first or narrow screens): these get a lighter 3D scene. Fixed per page load. */
export function isLowPowerDevice() {
  if (typeof window === "undefined") return false;
  if (lowPower === undefined) {
    lowPower = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
  }
  return lowPower;
}

/** Hook form of isLowPowerDevice (false during SSR). */
export function useLowPower() {
  return useSyncExternalStore(noopSubscribe, isLowPowerDevice, () => false);
}
