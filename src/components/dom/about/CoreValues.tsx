"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import HazeBlob from "./HazeBlob";

/*
 * About page "Our core values" — Figma "About US", y 3400 → 4150 (desktop coords below are
 * Figma y − 3400). A 3 × 2 grid (x 85 → 1347, y 285 → 672) split by navy hairlines, each
 * value with a big ghost number. Figma columns are 408 / 444 / 410 wide; titles sit 32 / 53 / 40
 * in. Body copy is 20 / 24 throughout (Figma mixes 20/25, 20/22 and 18/22).
 */

const VALUES = [
  { n: "01", title: "GUEST FIRST", body: "Every decision starts with how it will feel for the guest." },
  { n: "02", title: "INNOVATION", body: "New games, new menus and new formats that keep guests coming back." },
  { n: "03", title: "EXCELLENCE", body: "Well-maintained games, consistent food quality and spotless spaces, every day." },
  { n: "04", title: "PEOPLE FIRST", body: "A trained, respected and growing team delivers the best hospitality." },
  { n: "05", title: "JOY FOR ALL", body: "Luxury when you want it, value when you need it. Fun is never exclusive." },
  { n: "06", title: "INTEGRITY", body: "Transparent pricing, fair games and honest communication." },
];

/* per column (desktop): title inset, ghost-number x, hairline insets around the dividers */
const COLS = [
  { pad: "lg:pl-[calc(32*var(--u))]", num: "lg:left-[calc(200*var(--u))]", line: "lg:left-0 lg:right-[calc(7*var(--u))]" },
  { pad: "lg:pl-[calc(53*var(--u))]", num: "lg:left-[calc(234*var(--u))]", line: "lg:left-[calc(7*var(--u))] lg:right-[calc(7*var(--u))]" },
  { pad: "lg:pl-[calc(40*var(--u))]", num: "lg:left-[calc(260*var(--u))]", line: "lg:left-[calc(7*var(--u))] lg:right-0" },
];

export default function CoreValues() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const enter = (trigger: string, start = "top 82%") => ({ trigger, start, once: true });

        gsap.from(".cv-ghost", { autoAlpha: 0, letterSpacing: "0.3em", duration: 1.8, ease: "power3.out", scrollTrigger: enter(".cv-ghost", "top 92%") });
        gsap.fromTo(".cv-ghost", { xPercent: 4 }, { xPercent: -4, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
        gsap.from(".cv-title-word", { yPercent: 110, duration: 1.2, stagger: 0.1, ease: "power4.out", scrollTrigger: enter(".cv-title") });

        // Grid lines draw, then each value: number fades up behind, title + copy slide in
        const tl = gsap.timeline({ scrollTrigger: enter(".cv-grid", "top 78%") });
        tl.from(".cv-vline", { scaleY: 0, transformOrigin: "top", duration: 1.1, stagger: 0.12, ease: "power3.inOut" })
          .from(".cv-hline", { scaleX: 0, transformOrigin: "left", duration: 0.9, stagger: 0.1, ease: "power3.inOut" }, 0.3)
          .from(".cv-num", { autoAlpha: 0, yPercent: 40, duration: 1.2, stagger: 0.08, ease: "power3.out" }, 0.4)
          .from(".cv-item-text > *", { autoAlpha: 0, y: 22, duration: 0.9, stagger: 0.05, ease: "power3.out" }, 0.5);
      });

      // Hover: the ghost number slides and grows a little
      mm.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
        const offs = gsap.utils.toArray<HTMLElement>(".cv-item").map((item) => {
          const num = item.querySelector(".cv-num-inner");
          const enter = () => gsap.to(num, { x: 16, scale: 1.08, duration: 0.5, ease: "power3.out" });
          const leave = () => gsap.to(num, { x: 0, scale: 1, duration: 0.6, ease: "power3.out" });
          item.addEventListener("pointerenter", enter);
          item.addEventListener("pointerleave", leave);
          return () => {
            item.removeEventListener("pointerenter", enter);
            item.removeEventListener("pointerleave", leave);
          };
        });
        return () => offs.forEach((off) => off());
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="cv-title" className="relative overflow-hidden py-16 lg:h-[calc(750*var(--u))] lg:p-0">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20">
        <HazeBlob className="top-0 -left-[30%] lg:top-[calc(-48*var(--u))] lg:left-[calc(-195*var(--u))]" />
        {/* Figma "Photoroom 13" (y 4023) shows in the Founder section, so it is drawn there on desktop */}
        <HazeBlob className="-right-[30%] bottom-0 lg:hidden" />
      </div>

      <div className="relative mx-auto flex w-full flex-col items-center px-(--gutter) lg:block lg:h-full lg:w-[calc(1512*var(--u))] lg:px-0">
        {/* Ghost "CORE VALUES" (centred, y 56) + title Audiowide 70 (centred, y 103) */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-4 flex justify-center lg:top-[calc(56*var(--u))]">
          <p className="cv-ghost font-jakarta text-ghost-word font-bold whitespace-nowrap text-ghost select-none lg:leading-[calc(67*var(--u))]">
            CORE VALUES
          </p>
        </div>
        <h2
          id="cv-title"
          className="cv-title relative mt-8 text-center font-display text-display-lg leading-[1.15] text-navy lg:absolute lg:top-[calc(103*var(--u))] lg:left-0 lg:mt-0 lg:w-full"
        >
          {[
            { w: "OUR" },
            { w: "CORE", accent: true },
            { w: "VALUES" },
          ].map(({ w, accent }, i) => (
            <span key={w}>
              {i > 0 && " "}
              <span className="inline-block overflow-hidden pb-[0.06em] align-top">
                <span className={`cv-title-word inline-block ${accent ? "text-gradient-brand" : ""}`}>{w}</span>
              </span>
            </span>
          ))}
        </h2>

        {/* Grid — x 85 → 1347, rows y 285 → 476 → 672 */}
        <ul className="cv-grid relative mt-12 grid w-full max-w-[560px] sm:grid-cols-2 lg:absolute lg:top-[calc(285*var(--u))] lg:left-[calc(85*var(--u))] lg:mt-0 lg:h-[calc(387*var(--u))] lg:w-[calc(1262*var(--u))] lg:max-w-none lg:grid-cols-[408fr_444fr_410fr] lg:grid-flow-col lg:grid-rows-2">
          {VALUES.map((v, i) => {
            // numeric order in the DOM (mobile reads 01 → 06); desktop flows column-first
            const col = COLS[Math.floor(i / 2)];
            const top = i % 2 === 0;
            return (
              <li
                key={v.n}
                className={`cv-item relative py-8 pr-4 lg:py-0 lg:pr-[calc(24*var(--u))] ${col.pad} ${
                  top ? "lg:pt-[calc(44*var(--u))]" : "lg:pt-[calc(52*var(--u))]"
                }`}
              >
                {/* Ghost number — Jakarta 700, 140 / 67, tracking 11.2 */}
                <span
                  aria-hidden
                  className={`cv-num pointer-events-none absolute top-4 right-2 select-none lg:right-auto ${col.num} ${
                    top ? "lg:top-[calc(21*var(--u))]" : "lg:top-[calc(28*var(--u))]"
                  }`}
                >
                  <span className="cv-num-inner block font-jakarta text-[96px] leading-[0.6] font-bold tracking-[0.08em] text-ghost lg:text-[calc(140*var(--u))] lg:leading-[calc(67*var(--u))]">
                    {v.n}
                  </span>
                </span>

                <div className="cv-item-text relative">
                  {/* Poppins 300, 23, #082f70 */}
                  <h3 className="text-[21px] leading-normal font-light text-royal lg:text-[calc(23*var(--u))]">{v.title}</h3>
                  <p className="mt-3 max-w-[346px] font-body text-[18px] leading-[24px] text-black lg:mt-[calc(15*var(--u))] lg:max-w-[calc(346*var(--u))] lg:text-[calc(20*var(--u))] lg:leading-[calc(24*var(--u))]">
                    {v.body}
                  </p>
                </div>

                {/* Hairlines (navy): under the top row (with gaps at the dividers); left of columns 2 + 3 */}
                <span
                  aria-hidden
                  className={`cv-hline absolute inset-x-0 bottom-0 h-px bg-navy ${top ? col.line : "lg:hidden"} ${
                    i === VALUES.length - 1 ? "hidden" : i === VALUES.length - 2 ? "sm:max-lg:hidden" : ""
                  }`}
                />
                {i >= 2 && (
                  <span aria-hidden className="cv-vline absolute top-0 bottom-0 left-0 hidden w-px bg-navy lg:block" />
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
