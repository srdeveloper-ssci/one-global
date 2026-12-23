"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Popover } from "radix-ui";

/**
 * Date picker: a month calendar in a Radix Popover (Radix has no date picker of its own).
 * Submits as dd-mm-yyyy under `name`. Past days can't be picked. Keyboard: arrows move by
 * day / week, Page Up / Down by month, Home / End to the ends of the week, Enter picks.
 * `className` styles the trigger, so it can match the text inputs beside it.
 */

const DAYS = [
  ["Mo", "Monday"],
  ["Tu", "Tuesday"],
  ["We", "Wednesday"],
  ["Th", "Thursday"],
  ["Fr", "Friday"],
  ["Sa", "Saturday"],
  ["Su", "Sunday"],
];
const pad = (n: number) => String(n).padStart(2, "0");
const format = (d: Date) => `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/** Same day n months away, kept inside that month (31 Jan + 1 → 28 Feb) */
const addMonths = (d: Date, n: number) => {
  const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
  return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last));
};
const weekday = (d: Date) => (d.getDay() + 6) % 7; // Monday = 0

export default function DateField({ id, name, className = "" }: { id: string; name: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<Date | null>(null);
  const text = value ? format(value) : "";

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <input type="hidden" name={name} value={text} />
      <Popover.Trigger
        id={id}
        className={`flex cursor-pointer items-center justify-between gap-3 text-left data-[state=open]:border-brand data-[state=open]:shadow-[0_0_0_3px_rgb(63_188_219/0.18)] ${className}`}
      >
        <span className={value ? "" : "text-hint"}>{text || "dd-mm-yyyy"}</span>
        <Image src="/images/contact/calendar.svg" alt="" width={20} height={20} className="size-[calc(20*var(--k))] shrink-0" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          collisionPadding={12}
          aria-label="Choose a date"
          // the calendar focuses its own current day
          onOpenAutoFocus={(e) => e.preventDefault()}
          className="form-popup z-60 w-[308px] rounded-md border border-line bg-white p-4 font-body text-ink-black shadow-[0_24px_48px_-20px_rgb(0_26_69/0.35)] outline-none [--k:1px] lg:w-[calc(340*var(--u))] lg:rounded-[calc(15*var(--u))] lg:p-[calc(18*var(--u))] lg:[--k:var(--u)]"
        >
          <Calendar
            value={value}
            onPick={(d) => {
              setValue(d);
              setOpen(false);
            }}
          />
          {value && (
            <button
              type="button"
              onClick={() => {
                setValue(null);
                setOpen(false);
              }}
              className="mt-2 cursor-pointer rounded-sm px-2 py-1 text-[calc(14*var(--k))] text-ocean underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-electric"
            >
              Clear date
            </button>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** Only mounted while the popover is open, so reading today's date never runs on the server. */
function Calendar({ value, onPick }: { value: Date | null; onPick: (d: Date) => void }) {
  const [today] = useState(() => addDays(new Date(), 0));
  const [cursor, setCursor] = useState(value ?? today);
  const grid = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(true); // focus follows the cursor on open and on key moves only

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus({ preventScroll: true });
  }, [cursor]);

  const go = (d: Date) => setCursor(d < today ? today : d);
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const count = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array<null>(weekday(first)).fill(null),
    ...Array.from({ length: count }, (_, i) => addDays(first, i)),
  ];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));

  const onKeyDown = (e: React.KeyboardEvent) => {
    const next = {
      ArrowLeft: () => addDays(cursor, -1),
      ArrowRight: () => addDays(cursor, 1),
      ArrowUp: () => addDays(cursor, -7),
      ArrowDown: () => addDays(cursor, 7),
      Home: () => addDays(cursor, -weekday(cursor)),
      End: () => addDays(cursor, 6 - weekday(cursor)),
      PageUp: () => addMonths(cursor, -1),
      PageDown: () => addMonths(cursor, 1),
    }[e.key];
    if (!next) return;
    e.preventDefault();
    moveFocus.current = true;
    go(next());
  };

  const nav =
    "flex size-[calc(36*var(--k))] cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-mist focus-visible:outline-2 focus-visible:outline-electric disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent";
  const cell = "flex h-[calc(38*var(--k))] flex-1 items-center justify-center";

  return (
    <>
      <div className="flex items-center justify-between">
        <button type="button" aria-label="Previous month" disabled={first <= today} onClick={() => go(addMonths(cursor, -1))} className={nav}>
          <Image src="/images/contact/chevron.svg" alt="" width={18} height={18} className="size-[calc(20*var(--k))] rotate-90" />
        </button>
        <p aria-live="polite" className="text-[calc(16*var(--k))] font-bold">
          {cursor.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
        </p>
        <button type="button" aria-label="Next month" onClick={() => go(addMonths(cursor, 1))} className={nav}>
          <Image src="/images/contact/chevron.svg" alt="" width={18} height={18} className="size-[calc(20*var(--k))] -rotate-90" />
        </button>
      </div>
      <div ref={grid} role="grid" aria-label="Calendar" onKeyDown={onKeyDown} className="mt-2 text-[calc(15*var(--k))]">
        <div role="row" className="flex">
          {DAYS.map(([short, long]) => (
            <span key={short} role="columnheader" aria-label={long} className={`${cell} text-[calc(13*var(--k))] text-graphite`}>
              {short}
            </span>
          ))}
        </div>
        {weeks.map((week, w) => (
          <div key={w} role="row" className="flex">
            {week.map((d, i) => {
              if (!d) return <span key={i} role="gridcell" className={cell} />;
              const picked = value?.getTime() === d.getTime();
              const isToday = today.getTime() === d.getTime();
              return (
                <span key={i} role="gridcell" aria-selected={picked} className={cell}>
                  <button
                    type="button"
                    disabled={d < today}
                    tabIndex={cursor.getTime() === d.getTime() ? 0 : -1}
                    aria-current={isToday ? "date" : undefined}
                    aria-label={d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                    onClick={() => onPick(d)}
                    className={`size-[calc(36*var(--k))] cursor-pointer rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-electric disabled:cursor-default disabled:text-hint/50 ${
                      picked ? "bg-ocean font-bold text-white" : `enabled:hover:bg-mist ${isToday ? "ring-1 ring-brand" : ""}`
                    }`}
                  >
                    {d.getDate()}
                  </button>
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </>
  );
}
