"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import HazeBlob from "@/components/dom/about/HazeBlob";
import { BRANDS, type Brand } from "./data";

/*
 * Brands list — Figma "Brands", y 808 → 4200: five numbered brands, alternating sides.
 * Each has a big number, its name with a hairline running off the screen edge, a wide photo
 * and a tagline + paragraph. Figma places each block by hand (offsets differ by up to 50 px);
 * here they share one grid, and even rows mirror it.
 * Paragraphs are `text-muted` instead of Figma's 47% black, which is too pale to read well.
 */

function BrandRow({ brand, index }: { brand: Brand; index: number }) {
  const flip = index % 2 === 1;
  return (
    <article
      id={brand.id}
      aria-labelledby={`${brand.id}-name`}
      className="brl-row relative scroll-mt-24 lg:scroll-mt-[calc(110*var(--u))]"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20">
        <HazeBlob
          size={272}
          className={flip ? "top-[70%] -right-[20%] lg:right-[calc(-60*var(--u))]" : "top-[55%] -left-[25%] lg:left-[calc(-46*var(--u))]"}
        />
      </div>

      {/* Number — Poppins ExtraLight 90, outside the name's edge */}
      <div className="mx-auto w-full px-(--gutter) lg:w-[calc(1512*var(--u))] lg:px-[calc(72*var(--u))]">
        <p
          aria-hidden
          className={`overflow-hidden text-[64px] leading-[1.1] font-extralight tracking-[-0.04em] text-black lg:text-[calc(90*var(--u))] ${flip ? "text-right" : ""}`}
        >
          <span className="brl-num inline-block pr-[0.04em]">{String(index + 1).padStart(2, "0")}</span>
        </p>
      </div>

      {/* Name — Arial 70 / 60 — and the hairline out to the screen edge */}
      <div
        className={`flex items-center gap-5 lg:gap-[calc(36*var(--u))] ${
          flip
            ? "flex-row-reverse pr-(--gutter) lg:pr-[calc(50%-606*var(--u))]"
            : "pl-(--gutter) lg:pl-[calc(50%-606*var(--u))]"
        }`}
      >
        <h3
          id={`${brand.id}-name`}
          className={`brl-name font-body text-[clamp(34px,9.5vw,56px)] leading-[1.1] text-navy lg:text-[calc(70*var(--u))] lg:leading-[calc(64*var(--u))] lg:whitespace-nowrap ${flip ? "text-right" : ""}`}
        >
          {brand.name}
        </h3>
        <span
          aria-hidden
          className={`brl-line h-px min-w-6 flex-1 bg-navy lg:mt-[calc(18*var(--u))] ${flip ? "origin-right" : "origin-left"}`}
        />
      </div>

      {/* Photo 612 × 294, radius 57 + copy */}
      <div
        className={`mx-auto mt-7 flex w-full flex-col gap-7 px-(--gutter) lg:mt-[calc(68*var(--u))] lg:w-[calc(1512*var(--u))] lg:items-start lg:gap-[calc(82*var(--u))] ${
          flip ? "lg:flex-row-reverse lg:pr-[calc(128*var(--u))] lg:pl-0" : "lg:flex-row lg:pr-0 lg:pl-[calc(200*var(--u))]"
        }`}
      >
        <div className="brl-photo w-full shrink-0 lg:w-[calc(612*var(--u))]">
          <div className="brl-tilt group relative aspect-[612/294] overflow-hidden rounded-[32px] shadow-[0_30px_60px_-34px_rgb(0_26_69/0.45)] max-lg:aspect-[16/10] lg:rounded-[calc(57*var(--u))]">
            {/* taller than the frame, so it can drift inside it as the page scrolls */}
            <div className="brl-drift absolute inset-x-0 -inset-y-[6%]">
              <Image src={brand.image} alt={brand.alt} fill sizes="(min-width: 1024px) 41vw, 100vw" className="object-cover" />
            </div>
            <div
              aria-hidden
              className="absolute inset-0 bg-[radial-gradient(circle_at_var(--gx,50%)_var(--gy,50%),rgb(255_255_255/0.28),transparent_45%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          </div>
        </div>
        <div className={`brl-copy lg:w-[calc(532*var(--u))] ${flip ? "lg:mt-[calc(27*var(--u))]" : "lg:-mt-[calc(8*var(--u))]"}`}>
          {/* Poppins 50 / 1.1 */}
          <p className="w-fit pb-[0.12em] text-[30px] leading-[1.1] tracking-[-0.04em] text-gradient-brand lg:max-w-[calc(515*var(--u))] lg:text-[calc(50*var(--u))]">
            {brand.tagline}
          </p>
          {/* Poppins 20 / 1.2 */}
          <p className="mt-4 max-w-[560px] text-[17px] leading-[1.45] tracking-[-0.02em] text-muted lg:mt-[calc(34*var(--u))] lg:max-w-none lg:text-[calc(20*var(--u))] lg:leading-[1.3]">
            {brand.body}
          </p>
        </div>
      </div>
    </article>
  );
}

export default function BrandList() {
  const root = useRef<HTMLElement>(null);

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

        gsap.utils.toArray<HTMLElement>(".brl-row").forEach((row, i) => {
          const q = gsap.utils.selector(row);
          const side = i % 2 ? 1 : -1; // photos and names arrive from their own side

          gsap
            .timeline({ defaults: { ease: "power3.out" }, scrollTrigger: { trigger: row, start: "top 78%", once: true } })
            .fromTo(q(".brl-num"), { yPercent: 110 }, { yPercent: 0, duration: 1, ease: "power4.out" }, 0)
            .fromTo(q(".brl-name"), { autoAlpha: 0, x: side * 60 }, { autoAlpha: 1, x: 0, duration: 1.1 }, 0.1)
            .fromTo(q(".brl-line"), { scaleX: 0 }, { scaleX: 1, duration: 1.5, ease: "power3.inOut" }, 0.2);

          gsap.fromTo(
            q(".brl-photo"),
            { autoAlpha: 0, y: 90, rotationX: -16, rotationY: side * -14, transformPerspective: 1100 },
            {
              autoAlpha: 1,
              y: 0,
              rotationX: 0,
              rotationY: 0,
              duration: 1.4,
              ease: "power3.out",
              scrollTrigger: { trigger: q(".brl-line")[0], start: "top 80%", once: true },
            },
          );
          gsap.fromTo(
            q(".brl-copy > *"),
            { autoAlpha: 0, y: 32 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 1,
              stagger: 0.12,
              ease: "power3.out",
              scrollTrigger: { trigger: q(".brl-copy")[0], start: "top 88%", once: true },
            },
          );
          gsap.fromTo(
            q(".brl-drift"),
            { yPercent: -5 },
            { yPercent: 5, ease: "none", scrollTrigger: { trigger: row, start: "top bottom", end: "bottom top", scrub: true } },
          );
        });
      });

      // Photos tilt toward the pointer with a soft glare (desktop mice only)
      mm.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
        const cleanups = gsap.utils.toArray<HTMLElement>(".brl-tilt").map((card) => {
          gsap.set(card, { transformPerspective: 1000 });
          const rx = gsap.quickTo(card, "rotationX", { duration: 0.6, ease: "power3.out" });
          const ry = gsap.quickTo(card, "rotationY", { duration: 0.6, ease: "power3.out" });
          const onMove = (e: PointerEvent) => {
            const r = card.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width;
            const y = (e.clientY - r.top) / r.height;
            ry((x - 0.5) * 10);
            rx(-(y - 0.5) * 10);
            card.style.setProperty("--gx", `${x * 100}%`);
            card.style.setProperty("--gy", `${y * 100}%`);
          };
          const onLeave = () => {
            rx(0);
            ry(0);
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
      id="our-brands"
      aria-labelledby="our-brands-title"
      className="relative overflow-hidden pt-10 pb-8 lg:pt-[calc(34*var(--u))] lg:pb-[calc(60*var(--u))]"
    >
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

      <div className="mt-10 space-y-16 lg:mt-[calc(49*var(--u))] lg:space-y-[calc(100*var(--u))]">
        {BRANDS.map((b, i) => (
          <BrandRow key={b.id} brand={b} index={i} />
        ))}
      </div>
    </section>
  );
}
