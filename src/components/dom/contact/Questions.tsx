"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import HazeBlob from "@/components/dom/about/HazeBlob";
import { CONTACT } from "./data";
import { Eyebrow, Heading, useReveal } from "./shared";

/*
 * Contact FAQ — Figma "Contact", y 2980 → 3900: centred accordion of 966-wide cards
 * (radius 34). The open card wears a pale cyan gradient and a × icon; closed cards are white
 * with a hairline border and a + icon. One open at a time.
 * Figma repeats "Does One Global Hospitality offer franchises?" three times with no answer:
 * questions 3–4 and answers 2–4 are PLACEHOLDERS.
 */

const QA: { q: string; a: React.ReactNode }[] = [
  {
    q: "How do I book a corporate event with One Global Hospitality?",
    a: (
      <>
        Fill the enquiry form with “Corporate event” selected, or email{" "}
        <a href={CONTACT.businessHref} className="text-brand-soft underline underline-offset-2 hover:text-electric">
          {CONTACT.businessEmail}
        </a>
        . The events team shares packages across One Global Hospitality’s venues based on group size, date and budget.
      </>
    ),
  },
  {
    q: "Does One Global Hospitality offer franchises?",
    a: "Yes — choose “Franchise” as the enquiry type in the form above and our business team will share the details.",
  },
  {
    q: "Can I book a birthday party at one of your venues?",
    a: "Absolutely. Pick “Birthday party” and your preferred brand in the form, add the date and group size, and the venue team will get back to you.",
  },
  {
    q: "How do I apply for a job with One Global Hospitality?",
    a: (
      <>
        Send your CV to{" "}
        <a href={CONTACT.careersHref} className="text-brand-soft underline underline-offset-2 hover:text-electric">
          {CONTACT.careersEmail}
        </a>{" "}
        with the role or venue you are interested in.
      </>
    ),
  },
];

export default function Questions() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(0);
  const uid = useId();
  useReveal(root);

  return (
    <section
      ref={root}
      aria-labelledby="contact-faq-title"
      className="relative py-16 text-center [--k:1px] lg:pt-[calc(72*var(--u))] lg:pb-[calc(150*var(--u))] lg:[--k:var(--u)]"
    >
      {/* Haze blob at (−182, 3618), 393 wide */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20">
        <HazeBlob className="bottom-0 -left-[30%] lg:bottom-auto lg:top-[calc(638*var(--u))] lg:left-[calc(-182*var(--u))]" />
      </div>

      <div className="mx-auto w-full px-(--gutter) lg:w-[calc(966*var(--u))] lg:px-0">
        <Eyebrow className="pl-[0.75em]">FAQ</Eyebrow>
        <Heading id="contact-faq-title" className="mt-[calc(2*var(--k))]">
          CONTACT QUESTIONS
        </Heading>

        <ul className="mt-[calc(57*var(--k))] space-y-[calc(24*var(--k))] text-left">
          {QA.map((item, i) => {
            const isOpen = open === i;
            const btn = `${uid}-q${i}`;
            const panel = `${uid}-a${i}`;
            return (
              <li
                key={item.q}
                data-reveal
                className={`rounded-[calc(34*var(--k))] border-[1.5px] transition-[background-color,border-color,box-shadow] duration-500 ${
                  isOpen ? "bg-gradient-faq-open border-transparent shadow-float" : "border-line bg-white hover:border-glass-edge"
                }`}
              >
                <h3>
                  <button
                    id={btn}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panel}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    className="flex w-full cursor-pointer items-center justify-between gap-6 rounded-[calc(34*var(--k))] px-[calc(26.5*var(--k))] py-[calc(32.5*var(--k))] text-left font-body text-[calc(20*var(--k))] leading-[calc(29*var(--k))] font-bold text-ink-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
                  >
                    {item.q}
                    <span className="relative size-[calc(20*var(--k))] shrink-0">
                      <Image
                        src="/images/contact/expand.svg"
                        alt=""
                        width={20}
                        height={20}
                        className={`absolute inset-0 size-full transition-[opacity,rotate] duration-300 ${isOpen ? "rotate-90 opacity-0" : ""}`}
                      />
                      <Image
                        src="/images/contact/close.svg"
                        alt=""
                        width={18}
                        height={18}
                        className={`absolute top-px left-px size-[calc(18*var(--k))] transition-[opacity,rotate] duration-300 ${isOpen ? "" : "-rotate-90 opacity-0"}`}
                      />
                    </span>
                  </button>
                </h3>
                <div
                  id={panel}
                  role="region"
                  aria-labelledby={btn}
                  className={`grid transition-[grid-template-rows] duration-500 ease-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                >
                  <div className="overflow-hidden" inert={!isOpen}>
                    <p className="-mt-[calc(1*var(--k))] px-[calc(26.5*var(--k))] pb-[calc(26.5*var(--k))] font-body text-[calc(18*var(--k))] leading-[calc(29*var(--k))] text-graphite lg:pr-[calc(28*var(--u))]">
                      {item.a}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
