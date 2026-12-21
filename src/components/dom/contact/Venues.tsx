"use client";

import { useRef } from "react";
import HazeBlob from "@/components/dom/about/HazeBlob";
import { VENUES } from "./data";
import { Eyebrow, Heading, useReveal } from "./shared";

/*
 * Venue contacts — Figma "Contact", y 2300 → 2980: three cards (422 × 378, gap 26, radius 18)
 * with a cyan gradient header. Sizes use --k: Figma px on mobile, --u on desktop.
 */

const fieldLabel =
  "font-body text-[calc(13*var(--k))] leading-[calc(20*var(--k))] font-bold tracking-[0.092em] text-graphite";
const fieldValue = "mt-[calc(2*var(--k))] font-body text-[calc(17*var(--k))] leading-[calc(25*var(--k))]";
const link = "break-words text-brand-soft underline underline-offset-2 hover:text-electric";

export default function Venues() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  return (
    <section
      ref={root}
      aria-labelledby="venues-title"
      className="relative py-16 [--k:1px] lg:pt-[calc(62*var(--u))] lg:pb-[calc(72*var(--u))] lg:[--k:var(--u)]"
    >
      {/* Haze blob at (1365, 2919), 210 wide */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20">
        <HazeBlob size={210} className="-right-[20%] bottom-0 lg:right-auto lg:bottom-auto lg:top-[calc(619*var(--u))] lg:left-[calc(1365*var(--u))]" />
      </div>

      <div className="mx-auto w-full px-(--gutter) lg:w-[calc(1512*var(--u))] lg:px-[calc(113*var(--u))]">
        <Eyebrow>OUR VENUES</Eyebrow>
        <Heading id="venues-title" className="mt-[calc(2*var(--k))]">
          VENUE CONTACTS
        </Heading>
        <p data-reveal className="mt-[calc(17*var(--k))] font-body text-[calc(18*var(--k))] leading-[calc(26*var(--k))] text-graphite">
          Booking a table, a game session or a party at one venue? Reach the venue team directly.
        </p>

        <ul className="mt-[calc(44*var(--k))] grid gap-[calc(26*var(--k))] md:grid-cols-3">
          {VENUES.map((v) => (
            <li
              key={v.name}
              data-reveal
              className="group overflow-hidden rounded-[calc(18*var(--k))] border-[1.5px] border-line bg-white pb-[calc(28*var(--k))] transition-[box-shadow,translate] duration-300 hover:-translate-y-1 hover:shadow-accent lg:min-h-[calc(378*var(--u))]"
            >
              {/* Header — 120 tall, #50bcdb → #43aed1 */}
              <div className="bg-gradient-venue -mx-[1.5px] -mt-[1.5px] h-[calc(120*var(--k))] px-[calc(28*var(--k))] pt-[calc(26*var(--k))] font-body font-bold text-white">
                <p className="text-[calc(14*var(--k))] leading-[calc(20*var(--k))] tracking-[0.143em]">{v.tag}</p>
                <h3 className="mt-[calc(6*var(--k))] text-[calc(28*var(--k))] leading-[calc(36*var(--k))]">{v.name}</h3>
              </div>

              <dl className="space-y-[calc(22*var(--k))] px-[calc(26.5*var(--k))] pt-[calc(26*var(--k))]">
                <div>
                  <dt className={fieldLabel}>ADDRESS</dt>
                  <dd className={`${fieldValue} text-ink-black`}>
                    <address className="not-italic">{v.address}</address>
                  </dd>
                </div>
                <div>
                  <dt className={fieldLabel}>PHONE</dt>
                  <dd className={fieldValue}>
                    {v.phoneHref ? <a href={v.phoneHref} className={link}>{v.phone}</a> : <span className="text-brand-soft">{v.phone}</span>}
                  </dd>
                </div>
                <div>
                  <dt className={fieldLabel}>EMAIL</dt>
                  <dd className={fieldValue}>
                    {v.emailHref ? <a href={v.emailHref} className={link}>{v.email}</a> : <span className="text-brand-soft">{v.email}</span>}
                  </dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
