"use client";

import Image from "next/image";
import { Suspense, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useHasWebGL } from "@/lib/webgl";
import { Three } from "@/components/canvas/tunnel";
import GlassRibbons, { type GlassGlobe } from "@/components/canvas/GlassRibbons";
import { GlassBadge } from "@/components/ui/GlassBadge";
import { CONTACT } from "./data";

/*
 * Contact page hero — Figma frame "Contact" (2913:1671), y 0 → 640.
 * Desktop (lg+) places elements at Figma coordinates via --u; mobile stacks them, centred.
 * The two "Transparent glass ribbon globe" images cut by the screen edges are drawn in 3D by
 * GlassRibbons (as on Home's Contact section). Figma's "Glossy cyan glass slats" layer is
 * empty and is not drawn.
 */

/* Same pose, size and edge distance as Home's "Let's talk about possibilities" globes (client
   request; Figma turns them 239° here). y is set against the title, as on Home, below the header. */
const GLOBES: GlassGlobe[] = [
  { x: -12, y: 290, r: 187, m: { x: -0.05, y: 0.21, r: 52 }, phase: 0.8 },
  { x: 1523, y: 323, r: 186, m: { x: 1.06, y: 0.95, r: 62 }, mirror: true, phase: 3.1 },
];

export default function ContactHero() {
  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const webgl = useHasWebGL();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power4.out" }, delay: 0.35 });
        tl.fromTo(".chh-ghost", { autoAlpha: 0, letterSpacing: "0.3em" }, { autoAlpha: 1, letterSpacing: "0.08em", duration: 1.8, ease: "power3.out" }, 0)
          .fromTo(".chh-title", { yPercent: 110, autoAlpha: 1 }, { yPercent: 0, duration: 1.2 }, 0.15)
          .fromTo(".chh-lede", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out" }, "-=0.8")
          .fromTo(".chh-badge", { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 1.1, ease: "back.out(1.6)" }, "-=0.7");

        // Scroll: ghost word drifts, copy lifts away
        const scrub = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
        gsap.to(".chh-ghost-wrap", { xPercent: -8, ease: "none", scrollTrigger: scrub });
        gsap.to(".chh-copy", { y: -60, ease: "none", scrollTrigger: scrub });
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
      aria-labelledby="contact-hero-title"
      className="relative overflow-hidden pt-36 pb-20 text-center lg:h-[calc(640*var(--u))] lg:p-0"
    >
      {webgl && (
        <Three>
          <Suspense fallback={null}>
            <GlassRibbons anchor={frame} edge={root} globes={GLOBES} />
          </Suspense>
        </Three>
      )}

      {/* Figma "Rectangle 111145258": pale blue light wash (1523 × 599) — beneath the 3D canvas */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 bottom-0 -z-20 lg:bottom-auto lg:h-[calc(599*var(--u))]">
        <Image src="/images/contact/hero-bg.webp" alt="" fill priority sizes="100vw" className="object-cover" />
      </div>

      {/* Design-frame container: 1512 Figma px wide on desktop */}
      <div
        ref={frame}
        className="relative mx-auto flex w-full flex-col items-center px-(--gutter) lg:block lg:h-full lg:w-[calc(1512*var(--u))] lg:px-0"
      >
        {/* Ghost "LETS CONNECT" — Jakarta 700, 130 / 67, tracking 8% (flex wrapper centres it on mobile) */}
        <div aria-hidden className="chh-ghost-wrap pointer-events-none absolute inset-x-0 top-28 flex justify-center select-none lg:top-[calc(197*var(--u))]">
          <p className="chh-ghost js-reveal font-jakarta text-ghost-word font-bold whitespace-nowrap text-ghost lg:leading-[calc(67*var(--u))]">
            LETS CONNECT
          </p>
        </div>

        <div className="chh-copy relative flex flex-col items-center lg:absolute lg:inset-0 lg:block">
          {/* CONTACT US — Audiowide 90, chrome gradient, centred at y 236 */}
          <h1
            id="contact-hero-title"
            className="overflow-hidden pt-[0.06em] pb-[0.1em] font-display text-display-xl leading-[1.05] lg:absolute lg:top-[calc(230*var(--u))] lg:left-0 lg:w-full"
          >
            <span className="chh-title js-reveal block text-gradient-chrome">CONTACT US</span>
          </h1>

          {/* Arial 20 / 33, #595959 — 991 wide, centred at y 358 */}
          <p className="chh-lede js-reveal mt-6 max-w-[991px] font-body text-[17px] leading-[1.6] text-muted lg:absolute lg:top-[calc(358*var(--u))] lg:left-[calc((1512-991)/2*var(--u))] lg:mt-0 lg:w-[calc(991*var(--u))] lg:max-w-none lg:text-[calc(20*var(--u))] lg:leading-[calc(33*var(--u))]">
            Planning a party, a corporate outing or a partnership? The One Global Hospitality team is happy to help.
            Choose the right contact below and we will reply within {CONTACT.reply}.
          </p>

          {/* SCROLL DOWN glass badge (127 × 126, centred at y 449) — desktop only */}
          <GlassBadge
            href="#contact-details"
            label="SCROLL DOWN"
            labelTop={41}
            className="chh-badge js-reveal absolute top-[calc(449*var(--u))] left-[calc((1512-127)/2*var(--u))] hidden lg:block"
          />
        </div>
      </div>

      {/* White blur that fades the hero into the page (Figma "Rectangle 111145263", y 555, 78 tall) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-[-2%] bottom-0 -z-10 h-16 bg-white blur-[14px] lg:top-[calc(555*var(--u))] lg:bottom-auto lg:h-[calc(78*var(--u))] lg:blur-[calc(13.8*var(--u))]"
      />
    </section>
  );
}
