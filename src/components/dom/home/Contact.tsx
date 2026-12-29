"use client";

import { Suspense, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useHasWebGL } from "@/lib/webgl";
import { Three } from "@/components/canvas/tunnel";
import { ArrowButton } from "@/components/ui/Button";
import GlassRibbons, { type GlassGlobe } from "@/components/canvas/GlassRibbons";

/*
 * Home "Get in touch" — Figma frame "OneGH", y 5101 → 5666 (desktop coords below are
 * Figma y − 5101). Desktop (lg+) places elements at Figma coordinates via --u; mobile
 * stacks them, centred.
 *
 * Figma's two "Transparent glass ribbon globe" images (left/right corners) are drawn in
 * 3D by GlassRibbons (one Blender model, mirrored on the right). Without WebGL the section simply shows no globes (decoration only).
 */

/* Globe centres/radii measured from the Figma render (nodes 2662:1129 / 2662:1130).
   Mobile (m) keeps both globes inside the section: the 3D is not clipped, so they would spill
   over the FAQ above / the footer below. */
const GLOBES: GlassGlobe[] = [
  // left: small loops face right, toward the text
  { x: -12, y: 182, r: 187, m: { x: -0.06, y: 0.15, r: 84 }, phase: 0 },
  // right: small loops face left
  { x: 1523, y: 215, r: 186, m: { x: 1.07, y: 0.84, r: 88 }, mirror: true, phase: 2.4 },
]

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const webgl = useHasWebGL();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const enter = (trigger: string, start = "top 85%") => ({ trigger, start, once: true });

        // Ghost "GET IN TOUCH": letter-spacing closes in, then drifts with scroll
        gsap.from(".ct-ghost", {
          autoAlpha: 0,
          letterSpacing: "0.3em",
          duration: 1.8,
          ease: "power3.out",
          scrollTrigger: enter(".ct-ghost", "top 92%"),
        });
        gsap.fromTo(
          ".ct-ghost",
          { xPercent: 5 },
          { xPercent: -5, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } },
        );

        // Title wipes up (one gradient across the whole heading, so no per-word masks)
        gsap.from(".ct-title", {
          clipPath: "inset(0 0 100% 0)",
          y: 40,
          duration: 1.3,
          ease: "power4.out",
          scrollTrigger: enter(".ct-title"),
        });
        gsap.from(".ct-body > *", {
          autoAlpha: 0,
          y: 28,
          duration: 1,
          stagger: 0.15,
          delay: 0.25,
          ease: "power3.out",
          scrollTrigger: enter(".ct-title"),
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="contact"
      aria-labelledby="contact-title"
      className="relative overflow-hidden py-24 text-center lg:h-[calc(565*var(--u))] lg:p-0"
    >
      {webgl && (
        <Three defer={root}>
          <Suspense fallback={null}>
            <GlassRibbons anchor={frame} edge={root} globes={GLOBES} />
          </Suspense>
        </Three>
      )}

      {/* Design-frame container: 1512 Figma px wide on desktop */}
      <div
        ref={frame}
        className="relative mx-auto flex w-full flex-col items-center px-(--gutter) lg:block lg:h-full lg:w-[calc(1512*var(--u))] lg:px-0"
      >
        {/* Ghost word "GET IN TOUCH" — Plus Jakarta Sans 700, 130 / 67 */}
        {/* (flex wrapper centres it on mobile — a CSS translate would fight GSAP's transform) */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-14 flex justify-center lg:top-[calc(87*var(--u))] lg:left-[calc(244*var(--u))] lg:block lg:text-left">
          <p className="ct-ghost font-jakarta text-ghost-word font-bold whitespace-nowrap text-ghost select-none lg:leading-[calc(67*var(--u))]">
            GET IN TOUCH
          </p>
        </div>

        {/* Title — Audiowide 60 / 1.2, CTA gradient */}
        <h2
          id="contact-title"
          className="ct-title relative font-display text-display leading-[1.2] text-gradient-cta [clip-path:inset(0_0_-10%_0)] lg:absolute lg:top-[calc(135*var(--u))] lg:left-[calc(362*var(--u))] lg:w-[calc(787*var(--u))]"
        >
          LET&apos;S TALK ABOUT POSSIBILITIES.
        </h2>

        <div className="ct-body mt-6 flex flex-col items-center lg:static lg:mt-0">
          {/* Poppins 20 / 1.18, slate */}
          <p className="max-w-[960px] text-lead leading-[1.18] text-slate lg:absolute lg:top-[calc(290*var(--u))] lg:left-[calc(276*var(--u))] lg:w-[calc(960*var(--u))] lg:max-w-none lg:text-[calc(20*var(--u))]">
            Contact One Global Hospitality for bookings, corporate events, partnerships,
            <br className="hidden lg:block" /> franchise enquiries and careers. Offices in Noida, Delhi NCR.
          </p>
          {/* Contact Us (Figma 177 × 45 at 667, 5499; disc at the end; label inset 30, not the hero's 15) */}
          <div className="mt-10 lg:absolute lg:top-[calc(398*var(--u))] lg:left-[calc(667*var(--u))] lg:mt-0">
            <ArrowButton href="/contact" size="design" className="pl-[30px]! lg:pl-[calc(30*var(--u))]!">
              Contact Us
            </ArrowButton>
          </div>
        </div>
      </div>
    </section>
  );
}
