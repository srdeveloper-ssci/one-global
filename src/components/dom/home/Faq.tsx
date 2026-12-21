"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { Flip, gsap, useGSAP } from "@/lib/gsap";
import { inter } from "@/lib/fonts";
import { MaskedWords } from "@/components/ui/MaskedWords";

/*
 * Home FAQ — Figma frame "OneGH", y 4501 → 5101 (desktop coords below are Figma y − 4501).
 * The card list is in normal flow (padding = Figma offsets), so the section grows when a
 * longer answer opens instead of clipping.
 * Layout redesigned (not Figma): a bento grid of the 5 question tiles in 3 columns (Figma x 185,
 * 1146 wide, y 4672). The open tile spans two columns and shows its answer; the others are packed
 * round it, and one is always open on desktop. Tiles are frosted white so the ribbon weaving
 * behind them shows through. Mobile: a one-column accordion.
 *
 * Deviations from Figma (see /style-guide audit):
 * - Template colours (#1b1139 / #363049 / #35332f / green icon) → navy / body-muted / sky.
 * - Title "Frequently Ask Questions" → "Frequently Asked Questions"; Gilroy ExtraBold → Plus Jakarta Sans 800.
 * - Answer 1 typos fixed ("luxurycafé", "VRand", "fooddestination").
 * - Figma only writes answer 1. Answers 2–5 are PLACEHOLDERS written from facts elsewhere in
 *   the Figma, and question 5 replaces the template's "How long until we deliver your first blog post?".
 */

const FAQS = [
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

const DESKTOP = "(min-width: 1024px)";

function Tile({ index, open, onToggle }: { index: number; open: boolean; onToggle: () => void }) {
  const id = useId();
  const { q, a } = FAQS[index];
  const num = String(index + 1).padStart(2, "0");
  return (
    <div
      data-flip-id={`faq-${index}`}
      className={`faq-card flex flex-col rounded-[calc(20*var(--k))] bg-white/85 ring-1 transition-shadow duration-500 lg:min-h-[calc(240*var(--k))] ${open ? "shadow-[0_30px_60px_-30px_rgb(0_26_69/0.35)] ring-electric/20 lg:col-span-2" : "shadow-float ring-navy/6"}`}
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
      {/* Answer: phones animate its height (0fr → 1fr); on desktop the tiles' Flip does that */}
      <div
        id={`${id}-a`}
        role="region"
        aria-labelledby={`${id}-q`}
        className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden" inert={!open}>
          <p
            className={`font-inter leading-[1.6] text-body-muted transition-opacity duration-500 ${open ? "opacity-100 delay-200" : "opacity-0"}`}
            style={{ padding: `0 ${k(32)} ${k(28)}`, fontSize: `max(14px, ${k(16)})` }}
          >
            {a}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Faq() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(0);
  const flipState = useRef<Flip.FlipState | null>(null);

  // Desktop: one tile always stays open (closing it would leave a hole in the grid) and the tiles
  // glide to their new places. Phones: a plain accordion.
  const toggle = (i: number) => {
    const desktop = window.matchMedia(DESKTOP).matches;
    if (desktop && open === i) return;
    const motion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (desktop && motion && root.current) flipState.current = Flip.getState(root.current.querySelectorAll(".faq-card"));
    setOpen(open === i ? null : i);
  };

  useLayoutEffect(() => {
    const st = flipState.current;
    if (!st) return;
    flipState.current = null;
    Flip.from(st, { duration: 0.7, ease: "power3.inOut", nested: true });
  }, [open]);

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

        // Cards rise in column by column, tipping back flat like panes settling
        gsap.from(".faq-card", {
          autoAlpha: 0,
          y: 60,
          rotationX: -18,
          transformPerspective: 900,
          transformOrigin: "50% 0%",
          duration: 1.1,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: enter(".faq-list", "top 85%"),
        });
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
          <MaskedWords words={["Frequently", "Asked", "Questions"].map((word) => ({ word }))} wordClass="faq-word" />
        </h2>

        {/* Bento grid (Figma x 185, 1146 wide, y 4672): the open tile spans two columns and
            grid-flow-dense packs the other four round it, so all six cells stay full. The ribbon
            (RibbonMorph stop 5, anchored on data-morph=faq) weaves behind it. */}
        <div
          data-morph="faq"
          className="faq-list mt-10 flex flex-col gap-[16px] lg:mt-0 lg:ml-[calc(185*var(--u))] lg:grid lg:w-[calc(1146*var(--u))] lg:grid-flow-row-dense lg:grid-cols-3 lg:gap-[calc(24*var(--u))]"
        >
          {FAQS.map((_, i) => (
            <Tile key={i} index={i} open={open === i} onToggle={() => toggle(i)} />
          ))}
        </div>
      </div>
    </section>
  );
}
