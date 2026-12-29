"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useCallback, useRef, useState, useSyncExternalStore } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useHasWebGL } from "@/lib/webgl";
import { Three } from "@/components/canvas/tunnel";
import BrandWorlds, { phoneImage } from "@/components/canvas/BrandWorlds";
import { BRANDS, type Brand } from "./data";

/*
 * Brands list. Layout redesigned (not Figma, which has five alternating photo + text rows at
 * y 808 → 4200): one large pinned panel, a "world" per brand in the colours of its photo.
 * Scrolling brings the next brand up over the last one behind a liquid front (BrandWorlds).
 *
 * The track is one screen (100svh) per brand and the stage inside it is sticky. Brand i is at
 * rest when its marker (#id, also the index links' target) is at the top of the screen.
 * Reduced motion: no pinning, the same panels one under another, one screen apart.
 * The photo + colour layer in each panel (`.brw-bg`) is the no-WebGL / still-loading version.
 */

const HOLD = 0.28; // share of each step a brand stays put before the next one starts to rise
const RISE = 0.56; // share of the step the change takes

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  const q = window.matchMedia(REDUCED);
  q.addEventListener("change", cb);
  return () => q.removeEventListener("change", cb);
};
const useReducedMotion = () =>
  useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );

const position = ([x, y]: [number, number]) => `${x * 100}% ${y * 100}%`;
const pad = (n: number) => String(n).padStart(2, "0");

function World({ brand, index, drawn }: { brand: Brand; index: number; drawn: boolean }) {
  return (
    <article
      aria-labelledby={`${brand.id}-name`}
      style={
        {
          "--bg": brand.bg,
          "--accent": brand.accent,
          "--focus": position(brand.focus),
          "--focus-phone": position(brand.focusPhone ?? brand.focus),
        } as React.CSSProperties
      }
      className={`brw-world pointer-events-none absolute inset-0 motion-reduce:relative motion-reduce:inset-auto motion-reduce:mb-[calc(100svh-var(--panel-h))] motion-reduce:h-(--panel-h) ${
        brand.light ? "text-navy" : "text-white"
      }`}
    >
      {/* Same picture as the shader's world(): photo region + fade must match it */}
      <div
        className={`brw-bg absolute inset-0 overflow-hidden rounded-(--panel-r) bg-(--bg) max-lg:group-data-live/panel:opacity-0 ${drawn ? "lg:opacity-0" : ""} ${
          index > 0 ? "motion-safe:[clip-path:inset(100%_0_0_0)]" : ""
        }`}
      >
        <div className="absolute inset-x-0 top-0 h-[48%] [mask-image:linear-gradient(to_top,transparent,#000_50%)] lg:left-[30%] lg:h-full lg:[mask-image:linear-gradient(to_right,transparent,#000_42%)]">
          {/* unoptimized: the same file as the WebGL texture, so it is downloaded once */}
          <picture>
            <source media="(max-width: 1023px)" srcSet={phoneImage(brand.image)} />
            <Image src={brand.image} alt={brand.alt} fill unoptimized className="object-cover object-(--focus-phone) lg:object-(--focus)" />
          </picture>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-[24%] bg-linear-to-t from-(--bg) to-transparent opacity-90" />
      </div>

      <div className="brw-copy absolute inset-x-6 bottom-[72px] lg:inset-x-auto lg:top-0 lg:bottom-[calc(70*var(--u))] lg:left-[calc(72*var(--u))] lg:flex lg:w-[calc(560*var(--u))] lg:flex-col lg:justify-center">
        <h3
          id={`${brand.id}-name`}
          className="font-display text-[clamp(28px,8.6vw,48px)] leading-[1.08] text-balance lg:text-[calc(62*var(--u))]"
        >
          {brand.name}
        </h3>
        <p className="mt-2 text-[19px] leading-[1.25] tracking-[-0.02em] text-(--accent) lg:mt-[calc(18*var(--u))] lg:text-[calc(29*var(--u))]">
          {brand.tagline}
        </p>
        <p className="mt-3 max-w-[560px] text-[14px] leading-[1.5] opacity-85 max-lg:[@media(max-height:720px)]:text-[13px] max-lg:[@media(max-height:500px)]:hidden lg:mt-[calc(22*var(--u))] lg:max-w-[calc(480*var(--u))] lg:text-[max(14px,calc(17*var(--u)))] lg:leading-[1.55]">
          {brand.body}
        </p>
        <ul className="mt-4 flex flex-wrap gap-2 max-lg:[@media(max-height:720px)]:hidden lg:mt-[calc(26*var(--u))] lg:gap-[calc(9*var(--u))]">
          {brand.tags.map((t) => (
            <li
              key={t}
              className="rounded-pill border border-current/30 px-3 py-1 text-[12px] leading-[1.5] lg:px-[calc(15*var(--u))] lg:py-[calc(5*var(--u))] lg:text-[max(12px,calc(14*var(--u)))]"
            >
              {t}
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 lg:mt-[calc(34*var(--u))] lg:gap-x-[calc(24*var(--u))]">
          <Link
            href="/contact"
            aria-label={`Plan your visit to ${brand.name}`}
            className={`group pointer-events-auto inline-flex h-[45px] items-center gap-3 rounded-pill px-5 text-copy-sm font-medium transition-transform duration-300 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--accent) lg:h-[max(44px,calc(52*var(--u)))] lg:px-[calc(26*var(--u))] ${
              brand.light ? "bg-navy text-white" : "bg-white text-navy"
            }`}
          >
            Plan your visit
            <svg
              aria-hidden
              viewBox="0 0 14 14"
              className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 12 12 2M4 2h8v8" />
            </svg>
          </Link>
          {brand.place && <span className="text-[14px] opacity-85 max-lg:[@media(max-height:720px)]:text-[12px]">{brand.place}</span>}
        </div>
      </div>
    </article>
  );
}

export default function BrandList() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const progress = useRef(0); // 0 → 4, read by the shader
  const [active, setActive] = useState(0);
  const [tone, setTone] = useState(0); // brand behind the index: the new one covers it early in the change
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const reduced = useReducedMotion();
  const webgl = useHasWebGL() && !reduced;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".brl-ghost",
          { xPercent: -6 },
          { xPercent: 6, ease: "none", scrollTrigger: { trigger: ".brl-head", start: "top bottom", end: "bottom top", scrub: true } },
        );
        gsap.fromTo(
          ".brl-eyebrow",
          { autoAlpha: 0, y: 20 },
          { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".brl-head", start: "top 85%", once: true } },
        );
        // The panel grows to full size as it arrives
        gsap.fromTo(
          panel.current,
          { scale: 0.86 },
          { scale: 1, ease: "none", scrollTrigger: { trigger: track.current, start: "top bottom", end: "top top", scrub: true } },
        );

        // One timeline, 1 unit = 1 step of the track; the scroll position sets its time
        const worlds = gsap.utils.toArray<HTMLElement>(".brw-world");
        const copy = worlds.map((w) => Array.from(w.querySelector(".brw-copy")!.children));
        const bg = worlds.map((w) => w.querySelector(".brw-bg"));
        const fills = gsap.utils.toArray<HTMLElement>(".brw-fill");
        const now = { p: 0 };
        let drawnP = -1;
        const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
        for (let i = 0; i < worlds.length - 1; i++) {
          const at = i + HOLD;
          tl.fromTo(now, { p: i }, { p: i + 1, duration: RISE, ease: "sine.inOut", immediateRender: false }, at)
            .fromTo(
              copy[i],
              { autoAlpha: 1, y: 0 },
              { autoAlpha: 0, y: -50, duration: 0.18, stagger: 0.015, ease: "power1.in", immediateRender: false },
              at,
            )
            .fromTo(copy[i + 1], { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.2, stagger: 0.025, ease: "power2.out" }, at + 0.38)
            .fromTo(
              bg[i + 1],
              { clipPath: "inset(100% 0% 0% 0%)" },
              { clipPath: "inset(0% 0% 0% 0%)", duration: RISE, ease: "sine.inOut" },
              at,
            )
            .fromTo(bg[i], { scale: 1 }, { scale: 0.93, duration: RISE, ease: "sine.inOut", immediateRender: false }, at);
        }

        // Positions come from the trigger, measured on refresh only: no layout reads while scrolling
        let step = 1;
        const measure = () => (step = (track.current?.children[1] as HTMLElement).offsetTop); // second marker
        const sync = (self: ScrollTrigger) => {
          const s = (self.scroll() - self.start) / step;
          tl.time(gsap.utils.clamp(0, tl.duration(), s));
          progress.current = now.p;
          if (now.p === drawnP) return;
          drawnP = now.p;
          fills.forEach((f, i) => (f.style.transform = `scaleX(${gsap.utils.clamp(0, 1, now.p - i + 1)})`));
          setActive(Math.round(now.p));
          setTone(Math.floor(now.p + 0.91));
        };
        ScrollTrigger.create({
          trigger: track.current,
          start: "top top",
          end: "bottom top",
          onUpdate: sync,
          onRefresh: (self) => {
            measure();
            sync(self);
          },
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="our-brands"
      aria-labelledby="our-brands-title"
      className="relative overflow-x-clip pt-10 pb-8 [--panel-h:calc(100svh-88px-16px)] [--panel-r:28px] [--panel-top:88px] lg:pt-[calc(34*var(--u))] lg:pb-[calc(60*var(--u))] lg:[--panel-h:calc(100svh-142*var(--u))] lg:[--panel-r:calc(48*var(--u))] lg:[--panel-top:calc(118*var(--u))]"
    >
      {webgl && (
        <Three defer={root}>
          <Suspense fallback={null}>
            <BrandWorlds anchor={panel} progress={progress} worlds={BRANDS} onReady={onReady} />
          </Suspense>
        </Three>
      )}

      {/* Ghost word 130 / 67 at y 842, label Arial 17, tracking 0.75em at y 916 */}
      <div className="brl-head relative flex flex-col items-center">
        <p
          aria-hidden
          className="brl-ghost pointer-events-none font-jakarta text-[13vw] leading-[1] font-bold tracking-[0.08em] whitespace-nowrap text-ghost select-none lg:text-[calc(130*var(--u))] lg:leading-[calc(67*var(--u))]"
        >
          OUR BRANDS
        </p>
        <h2
          id="our-brands-title"
          className="brl-eyebrow relative pl-[0.75em] font-body text-eyebrow text-black max-lg:-mt-2 max-lg:text-[14px] lg:mt-[calc(7*var(--u))] lg:text-[calc(17*var(--u))]"
        >
          OUR BRANDS
        </h2>
      </div>

      {/* + HOLD, so the last brand rests as long as the others */}
      <div
        ref={track}
        className="relative h-(--track-h) motion-reduce:h-auto"
        style={{ "--track-h": `${(BRANDS.length + HOLD) * 100}svh` } as React.CSSProperties}
      >
        {BRANDS.map((b, i) => (
          <span key={b.id} id={b.id} aria-hidden className="absolute left-0 h-px w-px" style={{ top: `${i * 100}svh` }} />
        ))}

        <div className="sticky top-0 h-svh pt-(--panel-top) motion-reduce:static motion-reduce:h-auto">
          <div
            ref={panel}
            className="group/panel relative mx-auto h-(--panel-h) w-[calc(100%-2*var(--gutter))] rounded-(--panel-r) motion-reduce:h-auto lg:w-[calc(1416*var(--u))]"
          >
            {BRANDS.map((b, i) => (
              <World key={b.id} brand={b} index={i} drawn={webgl && ready} />
            ))}

            {/* Brand index: numbers on phones, names on desktop */}
            <nav
              aria-label="Our brands"
              className={`absolute inset-x-6 bottom-3 transition-colors duration-200 motion-reduce:hidden lg:inset-x-[calc(72*var(--u))] lg:bottom-[calc(22*var(--u))] ${
                BRANDS[tone].light ? "text-navy" : "text-white"
              }`}
            >
              <ol className="flex gap-2 lg:gap-[calc(18*var(--u))]">
                {BRANDS.map((b, i) => (
                  <li key={b.id} className="flex-1">
                    <a
                      href={`#${b.id}`}
                      aria-label={b.name}
                      aria-current={i === active ? "true" : undefined}
                      className={`block py-2 text-[12px] transition-opacity duration-300 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current lg:text-[max(12px,calc(14*var(--u)))] ${
                        i === active ? "opacity-100" : "opacity-65"
                      }`}
                    >
                      <span aria-hidden className="mb-2 block h-0.5 overflow-hidden rounded-full bg-current/30">
                        <span className={`brw-fill block h-full origin-left bg-current ${i > 0 ? "[transform:scaleX(0)]" : ""}`} />
                      </span>
                      <span className="lg:hidden">{pad(i + 1)}</span>
                      <span className="hidden truncate lg:block">{b.name.split(" – ")[0]}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </div>
      </div>
    </section>
  );
}
