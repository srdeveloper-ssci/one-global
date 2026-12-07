"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useHasWebGL } from "@/lib/webgl";
import { Three } from "@/components/canvas/tunnel";
import { ArrowButton } from "@/components/ui/Button";
import RibbonGlobe from "@/components/canvas/RibbonGlobe";

/*
 * Home hero — Figma frame "OneGH" (1512 wide), y 0 → 900.
 * Desktop (lg+): elements are placed at their Figma coordinates, scaled by --u.
 * Mobile: the same elements stack in normal flow.
 * The globe is 3D (RibbonGlobe); the <div ref={anchor}> only marks where it goes.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const anchor = useRef<HTMLDivElement>(null);
  // Fall back to the original globe image when WebGL isn't available
  const webgl = useHasWebGL();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power4.out" }, delay: 0.35 });
        tl.fromTo(".hero-line", { yPercent: 110, autoAlpha: 1 }, { yPercent: 0, duration: 1.2, stagger: 0.12 })
          .fromTo(
            ".hero-fade",
            { autoAlpha: 0, y: 24 },
            { autoAlpha: 1, y: 0, duration: 1, stagger: 0.1, ease: "power3.out" },
            "-=0.7",
          )
          .fromTo(
            ".hero-badge",
            { autoAlpha: 0, scale: 0.6, rotate: -40 },
            { autoAlpha: 1, scale: 1, rotate: 0, duration: 1.2, ease: "back.out(1.6)" },
            "-=0.8",
          )
          .fromTo(".hero-ghost", { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.6, ease: "power2.out" }, 0.2);

        // Ghost words drift sideways while scrolling out of the hero
        gsap.to(".hero-ghost-a", {
          xPercent: 12,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(".hero-ghost-b", {
          xPercent: -18,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(".hero-ghost-c", {
          xPercent: -10,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        // Copy lifts away slightly faster than the page
        gsap.to(".hero-copy", {
          y: -80,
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
      id="hero"
      aria-labelledby="hero-title"
      className="relative overflow-hidden pt-28 pb-10 lg:h-[calc(900*var(--u))] lg:p-0"
    >
      {/* Background haze — z-index below the 3D canvas */}
      <div aria-hidden className="hero-haze pointer-events-none absolute inset-0 -z-20" />

      {/* 3D globe → rendered in the shared canvas */}
      {webgl && (
        <Three>
          <RibbonGlobe anchor={anchor} />
        </Three>
      )}

      {/* Bottom white blur that fades the globe out (Figma: white, blur 13.6, y 766) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-[-2%] bottom-0 h-24 bg-white blur-[14px] lg:top-[calc(766*var(--u))] lg:bottom-auto lg:h-[calc(341*var(--u))] lg:blur-[calc(13.6*var(--u))]"
      />

      {/* Design-frame container: 1512 Figma px wide on desktop */}
      <div className="relative mx-auto flex w-full flex-col px-6 lg:block lg:h-full lg:w-[calc(1512*var(--u))] lg:px-0">
        {/* Ghost background words (Plus Jakarta Sans 130px, very faint) */}
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden select-none lg:block">
          <p className="hero-ghost hero-ghost-a js-reveal text-ghost absolute top-[calc(144*var(--u))] left-[calc(-1006*var(--u))] font-jakarta text-[calc(130*var(--u))] leading-none font-bold tracking-[calc(10.4*var(--u))] whitespace-nowrap">
            ONE GLOBAL HOSPITALITY
          </p>
          <p className="hero-ghost hero-ghost-b js-reveal text-ghost absolute top-[calc(354*var(--u))] left-[calc(1068*var(--u))] font-jakarta text-[calc(130*var(--u))] leading-none font-bold tracking-[calc(10.4*var(--u))] whitespace-nowrap">
            ONE GLOBAL HOSPITALITY
          </p>
          <p className="hero-ghost hero-ghost-c js-reveal text-ghost absolute top-[calc(782*var(--u))] left-[calc(-259*var(--u))] font-jakarta text-[calc(130*var(--u))] leading-none font-bold tracking-[calc(10.4*var(--u))] whitespace-nowrap">
            ONE GLOBALHOSPITALITY
          </p>
        </div>

        <div className="hero-copy flex flex-col lg:absolute lg:inset-0 lg:block">
          {/* Headline — Audiowide 55px, gradient, "INDIA" in black */}
          <h1
            id="hero-title"
            className="text-gradient-hero font-display text-[clamp(30px,8.4vw,44px)] leading-[0.98] lg:absolute lg:top-[calc(211*var(--u))] lg:left-[calc(108*var(--u))] lg:w-[calc(950*var(--u))] lg:text-[calc(55*var(--u))]"
          >
            <span className="block overflow-hidden pb-[0.06em]">
              <span className="hero-line js-reveal block">
                WHERE NORTH <span className="text-black">INDIA</span> COMES
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.06em]">
              <span className="hero-line js-reveal block">PLAY, EAT AND</span>
            </span>
            <span className="block overflow-hidden pb-[0.06em]">
              <span className="hero-line js-reveal block">UNWIND</span>
            </span>
          </h1>

          {/* Globe anchor — Figma globe ≈ 660 px wide, top ≈ 290, fading out at the bottom */}
          <div
            ref={anchor}
            aria-hidden
            className="relative mx-auto my-4 aspect-square w-[86vw] max-w-[460px] lg:absolute lg:top-[calc(280*var(--u))] lg:left-[calc(420*var(--u))] lg:m-0 lg:w-[calc(660*var(--u))] lg:max-w-none"
          >
            {!webgl && (
              <Image
                src="/images/hero/globe-fallback.webp"
                alt=""
                fill
                sizes="(min-width: 1024px) 50vw, 90vw"
                className="scale-[1.65] object-contain"
                priority
              />
            )}
          </div>

          {/* Left: tagline + "Plan an Events" button */}
          <div className="hero-fade js-reveal lg:absolute lg:top-[calc(544*var(--u))] lg:left-[calc(61*var(--u))] lg:w-[calc(342*var(--u))]">
            <p className="text-[15px] leading-[19px] text-black lg:text-[calc(15*var(--u))] lg:leading-[calc(19*var(--u))]">
              Great Food, Premium Hospitality &amp; Unforgettable Gaming Experiences.
            </p>
            <ArrowButton href="/contact" size="design" className="mt-3 lg:mt-[calc(18*var(--u))]">
              Plan an Events
            </ArrowButton>
          </div>

          {/* Right: intro paragraph (Arial 18/26, #2c5380, justified) */}
          <p className="hero-fade js-reveal mt-8 font-body text-[16px] leading-[24px] text-body lg:absolute lg:top-[calc(514*var(--u))] lg:left-[calc(1150*var(--u))] lg:mt-0 lg:w-[calc(303*var(--u))] lg:text-justify lg:text-[calc(18*var(--u))] lg:leading-[calc(26*var(--u))]">
            One Global Hospitality is a Delhi NCR hospitality company behind The Luxe Café, Game Luxe and Game
            Junction, destinations that bring together gaming, food, drinks and celebration under one roof
          </p>
        </div>

        {/* "Explore our brands" glass badge (127 × 126 at 1341, 238) */}
        <a
          href="#brands"
          className="hero-badge js-reveal group absolute top-[calc(238*var(--u))] left-[calc(1341*var(--u))] hidden h-[calc(126*var(--u))] w-[calc(127*var(--u))] lg:block"
        >
          <Image
            src="/images/hero/badge-fill.png"
            alt=""
            width={111}
            height={100}
            className="absolute top-[calc(13*var(--u))] left-[calc(10*var(--u))] h-[calc(100*var(--u))] w-[calc(111*var(--u))] transition-transform duration-500 group-hover:scale-105"
          />
          {/* Frosted glass disc over the fill (Figma "Blur_bottom": blur 12, white 6%, #6fc4d9 border) */}
          <span className="absolute inset-0 rounded-full border-[0.5px] border-[#6fc4d9] bg-white/[0.06] backdrop-blur-[calc(12*var(--u))]" />
          <Image
            src="/images/hero/badge-ring.svg"
            alt=""
            width={127}
            height={126}
            className="absolute inset-0 h-full w-full motion-safe:animate-[spin_24s_linear_infinite]"
          />
          {[
            [75, 123],
            [2, 41],
            [113, 24],
          ].map(([x, y]) => (
            <Image
              key={`${x}-${y}`}
              src="/images/hero/badge-dot.svg"
              alt=""
              width={3}
              height={3}
              className="absolute h-[calc(3*var(--u))] w-[calc(3*var(--u))]"
              style={{ left: `calc(${x} * var(--u))`, top: `calc(${y} * var(--u))` }}
            />
          ))}
          <span className="absolute top-[calc(45*var(--u))] left-[calc(12*var(--u))] w-[calc(104*var(--u))] text-center font-dm text-[calc(14*var(--u))] leading-[1.172] font-semibold text-white">
            EXPLORE OUR BRANDS
          </span>
          <Image
            src="/images/hero/arrow-down.svg"
            alt=""
            width={18}
            height={7}
            className="absolute top-[calc(91*var(--u))] left-[calc(55*var(--u))] w-[calc(18*var(--u))] rotate-90 transition-transform duration-300 group-hover:translate-y-1"
          />
        </a>
      </div>

    </section>
  );
}
