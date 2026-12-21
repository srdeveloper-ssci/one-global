"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import HazeBlob from "@/components/dom/about/HazeBlob";
import { BRANDS, CONTACT, ENQUIRY_TYPES } from "./data";
import { Eyebrow, useReveal } from "./shared";

/*
 * Enquiry form — Figma "Contact", y 1400 → 2300: intro column (494 wide at x 103) and the
 * form panel (824 × 742 at x 646, radius 42, 2-column fields 358 wide, gap 26).
 * Sizes use --k: Figma px on mobile, --u on desktop.
 *
 * There is no backend yet: submitting opens the visitor's mail app with the enquiry filled in,
 * addressed to the general email (CONTACT.generalHref — still a PLACEHOLDER). Swap handleSubmit
 * for a server action / form endpoint when one exists.
 */

const label = "block font-body text-[calc(14*var(--k))] leading-[calc(20*var(--k))] font-bold text-graphite";
const field =
  "mt-[calc(6*var(--k))] block h-[calc(54*var(--k))] w-full rounded-md border-[1.5px] border-field bg-white px-[calc(14.5*var(--k))] font-body text-[calc(17*var(--k))] leading-[calc(25*var(--k))] text-ink-black placeholder:text-hint/70 transition-[border-color,box-shadow] duration-200 outline-none focus:border-brand focus:shadow-[0_0_0_3px_rgb(63_188_219/0.18)] lg:rounded-[calc(15*var(--u))]";

const POINTS = [`Reply within ${CONTACT.reply}`, "Packages shared by group size, date and budget"];

export default function EnquiryForm() {
  const root = useRef<HTMLElement>(null);
  const [opened, setOpened] = useState(false);
  useReveal(root);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const get = (k: string) => String(d.get(k) ?? "").trim();
    const body = [
      `Name: ${get("name")}`,
      `Phone: ${get("phone")}`,
      `Email: ${get("email")}`,
      `City: ${get("city")}`,
      `Enquiry type: ${get("type")}`,
      `Preferred brand: ${get("brand")}`,
      `Preferred date: ${get("date") || "—"}`,
      "",
      get("message"),
    ].join("\n");
    const subject = `${get("type")} enquiry — ${get("name")}`;
    window.open(`${CONTACT.generalHref}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, "_self");
    setOpened(true);
  }

  return (
    <section
      ref={root}
      aria-labelledby="enquiry-title"
      className="relative py-16 [--k:1px] lg:pt-[calc(108*var(--u))] lg:pb-[calc(50*var(--u))] lg:[--k:var(--u)]"
    >
      {/* Haze blob at (−55, 1898), 393 wide */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20">
        <HazeBlob className="top-[30%] -left-[30%] lg:top-[calc(498*var(--u))] lg:left-[calc(-55*var(--u))]" />
      </div>

      <div className="mx-auto grid w-full gap-10 px-(--gutter) lg:w-[calc(1512*var(--u))] lg:grid-cols-[calc(494*var(--u))_calc(824*var(--u))] lg:gap-[calc(49*var(--u))] lg:px-[calc(103*var(--u))]">
        <div>
          {/* Figma: "ENQUIREY FORM" (typo fixed) */}
          <Eyebrow>ENQUIRY FORM</Eyebrow>
          {/* Arial Bold 38 / 51 */}
          <h2
            id="enquiry-title"
            data-reveal
            className="mt-[calc(29*var(--k))] font-body text-[30px] leading-[1.3] font-bold text-ink-black lg:text-[calc(38*var(--u))] lg:leading-[calc(51*var(--u))]"
          >
            TELL US WHAT YOU ARE
            <br className="hidden lg:block" /> PLANNING
          </h2>
          {/* Arial 18 / 28, 470 wide */}
          <p data-reveal className="mt-[calc(18*var(--k))] max-w-[calc(470*var(--k))] font-body text-[calc(18*var(--k))] leading-[calc(28*var(--k))] text-graphite">
            Venue bookings, corporate events, birthday parties, partnerships or careers. Share a few details and the
            right team will get back to you.
          </p>
          <ul className="mt-[calc(28*var(--k))] space-y-[calc(11*var(--k))]">
            {POINTS.map((p) => (
              <li key={p} data-reveal className="flex items-center gap-[calc(10*var(--k))] font-body text-[calc(17*var(--k))] leading-[calc(25*var(--k))] text-graphite">
                <Image src="/images/contact/check.svg" alt="" width={20} height={20} className="size-[calc(20*var(--k))] shrink-0" />
                {p}
              </li>
            ))}
          </ul>
        </div>

        <form
          onSubmit={handleSubmit}
          data-reveal
          className="rounded-3xl border-[1.5px] border-line bg-white p-[calc(24*var(--k))] sm:p-[calc(38.5*var(--k))] lg:rounded-[calc(42*var(--u))]"
        >
          <div className="grid gap-x-[calc(26*var(--k))] gap-y-[calc(20*var(--k))] sm:grid-cols-2">
            <div>
              <label htmlFor="enq-name" className={label}>Name</label>
              <input id="enq-name" name="name" required autoComplete="name" className={field} />
            </div>
            <div>
              <label htmlFor="enq-phone" className={label}>Phone</label>
              <input id="enq-phone" name="phone" type="tel" required autoComplete="tel" defaultValue="+91 " className={field} />
            </div>
            <div>
              <label htmlFor="enq-email" className={label}>Email</label>
              <input id="enq-email" name="email" type="email" required autoComplete="email" className={field} />
            </div>
            <div>
              <label htmlFor="enq-city" className={label}>City</label>
              <input id="enq-city" name="city" autoComplete="address-level2" className={field} />
            </div>
            <div>
              <label htmlFor="enq-type" className={label}>Enquiry type</label>
              <div className="relative">
                <select id="enq-type" name="type" defaultValue={ENQUIRY_TYPES[0]} className={`${field} cursor-pointer appearance-none pr-[calc(44*var(--k))]`}>
                  {ENQUIRY_TYPES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
                <Chevron />
              </div>
            </div>
            <div>
              <label htmlFor="enq-brand" className={label}>Preferred brand</label>
              <div className="relative">
                <select id="enq-brand" name="brand" defaultValue={BRANDS[0]} className={`${field} cursor-pointer appearance-none pr-[calc(44*var(--k))]`}>
                  {BRANDS.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
                <Chevron />
              </div>
            </div>
            <div>
              <label htmlFor="enq-date" className={label}>Preferred date</label>
              <div className="relative">
                {/* native picker button kept (invisible) under the Figma calendar icon */}
                <input
                  id="enq-date"
                  name="date"
                  type="date"
                  className={`${field} pr-[calc(14*var(--k))] [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0`}
                />
                <Image
                  src="/images/contact/calendar.svg"
                  alt=""
                  width={20}
                  height={20}
                  className="pointer-events-none absolute top-[calc(22*var(--k))] right-[calc(15.5*var(--k))] size-[calc(20*var(--k))]"
                />
              </div>
            </div>
            <div className="sm:col-span-2 sm:mt-[calc(4*var(--k))]">
              <label htmlFor="enq-message" className={label}>Message</label>
              <div className="relative">
                <textarea
                  id="enq-message"
                  name="message"
                  required
                  rows={5}
                  className={`${field} h-[calc(152*var(--k))] min-h-[calc(100*var(--k))] resize-y py-[calc(12*var(--k))]`}
                />
                <Image
                  src="/images/contact/resize.svg"
                  alt=""
                  width={20}
                  height={20}
                  className="pointer-events-none absolute right-[calc(3.5*var(--k))] bottom-[calc(3.5*var(--k))] size-[calc(20*var(--k))] bg-white"
                />
              </div>
            </div>
          </div>

          <div className="mt-[calc(24*var(--k))] flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-body text-[calc(14*var(--k))] leading-[calc(20*var(--k))] text-hint" aria-live="polite">
              {opened
                ? "Your mail app should have opened with the enquiry. Send it from there."
                : "We use your details only to respond to this enquiry."}
            </p>
            <button
              type="submit"
              className="bg-gradient-venue h-[calc(56*var(--k))] w-full shrink-0 cursor-pointer rounded-[calc(19*var(--k))] font-body text-[calc(18*var(--k))] leading-[calc(22*var(--k))] font-bold text-white transition-[filter,transform] duration-200 hover:brightness-110 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric sm:w-[calc(184*var(--k))]"
            >
              Send Enquiry
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

function Chevron() {
  return (
    <Image
      src="/images/contact/chevron.svg"
      alt=""
      width={18}
      height={18}
      className="pointer-events-none absolute top-[calc(24*var(--k))] right-[calc(16*var(--k))] size-[calc(18*var(--k))]"
    />
  );
}
