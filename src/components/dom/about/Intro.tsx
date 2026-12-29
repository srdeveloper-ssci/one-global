"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import HazeBlob from "./HazeBlob";

/*
 * About page intro — Figma "About US", y 830 → 1500 (desktop coords below are Figma y − 830).
 * Two photos (Luxe Café, arcade), the "Everyday entertainment is luxury." line and the
 * company paragraph. Desktop places them at Figma coordinates; mobile stacks them.
 */
export default function AboutIntro() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const enter = (trigger: string, start = "top 82%") => ({ trigger, start, once: true });

        gsap.from(".ai-ghost", { autoAlpha: 0, letterSpacing: "0.3em", duration: 1.8, ease: "power3.out", scrollTrigger: enter(".ai-ghost", "top 92%") });
        gsap.from(".ai-eyebrow", { autoAlpha: 0, letterSpacing: "1.4em", duration: 1.4, ease: "power3.out", scrollTrigger: enter(".ai-eyebrow") });
        gsap.from(".ai-lead", { autoAlpha: 0, y: 40, clipPath: "inset(0 0 100% 0)", duration: 1.3, ease: "power4.out", scrollTrigger: enter(".ai-lead") });
        gsap.from(".ai-copy > *", { autoAlpha: 0, y: 28, duration: 1, stagger: 0.15, ease: "power3.out", scrollTrigger: enter(".ai-copy") });

        // Phones: half the drift, so the photos never reach the copy below them
        const drift = window.matchMedia("(min-width: 1024px)").matches ? 1 : 0.5;
        // Photos: unmask upward, then drift at different speeds (parallax)
        gsap.utils.toArray<HTMLElement>(".ai-photo").forEach((el, i) => {
          gsap.from(el, { clipPath: "inset(100% 0 0 0 round 26px)", duration: 1.4, delay: i * 0.15, ease: "power4.out", scrollTrigger: enter(".ai-photos") });
          gsap.from(el.querySelector("img"), { scale: 1.25, duration: 1.8, delay: i * 0.15, ease: "power3.out", scrollTrigger: enter(".ai-photos") });
          gsap.fromTo(el, { y: (i ? 60 : 30) * drift }, { y: (i ? -60 : -30) * drift, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="about-intro-title" className="relative overflow-hidden py-16 lg:h-[calc(670*var(--u))] lg:p-0">
      {/* Haze blob (Figma "Photoroom 7"; "Photoroom 6" at y 1396 is drawn by Story, where it shows) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20">
        <HazeBlob className="top-[4%] -left-[30%] lg:top-[calc(100*var(--u))] lg:left-[calc(-170*var(--u))]" />
        <HazeBlob className="-right-[30%] bottom-0 lg:hidden" />
      </div>

      <div className="relative mx-auto flex w-full flex-col px-(--gutter) lg:block lg:h-full lg:w-[calc(1512*var(--u))] lg:px-0">
        {/* Ghost "ABOUT US" — Jakarta 700, 130 / 67 */}
        <p
          aria-hidden
          className="ai-ghost pointer-events-none absolute top-2 left-0 font-jakarta text-ghost-word font-bold whitespace-nowrap text-ghost select-none lg:top-[calc(17*var(--u))] lg:left-[calc(62*var(--u))] lg:text-[calc(130*var(--u))] lg:leading-[calc(67*var(--u))] lg:tracking-[calc(10.4*var(--u))]"
        >
          ABOUT US
        </p>

        {/* ABOUT US — Arial 17 / 26, tracking 12.75 */}
        <p className="ai-eyebrow relative font-body text-eyebrow text-black lg:absolute lg:top-[calc(54*var(--u))] lg:left-[calc(103*var(--u))] lg:text-[calc(17*var(--u))] lg:leading-[calc(26*var(--u))]">
          ABOUT US
        </p>

        {/* Poppins 200, 50 / 1.1, tracking −2, brand gradient — 515 wide at (579, 124) */}
        <h2
          id="about-intro-title"
          className="ai-lead mt-6 max-w-[515px] pb-[0.1em] font-sans text-h2 leading-[1.1] font-extralight tracking-[-0.04em] text-gradient-brand lg:absolute lg:top-[calc(124*var(--u))] lg:left-[calc(579*var(--u))] lg:mt-0 lg:w-[calc(515*var(--u))] lg:max-w-none"
        >
          Everyday entertainment is luxury.
        </h2>

        {/* Photos — 296 × 338 at (106, 121) and 433 × 338 at (438, 284), radius 26 */}
        <div className="ai-photos mt-8 grid grid-cols-[0.68fr_1fr] items-start gap-3 lg:static lg:mt-0 lg:block">
          <div className="ai-photo relative aspect-[296/338] overflow-hidden rounded-[18px] lg:absolute lg:top-[calc(121*var(--u))] lg:left-[calc(106*var(--u))] lg:w-[calc(296*var(--u))] lg:rounded-[calc(26*var(--u))]">
            <Image
              src="/images/about-page/luxe-cafe.webp"
              alt="The Luxe Café counter with its illuminated logo"
              fill
              sizes="(min-width: 1024px) 20vw, 40vw"
              className="object-cover"
            />
          </div>
          <div className="ai-photo relative mt-12 aspect-[433/338] overflow-hidden rounded-[18px] lg:absolute lg:top-[calc(284*var(--u))] lg:left-[calc(438*var(--u))] lg:mt-0 lg:w-[calc(433*var(--u))] lg:rounded-[calc(26*var(--u))]">
            <Image
              src="/images/about-page/arcade.webp"
              alt="Arcade floor with neon-lit game machines and lounge seating"
              fill
              sizes="(min-width: 1024px) 29vw, 58vw"
              className="object-cover"
            />
          </div>
        </div>

        {/* Arial 18 / 26, #2c5380, justified — 427 wide at (999, 278) */}
        <div className="ai-copy mt-10 space-y-[26px] font-body text-[16px] leading-[24px] text-body lg:absolute lg:top-[calc(278*var(--u))] lg:left-[calc(999*var(--u))] lg:mt-0 lg:w-[calc(427*var(--u))] lg:space-y-[calc(26*var(--u))] lg:text-justify lg:text-[max(12px,calc(18*var(--u)))] lg:leading-[calc(26*var(--u))]">
          <p>
            We are pioneering new ideas and experiences and delivering exceptional places to enjoy them in. Our 4
            unique brands{" "}
            <strong className="font-bold text-navy">
              Snow Village, The Game Junction, The Game Luxe, The Luxe Café
            </strong>{" "}
            provide entertainment solutions for all sectors, delivering both budget and luxurious gaming and
            hospitality options.
          </p>
          <p>
            Operating with a strong B2B strategy, we concentrate on brand; collaborating and developing business and
            processes which deliver great returns and outstanding service and experience for our clients.
          </p>
        </div>
      </div>
    </section>
  );
}
