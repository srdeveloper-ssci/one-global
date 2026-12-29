"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP, whileOnScreen } from "@/lib/gsap";
import { useHasWebGL } from "@/lib/webgl";
import { homeAboutFontVariables } from "@/lib/fonts";
import { Three } from "@/components/canvas/tunnel";
import { ArrowButton } from "@/components/ui/Button";
import FrostedOrb from "@/components/canvas/FrostedOrb";

/*
 * Home "About us" — Figma frame "OneGH", y 900 → 1950 (all desktop coords below
 * are Figma y − 900). Desktop (lg+) places elements at Figma coordinates via --u;
 * mobile stacks them in normal flow.
 * The orb is 3D (FrostedOrb); the <div ref={anchor}> only marks where it goes.
 */

const INTRO: { text: string; highlight?: boolean }[] = [
  { text: "One Global Hospitality is building experience-led dining and entertainment destinations" },
  { text: "across Delhi NCR", highlight: true },
  { text: ", bringing together great food, curated play and warm hospitality." },
];

/** Splits the intro into word spans (for the scroll "read-in" effect), keeping text in the DOM. */
function IntroWords() {
  return INTRO.map((part, i) =>
    part.text
      .split(" ")
      .filter(Boolean)
      .map((word, j) => (
        <span key={`${i}-${j}`}>
          {/* no space before the comma that starts the last part */}
          {(i > 0 || j > 0) && !(j === 0 && word.startsWith(",")) ? " " : ""}
          <span className={`about-word inline-block ${part.highlight ? "text-gradient-highlight" : ""}`}>{word}</span>
        </span>
      )),
  );
}

const CARDS = [
  {
    // Figma "Blur_bottom" 3095:1038 at (292, 1465), 377 × 129
    title: "Immersive Play",
    body: "Luxury gaming lounges, family arcades and engaging experiences.",
    side: "left" as const,
    pos: "lg:top-[calc(565*var(--u))] lg:left-[calc(292*var(--u))]",
    pad: "lg:pt-[calc(25*var(--u))] lg:pl-[calc(38*var(--u))]",
    shape: "rounded-tl-[50px] rounded-tr-[45px] rounded-bl-[50px] lg:rounded-tl-[calc(50*var(--u))] lg:rounded-tr-[calc(45*var(--u))] lg:rounded-bl-[calc(50*var(--u))]",
  },
  {
    // Figma "Blur_bottom" 3102:1060 (mirrored) at (847, 1311), 377 × 129 — moved to x 789 so it
    // overlaps the orb by the same 143 px as "Immersive Play" (mirror of its position)
    title: "Curated Dining",
    body: "Specialty cafés, exceptional food and warm service.",
    side: "right" as const,
    pos: "lg:top-[calc(411*var(--u))] lg:left-[calc(789*var(--u))]",
    pad: "lg:pt-[calc(24*var(--u))] lg:pl-[calc(28*var(--u))]",
    shape: "rounded-tl-[45px] rounded-tr-[50px] rounded-br-[50px] lg:rounded-tl-[calc(45*var(--u))] lg:rounded-tr-[calc(50*var(--u))] lg:rounded-br-[calc(50*var(--u))]",
  },
];

export default function About() {
  const root = useRef<HTMLElement>(null);
  const anchor = useRef<HTMLDivElement>(null);
  const webgl = useHasWebGL();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const enter = (trigger: string, start = "top 82%") => ({ trigger, start, once: true });

        // Eyebrow: letters gather in from wide tracking
        gsap.from(".about-eyebrow", {
          autoAlpha: 0,
          letterSpacing: "1.4em",
          duration: 1.4,
          ease: "power3.out",
          scrollTrigger: enter(".about-eyebrow"),
        });

        // Quote mark drops in
        gsap.from(".about-quote", {
          autoAlpha: 0,
          yPercent: -30,
          scale: 0.6,
          rotate: -12,
          duration: 1.2,
          ease: "back.out(1.7)",
          scrollTrigger: enter(".about-quote"),
        });

        // Intro paragraph: words brighten as you read down (scrubbed)
        gsap.fromTo(
          ".about-word",
          { opacity: 0.14 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: { trigger: ".about-intro", start: "top 85%", end: "bottom 50%", scrub: true },
          },
        );

        // "[ Rooted in Noida … ]": brackets open from the centre
        gsap.from(".about-tag", {
          autoAlpha: 0,
          clipPath: "inset(0 50% 0 50%)",
          duration: 1.1,
          ease: "power3.inOut",
          scrollTrigger: enter(".about-tag", "top 88%"),
        });

        // Glass cards slide in from their sides, then drift with scroll (parallax)
        gsap.utils.toArray<HTMLElement>(".about-card").forEach((card) => {
          const left = card.dataset.side === "left";
          // fromTo, not from: the scrubbed y tween below also writes this element's transform, and
          // a from() then recorded its end x as ±90 — the cards stayed shoved half off-screen
          gsap.fromTo(
            card,
            { autoAlpha: 0, x: left ? -90 : 90 },
            {
              autoAlpha: 1,
              x: 0,
              duration: 1.3,
              ease: "power3.out",
              scrollTrigger: enter(".about-orb-zone", "top 75%"),
            },
          );
          gsap.fromTo(
            card,
            { y: left ? 50 : -30 },
            {
              y: left ? -50 : 30,
              ease: "none",
              scrollTrigger: { trigger: ".about-orb-zone", start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });

        // Closing line + button
        gsap.from(".about-outro > *", {
          autoAlpha: 0,
          y: 28,
          duration: 1,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: enter(".about-outro", "top 88%"),
        });

        // Background haze blobs float
        gsap.to(".about-haze-a", {
          yPercent: 25,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
        });
        gsap.to(".about-haze-b", {
          yPercent: -30,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
        });

        // …and drift on their own: slow wander, turn, "breathing" scale and glow.
        // Separate tweens with uneven durations so the motion never visibly loops.
        // (x / y / rotation / scale here; the scroll parallax above uses yPercent, so they add up.)
        const drift = (sel: string, o: { x: number; y: number; rot: number; s: number; d: number }) => {
          const loop = { repeat: -1, scrollTrigger: whileOnScreen(root.current), yoyo: true, ease: "sine.inOut" };
          gsap.to(sel, { x: o.x, duration: o.d, ...loop });
          gsap.to(sel, { y: o.y, duration: o.d * 1.37, ...loop });
          gsap.to(sel, { rotation: o.rot, duration: o.d * 1.9, ...loop });
          gsap.to(sel, { scale: o.s, duration: o.d * 0.83, ...loop });
          gsap.fromTo(sel, { opacity: 0.24 }, { opacity: 0.42, duration: o.d * 1.13, ...loop });
        };
        // Desktop: the full five-tween wander. Phones: one combined tween per blob (each running
        // tween restyles its element every frame, which adds up on a phone's main thread)
        if (window.matchMedia("(min-width: 1024px)").matches) {
          drift(".about-haze-a", { x: 60, y: -40, rot: 18, s: 1.12, d: 7 });
          drift(".about-haze-b", { x: -70, y: 45, rot: -22, s: 1.15, d: 8.5 });
        } else {
          const loop = { repeat: -1, scrollTrigger: whileOnScreen(root.current), yoyo: true, ease: "sine.inOut" };
          gsap.to(".about-haze-a", { x: 30, y: -20, rotation: 12, duration: 8, ...loop });
          gsap.to(".about-haze-b", { x: -35, y: 25, rotation: -14, duration: 9, ...loop });
        }
      });

      // Card tilt toward the pointer (desktop mice only)
      mm.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
        const cards = gsap.utils.toArray<HTMLElement>(".about-card-tilt");
        const clamp1 = gsap.utils.clamp(-1, 1);
        const setters = cards.map((c) => ({
          rx: gsap.quickTo(c, "rotationX", { duration: 0.6, ease: "power3.out" }),
          ry: gsap.quickTo(c, "rotationY", { duration: 0.6, ease: "power3.out" }),
        }));
        gsap.set(cards, { transformPerspective: 900 });
        const onMove = (e: PointerEvent) => {
          cards.forEach((c, i) => {
            const r = c.getBoundingClientRect();
            const dx = clamp1((e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2));
            const dy = clamp1((e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2));
            setters[i].ry(dx * 10);
            setters[i].rx(-dy * 8);
          });
        };
        window.addEventListener("pointermove", onMove);
        return () => window.removeEventListener("pointermove", onMove);
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="about"
      aria-labelledby="about-title"
      className={`${homeAboutFontVariables} relative overflow-hidden pt-20 pb-12 lg:h-[calc(1050*var(--u))] lg:p-0`}
    >
      {/* Soft blue haze blobs (Figma "Photoroom" images, 32% opacity) — beneath the 3D canvas */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20">
        <Image
          src="/images/about/haze-blob.png"
          alt=""
          width={327}
          height={315}
          className="about-haze-a absolute top-[2%] -left-[30%] w-[70vw] max-w-[393px] opacity-[0.32] lg:top-[calc(69*var(--u))] lg:left-[calc(-179*var(--u))] lg:h-[calc(379*var(--u))] lg:w-[calc(393*var(--u))] lg:max-w-none"
        />
        <Image
          src="/images/about/haze-blob.png"
          alt=""
          width={327}
          height={315}
          className="about-haze-b absolute -right-[30%] bottom-[8%] w-[70vw] max-w-[393px] opacity-[0.32] blur-[7px] lg:top-[calc(558*var(--u))] lg:right-auto lg:bottom-auto lg:left-[calc(1201*var(--u))] lg:h-[calc(379*var(--u))] lg:w-[calc(393*var(--u))] lg:max-w-none lg:blur-[calc(6.75*var(--u))]"
        />
      </div>

      {/* 3D orb → rendered in the shared canvas */}
      {webgl && (
        <Three>
          <FrostedOrb anchor={anchor} />
        </Three>
      )}

      {/* Design-frame container: 1512 Figma px wide on desktop */}
      <div className="relative mx-auto flex w-full flex-col items-center px-(--gutter) text-center lg:block lg:h-full lg:w-[calc(1512*var(--u))] lg:px-0 lg:text-left">
        {/* ABOUT US — Arial 17 / 26, tracking 12.75 */}
        <p
          id="about-title"
          className="about-eyebrow font-body text-eyebrow text-black lg:absolute lg:top-[calc(118*var(--u))] lg:left-[calc(43*var(--u))] lg:text-[calc(17*var(--u))] lg:leading-[calc(26*var(--u))]"
        >
          ABOUT US
        </p>

        {/* Big quote mark — Average 300, 26% black */}
        <div
          aria-hidden
          className="mt-6 h-[90px] w-[80px] opacity-[0.26] select-none lg:absolute lg:top-[calc(26*var(--u))] lg:left-[calc(686*var(--u))] lg:mt-0 lg:h-[calc(159*var(--u))] lg:w-[calc(140*var(--u))]"
        >
          <span className="about-quote block text-center font-quote text-[170px] leading-none text-black lg:text-[calc(300*var(--u))]">
            “
          </span>
        </div>

        {/* Intro — Poppins Light 27 / 33, centred, "across Delhi NCR" highlighted */}
        <h2 className="about-intro mt-2 max-w-[640px] text-[clamp(20px,5.4vw,27px)] leading-[1.25] font-light text-balance text-black lg:absolute lg:text-wrap lg:top-[calc(185*var(--u))] lg:left-[calc(250*var(--u))] lg:mt-0 lg:w-[calc(1011*var(--u))] lg:max-w-none lg:text-center lg:text-[calc(27*var(--u))] lg:leading-[calc(33*var(--u))]">
          <IntroWords />
        </h2>

        {/* [ Rooted in Noida. Growing across North India. ] — Geist 18 / 26 */}
        <p className="about-tag bracket-tag relative mt-8 px-[0.45em] py-[3px] font-geist text-[15px] leading-[26px] text-muted lg:absolute lg:top-[calc(310*var(--u))] lg:left-[calc(575*var(--u))] lg:mt-0 lg:w-[calc(382*var(--u))] lg:px-0 lg:py-[calc(3*var(--u))] lg:text-center lg:text-[calc(18*var(--u))] lg:leading-[calc(26*var(--u))]">
          Rooted in Noida. Growing across North India.
        </p>

        {/* Orb + glass feature cards */}
        <div className="about-orb-zone relative mt-12 flex w-full flex-col items-center lg:absolute lg:inset-0 lg:mt-0 lg:block">
          {/* Orb anchor — Figma ellipse 406 × 385 at (526, 1287) */}
          <div
            ref={anchor}
            aria-hidden
            data-morph="orb"
            className="relative aspect-[406/385] w-[78vw] max-w-[380px] lg:absolute lg:top-[calc(387*var(--u))] lg:left-[calc(526*var(--u))] lg:w-[calc(406*var(--u))] lg:max-w-none"
          >
            {!webgl && (
              <>
                <Image
                  src="/images/about/orb.png"
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 30vw, 80vw"
                  className="object-contain"
                />
                {/* Hairline glass rim (Figma: 0.5px #6fc4d9 over a 6% white disc); the 3D orb draws its own */}
                <span className="absolute inset-0 rounded-full border-[0.5px] border-glass-edge bg-glass" />
              </>
            )}
          </div>

          <ul className="relative -mt-10 grid w-full max-w-[420px] gap-4 lg:static lg:mt-0 lg:block lg:max-w-none">
            {CARDS.map((card) => (
              <li
                key={card.title}
                data-side={card.side}
                className={`about-card lg:absolute lg:h-[calc(129*var(--u))] lg:w-[calc(377*var(--u))] ${card.pos}`}
              >
                <div
                  className={`about-card-tilt h-full border bg-glass px-7 py-6 text-left backdrop-blur-glass border-glass-line ${card.shape} ${card.pad} lg:pr-0 lg:pb-0`}
                >
                  <h3 className="text-[20px] leading-[26px] font-light text-black lg:text-[calc(20*var(--u))] lg:leading-[calc(26*var(--u))]">
                    {card.title}
                  </h3>
                  <p className="mt-[11px] text-[16px] leading-[23px] font-light text-muted lg:mt-[calc(11*var(--u))] lg:w-[calc(326*var(--u))] lg:text-[calc(17*var(--u))] lg:leading-[calc(23*var(--u))]">
                    {card.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Closing line + KNOW MORE */}
        <div className="about-outro mt-14 flex flex-col items-center text-center lg:absolute lg:top-[calc(812*var(--u))] lg:left-[calc(456*var(--u))] lg:mt-0 lg:w-[calc(600*var(--u))]">
          <p className="text-[21px] leading-[1.25] text-black lg:text-[calc(25*var(--u))] lg:leading-[calc(26*var(--u))]">
            More Than Venues. We Create Experiences.
          </p>
          <p className="mt-3 text-[16px] leading-[23px] font-light text-muted lg:mt-[calc(11*var(--u))] lg:text-[calc(17*var(--u))] lg:leading-[calc(23*var(--u))]">
            Bringing people together through food, play and hospitality.
          </p>
          <ArrowButton
            href="/about"
            size="design"
            disc="drop"
            className="mt-8 lg:mt-[calc(44*var(--u))] lg:ml-[calc(33*var(--u))]"
          >
            KNOW MORE
          </ArrowButton>
        </div>
      </div>
    </section>
  );
}
