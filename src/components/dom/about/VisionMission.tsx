"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/*
 * About page "Vision & Mission" — Figma group 2867:1142, y 2555 → 3400 (desktop coords
 * below are Figma y − 2555). Blurred blue photo panel (771 tall, from y 22) under a glass
 * layer and a faint white grid; title + "Our main focus" on the left, two glass cards right.
 */

const CARDS = [
  {
    // Blur_bottom 2867:1233 — 360 × 362 at (673, 355)
    label: "VISION",
    body: "We aim to be recognised as an industry leader by developing pioneering yet inclusive and high quality services, and to then exploit the resulting business potential.",
    pos: "lg:top-[calc(355*var(--u))] lg:left-[calc(673*var(--u))] lg:h-[calc(362*var(--u))]",
    // label (30, 25); hairline x 321, y 38 → 220; body Arial 16 / 23 at (29, 229), 302 wide
    label_pos: "lg:top-[calc(25*var(--u))] lg:left-[calc(30*var(--u))]",
    line: "lg:top-[calc(38*var(--u))] lg:left-[calc(321*var(--u))] lg:h-[calc(182*var(--u))]",
    text: "lg:top-[calc(229*var(--u))] lg:left-[calc(29*var(--u))] lg:w-[calc(302*var(--u))] lg:text-[max(12px,calc(16*var(--u)))] lg:leading-[calc(23*var(--u))]",
  },
  {
    // Blur_bottom 2867:1239 — 360 × 368 at (1120, 356)
    label: "MISSION",
    body: "We build distinctive leisure and hospitality brands that deliver memorable experiences for every budget. Through innovation, quality and efficient operations, we create lasting value for our business partners.",
    pos: "lg:top-[calc(356*var(--u))] lg:left-[calc(1120*var(--u))] lg:h-[calc(368*var(--u))]",
    // label (32, 24); hairline x 324, y 35 → 219; body Arial 13 / 19 at (29, 233), 295 wide
    label_pos: "lg:top-[calc(24*var(--u))] lg:left-[calc(32*var(--u))]",
    line: "lg:top-[calc(35*var(--u))] lg:left-[calc(324*var(--u))] lg:h-[calc(184*var(--u))]",
    text: "lg:top-[calc(233*var(--u))] lg:left-[calc(29*var(--u))] lg:w-[calc(295*var(--u))] lg:text-[max(12px,calc(13*var(--u)))] lg:leading-[max(15px,calc(19*var(--u)))]",
  },
];

export default function VisionMission() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const enter = (trigger: string, start = "top 80%") => ({ trigger, start, once: true });
        const scrub = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true };

        // Photo panel: slow parallax + grid drifting the other way
        gsap.fromTo(".vm-bg", { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: scrub });
        gsap.fromTo(".vm-grid", { x: 0 }, { x: -60, ease: "none", scrollTrigger: scrub });
        gsap.utils.toArray<HTMLElement>(".vm-ghost").forEach((el, i) => {
          gsap.fromTo(el, { xPercent: i % 2 ? -8 : 8 }, { xPercent: i % 2 ? 8 : -8, ease: "none", scrollTrigger: scrub });
        });

        gsap.from(".vm-title-line", { yPercent: 110, duration: 1.3, stagger: 0.15, ease: "power4.out", scrollTrigger: enter(".vm-title") });
        gsap.from(".vm-our", { clipPath: "inset(-20% 100% -20% 0)", duration: 1.6, ease: "power2.inOut", scrollTrigger: enter(".vm-focus", "top 90%") });
        gsap.from(".vm-focus-text", { autoAlpha: 0, letterSpacing: "1.4em", duration: 1.4, delay: 0.4, ease: "power3.out", scrollTrigger: enter(".vm-focus", "top 90%") });
        gsap.from(".vm-focus-line", { scaleX: 0, transformOrigin: "left", duration: 1, delay: 0.9, ease: "power3.out", scrollTrigger: enter(".vm-focus", "top 90%") });

        // Cards rise in, then their hairline and copy follow
        gsap.utils.toArray<HTMLElement>(".vm-card").forEach((card, i) => {
          const tl = gsap.timeline({ delay: i * 0.2, scrollTrigger: enter(".vm-cards", "top 78%") });
          tl.from(card, { autoAlpha: 0, y: 90, duration: 1.3, ease: "power3.out" })
            .from(card.querySelector(".vm-line"), { scaleY: 0, transformOrigin: "top", duration: 0.9, ease: "power3.out" }, "-=0.7")
            .from(card.querySelectorAll(".vm-text"), { autoAlpha: 0, y: 16, duration: 0.8, stagger: 0.1, ease: "power3.out" }, "-=0.8");
        });
      });

      // Cards tilt toward the pointer (desktop mice only)
      mm.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
        const cards = gsap.utils.toArray<HTMLElement>(".vm-card-tilt");
        gsap.set(cards, { transformPerspective: 900 });
        const setters = cards.map((c) => ({
          rx: gsap.quickTo(c, "rotationX", { duration: 0.6, ease: "power3.out" }),
          ry: gsap.quickTo(c, "rotationY", { duration: 0.6, ease: "power3.out" }),
        }));
        const onMove = (e: PointerEvent) => {
          cards.forEach((c, i) => {
            const r = c.getBoundingClientRect();
            const dx = gsap.utils.clamp(-1, 1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2));
            const dy = gsap.utils.clamp(-1, 1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2));
            setters[i].ry(dx * 9);
            setters[i].rx(-dy * 7);
          });
        };
        window.addEventListener("pointermove", onMove);
        return () => window.removeEventListener("pointermove", onMove);
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-labelledby="vm-title"
      className="relative overflow-hidden py-20 text-white lg:h-[calc(845*var(--u))] lg:p-0"
    >
      {/* Panel: photo (from y 22) under Figma's glass layer (y 0 → 793: blur 24 + 6% white).
          The glass is baked in as a plain blur on the photo — a backdrop-filter here left a
          dark seam along the panel's top edge. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden lg:bottom-auto lg:h-[calc(793*var(--u))]">
        <div className="absolute inset-x-0 top-0 bottom-0 overflow-hidden lg:top-[calc(22*var(--u))]">
          <div className="vm-bg absolute -inset-x-8 -inset-y-[10%] blur-[12px]">
            <Image src="/images/about-page/vision-bg.webp" alt="" fill sizes="(min-width: 1024px) 100vw, 50vw" className="object-cover" />
          </div>
        </div>
        <div className="absolute inset-0 bg-glass" />
        {/* Grid — 1800 × 771 at (−39, 22), white lines at 9% */}
        <div className="vm-grid absolute top-0 left-[-3%] h-full w-[120%] lg:top-[calc(22*var(--u))] lg:left-[calc(-39*var(--u))] lg:h-[calc(771*var(--u))] lg:w-[calc(1800*var(--u))]">
          <Image src="/images/about-page/grid.svg" alt="" fill unoptimized className="object-cover object-left-top" />
        </div>
      </div>

      <div className="relative mx-auto flex w-full flex-col px-(--gutter) lg:block lg:h-[calc(793*var(--u))] lg:w-[calc(1512*var(--u))] lg:px-0">
        {/* Ghost words — Jakarta 700, 90 / 67, tracking 7.2, white */}
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden select-none lg:block">
          {[
            { word: "HOSPITALITY", pos: "top-[calc(87*var(--u))] left-[calc(-119*var(--u))]" },
            { word: "MISSION", pos: "top-[calc(297*var(--u))] left-[calc(1070*var(--u))]" },
            { word: "VISION", pos: "top-[calc(641*var(--u))] left-[calc(392*var(--u))]" },
          ].map(({ word, pos }) => (
            <p
              key={word}
              className={`vm-ghost absolute font-jakarta text-[calc(90*var(--u))] leading-[calc(67*var(--u))] font-bold tracking-[calc(7.2*var(--u))] whitespace-nowrap text-ghost-light ${pos}`}
            >
              {word}
            </p>
          ))}
        </div>

        {/* "VISION &" at (37, 117) / "MISSION" at (227, 211) — Audiowide 90 / 86 */}
        <h2 id="vm-title" className="vm-title font-display text-display-xl leading-[0.96]">
          <span className="block overflow-hidden lg:absolute lg:top-[calc(117*var(--u))] lg:left-[calc(37*var(--u))]">
            <span className="vm-title-line block whitespace-nowrap">VISION &amp;</span>
          </span>
          <span className="block overflow-hidden pl-[18%] lg:absolute lg:top-[calc(211*var(--u))] lg:left-[calc(227*var(--u))] lg:pl-0">
            <span className="vm-title-line block whitespace-nowrap">MISSION</span>
          </span>
        </h2>

        {/* "Our" (Beau Rivage 100 / 65) at (60, 629); MAIN FOCUS (Arial 17, tracking 12.75) at (60, 705); line (313, 718) */}
        <div className="vm-focus relative mt-10 lg:static lg:mt-0">
          <p className="font-script text-[72px] leading-[0.65] lg:absolute lg:top-[calc(629*var(--u))] lg:left-[calc(60*var(--u))] lg:text-[calc(100*var(--u))] lg:leading-[calc(65*var(--u))]">
            <span className="vm-our -my-[0.2em] inline-block py-[0.2em]">Our</span>
          </p>
          <div className="mt-4 flex items-center gap-6 lg:absolute lg:top-[calc(705*var(--u))] lg:left-[calc(60*var(--u))] lg:mt-0 lg:gap-0">
            <p className="vm-focus-text font-body whitespace-nowrap text-eyebrow max-[400px]:tracking-[0.55em] lg:w-[calc(253*var(--u))] lg:text-[calc(17*var(--u))] lg:leading-[calc(26*var(--u))]">
              MAIN FOCUS
            </p>
            <span aria-hidden className="vm-focus-line block h-px w-[90px] min-w-0 lg:shrink-0 bg-white lg:w-[calc(119*var(--u))]" />
          </div>
        </div>

        {/* Cards — white 1px border, radius 40, glass */}
        <ul className="vm-cards mt-12 grid gap-6 sm:grid-cols-2 lg:static lg:mt-0 lg:block">
          {CARDS.map((c) => (
            <li key={c.label} className={`vm-card lg:absolute lg:w-[calc(360*var(--u))] ${c.pos}`}>
              <div className="vm-card-tilt relative h-full rounded-3xl border border-white bg-glass px-7 pt-6 pb-7 lg:backdrop-blur-glass lg:rounded-[calc(40*var(--u))] lg:p-0">
                <h3 className={`vm-text font-body text-[15px] leading-[26px] lg:absolute lg:text-[max(12px,calc(15*var(--u)))] lg:leading-[calc(26*var(--u))] ${c.label_pos}`}>
                  {c.label}
                </h3>
                <span aria-hidden className={`vm-line absolute top-10 right-7 h-[45%] w-[0.6px] bg-white lg:right-auto lg:max-xl:h-[calc(125*var(--u))] ${c.line}`} />
                <p className={`vm-text mt-14 pr-10 font-body text-[15px] leading-[22px] lg:absolute lg:mt-0 lg:pr-0 lg:text-justify lg:max-xl:top-auto lg:max-xl:bottom-[calc(24*var(--u))] ${c.text}`}>
                  {c.body}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
