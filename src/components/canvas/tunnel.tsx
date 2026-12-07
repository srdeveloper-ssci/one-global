"use client";

import tunnel from "tunnel-rat";

/**
 * Pages render 3D objects with <Three>…</Three>; they appear inside the single
 * persistent <Canvas> (see Scene.tsx → <r3f.Out />). Unmounts with the page.
 */
export const r3f = tunnel();

export function Three({ children }: { children: React.ReactNode }) {
  return <r3f.In>{children}</r3f.In>;
}
