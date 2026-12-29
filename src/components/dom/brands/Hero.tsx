"use client";

import Image from "next/image";
import { Suspense, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useHasWebGL } from "@/lib/webgl";
import { Three } from "@/components/canvas/tunnel";
import FooterSilk from "@/components/canvas/FooterSilk";
import GlossStars from "@/components/canvas/GlossStars";
import { ArrowButton } from "@/components/ui/Button";
import { MaskedWords } from "@/components/ui/MaskedWords";

/*
 * Brands page hero — Figma frame "Brands" (2877:1418), y 0 → 808. The frame is 1523 wide.
 * Desktop (lg+) places elements at Figma coordinates via --u; mobile stacks them, centred.
 * The two glossy star images are drawn in 3D by GlossStars, centred on their anchors
 * (the images stay as the no-WebGL fallback). The background artwork moves slowly, like the footer's. Title and button are centred on the page
 * (in Figma they sit 14 and 26 px left of centre).
 */

const TITLE = [
  { word: "ONE" },
  { word: "GLOBAL" },
  { word: "HOSPITALITY", accent: true },
  { word: "BUILDS" },
  { word: "A" },
  { word: "BRAND" },
];

export default function BrandsHero() {
  const root = useRef<HTMLElement>(null);
  const wash = useRef<HTMLDivElement>(null);
  const large = useRef<HTMLDivElement>(null);
  const small = useRef<HTMLDivElement>(null);
  const webgl = useHasWebGL();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power4.out" }, delay: 0.35 });
        tl.fromTo(".brh-word", { yPercent: 110, autoAlpha: 1 }, { yPercent: 0, duration: 1.2, stagger: 0.08 }, 0)
          .fromTo(".brh-cta", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out" }, "-=0.8")
          .fromTo(
            ".brh-ring",
            { autoAlpha: 0, scale: 0.7, rotate: -120 },
            { autoAlpha: 1, scale: 1, rotate: 0, duration: 2, stagger: 0.15, ease: "power3.out" },
            0.1,
          );

        // Scroll: the copy lifts away; the rings turn, so their bright arc travels round
        const scrub = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
        gsap.to(".brh-copy", { y: -70, ease: "none", scrollTrigger: scrub });
        gsap.to(".brh-ring-wrap", { rotate: 70, ease: "none", scrollTrigger: scrub });
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(".js-reveal", { autoAlpha: 1 });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-labelledby="brands-hero-title"
      className="relative overflow-hidden pt-56 pb-64 text-center lg:h-[calc(808*var(--u))] lg:p-0"
    >
      {webgl && (
        <Three>
          {/* The wash below, slowly rippling (the still <Image> stays under it: first paint + LCP) */}
          <Suspense fallback={null}>
            <FooterSilk anchor={wash} src="/images/brands-page/hero-bg.webp" imgAspect={1512 / 902} opacity={1} amp={1.6} sheen={0} align="top" mirror underlay />
          </Suspense>
          <Suspense fallback={null}>
            <GlossStars
              section={root}
              stars={[
                { anchor: large, roll: -0.48, dir: 1, phase: 0.4 },
                { anchor: small, roll: 0.38, dir: -1, phase: 2.6 },
              ]}
            />
          </Suspense>
        </Three>
      )}

      {/* Pale blue light wash (Figma "Rectangle 111145239") — beneath the 3D canvas. Served as-is:
          the image optimizer's recompression leaves visible blocks in the soft gradient. */}
      <div ref={wash} aria-hidden className="pointer-events-none absolute inset-0 -z-20">
        <Image src="/images/brands-page/hero-bg.webp" alt="" fill priority unoptimized sizes="100vw" className="object-cover object-top" />
        {/* The top-right blue again, turned round, at the bottom left (not in Figma); same as FooterSilk's mirror */}
        <Image
          src="/images/brands-page/hero-bg.webp"
          alt=""
          fill
          unoptimized
          sizes="100vw"
          className="-translate-y-[12%] rotate-180 object-cover object-top mix-blend-multiply [mask-image:linear-gradient(to_left,#000_25%,transparent_55%)]"
        />
      </div>

      {/* Star anchors: a box from tip to tip (Figma centres 1344,657 and 259,202) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 lg:left-1/2 lg:w-[calc(1523*var(--u))] lg:-translate-x-1/2">
        <div
          ref={large}
          className="absolute right-[8px] bottom-[52px] size-[170px] lg:top-[calc(498*var(--u))] lg:right-auto lg:bottom-auto lg:left-[calc(1185*var(--u))] lg:size-[calc(318*var(--u))]"
        >
          {!webgl && (
            <Image src="/images/brands-page/star-large.webp" alt="" width={638} height={624} className="size-full rotate-[27deg]" />
          )}
        </div>
        <div
          ref={small}
          className="absolute top-[112px] left-[34px] size-[72px] lg:top-[calc(150*var(--u))] lg:left-[calc(207*var(--u))] lg:size-[calc(104*var(--u))]"
        >
          {!webgl && (
            <Image src="/images/brands-page/star-small.webp" alt="" width={208} height={200} className="size-full rotate-[-21deg]" />
          )}
        </div>
      </div>

      {/* White blur that fades the hero, stars included, into the page (Figma y 706) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-[-2%] -bottom-4 h-16 bg-white blur-[14px] lg:top-[calc(706*var(--u))] lg:bottom-auto lg:h-[calc(136*var(--u))] lg:blur-[calc(13.8*var(--u))]"
      />

      {/* Hairline rings round the stars (449 × 444 at 1129,469; 288 × 282 at 88,8) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 lg:left-1/2 lg:w-[calc(1523*var(--u))] lg:-translate-x-1/2">
        <div className="brh-ring-wrap absolute right-[-32px] bottom-[14px] w-[246px] lg:top-[calc(469*var(--u))] lg:right-auto lg:bottom-auto lg:left-[calc(1129*var(--u))] lg:w-[calc(449*var(--u))]">
          <Image src="/images/brands-page/ring-large.svg" alt="" width={449} height={444} loading="eager" className="brh-ring js-reveal h-auto w-full" />
        </div>
        <div className="brh-ring-wrap absolute top-[56px] left-[-18px] w-[176px] lg:top-[calc(8*var(--u))] lg:left-[calc(88*var(--u))] lg:w-[calc(288*var(--u))]">
          <div className="rotate-180">
            <Image src="/images/brands-page/ring-small.svg" alt="" width={288} height={282} loading="eager" className="brh-ring js-reveal h-auto w-full" />
          </div>
        </div>
      </div>

      {/* Audiowide 75 / 1.122 (1.062 + the word masks' 0.06em), 1073 wide at y 251; button at y 538 */}
      <div className="brh-copy relative flex flex-col items-center px-(--gutter) lg:px-0 lg:pt-[calc(251*var(--u))]">
        <h1
          id="brands-hero-title"
          className="max-w-[640px] font-display text-[clamp(32px,9.4vw,60px)] leading-[1.062] text-navy lg:h-[calc(287*var(--u))] lg:w-[calc(1073*var(--u))] lg:max-w-none lg:text-[calc(75*var(--u))]"
        >
          <MaskedWords words={TITLE} wordClass="brh-word js-reveal" accentClass="text-brand" />
        </h1>
        <div className="brh-cta js-reveal mt-8 lg:mt-0">
          <ArrowButton href="/contact" size="design" disc="drop">
            Contact Us
          </ArrowButton>
        </div>
      </div>
    </section>
  );
}
