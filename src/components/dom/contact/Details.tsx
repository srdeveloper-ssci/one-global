"use client";

import Image from "next/image";
import { useRef } from "react";
import HazeBlob from "@/components/dom/about/HazeBlob";
import { CONTACT } from "./data";
import { Eyebrow, Heading, useReveal } from "./shared";

/*
 * Contact details — Figma "Contact", y 640 → 1400: six info cards (2 × 3, 350 wide, gap 18/20)
 * and the map (564 × 458) to their right. Sizes use --k: Figma px on mobile, --u on desktop.
 * The map is the design's placeholder image, linked to Google Maps.
 */

type Item = { title: string; value: React.ReactNode; href?: string };

const ITEMS: Item[] = [
  {
    title: "CORPORATE OFFICE",
    value: (
      <address className="not-italic">
        {CONTACT.office.map((l) => (
          <span key={l} className="block">
            {l}
          </span>
        ))}
      </address>
    ),
  },
  { title: "GENERAL EMAIL", value: CONTACT.generalEmail, href: CONTACT.generalHref },
  { title: "BUSINESS & PARTNERSHIPS", value: CONTACT.businessEmail, href: CONTACT.businessHref },
  { title: "CAREERS", value: CONTACT.careersEmail, href: CONTACT.careersHref },
  { title: "PHONE", value: CONTACT.phone, href: CONTACT.phoneHref },
  { title: "OFFICE HOURS", value: CONTACT.hours },
];

export default function ContactDetails() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  return (
    <section
      ref={root}
      id="contact-details"
      aria-labelledby="contact-details-title"
      className="relative scroll-mt-24 py-16 [--k:1px] lg:pt-[calc(49*var(--u))] lg:pb-[calc(127*var(--u))] lg:[--k:var(--u)]"
    >
      {/* Haze blob at (1361, 1193), 305 wide */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20">
        <HazeBlob size={305} className="-right-[30%] bottom-0 lg:right-auto lg:bottom-auto lg:top-[calc(553*var(--u))] lg:left-[calc(1361*var(--u))]" />
      </div>

      <div className="mx-auto w-full px-(--gutter) lg:w-[calc(1512*var(--u))] lg:px-[calc(103*var(--u))]">
        {/* Figma says "ABOUT US" here (template leftover) — copy question, see CLAUDE.md */}
        <Eyebrow className="lg:ml-[calc(5*var(--u))]">GET IN TOUCH</Eyebrow>
        <Heading id="contact-details-title" className="mt-2 lg:mt-[calc(6*var(--u))]">
          CONTACT DETAILS
        </Heading>

        <div className="mt-8 grid gap-6 lg:mt-[calc(41*var(--u))] lg:grid-cols-[calc(718*var(--u))_1fr] lg:gap-[calc(36*var(--u))]">
          <ul className="grid gap-[calc(18*var(--k))] sm:grid-cols-2 lg:gap-x-[calc(18*var(--k))] lg:gap-y-[calc(20*var(--k))]">
            {ITEMS.map((it) => (
              <li
                key={it.title}
                data-reveal
                className="rounded-xl border-[1.5px] border-line bg-white p-[calc(22.5*var(--k))] transition-shadow duration-300 hover:shadow-accent lg:rounded-[calc(25*var(--u))]"
              >
                <div className="flex items-center gap-[calc(12*var(--k))]">
                  <span className="flex size-[calc(34*var(--k))] shrink-0 items-center justify-center rounded-sm bg-electric/8">
                    <Image src="/images/contact/clock.svg" alt="" width={22} height={22} className="size-[calc(22*var(--k))]" />
                  </span>
                  <h3 className="font-body text-[calc(14*var(--k))] leading-[calc(20*var(--k))] font-bold tracking-[0.057em] text-black">
                    {it.title}
                  </h3>
                </div>
                <div className="mt-[calc(16*var(--k))] pl-[calc(46*var(--k))] font-body text-ink-black">
                  {it.href ? (
                    <a
                      href={it.href}
                      className="text-[calc(18*var(--k))] leading-[calc(26*var(--k))] break-words text-brand underline underline-offset-2 hover:text-electric"
                    >
                      {it.value}
                    </a>
                  ) : (
                    <div className={it.title === "CORPORATE OFFICE" ? "text-[calc(15*var(--k))] leading-[calc(26*var(--k))]" : "text-[calc(18*var(--k))] leading-[calc(26*var(--k))]"}>
                      {it.value}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>

          {/* Map — 564 × 458, radius 33, dashed border; image 602 × 662 offset (−14, −121) */}
          <a
            href={CONTACT.mapHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open the One Global Hospitality office in Google Maps (opens in a new tab)"
            data-reveal
            className="group relative block aspect-[564/458] overflow-hidden rounded-[calc(33*var(--k))] border-[1.5px] border-dashed border-[#b8b5af] bg-map focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
          >
            <Image
              src="/images/contact/map.webp"
              alt=""
              width={569}
              height={626}
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="absolute top-[-26.4%] left-[-2.5%] h-[144.5%] w-[106.7%] max-w-none object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
          </a>
        </div>
      </div>
    </section>
  );
}
