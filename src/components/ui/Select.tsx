"use client";

import Image from "next/image";
import { Select as RadixSelect } from "radix-ui";

/**
 * Dropdown (Radix Select) in the site's form style. `className` styles the trigger, so it can
 * match the text inputs beside it. With `name` set it submits with the form like a native select.
 * The list is portalled to <body>, so it sets its own --k (Figma px on mobile, --u on desktop).
 */
export default function Select({
  id,
  name,
  options,
  defaultValue,
  className = "",
}: {
  id: string;
  name: string;
  options: string[];
  defaultValue?: string;
  className?: string;
}) {
  return (
    <RadixSelect.Root name={name} defaultValue={defaultValue}>
      <RadixSelect.Trigger
        id={id}
        className={`group flex cursor-pointer items-center justify-between gap-3 text-left data-[state=open]:border-brand data-[state=open]:shadow-[0_0_0_3px_rgb(63_188_219/0.18)] ${className}`}
      >
        <span className="truncate">
          <RadixSelect.Value />
        </span>
        <RadixSelect.Icon asChild>
          <Image
            src="/images/contact/chevron.svg"
            alt=""
            width={18}
            height={18}
            className="size-[calc(18*var(--k))] shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-180"
          />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
      <RadixSelect.Portal>
        <RadixSelect.Content
          position="popper"
          sideOffset={6}
          collisionPadding={12}
          data-lenis-prevent
          className="form-popup z-60 max-h-(--radix-select-content-available-height) w-(--radix-select-trigger-width) overflow-hidden rounded-md border border-line bg-white shadow-[0_24px_48px_-20px_rgb(0_26_69/0.35)] [--k:1px] lg:rounded-[calc(15*var(--u))] lg:[--k:var(--u)]"
        >
          <RadixSelect.Viewport className="p-[calc(6*var(--k))]">
            {options.map((o) => (
              <RadixSelect.Item
                key={o}
                value={o}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-[calc(10*var(--k))] px-[calc(10*var(--k))] py-[calc(9*var(--k))] font-body text-[calc(17*var(--k))] leading-[calc(24*var(--k))] text-ink-black outline-none select-none data-[highlighted]:bg-mist data-[state=checked]:font-bold data-[state=checked]:text-ocean"
              >
                <RadixSelect.ItemText>{o}</RadixSelect.ItemText>
                <RadixSelect.ItemIndicator>
                  <Image src="/images/contact/check.svg" alt="" width={20} height={20} className="size-[calc(18*var(--k))]" />
                </RadixSelect.ItemIndicator>
              </RadixSelect.Item>
            ))}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
}
