"use client";

import { Suspense, useId, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { inter } from "@/lib/fonts";
import { useHasWebGL } from "@/lib/webgl";
import { Three } from "@/components/canvas/tunnel";
import { MaskedWords } from "@/components/ui/MaskedWords";
import FloatingGlass, { type GlassPiece } from "@/components/canvas/FloatingGlass";

/*
 * Home FAQ — Figma frame "OneGH", y 4501 → 5101 (desktop coords below are Figma y − 4501).
 * The card list is in normal flow (padding = Figma offsets), so the section grows when a
 * longer answer opens instead of clipping.
 * Two columns of accordion cards (558 wide, 30 gap, Figma x 185 / 773, y 4672); one card
 * open at a time. Mobile: one column.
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

/* Figma columns: left = cards 1 + 4, right = cards 2, 3, 5 */
const COLUMNS = [
  [0, 3],
  [1, 2, 4],
];

/* Floating glass, Figma px in the 1512 frame / 600 section height */
const GLASS: GlassPiece[] = [
  { shape: "torus", x: 96, y: 150, size: 92, depth: 60 },
  { shape: "gem", x: 1420, y: 300, size: 74, depth: 110 },
  { shape: "capsule", x: 1090, y: 70, size: 54, depth: 40, desktopOnly: true },
];

const k = (n: number) => `calc(${n} * var(--k))`;

function Card({ index, open, onToggle }: { index: number; open: boolean; onToggle: () => void }) {
  const id = useId();
  const { q, a } = FAQS[index];
  return (
    <div className="faq-card">
      <div
        className={`rounded-[calc(4.9*var(--k))] bg-white shadow-float transition-[translate,box-shadow] duration-500 ease-out hover:-translate-y-1 ${open ? "shadow-[0_24.5px_40px_-14px_rgb(0_161_254/0.22)]" : ""}`}
      >
        <h3>
          <button
            type="button"
            id={`${id}-q`}
            aria-expanded={open}
            aria-controls={`${id}-a`}
            onClick={onToggle}
            className="group flex w-full items-center text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-electric"
            style={{ minHeight: k(100), padding: `${k(26)} ${k(28)} ${k(26)} ${k(37)}` }}
          >
            {/* + / − (Figma 18 × 18, 3px bars; open = 22px bar) */}
            <span aria-hidden className="relative shrink-0" style={{ width: k(22), height: k(18) }}>
              <span
                className={`absolute top-1/2 left-1/2 h-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500 ${open ? "bg-sky" : "bg-navy/80"}`}
                style={{ width: open ? k(22) : k(18) }}
              />
              <span
                className={`absolute top-1/2 left-1/2 w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-navy/80 transition-transform duration-500 ${open ? "scale-y-0 rotate-90" : "group-hover:rotate-90"}`}
                style={{ height: k(18) }}
              />
            </span>
            {/* Question — Inter SemiBold 18 / 1.3 */}
            <span
              className="font-inter leading-[1.3] font-semibold text-navy/90"
              style={{ marginLeft: k(33), fontSize: `max(16px, ${k(18)})` }}
            >
              {q}
            </span>
          </button>
        </h3>
        {/* Answer — Inter 12 / 1.507; height animates via the 0fr → 1fr grid trick */}
        <div
          id={`${id}-a`}
          role="region"
          aria-labelledby={`${id}-q`}
          className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
        >
          <div className="overflow-hidden" inert={!open}>
            <p
              className={`font-inter leading-[1.507] tracking-[0.1px] text-body-muted transition-opacity duration-500 ${open ? "opacity-100 delay-150" : "opacity-0"}`}
              style={{ padding: `0 ${k(19)} ${k(27)} ${k(92)}`, fontSize: `max(13px, ${k(12)})` }}
            >
              {a}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Faq() {
  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const webgl = useHasWebGL();
  const [open, setOpen] = useState<number | null>(0);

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
      {webgl && (
        <Three>
          <Suspense fallback={null}>
            <FloatingGlass anchor={frame} pieces={GLASS} frameH={600} />
          </Suspense>
        </Three>
      )}

      {/* Design-frame container: 1512 Figma px wide on desktop */}
      <div
        ref={frame}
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

        {/* Cards (Figma 185 / 773, y 4672) */}
        <div className="faq-list mt-10 flex flex-col gap-[16px] lg:mt-0 lg:ml-[calc(185*var(--u))] lg:grid lg:w-[calc(1146*var(--u))] lg:grid-cols-2 lg:items-start lg:gap-[calc(30*var(--u))]">
          {COLUMNS.map((col) => (
            <div key={col.join()} className="flex flex-col gap-[16px] lg:gap-[calc(30*var(--u))]">
              {col.map((i) => (
                <Card key={i} index={i} open={open === i} onToggle={() => setOpen(open === i ? null : i)} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
