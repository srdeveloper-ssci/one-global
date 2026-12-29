"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP, whileOnScreen } from "@/lib/gsap";
import HazeBlob from "./HazeBlob";

/*
 * About page "Our founder" — Figma "About US", y 4150 → 4950 (desktop coords below are
 * Figma y − 4150). Copy on the left; on the right the Figma "Pastel Blue Glassmorphism
 * Background" panel (596 × 608, 70%), which floats and tilts toward the pointer.
 */

// PLACEHOLDER — the Figma has the "Connect on LinkedIn" link but no profile URL.
const LINKEDIN_URL = "#";

export default function Founder() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const enter = (trigger: string, start = "top 82%") => ({ trigger, start, once: true });

        gsap.from(".fd-ghost", { autoAlpha: 0, letterSpacing: "0.3em", duration: 1.8, ease: "power3.out", scrollTrigger: enter(".fd-ghost", "top 92%") });
        gsap.fromTo(".fd-ghost", { xPercent: -3 }, { xPercent: 5, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
        gsap.from(".fd-title-word", { yPercent: 110, duration: 1.2, stagger: 0.12, ease: "power4.out", scrollTrigger: enter(".fd-title") });

        const tl = gsap.timeline({ scrollTrigger: enter(".fd-copy") });
        tl.from(".fd-name", { yPercent: 110, duration: 1.2, ease: "power4.out" })
          .from(".fd-role", { autoAlpha: 0, letterSpacing: "0.6em", duration: 1.2, ease: "power3.out" }, 0.2)
          .from(".fd-bio", { autoAlpha: 0, y: 24, duration: 1, ease: "power3.out" }, 0.4)
          .from(".fd-quote-mark", { autoAlpha: 0, scale: 0.4, rotate: -20, duration: 1, ease: "back.out(2)" }, 0.6)
          .from(".fd-quote-box", { clipPath: "inset(0 100% 0 0 round 16px)", duration: 1.1, ease: "power3.inOut" }, 0.7)
          .from(".fd-quote-text", { autoAlpha: 0, x: -16, duration: 0.9, ease: "power3.out" }, 1.2)
          .from(".fd-link", { autoAlpha: 0, y: 16, duration: 0.8, ease: "power3.out" }, 1.3);

        // Glass panel: rises in
        gsap.from(".fd-glass", { autoAlpha: 0, y: 100, scale: 0.92, duration: 1.6, ease: "power3.out", scrollTrigger: enter(".fd-glass", "top 85%") });
      });

      // Always-running loop: desktop only, to spare phone batteries
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 1024px)", () => {
        gsap.to(".fd-glass-float", { y: -16, rotate: 1.2, duration: 4.5, repeat: -1, scrollTrigger: whileOnScreen(root.current), yoyo: true, ease: "sine.inOut" });
      });

      // Glass panel tilts toward the pointer (desktop mice only)
      mm.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
        const el = root.current?.querySelector<HTMLElement>(".fd-glass-tilt");
        if (!el) return;
        gsap.set(el, { transformPerspective: 1000 });
        const rx = gsap.quickTo(el, "rotationX", { duration: 0.8, ease: "power3.out" });
        const ry = gsap.quickTo(el, "rotationY", { duration: 0.8, ease: "power3.out" });
        const onMove = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          ry(gsap.utils.clamp(-1, 1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)) * 10);
          rx(gsap.utils.clamp(-1, 1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2)) * -8);
        };
        window.addEventListener("pointermove", onMove);
        return () => window.removeEventListener("pointermove", onMove);
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="fd-title" className="relative overflow-hidden py-16 lg:h-[calc(800*var(--u))] lg:p-0">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20">
        <HazeBlob className="hidden lg:block lg:top-[calc(-127*var(--u))] lg:left-[calc(1323*var(--u))]" />
      </div>

      <div className="relative mx-auto flex w-full flex-col px-(--gutter) lg:block lg:h-full lg:w-[calc(1512*var(--u))] lg:px-0">
        {/* Ghost "OUR FOUNDER" at (28, 53) */}
        <p
          aria-hidden
          className="fd-ghost pointer-events-none absolute top-2 left-0 font-jakarta text-ghost-word font-bold whitespace-nowrap text-ghost select-none lg:top-[calc(53*var(--u))] lg:left-[calc(28*var(--u))] lg:leading-[calc(67*var(--u))]"
        >
          OUR FOUNDER
        </p>

        {/* Audiowide 70 at (97, 83): navy + aqua gradient */}
        <h2
          id="fd-title"
          className="fd-title relative mt-8 font-display text-display-lg leading-[1.15] text-navy lg:absolute lg:top-[calc(83*var(--u))] lg:left-[calc(97*var(--u))] lg:mt-0 lg:whitespace-nowrap"
        >
          {[{ w: "OUR" }, { w: "FOUNDER", accent: true }].map(({ w, accent }, i) => (
            <span key={w}>
              {i > 0 && " "}
              <span className="inline-block overflow-hidden pb-[0.06em] align-top">
                <span className={`fd-title-word inline-block ${accent ? "text-gradient-aqua" : ""}`}>{w}</span>
              </span>
            </span>
          ))}
        </h2>

        <div className="fd-copy relative mt-10 lg:static lg:mt-0">
          {/* Faustina 500, 52 / 68, slate — at (101, 202) */}
          <h3 className="overflow-hidden font-serif text-[clamp(28px,9vw,36px)] leading-[1.3] font-medium text-slate lg:absolute lg:top-[calc(202*var(--u))] lg:left-[calc(101*var(--u))] lg:text-[calc(52*var(--u))] lg:leading-[calc(68*var(--u))] lg:whitespace-nowrap">
            <span className="fd-name block">Mr. Naresh Dhoundiyal</span>
          </h3>
          {/* Moderustic 18 / 33, tracking 4.86, 80% black — at (102, 270) */}
          <p className="fd-role mt-1 font-rustic text-[clamp(12px,3.4vw,14px)] leading-[28px] tracking-[0.27em] text-black/80 lg:absolute lg:top-[calc(270*var(--u))] lg:left-[calc(102*var(--u))] lg:mt-0 lg:text-[calc(18*var(--u))] lg:leading-[calc(33*var(--u))] lg:whitespace-nowrap">
            FOUNDER &amp; MANAGING DIRECTOR
          </p>
          {/* Arial 20 / 33, 80% black, 772 wide — at (102, 333) */}
          <p className="fd-bio mt-6 font-body text-[17px] leading-[28px] text-black/80 lg:absolute lg:top-[calc(333*var(--u))] lg:left-[calc(102*var(--u))] lg:mt-0 lg:w-[calc(772*var(--u))] lg:text-[calc(20*var(--u))] lg:leading-[calc(33*var(--u))]">
            Mr. Naresh Dhoundiyal leads One Global Hospitality’s strategy and brand growth. With years of experience in
            hospitality, real estate and entertainment, he founded the company with a vision to create experiential
            spaces that bring people, food and entertainment together.
          </p>

          {/* Quote: mark 71 × 71 at (101, 493); box 587 × 90, radius 16 at (184, 503); Faustina italic 24 / 35 */}
          <figure className="mt-8 flex items-start gap-3 lg:absolute lg:top-[calc(493*var(--u))] lg:left-[calc(101*var(--u))] lg:mt-0 lg:gap-[calc(12*var(--u))]">
            <Image
              src="/images/about-page/quote.svg"
              alt=""
              width={71}
              height={71}
              unoptimized
              className="fd-quote-mark size-12 shrink-0 lg:size-[calc(71*var(--u))]"
            />
            <blockquote className="fd-quote-box mt-1 rounded-[16px] bg-ice px-4 py-2.5 lg:mt-[calc(10*var(--u))] lg:h-[calc(90*var(--u))] lg:w-[calc(587*var(--u))] lg:rounded-[calc(16*var(--u))] lg:px-[calc(19*var(--u))] lg:py-[calc(10*var(--u))]">
              <p className="fd-quote-text font-serif text-[19px] leading-[28px] font-medium text-slate italic lg:text-[calc(24*var(--u))] lg:leading-[calc(35*var(--u))]">
                “Hospitality, for me, is about creating experiences that bring people closer.”
              </p>
            </blockquote>
          </figure>

          {/* LinkedIn: icon 30 at (107, 616); Moderustic 18 / 33, tracking 1.62 at (155, 616); arrow 36 × 24 at (373, 620) */}
          <a
            href={LINKEDIN_URL}
            className="fd-link group mt-8 inline-flex min-h-11 items-center lg:min-h-0 gap-4 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric lg:absolute lg:top-[calc(616*var(--u))] lg:left-[calc(107*var(--u))] lg:mt-0 lg:gap-[calc(18*var(--u))]"
          >
            <Image
              src="/images/about-page/linkedin.png"
              alt=""
              width={32}
              height={32}
              className="size-[30px] rounded-[4px] lg:size-[calc(30*var(--u))] lg:rounded-[calc(4*var(--u))]"
            />
            <span className="font-rustic text-[16px] leading-[33px] tracking-[0.09em] text-slate lg:text-[calc(18*var(--u))] lg:leading-[calc(33*var(--u))]">
              Connect on LinkedIn
            </span>
            <Image
              src="/images/about-page/arrow-right.svg"
              alt=""
              width={36}
              height={24}
              unoptimized
              className="h-6 w-9 transition-transform duration-300 group-hover:translate-x-1.5 lg:h-[calc(24*var(--u))] lg:w-[calc(36*var(--u))]"
            />
          </a>
        </div>

        {/* Glass panel — 596 × 608 at (924, 109), 70% opacity */}
        <div
          aria-hidden
          className="fd-glass pointer-events-none relative mx-auto mt-10 w-[68%] max-w-[320px] lg:absolute lg:top-[calc(109*var(--u))] lg:left-[calc(924*var(--u))] lg:m-0 lg:w-[calc(596*var(--u))] lg:max-w-none"
        >
          <div className="fd-glass-float">
            {/* Figma fills the 596 × 608 frame (object-cover) */}
            <div className="fd-glass-tilt relative aspect-[596/608]">
              <Image
                src="/images/about-page/founder-glass.webp"
                alt=""
                fill
                sizes="(min-width: 1024px) 40vw, 68vw"
                className="object-cover opacity-70"
              />
            </div>
          </div>
        </div>

        {/* White blur fading the panel's bottom edge (662 × 71 at (901, 686), blur 13.8) */}
        <div
          aria-hidden
          className="pointer-events-none absolute hidden bg-white lg:top-[calc(686*var(--u))] lg:left-[calc(901*var(--u))] lg:block lg:h-[calc(71*var(--u))] lg:w-[calc(662*var(--u))] lg:blur-[calc(13.8*var(--u))]"
        />
      </div>
    </section>
  );
}
