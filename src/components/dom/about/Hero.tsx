"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { ArrowButton } from "@/components/ui/Button";

/*
 * About page hero — Figma frame "About US" (2867:1092), y 0 → 830.
 * Desktop (lg+) places elements at Figma coordinates via --u; mobile stacks them, centred.
 * The two cyan ribbons are the Figma "Sculpted Cyan Ribbon Hero Accents" image (right one
 * as-is, left one mirrored); they float gently and lean toward the pointer.
 */
export default function AboutHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power4.out" }, delay: 0.35 });
        tl.fromTo(".ah-eyebrow", { autoAlpha: 0, letterSpacing: "0.6em" }, { autoAlpha: 1, letterSpacing: "0em", duration: 1.2 })
          .fromTo(".ah-line", { yPercent: 110, autoAlpha: 1 }, { yPercent: 0, duration: 1.2, stagger: 0.12 }, "-=0.9")
          .fromTo(".ah-cta", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out" }, "-=0.7")
          .fromTo(".ah-ribbon-r", { autoAlpha: 0, x: 120, rotate: 8 }, { autoAlpha: 1, x: 0, rotate: 0, duration: 1.6, ease: "power3.out" }, 0.1)
          .fromTo(".ah-ribbon-l", { autoAlpha: 0, x: -120, rotate: -8 }, { autoAlpha: 1, x: 0, rotate: 0, duration: 1.6, ease: "power3.out" }, 0.1)
          .fromTo(".ah-ghost", { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.6, ease: "power2.out" }, 0.2);

        // Ribbons bob on their own (inner wrapper, so the pointer lean below can add to it).
        // They pivot on their window-edge side (origin-right / origin-left), so they never detach from it.
        const loop = { repeat: -1, yoyo: true, ease: "sine.inOut" };
        gsap.to(".ah-bob-r", { y: -18, rotate: 2.5, duration: 4.2, ...loop });
        gsap.to(".ah-bob-l", { y: 16, rotate: -2, duration: 4.8, ...loop });

        // Scroll: ghost words drift apart, ribbons part to the sides, copy lifts away
        const scrub = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
        gsap.to(".ah-ghost-a", { xPercent: 12, ease: "none", scrollTrigger: scrub });
        gsap.to(".ah-ghost-b", { xPercent: -14, ease: "none", scrollTrigger: scrub });
        gsap.to(".ah-ribbon-r", { xPercent: 18, yPercent: -8, ease: "none", scrollTrigger: scrub });
        gsap.to(".ah-ribbon-l", { xPercent: -18, yPercent: -8, ease: "none", scrollTrigger: scrub });
        gsap.to(".ah-copy", { y: -70, ease: "none", scrollTrigger: scrub });
      });

      // Ribbons lean toward the pointer (desktop mice only)
      mm.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
        const set = (sel: string, prop: string) => gsap.quickTo(sel, prop, { duration: 1.2, ease: "power3.out" });
        const rx = set(".ah-lean-r", "x");
        const ry = set(".ah-lean-r", "y");
        const lx = set(".ah-lean-l", "x");
        const ly = set(".ah-lean-l", "y");
        const onMove = (e: PointerEvent) => {
          const dx = e.clientX / window.innerWidth - 0.5;
          const dy = e.clientY / window.innerHeight - 0.5;
          // sideways lean only ever pushes a wave outward, never away from its edge
          rx(Math.max(0, dx) * 30);
          ry(dy * 20);
          lx(Math.min(0, dx) * 30);
          ly(dy * 26);
        };
        window.addEventListener("pointermove", onMove);
        return () => window.removeEventListener("pointermove", onMove);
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
      aria-labelledby="about-hero-title"
      className="relative overflow-hidden pt-36 pb-24 text-center lg:h-[calc(830*var(--u))] lg:p-0"
    >
      {/* Figma "Rectangle 111145239": pale blue light wash (1523 × 808) — beneath the 3D canvas */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 bottom-0 -z-20 lg:bottom-auto lg:h-[calc(808*var(--u))]">
        <Image src="/images/about-page/hero-bg.webp" alt="" fill priority sizes="100vw" className="object-cover" />
      </div>

      {/* Ribbons: right 550 × 659 at (1010, 171); left mirrored 516 × 618 at (-23, 185).
        Anchored flush to the window edges (left: 0 / right: 0), not the centred 1512 frame, so
        each wave starts right at the edge on any viewport. */}
      <div
        aria-hidden
        className="ah-ribbon-r js-reveal pointer-events-none absolute top-[58%] right-0 w-[48vw] max-w-[300px] lg:top-[calc(171*var(--u))] lg:w-[calc(550*var(--u))] lg:max-w-none"
      >
        <div className="ah-lean-r">
          <div className="ah-bob-r origin-right">
            <Image src="/images/about-page/ribbon.webp" alt="" width={685} height={822} priority className="h-auto w-full" />
          </div>
        </div>
      </div>
      <div
        aria-hidden
        className="ah-ribbon-l js-reveal pointer-events-none absolute top-[58%] left-0 w-[45vw] max-w-[282px] lg:top-[calc(185*var(--u))] lg:w-[calc(516*var(--u))] lg:max-w-none"
      >
        <div className="ah-lean-l">
          <div className="ah-bob-l origin-left">
            <Image src="/images/about-page/ribbon.webp" alt="" width={685} height={822} priority className="h-auto w-full -scale-x-100" />
          </div>
        </div>
      </div>

      {/* Design-frame container: 1512 Figma px wide on desktop */}
      <div className="relative mx-auto flex w-full flex-col items-center px-(--gutter) lg:block lg:h-full lg:w-[calc(1512*var(--u))] lg:px-0">
        {/* Ghost words — Plus Jakarta Sans 700, 130 / 67, tracking 10.4 */}
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden select-none lg:block">
          <p className="ah-ghost ah-ghost-a js-reveal text-ghost absolute top-[calc(188*var(--u))] left-[calc(-796*var(--u))] font-jakarta text-[calc(130*var(--u))] leading-[calc(67*var(--u))] font-bold tracking-[calc(10.4*var(--u))] whitespace-nowrap">
            ONE GLOBAL HOSPITALITY
          </p>
          <p className="ah-ghost ah-ghost-b js-reveal text-ghost absolute top-[calc(584*var(--u))] left-[calc(899*var(--u))] font-jakarta text-[calc(130*var(--u))] leading-[calc(67*var(--u))] font-bold tracking-[calc(10.4*var(--u))] whitespace-nowrap">
            ONE GLOBAL HOSPITALITY
          </p>
        </div>

        <div className="ah-copy relative flex flex-col items-center lg:absolute lg:inset-0 lg:block">
          {/* ABOUT US — Poppins 20 / 26, #183d67, centred at y 264 */}
          <p className="ah-eyebrow js-reveal text-[17px] leading-[26px] text-ink lg:absolute lg:top-[calc(264*var(--u))] lg:left-0 lg:w-full lg:text-[calc(20*var(--u))] lg:leading-[calc(26*var(--u))]">
            ABOUT US
          </p>

          {/* Audiowide 50, navy + brand gradient; 956 wide, centred at y 300 */}
          <h1
            id="about-hero-title"
            className="mt-4 font-display text-h2 leading-[1.3] text-navy lg:absolute lg:top-[calc(300*var(--u))] lg:left-[calc(278*var(--u))] lg:mt-0 lg:w-[calc(956*var(--u))]"
          >
            {/* line masks are inline-block on mobile so the title can wrap freely */}
            <span className="inline-block overflow-hidden pb-[0.06em] lg:block">
              <span className="ah-line js-reveal block">
                DISCOVER WHAT MAKES US <span className="text-gradient-brand">ONE</span>
              </span>
            </span>
            <span className="inline-block overflow-hidden pb-[0.06em] lg:block">
              <span className="ah-line js-reveal block text-gradient-brand">GLOBAL HOSPITALITY</span>
            </span>
          </h1>

          {/* Contact Us — 177 × 45 at (673, 466), disc hanging below */}
          <div className="ah-cta js-reveal mt-10 lg:absolute lg:top-[calc(466*var(--u))] lg:left-[calc(667*var(--u))] lg:mt-0">
            <ArrowButton href="/contact" size="design" disc="drop">
              Contact Us
            </ArrowButton>
          </div>
        </div>
      </div>

      {/* White blur that fades the hero into the page (Figma: white, blur 13.8, y 745) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-[-2%] bottom-0 h-16 bg-white blur-[14px] lg:top-[calc(745*var(--u))] lg:bottom-auto lg:h-[calc(182*var(--u))] lg:blur-[calc(13.8*var(--u))]"
      />
    </section>
  );
}
