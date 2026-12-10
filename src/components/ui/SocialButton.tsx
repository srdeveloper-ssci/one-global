"use client";

import Image from "next/image";
import { gsap } from "@/lib/gsap";

/**
 * Round glass social button (footer). On hover / keyboard focus the platform's colour
 * (`brand`) rises from the bottom, the icon turns white and tilts, a shine sweeps across
 * and the disc glows in `glow`. A magnetic pull draws the disc toward the mouse, the icon
 * travelling a little further for depth. Reduced motion: colour change only.
 */
export default function SocialButton({
  label,
  href,
  icon,
  brand,
  glow,
  className = "",
  iconClassName = "",
}: {
  label: string;
  href: string;
  icon: string;
  /** CSS background for the hover fill (colour or gradient) */
  brand: string;
  /** glow colour under the disc on hover */
  glow: string;
  className?: string;
  iconClassName?: string;
}) {
  const move = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (
      e.pointerType !== "mouse" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const a = e.currentTarget;
    const r = a.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    gsap.to(a, {
      x: dx * 0.35,
      y: dy * 0.35 - 3,
      duration: 0.4,
      ease: "power3.out",
      overwrite: "auto",
    });
    gsap.to(a.querySelector("[data-icon]"), {
      x: dx * 0.18,
      y: dy * 0.18,
      duration: 0.4,
      ease: "power3.out",
      overwrite: "auto",
    });
  };

  const leave = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const a = e.currentTarget;
    gsap.to([a, a.querySelector("[data-icon]")], {
      x: 0,
      y: 0,
      duration: 0.8,
      ease: "elastic.out(1, 0.4)",
      overwrite: "auto",
    });
  };

  return (
    <a
      href={href}
      aria-label={label}
      onPointerMove={move}
      onPointerLeave={leave}
      className={`group relative grid place-items-center overflow-hidden rounded-full border border-sky/35 bg-white/55 shadow-[0_6px_14px_-6px_rgb(0_26_69/0.18),inset_0_1px_0_rgb(255_255_255/0.9)] backdrop-blur-[8px] transition-[box-shadow,border-color] duration-450 hover:border-transparent hover:shadow-[0_12px_22px_-8px_var(--glow),0_0_0_4px_rgb(255_255_255/0.5)] focus-visible:border-transparent focus-visible:shadow-[0_12px_22px_-8px_var(--glow)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric ${className}`}
      style={{ ["--brand" as string]: brand, ["--glow" as string]: glow }}
    >
      {/* platform colour, rising from below */}
      <span
        aria-hidden
        className="absolute inset-0 [background:var(--brand)] transition-[clip-path] duration-550 ease-[cubic-bezier(0.22,1,0.36,1)] [clip-path:circle(0%_at_50%_110%)] group-hover:[clip-path:circle(150%_at_50%_110%)] group-focus-visible:[clip-path:circle(150%_at_50%_110%)] motion-reduce:transition-none"
      />
      {/* shine sweep */}
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-[20%] -translate-x-[110%] bg-[linear-gradient(115deg,transparent_35%,rgb(255_255_255/0.65)_50%,transparent_65%)] group-hover:translate-x-[110%] group-hover:transition-transform group-hover:delay-100 group-hover:duration-700 motion-reduce:hidden"
      />
      {/* wrapper takes the magnetic offset; the img keeps its hover scale/tilt */}
      <span data-icon className="relative grid place-items-center">
        <Image
          src={icon}
          alt=""
          width={64}
          height={64}
          className={`transition-[filter,scale,rotate] duration-350 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-rotate-6 group-hover:scale-112 group-hover:brightness-0 group-hover:invert group-focus-visible:brightness-0 group-focus-visible:invert motion-reduce:group-hover:scale-100 motion-reduce:group-hover:rotate-0 ${iconClassName}`}
        />
      </span>
    </a>
  );
}
