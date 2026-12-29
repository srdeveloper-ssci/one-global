"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { inter } from "@/lib/fonts";
import { useDesktopLayout, useHasWebGL } from "@/lib/webgl";
import { Three } from "@/components/canvas/tunnel";
import RibbonMorph from "@/components/canvas/RibbonMorph";
import { MaskedWords } from "@/components/ui/MaskedWords";

/*
 * Home FAQ — Figma frame "OneGH", y 4501 → 5101 (desktop coords below are Figma y − 4501).
 * The card list is in normal flow (padding = Figma offsets), so the section grows when a
 * longer answer opens instead of clipping.
 * Layout redesigned (not Figma): a bento grid of the 5 question tiles in 3 columns (Figma x 185,
 * 1146 wide, y 4672). The open tile spans two columns and shows its answer; the others are packed
 * round it, and one is always open on desktop. Tiles are frosted white so the ribbon weaving
 * behind them shows through. Changing tile: only the tiles whose place or size changes dissolve,
 * the grid re-packs while they are out, and they scale in one by one at their new places (nothing slides
 * across or stretches). Mobile: a one-column accordion.
 *
 * Deviations from Figma (see /style-guide audit):
 * - Template colours (#1b1139 / #363049 / #35332f / green icon) → navy / body-muted / sky.
 * - Title "Frequently Ask Questions" → "Frequently Asked Questions"; Gilroy ExtraBold → Plus Jakarta Sans 800.
 * - Answer 1 typos fixed ("luxurycafé", "VRand", "fooddestination").
 * - Figma only writes answer 1. Answers 2–5 are PLACEHOLDERS written from facts elsewhere in
 *   the Figma, and question 5 replaces the template's "How long until we deliver your first blog post?".
 */

export type FaqItem = { q: string; a: React.ReactNode };

const FAQS: FaqItem[] = [
  {
    q: "What is One Global Hospitality?",
    a: "One Global Hospitality is a hospitality company based in Noida, Delhi NCR. It currently owns and operates The Luxe Café (luxury café), Game Luxe (luxury gaming lounge with bowling, VR and bar) and Game Junction (affordable arcade and food destination), and is building more dining and entertainment destinations across North India.",
  },
  {
    // PLACEHOLDER answer
    q: "Where can I host a birthday or corporate party in Delhi NCR?",
    a: "All three of our venues host celebrations. Game Luxe suits corporate events and grown-up birthdays with bowling, VR and a bar; Game Junction is made for kids' parties; The Luxe Café is ideal for smaller gatherings. We host everything from a casual coffee break to 200 guests for a corporate celebration.",
  },
  {
    // PLACEHOLDER answer
    q: "Is there an affordable gaming zone for families near me?",
    a: "Game Junction is our affordable arcade and food destination in Noida: simulators, skill games, redemption games with prizes and VR, priced to keep a family day out easy on the pocket.",
  },
  {
    // PLACEHOLDER answer
    q: "Which is the best place in Noida for games, food and drinks together?",
    a: "Game Luxe brings bowling, VR, arcade games, a bar and great food together under one roof. For a calmer pace, pair a game at Game Junction with coffee at The Luxe Café.",
  },
  {
    // PLACEHOLDER question + answer (Figma: template "How long until we deliver your first blog post?")
    q: "How do I book a venue or plan an event?",
    a: "Get in touch with One Global Hospitality for bookings, corporate events, partnerships, franchise enquiries and careers. Our team in Noida will help you choose the right venue and plan the day.",
  },
];

const k = (n: number) => `calc(${n} * var(--k))`;

// One constant element: a new one per render would remount the ribbon (it would redraw on every click)
const RIBBON = <RibbonMorph only="faq" />;

const DESKTOP = "(min-width: 1024px)";

/** Columns the open tile spans on desktop, so that the grid's 6 cells stay full: 5 tiles → 2, 4 → 3 (a whole row). */
const spanOf = (count: number) => (count === 4 ? 3 : 2);

/** Desktop grid cells per tile ("first cell:span") with `open` spread out: mirrors grid-flow-dense. */
function layoutOf(open: number | null, count: number): string[] {
  const COLS = 3;
  const used = new Set<number>();
  return Array.from({ length: count }, (_, i) => {
    const span = i === open ? spanOf(count) : 1;
    const fits = (c: number) => (c % COLS) + span <= COLS && Array.from({ length: span }, (_, n) => c + n).every((n) => !used.has(n));
    let c = 0;
    while (!fits(c)) c++;
    for (let n = 0; n < span; n++) used.add(c + n);
    return `${c}:${span}`;
  });
}

/** Tiles that sit somewhere else, or are another size, once `to` is open instead of `from`. */
function movedTiles(from: number | null, to: number | null, count: number): number[] {
  const a = layoutOf(from, count);
  const b = layoutOf(to, count);
  return a.flatMap((cell, i) => (cell === b[i] ? [] : [i]));
}

function Tile({ item, index, wide, open, onToggle }: { item: FaqItem; index: number; wide: boolean; open: boolean; onToggle: () => void }) {
  const id = useId();
  const { q, a } = item;
  const num = String(index + 1).padStart(2, "0");
  return (
    <div
      className={`faq-card flex flex-col rounded-[calc(20*var(--k))] bg-white/85 ring-1 transition-shadow duration-500 lg:min-h-[calc(240*var(--k))] ${open ? `shadow-[0_30px_60px_-30px_rgb(0_26_69/0.35)] ring-electric/20 ${wide ? "lg:col-span-3" : "lg:col-span-2"}` : "shadow-float ring-navy/6"}`}
    >
      <h3 className={open ? "" : "lg:flex lg:flex-1"}>
        <button
          type="button"
          id={`${id}-q`}
          aria-expanded={open}
          aria-controls={`${id}-a`}
          onClick={onToggle}
          className={`group flex w-full flex-col gap-[calc(10*var(--k))] text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-electric ${open ? "" : "lg:justify-between"}`}
          style={{ padding: open ? `${k(28)} ${k(32)} ${k(12)}` : k(28) }}
        >
          <span className={`font-inter font-semibold ${open ? "text-electric" : "text-body-muted"}`} style={{ fontSize: `max(13px, ${k(14)})` }}>
            {num}
          </span>
          <span
            className={
              open
                ? "font-jakarta leading-[1.3] font-extrabold text-navy"
                : "font-inter leading-[1.35] font-semibold text-navy/90 transition-colors group-hover:text-electric"
            }
            style={{ fontSize: open ? `max(19px, ${k(26)})` : `max(16px, ${k(21)})` }}
          >
            {q}
          </span>
        </button>
      </h3>
      {/* Answer: phones animate its height (0fr → 1fr); on desktop the whole tile fades in. The text rises in just after */}
      <div
        id={`${id}-a`}
        role="region"
        aria-labelledby={`${id}-q`}
        className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden" inert={!open}>
          <p
            className={`font-inter leading-[1.6] text-body-muted ${wide ? "lg:max-w-[calc(860*var(--k))]" : ""} transition-[opacity,translate] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${open ? "translate-y-0 opacity-100 delay-150" : "translate-y-3 opacity-0"}`}
            style={{ padding: `0 ${k(32)} ${k(28)}`, fontSize: `max(14px, ${k(16)})` }}
          >
            {a}
          </p>
        </div>
      </div>
    </div>
  );
}

type Props = {
  /** Draw the FAQ ribbon here (desktop layout only). Home leaves it off: on desktop its travelling ribbon passes through. */
  ribbon?: boolean;
  /** 4 or 5 questions (what fills the desktop grid). Default: the site-wide five. */
  items?: FaqItem[];
  title?: string;
};

export default function Faq({ ribbon = false, items = FAQS, title = "Frequently Asked Questions" }: Props) {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(0);
  const webgl = useHasWebGL();
  const desktop = useDesktopLayout(); // no ribbon behind the FAQ in the phone layout
  const want = useRef<number | null>(0); // the tile asked for last (it opens once the others are out)
  const leaving = useRef<gsap.core.Tween | null>(null);
  const entering = useRef<number[]>([]);

  // Desktop: one tile always stays open (closing it would leave a hole in the grid) and the tiles
  // that change place dissolve, re-pack, and settle in. Phones: a plain accordion.
  const toggle = (i: number) => {
    const desktop = window.matchMedia(DESKTOP).matches;
    const motion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!desktop) {
      want.current = open === i ? null : i;
      setOpen(want.current);
      return;
    }
    if (want.current === i) return;
    want.current = i;
    leaving.current?.kill();
    if (!motion) {
      setOpen(i);
      return;
    }
    const cards = gsap.utils.toArray<HTMLElement>(".faq-card", root.current);
    const moved = movedTiles(open, i, items.length);
    // changed their mind mid-way: bring back tiles that no longer have to move
    gsap.to(cards.filter((_, n) => !moved.includes(n)), { opacity: 1, scale: 1, y: 0, duration: 0.3, overwrite: "auto" });
    if (!moved.length) return; // back to the tile that is still open
    entering.current = [...new Set([i, ...moved])]; // the opened tile leads
    leaving.current = gsap.to(moved.map((n) => cards[n]), {
      opacity: 0,
      scale: 0.98,
      duration: 0.2,
      ease: "power2.in",
      overwrite: "auto",
      onComplete: () => setOpen(i),
    });
  };

  useLayoutEffect(() => {
    const order = entering.current;
    if (!order.length) return;
    entering.current = [];
    const cards = gsap.utils.toArray<HTMLElement>(".faq-card", root.current);
    gsap.fromTo(
      order.map((n) => cards[n]),
      { autoAlpha: 0, scale: 0.8, y: 0 },
      { autoAlpha: 1, scale: 1, duration: 0.5, stagger: 0.09, ease: "back.out(1.3)", overwrite: "auto", clearProps: "transform" },
    );
  }, [open]);
  useEffect(() => () => void leaving.current?.kill(), []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const enter = (trigger: string, start = "top 85%") => ({ trigger, start, once: true });

        gsap.from(".faq-ghost", { autoAlpha: 0, yPercent: 30, duration: 1.6, ease: "power2.out", scrollTrigger: enter(".faq-ghost", "top 92%") });
        gsap.fromTo(
          ".faq-ghost",
          { xPercent: -8 },
          { xPercent: 8, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } },
        );
        gsap.from(".faq-word", { yPercent: 110, duration: 1.1, stagger: 0.07, ease: "power4.out", scrollTrigger: enter(".faq-title") });

        // Cards scale up one by one, in reading order
        gsap.fromTo(
          ".faq-card",
          { autoAlpha: 0, scale: 0.6 },
          {
            autoAlpha: 1,
            scale: 1,
            duration: 0.7,
            stagger: 0.18,
            ease: "back.out(1.4)",
            clearProps: "transform",
            scrollTrigger: enter(".faq-list", "top 75%"),
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="faq"
      aria-labelledby="faq-title"
      className={`${inter.variable} relative overflow-hidden py-20 [--k:1px] lg:p-0 lg:[--k:var(--u)]`}
    >
      {ribbon && webgl && desktop && (
        <Three defer={root}>{RIBBON}</Three>
      )}

      {/* Design-frame container: 1512 Figma px wide on desktop */}
      <div
        className="relative mx-auto flex w-full flex-col px-(--gutter) lg:block lg:w-[calc(1512*var(--u))] lg:px-0 lg:pt-[calc(171*var(--u))] lg:pb-[calc(69*var(--u))]"
      >
        {/* Ghost word "FAQ" — Plus Jakarta Sans 700, 130 / 67 */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-4 flex justify-center lg:top-0 lg:left-[calc(606*var(--u))] lg:block">
          <p className="faq-ghost font-jakarta text-ghost-word font-bold whitespace-nowrap text-ghost select-none lg:leading-[calc(67*var(--u))]">
            FAQ
          </p>
        </div>

        {/* Title — centred at Figma (757, 4582) */}
        <h2
          id="faq-title"
          className="faq-title relative mt-6 text-center font-jakarta text-h3 leading-[1.5] font-extrabold text-navy lg:absolute lg:top-[calc(51*var(--u))] lg:left-0 lg:mt-0 lg:w-full"
        >
          <MaskedWords words={title.split(" ").map((word) => ({ word }))} wordClass="faq-word" />
        </h2>

        {/* Bento grid (Figma x 185, 1146 wide, y 4672): the open tile spans two columns and
            grid-flow-dense packs the other four round it, so all six cells stay full. The ribbon
            (RibbonMorph, anchored on data-morph=faq) weaves behind it. */}
        <div
          data-morph="faq"
          className="faq-list mt-10 flex flex-col gap-[16px] lg:mt-0 lg:ml-[calc(185*var(--u))] lg:grid lg:w-[calc(1146*var(--u))] lg:grid-flow-row-dense lg:grid-cols-3 lg:gap-[calc(24*var(--u))]"
        >
          {items.map((item, i) => (
            <Tile key={i} item={item} index={i} wide={spanOf(items.length) === 3} open={open === i} onToggle={() => toggle(i)} />
          ))}
        </div>
      </div>
    </section>
  );
}
