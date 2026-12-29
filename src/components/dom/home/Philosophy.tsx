"use client";

import Image from "next/image";
import { Suspense, useCallback, useRef, useState } from "react";
import { gsap, useGSAP, whileOnScreen } from "@/lib/gsap";
import { useHasWebGL } from "@/lib/webgl";
import { Three } from "@/components/canvas/tunnel";
import { ArrowButton } from "@/components/ui/Button";
import { MaskedWords } from "@/components/ui/MaskedWords";
import RibbonBand from "@/components/canvas/RibbonBand";

/*
 * Home "Hospitality & philosophy" — Figma frame "OneGH", y 3524 → 4501 (desktop coords
 * below are Figma y − 3524). Desktop (lg+) places elements at Figma coordinates via --u;
 * mobile stacks them in normal flow and turns the card collage into a swipe strip.
 *
 * - Two marquee bands (Figma y 3530 and 4377) are drawn as twisted 3D ribbons in the shared
 *   canvas (RibbonBand); the CSS band underneath is the anchor + no-WebGL fallback.
 * - The card collage ("Rectangle 111145175"…, "Apple Watch 40mm - 1") fans in along a curved
 *   arc as it scrolls into view, then settles flat into the Figma layout.
 *
 * Copy: Figma's "PHILOSPHY" is corrected to "PHILOSOPHY".
 */

const BAND_TEXT = "HOSPITALITY & PHILOSOPHY";

const HEADING = [
  ...["HOSPITALITY", "IS", "HOW", "YOU", "MAKE"].map((word) => ({ word })),
  { word: "PEOPLE", accent: true },
  { word: "FEEL", accent: true },
];

/** px helper inside the collage: --k = 1 Figma px (desktop) or a fixed scale (mobile strip) */
const k = (n: number) => `calc(${n} * var(--k))`;
const box = (x: number, y: number, w: number, h?: number): React.CSSProperties => ({
  left: k(x),
  top: k(y),
  width: k(w),
  ...(h !== undefined && { height: k(h) }),
});

/* Collage cards, positioned relative to the collage origin (Figma 92, 3859). depth = pointer parallax */
const CARDS = [
  { id: "ribbon", ...{ x: 0, y: 105, w: 200, h: 177 }, depth: 0.6 },
  { id: "haze", ...{ x: 212, y: 21, w: 311, h: 273 }, depth: 0.35 },
  { id: "quote", ...{ x: 212, y: 157, w: 311, h: 180 }, depth: 0.8 },
  { id: "cafe", ...{ x: 541, y: 0, w: 257, h: 372 }, depth: 1 },
  { id: "orchid", ...{ x: 815, y: 64, w: 311, h: 273 }, depth: 0.7 },
  { id: "vision", ...{ x: 1143, y: 117, w: 194, h: 177 }, depth: 0.45 },
] as const;
type CardId = (typeof CARDS)[number]["id"];

/** Arial 18 copy on a white "sticker" (Figma label SVGs, drawn around these exact line breaks) */
function Sticker({
  src,
  at,
  text,
  lines,
  leading,
  italic = true,
}: {
  src: string;
  at: [number, number, number, number];
  text: [number, number, number];
  lines: string[];
  leading: number;
  italic?: boolean;
}) {
  return (
    <>
      <Image aria-hidden src={src} alt="" width={at[2]} height={at[3]} className="absolute max-w-none" style={box(...at)} />
      <p
        className={`absolute text-center font-body text-black ${italic ? "italic" : ""}`}
        style={{ ...box(...text), fontSize: k(18), lineHeight: k(leading) }}
      >
        {lines.map((l, i) => (
          <span key={l}>
            {i > 0 && <br />}
            {l}
          </span>
        ))}
      </p>
    </>
  );
}

function CardContent({ id }: { id: CardId }) {
  switch (id) {
    case "ribbon":
      return (
        <>
          <Image src="/images/philosophy/ribbon.webp" alt="" fill sizes="200px" className="ph-photo object-cover" />
          <Sticker
            src="/images/philosophy/label-ribbon.svg"
            at={[13, 41, 174, 94]}
            text={[18, 45, 167]}
            lines={["Our hospitality", "reflects quality, care,", "and excellence in", "every detail."]}
            leading={21}
            italic={false}
          />
        </>
      );
    case "haze":
      return (
        <>
          <Image src="/images/philosophy/haze.webp" alt="" fill sizes="311px" className="object-cover" />
          <p
            className="absolute text-center font-body text-body-muted"
            style={{ ...box(22, 39, 262), fontSize: k(18), lineHeight: k(26) }}
          >
            At One Global Hospitality, hospitality means treating every guest like a welcome friend
          </p>
        </>
      );
    case "quote":
      return (
        <blockquote
          className="absolute text-center font-body text-body-muted italic"
          style={{ ...box(25, 47, 262), fontSize: k(18), lineHeight: k(26) }}
        >
          “From a casual coffee break to hosting 200 guests for a corporate celebration.”
        </blockquote>
      );
    case "cafe":
      return (
        <>
          <Image
            src="/images/philosophy/cafe.webp"
            alt="Sunlit One Global café with glass pendant lights and sea views"
            fill
            sizes="(min-width: 1024px) 17vw, 206px"
            className="ph-photo object-cover"
          />
          {/* white disc + globe icon (Figma "Ellipse 22008" 58 × 59, "serving 1" 30 × 30) */}
          <span aria-hidden className="absolute rounded-full bg-white" style={box(189, 12, 58, 59)}>
            <Image
              src="/images/philosophy/globe.png"
              alt=""
              width={30}
              height={30}
              className="ph-globe absolute"
              style={box(14, 14, 30, 30)}
            />
          </span>
          <Sticker
            src="/images/philosophy/label-cafe.svg"
            at={[15, 287, 228, 55]}
            text={[26, 293, 205]}
            lines={["At the heart of everything", "we do is one belief."]}
            leading={22}
          />
        </>
      );
    case "orchid":
      return (
        <>
          <Image
            src="/images/philosophy/orchid.webp"
            alt="Bright dining room set with white orchids and fine china"
            fill
            sizes="(min-width: 1024px) 21vw, 249px"
            className="ph-photo object-cover"
          />
          {/* "Warmth first" pill — Poppins ExtraLight 15 / 21 */}
          <span
            className="absolute flex items-center justify-center rounded-full bg-white font-sans font-extralight text-black"
            style={{ ...box(181, 15, 108, 34), fontSize: k(15), lineHeight: k(21) }}
          >
            Warmth first
          </span>
          <Sticker
            src="/images/philosophy/label-orchid.svg"
            at={[11, 143, 289, 94]}
            text={[17, 146, 277]}
            lines={["Creating beautiful spaces, serving", "quality food, maintaining fair", "games, and delivering thoughtful", "hospitality"]}
            leading={21}
          />
        </>
      );
    case "vision":
      return (
        <>
          {/* grid paper + wildflower mound (Figma layers composited into one image) */}
          <Image src="/images/philosophy/vision.webp" alt="" fill sizes="194px" className="object-cover" />
          <span
            className="absolute flex items-center justify-center rounded-full bg-sky font-sans text-white"
            style={{ ...box(64.5, 15.5, 69, 21), fontSize: k(10), lineHeight: k(15) }}
          >
            New Vision
          </span>
          <p
            className="absolute text-center font-sans font-extralight text-black"
            style={{ ...box(20.5, 45.5, 152), fontSize: k(12), lineHeight: k(15) }}
          >
            Committed to making every experience exceptional.
          </p>
        </>
      );
  }
}

/* Card surfaces (Figma: all radius 30; quote card #a6dfff; vision card #88bbc7 + 0.5 #ccc border) */
const SURFACE: Record<CardId, string> = {
  ribbon: "",
  haze: "",
  quote: "bg-[#a6dfff]",
  cafe: "",
  orchid: "",
  vision: "border-[0.5px] border-[#ccc] bg-[#88bbc7]",
};

/** CSS marquee band: anchor for the WebGL ribbon, and the fallback when WebGL is missing */
function Band({
  anchor,
  hidden,
  reverse,
  className,
}: {
  anchor: React.RefObject<HTMLDivElement | null>;
  hidden: boolean;
  reverse?: boolean;
  className: string;
}) {
  const items = Array.from({ length: 6 });
  return (
    <div
      ref={anchor}
      className={`relative left-[-7vw] h-[44px] w-[114vw] overflow-hidden lg:absolute lg:left-[-7%] lg:h-[calc(62.2*var(--u))] lg:w-[114%] ${className}`}
    >
      <div
        className={`bg-gradient-band flex h-full items-center transition-opacity duration-500 ${hidden ? "opacity-0" : ""}`}
      >
        <div
          className={`flex w-max animate-marquee ${reverse ? "[animation-direction:reverse]" : ""} ${hidden ? "[animation-play-state:paused]" : ""}`}
        >
          {[0, 1].map((copy) =>
            items.map((_, i) => (
              <span
                key={`${copy}-${i}`}
                aria-hidden={copy > 0 || i > 0}
                className="flex shrink-0 items-center font-display text-band whitespace-nowrap text-white"
              >
                <span data-band-text={copy === 0 && i === 0 ? "" : undefined}>{BAND_TEXT}</span>
                <span className="mx-[0.6em] inline-block size-[0.34em] rounded-full bg-white" />
              </span>
            )),
          )}
        </div>
      </div>
    </div>
  );
}

export default function Philosophy() {
  const root = useRef<HTMLElement>(null);
  const bandTop = useRef<HTMLDivElement>(null);
  const bandBottom = useRef<HTMLDivElement>(null);
  const webgl = useHasWebGL();
  const [topReady, setTopReady] = useState(false);
  const [bottomReady, setBottomReady] = useState(false);
  const onTopReady = useCallback(() => setTopReady(true), []);
  const onBottomReady = useCallback(() => setBottomReady(true), []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const enter = (trigger: string, start = "top 85%") => ({ trigger, start, once: true });

        // Ghost words drift opposite ways with scroll
        gsap.from(".ph-ghost", { autoAlpha: 0, duration: 1.6, ease: "power2.out", scrollTrigger: enter(".ph-ghost", "top 92%") });
        gsap.fromTo(
          ".ph-ghost",
          { xPercent: -5 },
          { xPercent: 6, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } },
        );
        gsap.fromTo(
          ".ph-ghost-b",
          { xPercent: 6 },
          { xPercent: -6, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } },
        );

        gsap.from(".ph-word", {
          yPercent: 110,
          duration: 1.1,
          stagger: 0.06,
          ease: "power4.out",
          scrollTrigger: enter(".ph-title"),
        });

        // Curved-arc gallery: cards start on the inside of a cylinder (turned toward the
        // centre, pushed back by their distance from it) and flatten out with scroll
        const cards = gsap.utils.toArray<HTMLElement>(".ph-card");
        cards.forEach((card) => {
          const dx = Number(card.dataset.arc); // −1 (left end) … 1 (right end)
          gsap.fromTo(
            card,
            { rotationY: dx * -42, z: -120 - Math.abs(dx) * 260, x: dx * -60, y: 80, autoAlpha: 0 },
            {
              rotationY: 0,
              z: 0,
              x: 0,
              y: 0,
              autoAlpha: 1,
              ease: "power2.out",
              scrollTrigger: { trigger: ".ph-stage", start: "top 95%", end: "top 45%", scrub: 1 },
            },
          );
        });

        // Slow idle float, out of phase
        gsap.utils.toArray<HTMLElement>(".ph-float").forEach((el, i) => {
          gsap.to(el, { y: -8, duration: 2.8 + i * 0.35, delay: i * 0.4, repeat: -1, scrollTrigger: whileOnScreen(root.current), yoyo: true, ease: "sine.inOut" });
        });
        gsap.to(".ph-globe", { rotation: 360, duration: 14, repeat: -1, scrollTrigger: whileOnScreen(root.current), ease: "none" });

        gsap.from(".ph-cta", { autoAlpha: 0, y: 28, duration: 1, ease: "power3.out", scrollTrigger: enter(".ph-cta", "top 92%") });
        gsap.to(".ph-haze", { x: -30, y: 25, rotation: -12, scale: 1.1, duration: 7, repeat: -1, scrollTrigger: whileOnScreen(root.current), yoyo: true, ease: "sine.inOut" });
      });

      // Pointer parallax across the collage (desktop mice only)
      mm.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
        const layers = gsap.utils.toArray<HTMLElement>(".ph-par").map((el) => ({
          d: Number(el.dataset.depth),
          x: gsap.quickTo(el, "x", { duration: 0.8, ease: "power3.out" }),
          y: gsap.quickTo(el, "y", { duration: 0.8, ease: "power3.out" }),
        }));
        const section = root.current!;
        const onMove = (e: PointerEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          layers.forEach((l) => {
            l.x(nx * -26 * l.d);
            l.y(ny * -18 * l.d);
          });
        };
        section.addEventListener("pointermove", onMove);
        return () => section.removeEventListener("pointermove", onMove);
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="philosophy"
      aria-labelledby="philosophy-title"
      className="relative overflow-hidden pt-4 pb-6 lg:h-[calc(977*var(--u))] lg:p-0"
    >
      {/* Soft blue haze (Figma "Photoroom 5": 267 × 258 at 1299, 3859; 32% opacity) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20">
        <Image
          src="/images/about/haze-blob.png"
          alt=""
          width={327}
          height={315}
          className="ph-haze absolute top-[40%] -right-[18%] w-[60vw] max-w-[267px] opacity-[0.32] lg:top-[calc(335*var(--u))] lg:right-auto lg:left-[calc(1299*var(--u))] lg:h-[calc(258*var(--u))] lg:w-[calc(267*var(--u))] lg:max-w-none"
        />
      </div>

      {/* WebGL ribbons for both bands (own Suspense, like every 3D piece in the shared canvas) */}
      {webgl && (
        <Three defer={root}>
          <Suspense fallback={null}>
            <RibbonBand anchor={bandTop} text={BAND_TEXT} onReady={onTopReady} />
            <RibbonBand anchor={bandBottom} text={BAND_TEXT} dir={-1} phase={2.1} onReady={onBottomReady} />
          </Suspense>
        </Three>
      )}

      {/* Top band (Figma y 3530) */}
      <Band anchor={bandTop} hidden={webgl && topReady} className="lg:top-[calc(5.5*var(--u))]" />

      {/* Design-frame container: 1512 Figma px wide on desktop */}
      <div className="relative mx-auto flex w-full flex-col px-(--gutter) lg:block lg:h-full lg:w-[calc(1512*var(--u))] lg:px-0">
        {/* Ghost word "HOSPITALITY" — Plus Jakarta Sans 700, 130 / 67 */}
        <p
          aria-hidden
          className="ph-ghost pointer-events-none absolute top-6 left-0 font-jakarta text-ghost-word font-bold whitespace-nowrap text-ghost select-none lg:top-[calc(110*var(--u))] lg:left-[calc(40*var(--u))] lg:leading-[calc(67*var(--u))]"
        >
          HOSPITALITY
        </p>

        {/* Title — Audiowide 40, centred, "PEOPLE FEEL" in the sky gradient */}
        <h2
          id="philosophy-title"
          className="ph-title relative mt-16 text-center font-display text-h3 leading-[1.3] text-navy lg:absolute lg:top-[calc(169*var(--u))] lg:left-[calc(374*var(--u))] lg:mt-0 lg:w-[calc(764*var(--u))]"
        >
          <MaskedWords words={HEADING} wordClass="ph-word" accentClass="text-gradient-sky" />
        </h2>

        {/* Card collage (Figma x 92 → 1429, y 3859 → 4231). Mobile: horizontal swipe strip at 0.8 scale. */}
        <div className="-mx-(--gutter) mt-4 overflow-x-auto px-(--gutter) py-6 [scrollbar-width:none] [--k:0.8px] lg:absolute lg:top-[calc(335*var(--u))] lg:left-[calc(92*var(--u))] lg:m-0 lg:overflow-visible lg:p-0 lg:[--k:var(--u)]">
          <ul
            className="ph-stage relative [perspective:1400px]"
            style={{ width: k(1337), height: k(372) }}
            aria-label="What hospitality means to us"
          >
            {CARDS.map((c) => (
              <li
                key={c.id}
                data-arc={((c.x + c.w / 2) / 1337) * 2 - 1}
                className="ph-card absolute"
                style={box(c.x, c.y, c.w, c.h)}
              >
                <div className="ph-par h-full" data-depth={c.depth}>
                  <div className="ph-float h-full">
                    <article
                      className={`group relative h-full overflow-hidden rounded-[calc(30*var(--k))] [&_.ph-photo]:transition-transform [&_.ph-photo]:duration-700 [&_.ph-photo]:ease-out hover:[&_.ph-photo]:scale-[1.06] ${SURFACE[c.id]}`}
                    >
                      <CardContent id={c.id} />
                    </article>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Ghost word "PROPOSAL" (Figma text " PROPOSAL" at 812 — the glyphs start at ~852; runs off the frame) */}
        <p
          aria-hidden
          className="ph-ghost-b pointer-events-none absolute top-[calc(707*var(--u))] left-[calc(852*var(--u))] hidden font-jakarta text-ghost-word leading-[calc(67*var(--u))] font-bold whitespace-nowrap text-ghost select-none lg:block"
        >
          PROPOSAL
        </p>

        {/* Know More (Figma 177 × 45 at 629, 4268) */}
        <div className="ph-cta flex justify-center lg:absolute lg:top-[calc(744*var(--u))] lg:left-[calc(629*var(--u))] lg:block">
          <ArrowButton href="/about" size="design" disc="drop">
            Know More
          </ArrowButton>
        </div>
      </div>

      {/* Bottom band (Figma y 4377) */}
      <Band anchor={bandBottom} hidden={webgl && bottomReady} reverse className="mt-12 lg:mt-0 lg:top-[calc(852.5*var(--u))]" />
    </section>
  );
}
