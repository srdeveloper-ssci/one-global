"use client";

import { ReactLenis, useLenis } from "lenis/react";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useScrollStore } from "@/lib/store";
import { isLowPowerDevice } from "@/lib/webgl";

/**
 * Lenis smooth scroll driven by GSAP's ticker, so ScrollTrigger and the
 * 3D scene read the exact same scroll value every frame.
 */
// `anchors`: in-page links (`href="#…"`, e.g. the SCROLL DOWN / EXPLORE OUR BRANDS badges) glide to
// their target instead of jumping. Lenis honours the target's scroll-margin-top and jumps instantly
// under prefers-reduced-motion. Kept outside the component so the options object stays stable.
const easeInOutExpo = (t: number) =>
  t === 0 ? 0 : t === 1 ? 1 : t < 0.5 ? 2 ** (20 * t - 10) / 2 : (2 - 2 ** (-20 * t + 10)) / 2;
const LENIS_OPTIONS = {
  autoRaf: false,
  lerp: 0.1,
  anchors: { duration: 1.4, easing: easeInOutExpo },
};

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  return (
    <ReactLenis root options={LENIS_OPTIONS}>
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
    // phones: ahead of GSAP, so Lenis reads the scroll position before styles change (see PhoneLoop)
    gsap.ticker.add(update, false, isLowPowerDevice());
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(update);
  }, [lenis]);

  // Header/Footer live in the layout and keep their ScrollTriggers across client navigations,
  // and images/fonts change page height after load. Re-measure every trigger whenever the page
  // height changes or the route changes — otherwise the footer's reveal can sit past the end of
  // a shorter page and never fire (empty footer on /contact after coming from Home).
  const pathname = usePathname();
  useEffect(() => {
    let id = 0;
    const refresh = () => {
      clearTimeout(id);
      id = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    };
    let lastH = document.body.scrollHeight;
    const ro = new ResizeObserver(() => {
      const h = document.body.scrollHeight;
      if (h !== lastH) {
        lastH = h;
        refresh();
      }
    });
    ro.observe(document.body);
    refresh();
    return () => {
      clearTimeout(id);
      ro.disconnect();
    };
  }, [pathname]);

  return null;
}
