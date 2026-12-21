"use client";

import { type RefObject } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/** Gradient eyebrow — Figma Arial 17 / 26, tracking 0.75em, #59c7e3 → #006098. */
export function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p
      data-reveal
      className={`font-body text-eyebrow text-gradient-eyebrow lg:text-[calc(17*var(--u))] lg:leading-[calc(26*var(--u))] ${className}`}
    >
      {children}
    </p>
  );
}

/** Section title — Figma Arial Bold 44 / 53, #101318. */
export function Heading({ id, children, className = "" }: { id: string; children: React.ReactNode; className?: string }) {
  return (
    <h2
      id={id}
      data-reveal
      className={`font-body text-[32px] leading-[1.2] font-bold text-ink-black lg:text-[calc(44*var(--u))] lg:leading-[calc(53*var(--u))] ${className}`}
    >
      {children}
    </h2>
  );
}

/**
 * Fades `[data-reveal]` elements inside `root` up into place as they scroll in,
 * in small staggered batches. No-op with reduced motion (content just shows).
 */
export function useReveal(root: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // one trigger per element; siblings in a row get a small cascade from their index
        gsap.utils.toArray<HTMLElement>("[data-reveal]", root.current).forEach((el) => {
          const i = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
          gsap.fromTo(
            el,
            { autoAlpha: 0, y: 32 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 1,
              delay: (i % 6) * 0.07,
              ease: "power3.out",
              scrollTrigger: { trigger: el, start: "top 92%", once: true },
            },
          );
        });
      });
    },
    { scope: root },
  );
}
