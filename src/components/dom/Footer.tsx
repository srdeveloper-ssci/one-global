"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useHasWebGL } from "@/lib/webgl";
import { Three } from "@/components/canvas/tunnel";
import FooterSilk from "@/components/canvas/FooterSilk";
import SocialButton from "@/components/ui/SocialButton";

/*
 * Site footer (shared) — Figma home frame "OneGH", y 5666 → 6200 (desktop coords below
 * are Figma y − 5666). The Figma frame also holds an older template footer (node 2612:1173,
 * placeholder phone/email) hidden under a grey block — not used. Figma's "@2026" → "©2026".
 * /privacy and /terms are linked as in Figma; those pages do not exist yet.
 */

const EXPLORE = [
  {
    label: "Home",
    href: "/",
    pos: "lg:left-[calc(2*var(--u))] lg:top-[calc(43*var(--u))]",
  },
  {
    label: "Our Brands",
    href: "/brands",
    pos: "lg:left-[calc(176*var(--u))] lg:top-[calc(43*var(--u))]",
  },
  {
    label: "About",
    href: "/about",
    pos: "lg:left-0 lg:top-[calc(87*var(--u))]",
  },
  {
    label: "Contact",
    href: "/contact",
    pos: "lg:left-[calc(178*var(--u))] lg:top-[calc(87*var(--u))]",
  },
];

// PLACEHOLDER URLs — the Figma has the icons but no profile links;
// brand/glow = each platform's own colour, shown on hover
const SOCIALS = [
  {
    label: "Facebook",
    icon: "/images/footer/facebook.png",
    href: "#",
    brand: "#1877f2",
    glow: "rgb(24 119 242 / 0.55)",
  },
  {
    label: "Instagram",
    icon: "/images/footer/instagram.png",
    href: "#",
    brand:
      "radial-gradient(circle at 30% 107%, #fdf497 0%, #fd5949 45%, #d6249f 60%, #285aeb 90%)",
    glow: "rgb(214 36 159 / 0.5)",
  },
  {
    label: "LinkedIn",
    icon: "/images/footer/linkedin.png",
    href: "#",
    brand: "#0a66c2",
    glow: "rgb(10 102 194 / 0.55)",
  },
];

const WORDMARK = "ONE GLOBAL HOSPITALITY".split("");

export default function Footer() {
  const root = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const webgl = useHasWebGL();
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const trigger = { trigger: root.current, start: "top 85%", once: true };
        gsap.from(".ft-col", {
          autoAlpha: 0,
          y: 30,
          duration: 1,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: trigger,
        });
        // Social buttons pop in one after another
        gsap.from(".ft-social", {
          scale: 0,
          rotate: -90,
          duration: 0.8,
          stagger: 0.1,
          delay: 0.5,
          ease: "back.out(2)",
          scrollTrigger: trigger,
        });
        // Wordmark: letters drop in one by one from the footer's top edge, spinning a little,
        // bounce to rest, flash cyan on impact and settle back to the hairline outline.
        // Replays when the footer is scrolled away (upwards) and revealed again.
        const letters = gsap.utils.toArray<HTMLElement>(".ft-letter");
        const drop = gsap.timeline({
          scrollTrigger: {
            // starts once the wordmark row itself is on screen, so no letter falls unseen
            trigger: ".ft-word",
            start: "top 97%",
            toggleActions: "play none none reset",
          },
        });
        letters.forEach((l, i) => {
          const at = i * 0.07;
          drop
            .from(
              l,
              {
                yPercent: -280,
                rotation: gsap.utils.random(-28, 28),
                duration: 1.15,
                ease: "bounce.out",
              },
              at,
            )
            .from(l, { autoAlpha: 0, duration: 0.15 }, at)
            // first bounce.out impact lands ~36% into the drop
            .fromTo(
              l,
              {
                color: "rgb(77 203 231 / 0.6)",
                webkitTextStroke: "1px rgb(43 113 129 / 0.5)",
              },
              {
                color: "rgb(77 203 231 / 0)",
                webkitTextStroke: "1px rgb(49 67 102 / 0.16)",
                duration: 1.4,
                ease: "power2.out",
                immediateRender: false,
              },
              at + 0.42,
            );
        });
        // Background ribbons drift slowly
        gsap.to(".ft-bg", {
          xPercent: -6,
          yPercent: 3,
          scale: 1.12,
          duration: 9,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });
    },
    { scope: root },
  );

  const linkCls =
    "font-sans font-light text-navy transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric";

  return (
    <footer
      ref={root}
      className="relative overflow-hidden lg:h-[calc(534*var(--u))]"
    >
      {/* Animated silk ribbons over the panel (WebGL, drawn between the panel and the content) */}
      {webgl && (
        <Three>
          <Suspense fallback={null}>
            <FooterSilk anchor={panel} />
          </Suspense>
        </Three>
      )}

      {/* Light-blue ribbon panel (Figma "Rectangle 111145227", 32% opacity), beneath the canvas */}
      <div
        ref={panel}
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 bottom-[61px] -z-20 overflow-hidden lg:bottom-auto lg:h-[calc(516*var(--u))]"
      >
        <Image
          src="/images/footer/bg.webp"
          alt=""
          fill
          sizes="100vw"
          className="ft-bg object-cover opacity-[0.32]"
        />
      </div>

      <div className="relative mx-auto flex w-full flex-col gap-10 px-(--gutter) pt-16 pb-6 lg:block lg:h-full lg:w-[calc(1512*var(--u))] lg:p-0">
        {/* Logo (234 × 129 at 68, 5795) */}
        <Link
          href="/"
          aria-label="One Global Hospitality — home"
          className="ft-col block w-[180px] lg:absolute lg:top-[calc(129*var(--u))] lg:left-[calc(68*var(--u))] lg:w-[calc(234*var(--u))]"
        >
          <Image
            src="/images/footer/logo.webp"
            alt="One Global Hospitality"
            width={468}
            height={258}
            className="h-auto w-full"
          />
        </Link>

        {/* Explore — Poppins Medium 23 / Light 23 */}
        <nav
          aria-labelledby="ft-explore"
          className="ft-col lg:absolute lg:top-[calc(85*var(--u))] lg:left-[calc(559*var(--u))] lg:h-[calc(122*var(--u))] lg:w-[calc(320*var(--u))]"
        >
          <h2
            id="ft-explore"
            className="text-[20px] font-medium text-navy lg:text-[calc(23*var(--u))]"
          >
            Explore
          </h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-8 gap-y-2 lg:mt-0 lg:block">
            {EXPLORE.map((l) => (
              <li key={l.href} className={`lg:absolute ${l.pos}`}>
                <Link
                  href={l.href}
                  className={`${linkCls} text-[18px] lg:text-[calc(23*var(--u))]`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Let's Connect */}
        <div className="ft-col lg:absolute lg:top-[calc(85*var(--u))] lg:left-[calc(1061*var(--u))]">
          <h2 className="text-[20px] font-medium text-navy lg:text-[calc(23*var(--u))]">
            Let’s Connect
          </h2>
          <address className="mt-1 text-[17px] font-light text-navy not-italic lg:mt-[calc(4*var(--u))] lg:text-[calc(20*var(--u))]">
            Noida, Delhi Ncr
          </address>
          {/* Figma: bare 24–25 icons from x 1061, y 5837 — here as round glass buttons, same start */}
          <ul className="mt-4 flex items-center gap-3 lg:mt-[calc(8*var(--u))] lg:gap-[calc(12*var(--u))]">
            {SOCIALS.map((s) => (
              <li key={s.label} className="ft-social">
                <SocialButton
                  {...s}
                  className="size-[44px] lg:size-[calc(44*var(--u))]"
                  iconClassName="size-[20px] lg:size-[calc(20*var(--u))]"
                />
              </li>
            ))}
          </ul>
        </div>

        {/* Outline wordmark — Poppins 120 / 1.2, hairline stroke, tucked under the bottom bar */}
        <div
          aria-hidden
          className="pointer-events-none relative h-[64px] overflow-hidden lg:absolute lg:inset-x-0 lg:top-0 lg:h-[calc(473*var(--u))]"
        >
          <p
            aria-label="One Global Hospitality"
            className="ft-word absolute bottom-[-18px] left-1/2 w-max -translate-x-1/2 font-sans text-[52px] leading-[1.2] whitespace-nowrap text-transparent [-webkit-text-stroke:1px_rgb(49_67_102/0.16)] select-none lg:top-[calc(354*var(--u))] lg:bottom-auto lg:left-[calc(-780*var(--u))] lg:w-[calc(2984*var(--u))] lg:translate-x-0 lg:text-center lg:text-[calc(120*var(--u))]"
          >
            {WORDMARK.map((ch, i) =>
              ch === " " ? (
                " "
              ) : (
                <span
                  key={i}
                  className="ft-letter inline-block will-change-transform"
                >
                  {ch}
                </span>
              ),
            )}
          </p>
        </div>
      </div>

      {/* Bottom bar (white, 61 tall) — Poppins Medium 16 / 1.26, slate */}
      <div className="relative bg-white lg:absolute lg:inset-x-0 lg:top-[calc(473*var(--u))] lg:h-[calc(61*var(--u))]">
        <div className="mx-auto flex flex-col items-center gap-2 px-(--gutter) py-4 text-[14px] leading-[1.26] font-medium text-slate sm:flex-row sm:justify-between lg:block lg:h-full lg:w-[calc(1512*var(--u))] lg:p-0 lg:text-[calc(16*var(--u))]">
          <p className="lg:absolute lg:top-[calc(23*var(--u))] lg:left-[calc(28*var(--u))]">
            ©2026 One Global Hospitality
          </p>
          <ul className="flex items-center lg:absolute lg:top-[calc(20*var(--u))] lg:left-[calc(1210*var(--u))]">
            <li>
              <Link href="/privacy" className="hover:text-brand">
                Privacy Policy
              </Link>
            </li>
            <li
              aria-hidden
              className="mx-[14px] h-[20px] w-px bg-slate lg:mx-[calc(14*var(--u))] lg:h-[calc(20*var(--u))]"
            />
            <li>
              <Link href="/terms" className="hover:text-brand">
                Terms
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
