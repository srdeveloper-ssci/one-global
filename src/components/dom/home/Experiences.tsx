"use client";

import Image from "next/image";
import { Suspense, useCallback, useRef, useState } from "react";
import { gsap, useGSAP, whileOnScreen } from "@/lib/gsap";
import { useHasWebGL } from "@/lib/webgl";
import { Three } from "@/components/canvas/tunnel";
import { ArrowButton } from "@/components/ui/Button";
import { MaskedWords } from "@/components/ui/MaskedWords";
import SlideDistort from "@/components/canvas/SlideDistort";

/*
 * Home "Our experiences" — Figma frame "OneGH", y 2790 → 3524 (desktop coords below
 * are Figma y − 2790). Desktop (lg+) places elements at Figma coordinates via --u;
 * mobile stacks them in normal flow.
 *
 * A 5-slide carousel ("01 / 05"). The main photo is drawn in WebGL (SlideDistort) so
 * slide changes get a liquid distortion sweep; the <div ref={anchor}> marks where it goes
 * and keeps the real <img> (SEO + no-WebGL fallback).
 *
 * Figma designs slide 01 only. Slides 02–05 copy is written from facts elsewhere in the
 * Figma (FAQ, About, Hospitality) and their photos are brand placeholders — see SLIDES.
 */

const HEADING = [
  { word: "EXPERIENCES", accent: true },
  ...["FOR", "EVERY", "KIND", "OF", "DAY", "OUT"].map((word) => ({ word })),
];

const SLIDES = [
  {
    // Figma-designed slide
    title: "Gaming & Arcade",
    body: "Arcades: Hundreds of hours of fun across simulators, skill games, redemption games with prizes and VR. Game Luxe offers the premium version; Game Junction keeps it easy on the pocket.",
    image: "/images/experiences/arcade.webp",
    alt: "Neon-lit arcade floor with gaming cabinets",
    side: "/images/experiences/vr.webp",
    sideAlt: "Guest on a VR racing simulator",
  },
  {
    // PLACEHOLDER copy + photos (not in Figma)
    title: "Café & Dining",
    body: "The Luxe Café: specialty coffee, exceptional food and warm service. A calm, beautiful space for a quiet coffee, a long catch-up or a slow weekend brunch.",
    image: "/images/experiences/luxe-cafe.webp",
    alt: "The Luxe Café seating with sculpted coffee mural",
    side: "/images/experiences/game-luxe.webp",
    sideAlt: "Game Luxe lounge",
  },
  {
    // PLACEHOLDER
    title: "Bowling, VR & Bar",
    body: "Game Luxe is our luxury gaming lounge: bowling, VR and a bar under one roof, for evenings that start with a game and end with a celebration.",
    image: "/images/experiences/game-luxe.webp",
    alt: "Game Luxe premium gaming lounge",
    side: "/images/experiences/vr.webp",
    sideAlt: "Guest on a VR racing simulator",
  },
  {
    // PLACEHOLDER
    title: "Birthdays & Parties",
    body: "Games, food and a space that is ready to celebrate. Our teams plan birthday parties for kids and grown-ups, so you can enjoy the day with your guests.",
    image: "/images/experiences/game-junction.webp",
    alt: "The Game Junction arcade",
    side: "/images/experiences/luxe-cafe.webp",
    sideAlt: "The Luxe Café",
  },
  {
    // PLACEHOLDER
    title: "Corporate Events",
    body: "From a casual coffee break to hosting 200 guests for a corporate celebration: team outings, offsites and launches with food, play and service handled end to end.",
    image: "/images/experiences/arcade.webp",
    alt: "Arcade venue ready for a group event",
    side: "/images/experiences/game-junction.webp",
    sideAlt: "The Game Junction arcade",
  },
];

const MAIN_URLS = SLIDES.map((s) => s.image);
const pad = (n: number) => String(n).padStart(2, "0");

/** Small dots around the arrow buttons (Figma 2 × 2 ellipses), offsets in Figma px from each button */
const DOTS = {
  prev: [
    [21, 50],
    [54, 17],
    [10, 6],
  ],
  next: [
    [33, 50],
    [1, 16],
    [45, 6],
  ],
};

function Dots({ at }: { at: number[][] }) {
  return at.map(([x, y]) => (
    <Image
      key={`${x}-${y}`}
      src="/images/hero/badge-dot.svg"
      alt=""
      width={3}
      height={3}
      className="pointer-events-none absolute h-[2px] w-[2px] lg:h-[calc(2*var(--u))] lg:w-[calc(2*var(--u))]"
      style={{ left: `calc(${x} * var(--k))`, top: `calc(${y} * var(--k))` }}
    />
  ));
}

export default function Experiences() {
  const root = useRef<HTMLElement>(null);
  const anchor = useRef<HTMLDivElement>(null);
  const webgl = useHasWebGL();
  const [glReady, setGlReady] = useState(false);
  const onGlReady = useCallback(() => setGlReady(true), []);

  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const go = useCallback((step: number) => {
    setDir(step > 0 ? 1 : -1);
    setIndex((i) => (i + step + SLIDES.length) % SLIDES.length);
  }, []);

  const slide = SLIDES[index];

  // Scroll entrance
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const enter = (trigger: string, start = "top 85%") => ({ trigger, start, once: true });

        gsap.from(".exp-ghost", { autoAlpha: 0, duration: 1.6, ease: "power2.out", scrollTrigger: enter(".exp-ghost", "top 92%") });
        gsap.fromTo(
          ".exp-ghost",
          { xPercent: 6 },
          {
            xPercent: -6,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
        gsap.from(".exp-eyebrow", {
          autoAlpha: 0,
          letterSpacing: "1.4em",
          duration: 1.4,
          ease: "power3.out",
          scrollTrigger: enter(".exp-eyebrow"),
        });
        gsap.from(".exp-word", {
          yPercent: 110,
          duration: 1.1,
          stagger: 0.06,
          ease: "power4.out",
          scrollTrigger: enter(".exp-title"),
        });
        gsap.from(".exp-intro > *", {
          autoAlpha: 0,
          y: 28,
          duration: 1,
          stagger: 0.14,
          ease: "power3.out",
          scrollTrigger: enter(".exp-intro", "top 90%"),
        });

        // Carousel pieces, in reading order
        const tl = gsap.timeline({ scrollTrigger: enter(".exp-media", "top 85%"), defaults: { ease: "power3.out" } });
        tl.from(".exp-num", { yPercent: 100, duration: 1 })
          .from(".exp-ctrl", { autoAlpha: 0, scale: 0.6, rotate: -30, duration: 0.9, stagger: 0.1, ease: "back.out(1.7)" }, 0.1)
          .from(".exp-stem", { scaleY: 0, duration: 1.2, ease: "power2.inOut" }, 0.15)
          .from(".exp-main-img", { clipPath: "inset(0 0 100% 0)", duration: 1.2, ease: "power3.inOut" }, 0.1)
          .from(".exp-side", { clipPath: "inset(0 0 0 100%)", duration: 1.1, ease: "power3.inOut" }, 0.45)
          .from(".exp-swap", { autoAlpha: 0, y: 24, duration: 0.9, stagger: 0.1 }, 0.5)
          .from(".exp-count", { autoAlpha: 0, duration: 1 }, 0.6);

        // Soft glows breathe
        gsap.to(".exp-glow-a", { x: 40, y: -20, scale: 1.12, duration: 6, repeat: -1, scrollTrigger: whileOnScreen(root.current), yoyo: true, ease: "sine.inOut" });
        gsap.to(".exp-glow-b", { x: -50, y: -15, scale: 1.15, duration: 7.5, repeat: -1, scrollTrigger: whileOnScreen(root.current), yoyo: true, ease: "sine.inOut" });
      });
    },
    { scope: root },
  );

  // Slide change: number rolls, side photo wipes, text lifts in
  const shown = useRef(index);
  useGSAP(
    () => {
      if (shown.current === index) return;
      shown.current = index;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(".exp-num", { yPercent: dir * 100 }, { yPercent: 0, duration: 0.8, ease: "power3.out" });
      gsap.fromTo(
        ".exp-side",
        { clipPath: dir > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" },
        { clipPath: "inset(0 0% 0 0%)", duration: 1.1, ease: "power3.inOut", delay: 0.15 },
      );
      gsap.fromTo(".exp-swap", { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08, ease: "power3.out", delay: 0.2 });
      // without WebGL, cross-fade the DOM photo instead
      if (!glReady) gsap.fromTo(".exp-main-img", { autoAlpha: 0.2 }, { autoAlpha: 1, duration: 0.8, ease: "power2.out" });
    },
    { dependencies: [index], scope: root },
  );

  // Swipe on touch screens
  const swipeX = useRef<number | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") swipeX.current = e.clientX;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (swipeX.current === null) return;
    const dx = e.clientX - swipeX.current;
    swipeX.current = null;
    if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
  };

  return (
    <section
      ref={root}
      id="experiences"
      aria-labelledby="experiences-title"
      className="relative overflow-hidden pt-12 pb-20 [--k:1px] lg:h-[calc(734*var(--u))] lg:p-0 lg:[--k:var(--u)]"
    >
      {/* Background (beneath the 3D canvas): white → ice-blue panel from Figma y 2831, soft glows, frosted layer from y 2881.
          Glows are placed where Figma's render shows them (their node coords sit ~148 / 76 px lower). */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20">
        <div className="absolute inset-x-0 top-[41px] bottom-0 bg-[linear-gradient(180deg,#ffffff_0%,#d1efff_245%)] lg:top-[calc(41*var(--u))]" />
        <Image
          src="/images/experiences/glow-left.webp"
          alt=""
          width={407}
          height={349}
          className="exp-glow-a absolute bottom-[-180px] left-[-100px] w-[300px] max-w-none lg:top-[calc(426*var(--u))] lg:bottom-auto lg:left-[calc(-164*var(--u))] lg:h-[calc(349*var(--u))] lg:w-[calc(407*var(--u))]"
        />
        <Image
          src="/images/experiences/glow-right.webp"
          alt=""
          width={455}
          height={274}
          className="exp-glow-b absolute right-[-160px] bottom-[-100px] w-[320px] max-w-none lg:top-[calc(498*var(--u))] lg:right-auto lg:bottom-auto lg:left-[calc(1289*var(--u))] lg:h-[calc(274*var(--u))] lg:w-[calc(455*var(--u))]"
        />
        {/* (frosted layer desktop-only: the glows under it move, so a phone would re-blur the whole section every frame) */}
        <div className="absolute inset-x-0 top-[91px] bottom-0 bg-white/[0.06] lg:top-[calc(91*var(--u))] lg:backdrop-blur-[12px]" />
      </div>

      {/* WebGL photo → rendered in the shared canvas (own Suspense: textures load lazily) */}
      {webgl && (
        <Three defer={root}>
          <Suspense fallback={null}>
            <SlideDistort
              anchor={anchor}
              urls={MAIN_URLS}
              index={index}
              dir={dir}
              radiusRatio={18 / 394}
              onReady={onGlReady}
            />
          </Suspense>
        </Three>
      )}

      {/* Design-frame container: 1512 Figma px wide on desktop */}
      <div className="relative mx-auto flex w-full flex-col px-(--gutter) lg:block lg:h-full lg:w-[calc(1512*var(--u))] lg:px-0">
        {/* Ghost word "OUR EXPERIENCES" — Plus Jakarta Sans 700, 130 / 67 */}
        <p
          aria-hidden
          className="exp-ghost pointer-events-none absolute top-4 left-0 font-jakarta text-ghost-word font-bold whitespace-nowrap text-ghost select-none lg:top-[calc(4*var(--u))] lg:left-[calc(82*var(--u))] lg:leading-[calc(67*var(--u))]"
        >
          OUR EXPERIENCES
        </p>

        {/* OUR EXPERIENCE — Arial 17 / 26, tracking 12.75 (tighter on small phones, where it wrapped) */}
        <p className="exp-eyebrow relative font-body text-eyebrow whitespace-nowrap text-black max-sm:tracking-[0.6em] lg:absolute lg:top-[calc(37*var(--u))] lg:left-[calc(988*var(--u))] lg:text-[calc(17*var(--u))] lg:leading-[calc(26*var(--u))]">
          OUR EXPERIENCE
        </p>

        {/* Title — Audiowide 35, "EXPERIENCES" in the accent gradient */}
        <h2
          id="experiences-title"
          className="exp-title relative mt-8 font-display text-h4 leading-[1.34] text-navy lg:absolute lg:top-[calc(119*var(--u))] lg:left-[calc(78*var(--u))] lg:mt-0 lg:w-[calc(571*var(--u))] lg:leading-[calc(47*var(--u))]"
        >
          <MaskedWords words={HEADING} wordClass="exp-word" />
        </h2>

        {/* Intro (Arial 18 / 26) + Contact Us */}
        <div className="exp-intro mt-5 lg:static lg:mt-0">
          <p className="max-w-[524px] font-body text-copy leading-[26px] text-body-muted lg:absolute lg:top-[calc(235*var(--u))] lg:left-[calc(81*var(--u))] lg:w-[calc(524*var(--u))] lg:max-w-none lg:text-[calc(18*var(--u))] lg:leading-[calc(26*var(--u))]">
            Whether you are planning a quiet coffee, a birthday, a team outing or a big night out, One Global
            Hospitality has a space designed for it.
          </p>
          <div className="mt-8 lg:absolute lg:top-[calc(342*var(--u))] lg:left-[calc(82*var(--u))] lg:mt-0">
            <ArrowButton href="/contact" size="design" disc="drop">
              Contact Us
            </ArrowButton>
          </div>
        </div>

        {/* ---------- Carousel ---------- */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Experiences"
          className="mt-12 lg:static lg:mt-0"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(1);
            if (e.key === "ArrowLeft") go(-1);
          }}
        >
          <div className="flex items-end justify-between lg:block">
            {/* Big slide number — Poppins 60. Figma: line-height 26 at y 140; here line-height 1 at y 123
                (same baseline) so the box can mask the number roll. */}
            <p
              aria-hidden
              className="overflow-hidden font-sans text-[48px] leading-none text-[#020305] lg:absolute lg:top-[calc(123*var(--u))] lg:left-[calc(756*var(--u))] lg:text-[calc(60*var(--u))]"
            >
              <span className="exp-num inline-block">{pad(index + 1)}</span>
            </p>

            {/* Prev / next (54 × 52 glass circles at Figma 1349 / 1410, 2901) */}
            <div className="flex gap-[7px] lg:absolute lg:top-[calc(111*var(--u))] lg:left-[calc(1349*var(--u))] lg:gap-[calc(7*var(--u))]">
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous experience"
                className="exp-ctrl group relative flex h-[52px] w-[54px] items-center justify-center rounded-full border-[0.5px] border-[#888] bg-[linear-gradient(180deg,rgb(255_230_230/0)_0%,rgb(255_255_255/0)_25%)] transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric lg:h-[calc(52*var(--u))] lg:w-[calc(54*var(--u))]"
              >
                <Image
                  src="/images/experiences/arrow-prev.svg"
                  alt=""
                  width={28}
                  height={15}
                  className="w-[28px] -scale-x-100 transition-transform duration-300 group-hover:-translate-x-1 lg:w-[calc(28*var(--u))]"
                />
                <Dots at={DOTS.prev} />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next experience"
                className="exp-ctrl group relative mt-px flex h-[52px] w-[54px] items-center justify-center rounded-full border-[0.5px] border-glass-edge focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric lg:mt-[calc(1*var(--u))] lg:h-[calc(52*var(--u))] lg:w-[calc(54*var(--u))]"
              >
                {/* blue glass fill (Figma "Ellipse 21990", 44 × 45) */}
                <Image
                  src="/images/experiences/next-orb.png"
                  alt=""
                  width={44}
                  height={45}
                  className="absolute top-[calc(4*var(--k))] left-[calc(6*var(--k))] h-[calc(45*var(--k))] w-[calc(44*var(--k))] transition-transform duration-500 group-hover:scale-110"
                />
                {/* frosted glass over the fill (Figma "Blur_bottom": blur 12, white 6%) */}
                <span className="absolute inset-0 rounded-full bg-white/[0.06] lg:backdrop-blur-[calc(12*var(--u))]" />
                <Image
                  src="/images/experiences/arrow-next.svg"
                  alt=""
                  width={28}
                  height={15}
                  className="relative w-[28px] transition-transform duration-300 group-hover:translate-x-1 lg:w-[calc(28*var(--u))]"
                />
                <Dots at={DOTS.next} />
              </button>
            </div>
          </div>

          {/* Vertical stem with a dot at the bottom (Figma "Line 989", x 784, y 2987 → 3271) */}
          <div
            aria-hidden
            className="exp-stem absolute top-[calc(197*var(--u))] left-[calc(782.67*var(--u))] hidden h-[calc(285.46*var(--u))] w-[calc(2.667*var(--u))] origin-top lg:block"
          >
            <Image
              src="/images/experiences/stem-line.svg"
              alt=""
              width={285}
              height={3}
              className="absolute top-[calc(141.4*var(--u))] left-[calc(-141.4*var(--u))] h-[calc(2.667*var(--u))] w-[calc(285.46*var(--u))] max-w-none -rotate-90"
            />
          </div>

          {/* Photos */}
          <div className="exp-media relative mt-6 touch-pan-y lg:static lg:mt-0" onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
            {/* Main photo anchor — 394 × 215, radius 18 (WebGL plane drawn here) */}
            <div
              ref={anchor}
              data-slide-anchor
              className="relative aspect-[394/215] w-full lg:absolute lg:top-[calc(235*var(--u))] lg:left-[calc(850*var(--u))] lg:w-[calc(394*var(--u))]"
            >
              <div className={`exp-main-img absolute inset-0 overflow-hidden rounded-[18px] lg:rounded-[calc(18*var(--u))] ${glReady ? "opacity-0" : ""}`}>
                <Image
                  key={slide.image}
                  src={slide.image}
                  alt={slide.alt}
                  fill
                  unoptimized // same URL as the WebGL texture → downloaded once
                  className="object-cover"
                />
              </div>
            </div>

            {/* Side photo — 166 × 179, radius 18 */}
            <div className="exp-side absolute right-3 -bottom-10 aspect-[166/179] w-[30%] max-w-[166px] overflow-hidden rounded-[14px] shadow-glow lg:top-[calc(367*var(--u))] lg:right-auto lg:bottom-auto lg:left-[calc(1267*var(--u))] lg:w-[calc(166*var(--u))] lg:max-w-none lg:rounded-[calc(18*var(--u))] lg:shadow-none">
              <Image key={slide.side} src={slide.side} alt={slide.sideAlt} fill sizes="(min-width: 1024px) 12vw, 30vw" className="object-cover" />
            </div>
          </div>

          {/* Slide text — Poppins Light 28 / Arial 18 / 26 */}
          <div aria-live="polite" className="mt-14 lg:absolute lg:top-[calc(490*var(--u))] lg:left-[calc(779*var(--u))] lg:mt-0 lg:w-[calc(507*var(--u))]">
            <h3 className="exp-swap text-[24px] leading-normal font-light text-navy lg:text-[calc(28*var(--u))]">
              {slide.title}
            </h3>
            <p className="exp-swap mt-2 font-body text-copy leading-[26px] text-body-muted lg:mt-[calc(9*var(--u))] lg:text-[calc(18*var(--u))] lg:leading-[calc(26*var(--u))]">
              {slide.body}
            </p>
          </div>

          {/* 01 / 05 — Arial 17, tracking 12.75 */}
          <p className="exp-count mt-8 font-body text-eyebrow text-black lg:absolute lg:top-[calc(618*var(--u))] lg:left-[calc(101*var(--u))] lg:mt-0 lg:text-[calc(17*var(--u))] lg:leading-[calc(26*var(--u))]">
            <span className="sr-only">Slide </span>
            {pad(index + 1)} / {pad(SLIDES.length)}
          </p>
        </div>
      </div>
    </section>
  );
}
