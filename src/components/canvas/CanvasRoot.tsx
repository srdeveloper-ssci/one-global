"use client";

import dynamic from "next/dynamic";

// WebGL only runs in the browser — never server-render the canvas.
const Scene = dynamic(() => import("./Scene"), { ssr: false });

export default function CanvasRoot() {
  return <Scene />;
}
