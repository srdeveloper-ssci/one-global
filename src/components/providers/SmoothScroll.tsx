"use client";

import { ReactLenis, useLenis } from "lenis/react";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useScrollStore } from "@/lib/store";

/**
 * Lenis smooth scroll driven by GSAP's ticker, so ScrollTrigger and the
 * 3D scene read the exact same scroll value every frame.
 */
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  return (
    <ReactLenis root options={{ autoRaf: false, lerp: 0.1 }}>
      <LenisBridge />
      {children}
    </ReactLenis>
  );
}

/**
 * Lives inside <ReactLenis> so useLenis() returns the instance once it exists
 * (it is created after the first render — reading it any earlier gives null).
 */
function LenisBridge() {
  const setProgress = useScrollStore((s) => s.setProgress);

  const lenis = useLenis((l) => {
    ScrollTrigger.update();
    setProgress(l.progress);
  });

  useEffect(() => {
    if (!lenis) return;
    const update = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(update);
  }, [lenis]);

  return null;
}
