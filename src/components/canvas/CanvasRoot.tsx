"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { isLowPowerDevice, useHasWebGL } from "@/lib/webgl";

// WebGL only runs in the browser — never server-render the canvas.
const Scene = dynamic(() => import("./Scene"), { ssr: false });

export default function CanvasRoot() {
  const webgl = useHasWebGL();
  // Phones: the text first. Starting WebGL blocks the page for a moment, so it waits until the
  // page has loaded and gone quiet (1.5 s at most after that).
  const [start, setStart] = useState(false);
  useEffect(() => {
    let id = 0;
    const idle = typeof window.requestIdleCallback === "function"; // not in older Safari
    const go = () => {
      id = idle && isLowPowerDevice() ? window.requestIdleCallback(() => setStart(true), { timeout: 1500 }) : window.setTimeout(() => setStart(true), isLowPowerDevice() ? 200 : 0);
    };
    const wait = isLowPowerDevice() && document.readyState !== "complete";
    if (wait) window.addEventListener("load", go, { once: true });
    else go();
    return () => {
      window.removeEventListener("load", go);
      if (idle && isLowPowerDevice()) window.cancelIdleCallback(id);
      else clearTimeout(id);
    };
  }, []);

  // Without WebGL the renderer throws and takes the whole page down; sections show their image fallbacks
  return webgl && start ? <Scene /> : null;
}
