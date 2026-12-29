"use client";

import { useEffect, useState } from "react";
import tunnel from "tunnel-rat";
import { isLowPowerDevice } from "@/lib/webgl";

/**
 * Pages render 3D objects with <Three>…</Three>; they appear inside the single
 * persistent <Canvas> (see Scene.tsx → <r3f.Out />). Unmounts with the page.
 *
 * `defer`: the section the 3D belongs to, for anything below the first screen. On phones it is
 * then mounted once that section is a screen away, or shortly after the canvas has started (one
 * piece at a time, all within ~2 s: later they would be built in the middle of a scroll), so its
 * textures and shaders don't all hold up the first screen.
 */
export const r3f = tunnel();

let waiting = 0;

let start = () => {};
const started = new Promise<void>((r) => (start = r));
/** Called by the Scene once it is mounted: deferred pieces count from here. */
export const sceneStarted = () => start();

export function Three({ children, defer }: { children: React.ReactNode; defer?: React.RefObject<HTMLElement | null> }) {
  const [show, setShow] = useState(() => !defer || !isLowPowerDevice()); // renders no DOM, so no hydration mismatch

  useEffect(() => {
    const el = defer?.current;
    if (show || !el) return;
    const io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setShow(true), { rootMargin: "100% 0px" });
    io.observe(el);
    let id = 0;
    let gone = false;
    const place = waiting++;
    started.then(() => {
      if (!gone) id = window.setTimeout(() => setShow(true), 500 + 350 * place);
    });
    return () => {
      gone = true;
      waiting--;
      io.disconnect();
      clearTimeout(id);
    };
  }, [show, defer]);

  return show ? <r3f.In>{children}</r3f.In> : null;
}
