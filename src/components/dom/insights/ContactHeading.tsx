"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/** "CONTACT US" over its ghost word — Figma 3332:1148, y 3275 → 3364. Sits above the shared EnquiryForm. */
export default function ContactHeading() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".inc-ghost",
          { xPercent: -6 },
          { xPercent: 6, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
    },
    { scope: root },
  );
  return (
    <div ref={root} className="relative flex flex-col items-center overflow-x-clip pt-10 lg:pt-[calc(60*var(--u))]">
      <p
        aria-hidden
        className="inc-ghost pointer-events-none font-jakarta text-[13vw] leading-none font-bold tracking-[0.08em] whitespace-nowrap text-ghost select-none lg:text-[calc(130*var(--u))] lg:leading-[calc(67*var(--u))]"
      >
        CONTACT US
      </p>
      {/* Arial Bold 38 / 51 */}
      <h2 className="relative -mt-[6vw] font-body text-[28px] leading-[1.3] font-bold text-ink-black lg:-mt-[calc(29*var(--u))] lg:text-[calc(38*var(--u))] lg:leading-[calc(51*var(--u))]">
        CONTACT US
      </h2>
    </div>
  );
}
