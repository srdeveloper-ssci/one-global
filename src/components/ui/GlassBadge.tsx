import Image from "next/image";

type Props = {
  label: string;
  /** Renders a link when set; otherwise a decorative (aria-hidden) element. */
  href?: string;
  /** Position/visibility classes. The caller must position it (e.g. `absolute`). */
  className?: string;
  /** Label top offset in Figma px: 45 for a two-line label, 54 for one line. */
  labelTop?: number;
};

/**
 * Round frosted-glass badge with a spinning ring and a down arrow —
 * Figma "EXPLORE OUR BRANDS" (hero) / "OUR BRANDS" (Brands section), 127 × 126.
 * Desktop-only element sized in Figma px (--u).
 */
export function GlassBadge({ label, href, className = "", labelTop = 45 }: Props) {
  const Tag = href ? "a" : "div";
  return (
    <Tag
      href={href}
      aria-hidden={href ? undefined : true}
      className={`group h-[calc(126*var(--u))] w-[calc(127*var(--u))] ${className}`}
    >
      <Image
        src="/images/hero/badge-fill.png"
        alt=""
        width={111}
        height={100}
        className="absolute top-[calc(13*var(--u))] left-[calc(10*var(--u))] h-[calc(100*var(--u))] w-[calc(111*var(--u))] transition-transform duration-500 group-hover:scale-105"
      />
      {/* Frosted glass disc over the fill (Figma "Blur_bottom": blur 12, white 6%, #6fc4d9 border) */}
      <span className="absolute inset-0 rounded-full border-[0.5px] border-glass-edge bg-white/[0.06] backdrop-blur-[calc(12*var(--u))]" />
      <Image
        src="/images/hero/badge-ring.svg"
        alt=""
        width={127}
        height={126}
        className="absolute inset-0 h-full w-full motion-safe:animate-[spin_24s_linear_infinite]"
      />
      {[
        [75, 123],
        [2, 41],
        [113, 24],
      ].map(([x, y]) => (
        <Image
          key={`${x}-${y}`}
          src="/images/hero/badge-dot.svg"
          alt=""
          width={3}
          height={3}
          className="absolute h-[calc(3*var(--u))] w-[calc(3*var(--u))]"
          style={{ left: `calc(${x} * var(--u))`, top: `calc(${y} * var(--u))` }}
        />
      ))}
      <span
        className="absolute left-[calc(12*var(--u))] w-[calc(104*var(--u))] text-center font-dm text-[calc(14*var(--u))] leading-[1.172] font-semibold text-white"
        style={{ top: `calc(${labelTop} * var(--u))` }}
      >
        {label}
      </span>
      <Image
        src="/images/hero/arrow-down.svg"
        alt=""
        width={18}
        height={7}
        className="absolute top-[calc(91*var(--u))] left-[calc(55*var(--u))] w-[calc(18*var(--u))] rotate-90 transition-transform duration-300 group-hover:translate-y-1"
      />
    </Tag>
  );
}
