"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { PillButton } from "@/components/ui/Button";

const NAV = [
  { label: "HOME", href: "/" },
  { label: "About", href: "/about" },
  { label: "Brands", href: "/brands" },
  { label: "New insight", href: "/insights" },
];

/** Glass pill header — Figma "Blur_bottom" bar (1266 × 72 at y = 34). */
export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          root.current,
          { autoAlpha: 0, y: -24 },
          { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out", delay: 0.2 },
        );
      });
      mm.add("(prefers-reduced-motion: reduce)", () => gsap.set(root.current, { autoAlpha: 1 }));
    },
    { scope: root },
  );

  // Open menu: a tap anywhere outside the header, or Escape, closes it
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header ref={root} className="js-reveal fixed inset-x-0 top-0 z-50">
      <div className="container-header relative mt-3 flex h-16 items-center glass rounded-pill bg-white/85 px-4 max-lg:backdrop-blur-none lg:mt-[calc(34*var(--u))] lg:h-[calc(72*var(--u))] lg:bg-glass lg:px-0">
        {/* Logo + soft glow */}
        <Link
          href="/"
          aria-label="One Global Hospitality — home"
          className="relative block h-10 w-[73px] shrink-0 lg:absolute lg:top-[calc(11*var(--u))] lg:left-[calc(33*var(--u))] lg:h-[calc(50*var(--u))] lg:w-[calc(91*var(--u))]"
        >
          <Image
            src="/images/hero/logo-glow.svg"
            alt=""
            width={89}
            height={50}
            className="pointer-events-none absolute top-[-4%] left-[-17%] h-full w-auto"
            aria-hidden
          />
          <Image
            src="/images/hero/logo.png"
            alt="One Global Hospitality"
            width={480}
            height={265}
            priority
            className="relative h-full w-full object-contain"
          />
        </Link>

        {/* Desktop nav (Figma "Nav": 18px Poppins, 78px gaps, centred +33px right of bar centre) */}
        <nav
          aria-label="Main"
          className="absolute top-1/2 left-1/2 hidden items-center gap-[calc(78*var(--u))] lg:flex"
          style={{ transform: "translate(calc(-50% + 33.5 * var(--u)), -50%)" }}
        >
          {NAV.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`text-[calc(18*var(--u))] whitespace-nowrap transition-colors ${
                  active ? "text-gradient-nav font-semibold" : "text-text hover:text-brand-deep"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Contact button, desktop only: on phones it is in the menu (Figma "Get Started Button": 138 × 52, gradient, 17px) */}
        <PillButton
          href="/contact"
          className="max-lg:hidden lg:absolute lg:top-[calc(10*var(--u))] lg:right-[calc(12*var(--u))] lg:flex lg:h-[calc(52*var(--u))] lg:w-[calc(138*var(--u))] lg:px-0 lg:text-[calc(17*var(--u))]"
        >
          Contact Us
        </PillButton>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          className="ml-auto flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-full lg:hidden"
        >
          <span className={`h-0.5 w-5 bg-ink transition-transform ${open ? "translate-y-1 rotate-45" : ""}`} />
          <span className={`h-0.5 w-5 bg-ink transition-transform ${open ? "-translate-y-1 -rotate-45" : ""}`} />
        </button>
      </div>

      {/* Mobile nav panel */}
      {open && (
        <nav
          id="mobile-nav"
          aria-label="Main"
          // any link in it closes the menu, Contact Us included
          onClick={(e) => (e.target as Element).closest("a") && setOpen(false)}
          className="glass mx-3 mt-2 flex flex-col gap-1 rounded-3xl bg-white/95 backdrop-blur-none p-4 lg:hidden"
        >
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-xl px-3 py-2 text-text hover:bg-ice"
            >
              {item.label === "HOME" ? "Home" : item.label}
            </Link>
          ))}
          <PillButton href="/contact" className="mt-2 h-12">
            Contact Us
          </PillButton>
        </nav>
      )}
    </header>
  );
}
