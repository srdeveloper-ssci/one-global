"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { ArrowButton } from "@/components/ui/Button";
import HazeBlob from "./HazeBlob";

/*
 * About page "Our story" — Figma "About US", y 1500 → 2555 (desktop coords below are
 * Figma y − 1500). Two overlapping photos with caption pills + CONTACT US on the left,
 * "We Bring People Together," and the company story on the right.
 */

const COMPANY = "ONEGLOBAL HOSPITALITY PRIVATE LIMITED";

export default function AboutStory() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const enter = (trigger: string, start = "top 82%") => ({ trigger, start, once: true });
        const scrub = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true };

        gsap.from(".as-ghost", { autoAlpha: 0, letterSpacing: "0.3em", duration: 1.8, ease: "power3.out", scrollTrigger: enter(".as-ghost", "top 92%") });
        gsap.fromTo(".as-ghost", { xPercent: 4 }, { xPercent: -4, ease: "none", scrollTrigger: scrub });
        gsap.from(".as-title", { clipPath: "inset(0 0 100% 0)", y: 40, duration: 1.3, ease: "power4.out", scrollTrigger: enter(".as-title") });

        // "We" fades in, "Bring People Together," slides up after it
        gsap.from(".as-we", { autoAlpha: 0, x: -30, duration: 1, ease: "power3.out", scrollTrigger: enter(".as-lead") });
        gsap.from(".as-bring", { yPercent: 110, duration: 1.2, delay: 0.2, ease: "power4.out", scrollTrigger: enter(".as-lead") });
        gsap.from(".as-copy > *", { autoAlpha: 0, y: 28, duration: 1, stagger: 0.14, ease: "power3.out", scrollTrigger: enter(".as-copy") });
        gsap.from(".as-note-bar", { scaleY: 0, transformOrigin: "top", duration: 0.9, ease: "power3.out", scrollTrigger: enter(".as-note", "top 90%") });
        gsap.from(".as-note-text > *", { autoAlpha: 0, x: -20, duration: 0.9, stagger: 0.12, delay: 0.2, ease: "power3.out", scrollTrigger: enter(".as-note", "top 90%") });

        // Photos: big one rises in, small one swings in from below-right; pills pop after
        // fromTo, not from: .as-photo-a also has a scrubbed drift below, and a from() left it stuck
        // tilted and 80px low — on top of the CONTACT US button
        gsap.fromTo(
          ".as-photo-a",
          { autoAlpha: 0, y: 80, rotate: -4 },
          { autoAlpha: 1, y: 0, rotate: 0, duration: 1.4, ease: "power3.out", scrollTrigger: enter(".as-photos") },
        );
        gsap.from(".as-photo-b", { autoAlpha: 0, y: 120, x: 40, rotate: 8, duration: 1.4, delay: 0.25, ease: "power3.out", scrollTrigger: enter(".as-photos") });
        gsap.from(".as-pill", { autoAlpha: 0, scale: 0.5, duration: 0.8, stagger: 0.2, delay: 0.9, ease: "back.out(2)", scrollTrigger: enter(".as-photos") });
        gsap.from(".as-cta", { autoAlpha: 0, y: 24, duration: 1, delay: 0.6, ease: "power3.out", scrollTrigger: enter(".as-photos") });
        // …then drift at different speeds (half on phones, clear of the CONTACT US button)
        const drift = window.matchMedia("(min-width: 1024px)").matches ? 70 : 35;
        gsap.fromTo(".as-photo-a", { yPercent: 6 }, { yPercent: -6, ease: "none", scrollTrigger: scrub });
        gsap.fromTo(".as-photo-b-drift", { y: drift }, { y: -drift, ease: "none", scrollTrigger: scrub });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="about-story-title" className="relative overflow-hidden py-16 lg:h-[calc(1055*var(--u))] lg:p-0">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20">
        <HazeBlob className="top-0 -left-[30%] lg:top-[calc(-32*var(--u))] lg:left-[calc(-126*var(--u))]" />
        <HazeBlob className="hidden lg:block lg:top-[calc(-104*var(--u))] lg:left-[calc(1314*var(--u))]" />
        <HazeBlob className="hidden lg:block lg:top-[calc(688*var(--u))] lg:left-[calc(-146*var(--u))]" />
        <HazeBlob size={269} className="-right-[30%] bottom-0 lg:top-[calc(924*var(--u))] lg:right-auto lg:bottom-auto lg:left-[calc(1326*var(--u))]" />
      </div>

      <div className="relative mx-auto flex w-full flex-col items-center px-(--gutter) lg:block lg:h-full lg:w-[calc(1512*var(--u))] lg:px-0">
        {/* Ghost "OUR STORY" (836 wide, centred, y 70) + title Audiowide 70 (centred, y 125) */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-6 flex justify-center lg:top-[calc(70*var(--u))]">
          <p className="as-ghost font-jakarta text-ghost-word font-bold whitespace-nowrap text-ghost select-none lg:leading-[calc(67*var(--u))]">
            OUR STORY
          </p>
        </div>
        <h2
          id="about-story-title"
          className="as-title relative mt-10 font-display text-display-lg leading-none text-gradient-brand [clip-path:inset(0_0_-10%_0)] lg:absolute lg:top-[calc(125*var(--u))] lg:left-0 lg:mt-0 lg:w-full lg:text-center"
        >
          OUR STORY
        </h2>

        {/* ── Left: photos + pills + CTA ───────────────────────────────── */}
        <div className="as-photos relative mt-12 w-full max-w-[440px] lg:static lg:mt-0 lg:max-w-none">
          {/* Photo stack — on mobile the small photo hangs into this box's bottom padding */}
          <div className="relative pb-28 lg:static lg:pb-0">
            {/* 425 × 469 at (193, 272), radius 23, cyan shadow */}
            <div className="as-photo-a relative w-[82%] lg:absolute lg:top-[calc(272*var(--u))] lg:left-[calc(193*var(--u))] lg:w-[calc(425*var(--u))]">
              <div className="relative aspect-[425/469] overflow-hidden rounded-[23px] shadow-accent lg:rounded-[calc(23*var(--u))]">
                <Image
                  src="/images/about-page/story-drink.webp"
                  alt="Blue latte served with pastries and flowers at The Luxe Café"
                  fill
                  sizes="(min-width: 1024px) 28vw, 80vw"
                  className="object-cover"
                />
              </div>
              {/* "Slow Down" pill — 104 × 34 at (208, 690) */}
              <span className="as-pill absolute bottom-[4%] left-[3.5%] rounded-[31px] bg-white px-4 py-1.5 text-[13px] leading-[21px] font-medium text-royal lg:top-[calc(418*var(--u))] lg:bottom-auto lg:left-[calc(15*var(--u))] lg:flex lg:h-[calc(34*var(--u))] lg:w-[calc(104*var(--u))] lg:items-center lg:justify-center lg:p-0 lg:text-[calc(13*var(--u))] lg:leading-[calc(21*var(--u))]">
                Slow Down
              </span>
            </div>

            {/* 241 × 302 at (428, 624), radius 23, grey shadow */}
            <div className="as-photo-b absolute right-0 bottom-0 w-[50%] lg:top-[calc(624*var(--u))] lg:right-auto lg:bottom-auto lg:left-[calc(428*var(--u))] lg:w-[calc(241*var(--u))]">
              <div className="as-photo-b-drift relative">
                <div className="relative aspect-[241/302] overflow-hidden rounded-[23px] shadow-[-5px_9px_15.4px_0_rgb(42_42_42/0.2)] lg:rounded-[calc(23*var(--u))]">
                  <Image
                    src="/images/about-page/story-bowling.webp"
                    alt="Bowling ball on a lit lane at The Game Luxe"
                    fill
                    sizes="(min-width: 1024px) 16vw, 45vw"
                    className="object-cover"
                  />
                </div>
                {/* "Play Together" pill — 117 × 31 at (437, 885) */}
                <span className="as-pill absolute bottom-[3.5%] left-[4%] rounded-[31px] bg-white px-3.5 py-1 text-[13px] leading-[21px] font-medium text-royal lg:top-[calc(261*var(--u))] lg:bottom-auto lg:left-[calc(9*var(--u))] lg:flex lg:h-[calc(31*var(--u))] lg:w-[calc(117*var(--u))] lg:items-center lg:justify-center lg:p-0 lg:text-[calc(13*var(--u))] lg:leading-[calc(21*var(--u))]">
                  Play Together
                </span>
              </div>
            </div>
          </div>

          {/* CONTACT US — 177 × 45 at (202, 794), disc hanging below. Mobile: in flow under the photos */}
          <div className="as-cta relative mt-10 lg:absolute lg:top-[calc(794*var(--u))] lg:left-[calc(202*var(--u))] lg:mt-0">
            <ArrowButton href="/contact" size="design" disc="drop">
              CONTACT US
            </ArrowButton>
          </div>
        </div>

        {/* ── Right: lead + story copy ───────────────────────────────── */}
        <div className="relative mt-14 w-full max-w-[584px] lg:static lg:mt-0 lg:max-w-none">
          {/* "We / Bring People Together," — Arial 50 / 1.1, tracking −2; 546 wide at (749, 311) */}
          <h3 className="as-lead font-body text-h2 leading-[1.1] tracking-[-0.04em] lg:absolute lg:top-[calc(311*var(--u))] lg:left-[calc(749*var(--u))] lg:w-[calc(546*var(--u))]">
            <span className="as-we block text-faint">We</span>
            <span className="block overflow-hidden pb-[0.08em]">
              <span className="as-bring block font-bold text-navy">Bring People Together,</span>
            </span>
          </h3>

          <div className="as-copy mt-6 font-body text-muted lg:mt-0">
            {/* Arial 17 / 24, 578 wide at (746, 448) */}
            <p className="text-[16px] leading-[24px] lg:absolute lg:top-[calc(448*var(--u))] lg:left-[calc(746*var(--u))] lg:w-[calc(578*var(--u))] lg:text-[max(12px,calc(17*var(--u)))] lg:max-xl:w-[calc(660*var(--u))] lg:leading-[calc(24*var(--u))]">
              Our purpose is to make unforgettable experiences, in whatever form that they take. At{" "}
              <strong>{COMPANY}</strong>, we are passionate about evolving how people stay, play and unwind. From
              hospitality to entertainment, <strong>{COMPANY}</strong> was set up with the intent to transform the
              world of hospitality and entertainment and leisure.
            </p>
            {/* Arial 16 / 21, 584 wide at (749, 608) and (749, 715) */}
            <p className="mt-5 text-[15px] leading-[21px] lg:absolute lg:top-[calc(608*var(--u))] lg:left-[calc(749*var(--u))] lg:mt-0 lg:w-[calc(584*var(--u))] lg:text-[max(12px,calc(16*var(--u)))] lg:max-xl:w-[calc(660*var(--u))] lg:leading-[calc(21*var(--u))]">
              We do this by developing unique concepts for hospitality and leisure that seamlessly blend experiences
              with quality, and distinction. We aspire to deliver, develop and establish unique and creative concepts
              that people love to engage with.
            </p>
            <p className="mt-5 text-[15px] leading-[21px] lg:absolute lg:top-[calc(715*var(--u))] lg:left-[calc(749*var(--u))] lg:mt-0 lg:w-[calc(584*var(--u))] lg:text-[max(12px,calc(16*var(--u)))] lg:max-xl:w-[calc(660*var(--u))] lg:leading-[calc(21*var(--u))]">
              Driven by a global outlook and an unceasing quest for excellence, <strong>{COMPANY}</strong> endeavors
              to craft the hospitality of tomorrow by uniting people, concepts, and encounters. Creating
              unforgettable, meaningful moments is the best way to build strong, lasting connections with people.
            </p>
          </div>

          {/* Note with a 3 px #00a1fe bar — bar x 749, y 834 → 905; text at (764, 837) */}
          <div className="as-note relative mt-10 pl-4 lg:absolute lg:top-[calc(834*var(--u))] lg:left-[calc(747.5*var(--u))] lg:mt-0 lg:h-[calc(71*var(--u))] lg:w-[calc(493*var(--u))] lg:max-xl:w-[calc(660*var(--u))] lg:pl-[calc(16*var(--u))]">
            <span aria-hidden className="as-note-bar absolute inset-y-0 left-0 w-[3px] rounded-full bg-electric" />
            <div className="as-note-text font-body lg:pt-[calc(3*var(--u))]">
              <p className="text-[16px] leading-[21px] font-bold text-navy lg:text-[calc(17*var(--u))] lg:leading-[calc(21*var(--u))]">
                Different brands, one standard.
              </p>
              <p className="mt-1 text-[14px] leading-[21px] text-muted lg:mt-[calc(5*var(--u))] lg:text-[max(12px,calc(15*var(--u)))] lg:leading-[calc(21*var(--u))]">
                Wherever you spend your time with us, it should be worth coming back for.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
