"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, whileOnScreen } from "@/lib/gsap";
import { ArrowButton } from "@/components/ui/Button";
import { GlassBadge } from "@/components/ui/GlassBadge";
import { MaskedWords } from "@/components/ui/MaskedWords";

/*
 * Home "Our brands" — Figma frame "OneGH", y 1950 → 2790 (desktop coords below
 * are Figma y − 1950). Desktop (lg+) places elements at Figma coordinates via --u;
 * mobile stacks them in normal flow.
 *
 * Cards: inside a card, sizes use --k (1px on mobile, one Figma px on desktop), so the
 * same Figma numbers drive both. Motion: cards scale up one by one (as the FAQ's), then float;
 * each drifts at its own scroll depth and tilts toward the pointer with a glare.
 */

const HEADING: { word: string; accent?: boolean }[] = [
  { word: "EVERY" },
  { word: "BRANDS.", accent: true },
  ...["THE", "SAME", "STANDARD", "OF", "HOSPITALITY"].map((word) => ({ word })),
];

const BRANDS = [
  {
    // Figma frame "1" 2551:2006 at (252, 2208)
    name: "The Game Junction",
    category: "GAMING & ENTERTAINMENT",
    tagline: "Everyday play, Endless possibilities",
    image: "/images/brands/game-junction.webp",
    pos: "lg:top-[calc(258*var(--u))] lg:left-[calc(252*var(--u))]",
    depth: 40, // scroll parallax, px
    // Figma: radius 25, glow shadow, caption fade blur 13.3
    card: "rounded-[calc(25*var(--k))] shadow-glow",
    fadeBlur: "blur-[calc(13.3*var(--k))]",
    text: { label: 18.5, title: 18.5, tagline: 22.5 },
  },
  {
    // Figma frame "3" 2554:2021 at (565, 2290)
    name: "The Luxe Cafe",
    category: "CAFE & DINING",
    tagline: "Good coffee, Thoughtful moments",
    image: "/images/brands/luxe-cafe.webp",
    pos: "lg:top-[calc(340*var(--u))] lg:left-[calc(565*var(--u))]",
    depth: 70,
    card: "rounded-[calc(28*var(--k))] shadow-[4px_4px_6.4px_0_#d2efff]",
    fadeBlur: "blur-[calc(8.7*var(--k))]",
    text: { label: 20.5, title: 20.5, tagline: 24.5 },
  },
  {
    // Figma frame "4" 2554:2030 at (878, 2365)
    name: "The Game Luxe",
    category: "PREMIUM GAMING",
    tagline: "Elevated play, Exceptional experience",
    image: "/images/brands/game-luxe.webp",
    pos: "lg:top-[calc(415*var(--u))] lg:left-[calc(878*var(--u))]",
    depth: 100,
    card: "rounded-[calc(28*var(--k))] shadow-glow-soft",
    fadeBlur: "blur-[calc(8.7*var(--k))]",
    text: { label: 20.5, title: 20.5, tagline: 24.5 },
  },
];

const k = (n: number) => `calc(${n} * var(--k))`;

export default function Brands() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const enter = (trigger: string | Element, start = "top 82%") => ({ trigger, start, once: true });

        // Ghost "OUR BRANDS": fades up, then slides sideways with scroll
        gsap.from(".brands-ghost", { autoAlpha: 0, duration: 1.6, ease: "power2.out", scrollTrigger: enter(".brands-ghost", "top 90%") });
        gsap.fromTo(
          ".brands-ghost",
          { xPercent: -6 },
          {
            xPercent: 8,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
          },
        );

        // Heading: words rise out of their line masks
        gsap.from(".brands-word", {
          yPercent: 110,
          duration: 1.1,
          stagger: 0.06,
          ease: "power4.out",
          scrollTrigger: enter(".brands-title"),
        });

        // Paragraph + KNOW MORE
        gsap.from(".brands-intro > *", {
          autoAlpha: 0,
          y: 28,
          duration: 1,
          stagger: 0.14,
          ease: "power3.out",
          scrollTrigger: enter(".brands-intro", "top 88%"),
        });

        // Badge spins in (same move as the hero badge)
        gsap.from(".brands-badge", {
          autoAlpha: 0,
          scale: 0.6,
          rotate: -40,
          duration: 1.2,
          ease: "back.out(1.6)",
          scrollTrigger: enter(".brands-badge", "top 85%"),
        });

        // Cards scale up one by one: the same entrance as the FAQ tiles (Faq.tsx)
        const desktop = window.matchMedia("(min-width: 1024px)").matches;
        const cards = gsap.utils.toArray<HTMLElement>(".brand-card");
        const scaleIn = (els: Element[], scrollTrigger?: ScrollTrigger.Vars) =>
          gsap.to(
            els.map((c) => c.querySelector(".brand-enter")),
            { autoAlpha: 1, scale: 1, duration: 0.7, stagger: 0.18, ease: "back.out(1.4)", clearProps: "transform", scrollTrigger },
          );
        gsap.set(".brand-enter", { autoAlpha: 0, scale: 0.6 });
        // Desktop: all from the first card (the <ul> is an empty static box there). Phones: they are
        // stacked, so each plays when it comes into view
        if (desktop) scaleIn(cards, enter(cards[0], "top 75%"));
        else ScrollTrigger.batch(cards, { start: "top 85%", once: true, onEnter: (els) => scaleIn(els) });

        cards.forEach((card) => {
          // Each drifts at its own scroll depth (further right = deeper)…
          // (phones: a third of the depth — the cards stack there, and full depth opened big gaps)
          const d = Number(card.dataset.depth) * (desktop ? 1 : 0.35);
          gsap.fromTo(
            card,
            { y: d },
            {
              y: -d,
              ease: "none",
              scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });

        // …and a slow idle float, out of phase so they never bob together
        gsap.utils.toArray<HTMLElement>(".brand-float").forEach((el, i) => {
          gsap.to(el, { y: -10, duration: 2.6 + i * 0.45, delay: i * 0.5, repeat: -1, scrollTrigger: whileOnScreen(root.current), yoyo: true, ease: "sine.inOut" });
        });

        // Haze blob drifts
        gsap.to(".brands-haze", { x: 40, y: -30, rotation: 14, scale: 1.12, duration: 7, repeat: -1, scrollTrigger: whileOnScreen(root.current), yoyo: true, ease: "sine.inOut" });
      });

      // Pointer tilt + glare per card (desktop mice only)
      mm.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
        const cards = gsap.utils.toArray<HTMLElement>(".brand-tilt");
        const cleanups = cards.map((card) => {
          gsap.set(card, { transformPerspective: 800 });
          const rx = gsap.quickTo(card, "rotationX", { duration: 0.5, ease: "power3.out" });
          const ry = gsap.quickTo(card, "rotationY", { duration: 0.5, ease: "power3.out" });
          const lift = gsap.quickTo(card, "z", { duration: 0.5, ease: "power3.out" });

          const onMove = (e: PointerEvent) => {
            const r = card.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width; // 0 → 1
            const y = (e.clientY - r.top) / r.height;
            ry((x - 0.5) * 16);
            rx(-(y - 0.5) * 12);
            lift(30);
            card.style.setProperty("--gx", `${x * 100}%`);
            card.style.setProperty("--gy", `${y * 100}%`);
          };
          const onLeave = () => {
            rx(0);
            ry(0);
            lift(0);
          };
          card.addEventListener("pointermove", onMove);
          card.addEventListener("pointerleave", onLeave);
          return () => {
            card.removeEventListener("pointermove", onMove);
            card.removeEventListener("pointerleave", onLeave);
          };
        });
        return () => cleanups.forEach((c) => c());
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="brands"
      aria-labelledby="brands-title"
      className="relative overflow-hidden pt-16 pb-12 lg:h-[calc(840*var(--u))] lg:p-0"
    >
      {/* Soft blue haze blob (Figma "Photoroom 4": 203 × 195 at 27, 2501; 32% opacity, blur 6.75) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20">
        <Image
          src="/images/about/haze-blob.png"
          alt=""
          width={327}
          height={315}
          className="brands-haze absolute bottom-[4%] -left-[12%] w-[55vw] max-w-[203px] opacity-[0.32] blur-[7px] lg:top-[calc(551*var(--u))] lg:bottom-auto lg:left-[calc(27*var(--u))] lg:h-[calc(195*var(--u))] lg:w-[calc(203*var(--u))] lg:max-w-none lg:blur-[calc(6.75*var(--u))]"
        />
      </div>

      {/* Design-frame container: 1512 Figma px wide on desktop */}
      <div className="relative mx-auto flex w-full flex-col px-(--gutter) lg:block lg:h-full lg:w-[calc(1512*var(--u))] lg:px-0">
        {/* Ghost word "OUR BRANDS" — Plus Jakarta Sans 700, 130 / 67, faint gradient */}
        <p
          aria-hidden
          className="brands-ghost pointer-events-none absolute top-6 left-0 font-jakarta text-ghost-word font-bold whitespace-nowrap text-ghost select-none lg:top-[calc(34*var(--u))] lg:leading-[calc(67*var(--u))]"
        >
          OUR BRANDS
        </p>

        {/* Title — Audiowide 50, navy with "BRANDS." in the accent gradient */}
        <h2
          id="brands-title"
          className="brands-title relative mt-10 font-display text-h2 leading-[1.24] text-navy lg:absolute lg:top-[calc(69*var(--u))] lg:left-[calc(123*var(--u))] lg:mt-0 lg:w-[calc(1123*var(--u))]"
        >
          <MaskedWords words={HEADING} wordClass="brands-word" />
        </h2>

        {/* Paragraph (Arial 18 / 26, #466999) + KNOW MORE */}
        <div className="brands-intro mt-6 lg:static lg:mt-0">
          <p className="max-w-[530px] font-body text-copy leading-[26px] text-body-muted lg:absolute lg:top-[calc(170*var(--u))] lg:left-[calc(817*var(--u))] lg:w-[calc(530*var(--u))] lg:max-w-none lg:text-[calc(18*var(--u))] lg:leading-[calc(26*var(--u))]">
            Each One Global Hospitality brand serves a different mood and budget, but all three share the same
            promise: quality, safety and genuinely warm service.
          </p>
          <div className="mt-8 lg:absolute lg:top-[calc(273*var(--u))] lg:left-[calc(1112*var(--u))] lg:mt-0">
            <ArrowButton href="/brands" size="design" disc="drop">
              KNOW MORE
            </ArrowButton>
          </div>
        </div>

        {/* "OUR BRANDS ↓" glass badge (127 × 126 at 65, 2249) — desktop only */}
        <GlassBadge
          label="OUR BRANDS"
          className="brands-badge absolute top-[calc(299*var(--u))] left-[calc(65*var(--u))] hidden lg:block"
        />

        {/* Brand cards — 274 × 325, stepping down left → right */}
        <ul className="brands-cards mt-14 flex flex-wrap justify-center gap-x-8 gap-y-10 lg:static lg:mt-0 lg:block">
          {BRANDS.map((b) => (
            <li
              key={b.name}
              data-depth={b.depth}
              className={`brand-card h-[325px] w-[274px] [--k:1px] lg:absolute lg:h-[calc(325*var(--u))] lg:w-[calc(274*var(--u))] lg:[--k:var(--u)] ${b.pos}`}
            >
              <div className="brand-enter h-full">
                <div className="brand-float h-full">
                  <article
                    className={`brand-tilt group relative h-full overflow-hidden border-[0.5px] border-[rgb(149_149_149/0.13)] bg-white ${b.card}`}
                  >
                    {/* Photo (pre-cropped to the Figma 274 × 259 frame). Card fill is white, not
                        Figma's #9f9f9f: the blurred fade thins at the card edges and grey showed through. */}
                    <div className="absolute top-0 left-0 overflow-hidden" style={{ width: k(274), height: k(259), borderRadius: k(28) }}>
                      <Image
                        src={b.image}
                        alt={`${b.name} interior`}
                        fill
                        sizes="(min-width: 1024px) 19vw, 274px"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                      />
                    </div>

                    {/* Blurred white → pale blue caption fade */}
                    <div
                      className={`bg-gradient-card-fade absolute ${b.fadeBlur}`}
                      style={{ left: k(-23.5), top: k(216.5), width: k(326), height: k(129) }}
                    />

                    {/* Pointer glare */}
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                      style={{
                        background:
                          "radial-gradient(circle at var(--gx, 50%) var(--gy, 30%), rgb(255 255 255 / 0.32), transparent 55%)",
                      }}
                    />

                    {/* Caption: label (Arial 10, tracked) / name (Arial 20) / tagline (Arial 12 / 21) */}
                    <p
                      className="absolute font-body text-label text-muted-strong lg:text-[calc(10*var(--u))]"
                      style={{ left: k(b.text.label), top: k(233.5) }}
                    >
                      {b.category}
                    </p>
                    <h3
                      className="absolute font-body text-[calc(20*var(--k))] leading-[calc(26*var(--k))] whitespace-nowrap text-navy"
                      style={{ left: k(b.text.title), top: k(263.5) }}
                    >
                      {b.name}
                    </h3>
                    <p
                      className="absolute font-body text-[calc(12*var(--k))] leading-[calc(21*var(--k))] whitespace-nowrap text-muted"
                      style={{ left: k(b.text.tagline), top: k(285.5) }}
                    >
                      {b.tagline}
                    </p>
                  </article>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
