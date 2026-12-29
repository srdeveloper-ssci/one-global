import Image from "next/image";

type Props = {
  /** Use "\n" to choose where it breaks: keep lines short, the disc turns pale toward its rim */
  label: string;
  /** Renders a link when set; otherwise a decorative (aria-hidden) element. */
  href?: string;
  /** Position/visibility classes. The caller must position it (e.g. `absolute`). */
  className?: string;
};

/**
 * Round frosted-glass badge with a spinning ring and a down arrow —
 * Figma "EXPLORE OUR BRANDS" (hero) / "OUR BRANDS" (Brands section), 127 × 126.
 * Desktop-only element sized in Figma px (--u).
 */
export function GlassBadge({ label, href, className = "" }: Props) {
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
      {/* Label + arrow, centred in the disc as one group */}
      <span className="absolute inset-0 flex flex-col items-center justify-center gap-[calc(9*var(--u))]">
        <span className="max-w-[calc(104*var(--u))] text-center font-dm text-[calc(14*var(--u))] leading-[1.172] font-semibold whitespace-pre-line text-white">
          {label}
        </span>
        {/* the file is a right-pointing 18 × 7 arrow: turned inside a box of its real, upright size */}
        <span className="relative h-[calc(18*var(--u))] w-[calc(7*var(--u))] transition-transform duration-300 group-hover:translate-y-1">
          <Image src="/images/hero/arrow-down.svg" alt="" width={18} height={7} className="absolute top-1/2 left-1/2 w-[calc(18*var(--u))] max-w-none -translate-1/2 rotate-90" />
        </span>
      </span>
    </Tag>
  );
}
