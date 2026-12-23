"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { MaskedWords } from "@/components/ui/MaskedWords";

/*
 * Insights page hero — Figma's second "Brands" frame (3332:1148, 1523 wide), y 0 → 740.
 * Content column: 1333 wide, centred. The "&" is in Jakarta (Figma: Atkinson Hyperlegible), as
 * Audiowide's is hard to read. Same light wash as the Brands page hero.
 */

const TITLE = [{ word: "NEWS" }, { word: "&", accent: true }, { word: "INSIGHTS" }];

export default function InsightsHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ defaults: { ease: "power3.out" }, delay: 0.35 })
          .fromTo(".inh-word", { yPercent: 110, autoAlpha: 1 }, { yPercent: 0, duration: 1.2, stagger: 0.1, ease: "power4.out" }, 0)
          .fromTo(".inh-line", { scaleX: 0, autoAlpha: 1 }, { scaleX: 1, duration: 1.5, ease: "power3.inOut" }, 0.2)
          .fromTo(".inh-copy", { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.15 }, 0.7);
        gsap.to(".inh-body", {
          y: -60,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(".js-reveal", { autoAlpha: 1 });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-labelledby="insights-title"
      className="relative overflow-hidden pt-36 pb-24 lg:h-[calc(740*var(--u))] lg:pt-[calc(308*var(--u))] lg:pb-0"
    >
      {/* Pale blue light wash, served as-is (recompressing leaves blocks in the gradient) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20">
        <Image src="/images/brands-page/hero-bg.webp" alt="" fill priority unoptimized sizes="100vw" className="object-cover object-top" />
      </div>
      {/* White blur that fades the wash into the page (Figma y 706) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-[-2%] -bottom-4 -z-10 h-16 bg-white blur-[14px] lg:-bottom-[calc(40*var(--u))] lg:h-[calc(76*var(--u))] lg:blur-[calc(13.8*var(--u))]"
      />

      <div className="inh-body mx-auto w-full px-(--gutter) lg:w-[calc(1333*var(--u))] lg:px-0">
        {/* Audiowide 70 / 1.122 (1.062 + the word masks' 0.06em) */}
        <h1 id="insights-title" className="font-display text-[clamp(34px,9.6vw,60px)] leading-[1.062] text-navy lg:text-[calc(70*var(--u))]">
          <MaskedWords words={TITLE} wordClass="inh-word js-reveal" accentClass="font-jakarta font-bold text-brand" />
        </h1>
        <div aria-hidden className="inh-line js-reveal mt-6 h-px origin-left bg-navy lg:mt-[calc(31*var(--u))]" />
        <div className="mt-7 grid gap-6 lg:mt-[calc(45*var(--u))] lg:grid-cols-[calc(622*var(--u))_calc(560*var(--u))] lg:gap-[calc(118*var(--u))]">
          {/* Arial 45 / 1.122 */}
          <p className="inh-copy js-reveal font-body text-[28px] leading-[1.15] text-gradient-brand lg:text-[calc(45*var(--u))] lg:leading-[1.122]">
            Stories of Growth, Recognition &amp; New Possibilities.
          </p>
          {/* Poppins Light 20 / 1.37 */}
          <p className="inh-copy js-reveal text-[17px] leading-[1.5] font-light tracking-[-0.02em] text-black lg:mt-[calc(14*var(--u))] lg:text-[calc(20*var(--u))] lg:leading-[1.37] lg:tracking-[-0.04em]">
            Stay connected with the latest achievements, milestones, business updates, and exciting developments at One
            Global Hospitality. Explore our journey as we continue to build meaningful experiences across hospitality,
            entertainment, gaming, and luxury lifestyle.
          </p>
        </div>
      </div>
    </section>
  );
}
