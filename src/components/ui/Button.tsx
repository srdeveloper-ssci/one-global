import Image from "next/image";
import Link from "next/link";

type BaseProps = {
  href: string;
  children: React.ReactNode;
  className?: string;
};

/**
 * Gradient pill — Figma "Contact Us" (138 × 52, radius 40, 17px Poppins, white).
 * Size it from the call site (e.g. `h-[52px] px-5` or --u based on desktop).
 */
export function PillButton({ href, children, className = "" }: BaseProps) {
  return (
    <Link
      href={href}
      className={`bg-gradient-button inline-flex items-center justify-center rounded-3xl px-5 text-white transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric ${className}`}
    >
      {children}
    </Link>
  );
}

/**
 * Outline pill with navy arrow disc — Figma "Plan an Events" / "KNOW MORE" / "Contact Us"
 * (177 × 45, 1px #183c65 border, radius 85, 47 × 45 navy disc).
 * `size="design"` scales with --u on desktop (for Figma-coordinate layouts).
 * `disc="end"`: disc at the right end (hero). `disc="drop"`: centred label, disc
 * hanging below the pill's centre (KNOW MORE / section CTAs, disc top = pill top + 34).
 */
export function ArrowButton({
  href,
  children,
  className = "",
  size = "fixed",
  disc = "end",
}: BaseProps & { size?: "fixed" | "design"; disc?: "end" | "drop" }) {
  const scaled = size === "design";
  const drop = disc === "drop";
  return (
    <Link
      href={href}
      className={`group relative inline-flex h-[45px] w-[177px] items-center rounded-pill border border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric ${
        drop ? "mb-[34px] justify-center" : "justify-between pl-[15px]"
      } ${scaled ? "lg:h-[calc(45*var(--u))] lg:w-[calc(177*var(--u))]" : ""} ${
        scaled && drop ? "lg:mb-[calc(34*var(--u))]" : ""
      } ${scaled && !drop ? "lg:pl-[calc(15*var(--u))]" : ""} ${className}`}
    >
      <span className={`text-copy-sm leading-[26px] text-ink ${scaled ? "lg:text-[calc(15*var(--u))]" : ""}`}>
        {children}
      </span>
      <span
        className={`flex h-[45px] w-[47px] items-center justify-center rounded-pill border border-ink bg-navy transition-transform duration-300 group-hover:rotate-45 ${
          drop ? "absolute top-[34px] left-1/2 -ml-[23.5px]" : "-mr-px"
        } ${scaled ? "lg:h-[calc(45*var(--u))] lg:w-[calc(47*var(--u))]" : ""} ${
          scaled && drop ? "lg:top-[calc(34*var(--u))] lg:-ml-[calc(23.5*var(--u))]" : ""
        }`}
      >
        <Image
          src="/images/hero/arrow-right.svg"
          alt=""
          width={18}
          height={7}
          className={`-rotate-45 ${scaled ? "lg:w-[calc(18*var(--u))]" : ""}`}
        />
      </span>
    </Link>
  );
}
