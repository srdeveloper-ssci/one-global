import type { Metadata } from "next";
import Image from "next/image";
import { aboutFontVariables, inter } from "@/lib/fonts";
import { ArrowButton, PillButton } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Style guide — One Global",
  robots: { index: false, follow: false },
};

/* ------------------------------------------------------------------ */
/* Data (every value below comes from the Figma audit)                 */
/* ------------------------------------------------------------------ */

const colorGroups = [
  {
    name: "Blues",
    colors: [
      { token: "navy", hex: "#001a45", cls: "bg-navy", use: "Headings, footer text, arrow discs" },
      { token: "ink", hex: "#183c65", cls: "bg-ink", use: "Outlines, outline-button text" },
      { token: "slate", hex: "#314366", cls: "bg-slate", use: "CTA copy, borders" },
      { token: "body", hex: "#2c5380", cls: "bg-body", use: "Hero paragraph" },
      { token: "body-muted", hex: "#466999", cls: "bg-body-muted", use: "Section paragraphs" },
      { token: "ocean", hex: "#1f6993", cls: "bg-ocean", use: "Button gradient end" },
      { token: "brand-deep", hex: "#1b5e89", cls: "bg-brand-deep", use: "Gradient ends, ribbon shade" },
    ],
  },
  {
    name: "Cyans",
    colors: [
      { token: "brand", hex: "#3fbcdb", cls: "bg-brand", use: "Primary brand cyan" },
      { token: "brand-soft", hex: "#4fbad9", cls: "bg-brand-soft", use: "Contact page accents" },
      { token: "sky", hex: "#4dcbe7", cls: "bg-sky", use: "Bands, bright accents" },
      { token: "electric", hex: "#00a1fe", cls: "bg-electric", use: "Links, focus rings" },
    ],
  },
  {
    name: "Light & glass",
    colors: [
      { token: "ice", hex: "#e0f9ff", cls: "bg-ice", use: "Glows" },
      { token: "mist", hex: "#eaf6fe", cls: "bg-mist", use: "Pale panels" },
      { token: "glass-border", hex: "#c9f4ff", cls: "bg-glass-border", use: "Glass hairline border" },
      { token: "glass-edge", hex: "#6fc4d9", cls: "bg-glass-edge", use: "Badge border" },
    ],
  },
  {
    name: "Neutrals",
    colors: [
      { token: "text", hex: "#313131", cls: "bg-text", use: "Nav, default text" },
      { token: "muted-strong", hex: "#464646", cls: "bg-muted-strong", use: "Card labels" },
      { token: "muted", hex: "#686868", cls: "bg-muted", use: "Captions" },
      { token: "ink-black", hex: "#101318", cls: "bg-ink-black", use: "Form input text" },
    ],
  },
];

const gradients = [
  { name: "text-gradient-hero", sample: "WHERE NORTH", spec: "109° #40bedd → #1b5e89", use: "Hero headline" },
  { name: "text-gradient-heading", sample: "DIMENSION", spec: "113° #42c1e0 → #082f5f", use: "Section title highlight" },
  { name: "text-gradient-accent", sample: "BRANDS.", spec: "90° #2bb3e0 → #254f7e", use: "Highlighted word" },
  { name: "text-gradient-cta", sample: "POSSIBILITIES.", spec: "106° #61c5e2 → #206c95", use: "Big CTA heading" },
  { name: "text-gradient-nav", sample: "HOME", spec: "224° #6fc4d9 → #314366", use: "Active nav link" },
];

const bgGradients = [
  { name: "bg-gradient-button", spec: "150° #3fbcdb → #1f6993", use: "Primary button" },
  { name: "bg-gradient-band", spec: "−81° #4e89b2 → #4dcbe7", use: "Marquee band" },
  { name: "bg-gradient-card-fade", spec: "168° #ffffff → #c7e9ff", use: "Card caption fade" },
];

const typeScale = [
  { cls: "font-display text-display-xl", label: "display-xl", spec: "Audiowide 90 / 112%", sample: "CONTACT US" },
  { cls: "font-display text-display-lg", label: "display-lg", spec: "Audiowide 70", sample: "OUR STORY" },
  { cls: "font-display text-display text-gradient-cta", label: "display", spec: "Audiowide 60 / 120%", sample: "LET'S TALK" },
  { cls: "font-display text-hero text-gradient-hero", label: "hero", spec: "Audiowide 55 / 98%", sample: "PLAY, EAT AND UNWIND" },
  { cls: "font-display text-h2 text-navy", label: "h2", spec: "Audiowide 50", sample: "A NEW DIMENSION" },
  { cls: "font-display text-h3 text-navy", label: "h3", spec: "Audiowide 40", sample: "HOSPITALITY IS HOW" },
  { cls: "font-display text-h4 text-navy", label: "h4", spec: "Audiowide 35", sample: "FOR EVERY KIND OF DAY" },
  { cls: "font-display text-band text-navy", label: "band", spec: "Audiowide 25", sample: "HOSPITALITY & PHILOSOPHY" },
  { cls: "font-sans text-lead font-light text-navy", label: "lead", spec: "Poppins 20 / 140%", sample: "Contact One Global Hospitality for bookings" },
  { cls: "font-body text-copy text-body-muted", label: "copy", spec: "Arial 18 / 26", sample: "Each brand serves a different mood and budget, with the same promise." },
  { cls: "font-sans text-copy-sm text-black", label: "copy-sm", spec: "Poppins 15 / 19–26", sample: "Great Food, Premium Hospitality & Unforgettable Gaming." },
  { cls: "font-sans text-caption text-muted", label: "caption", spec: "Poppins 12 / 150%", sample: "@2026 One Global Hospitality" },
  { cls: "font-body text-eyebrow text-black uppercase", label: "eyebrow", spec: "Arial 17, tracking 75%", sample: "About us" },
  { cls: "font-body text-label text-muted-strong uppercase", label: "label", spec: "Arial 10, tracking 17%", sample: "Gaming & entertainment" },
];

const families = [
  { cls: "font-display", name: "Audiowide", role: "Display headings", weights: [{ w: "font-normal", l: "400" }] },
  {
    cls: "font-sans",
    name: "Poppins",
    role: "UI, nav, buttons, footer",
    weights: [
      { w: "font-extralight", l: "200" },
      { w: "font-light", l: "300" },
      { w: "font-normal", l: "400" },
      { w: "font-medium", l: "500" },
      { w: "font-semibold", l: "600" },
    ],
  },
  { cls: "font-body", name: "Arial (system)", role: "Body copy, labels, Contact page", weights: [{ w: "font-normal", l: "400" }, { w: "font-bold", l: "700" }, { w: "italic", l: "Italic" }] },
  { cls: "font-jakarta", name: "Plus Jakarta Sans", role: "Ghost background words, FAQ title", weights: [{ w: "font-bold", l: "700" }, { w: "font-extrabold", l: "800" }] },
  { cls: "font-dm", name: "DM Sans", role: "Badges (EXPLORE OUR BRANDS)", weights: [{ w: "font-semibold", l: "600" }] },
  { cls: "font-inter", name: "Inter", role: "FAQ cards (home) — page font", weights: [{ w: "font-normal", l: "400" }, { w: "font-semibold", l: "600" }] },
  { cls: "font-script", name: "Beau Rivage", role: "Script “Our” (About) — page font", weights: [{ w: "font-normal", l: "400" }] },
  { cls: "font-serif", name: "Faustina", role: "Founder name & quote (About) — page font", weights: [{ w: "font-medium", l: "500" }, { w: "font-medium italic", l: "500 Italic" }] },
  { cls: "font-rustic", name: "Moderustic", role: "Founder labels (About) — page font", weights: [{ w: "font-normal", l: "400" }] },
];

const radii = [
  { cls: "rounded-xs", label: "xs · 5" },
  { cls: "rounded-sm", label: "sm · 8" },
  { cls: "rounded-md", label: "md · 15" },
  { cls: "rounded-lg", label: "lg · 20" },
  { cls: "rounded-xl", label: "xl · 25" },
  { cls: "rounded-2xl", label: "2xl · 30" },
  { cls: "rounded-3xl", label: "3xl · 40" },
  { cls: "rounded-pill", label: "pill · 85" },
];

const shadows = [
  { cls: "shadow-glow", label: "glow", use: "Brand image cards" },
  { cls: "shadow-glow-soft", label: "glow-soft", use: "Soft lifted tiles" },
  { cls: "shadow-float", label: "float", use: "FAQ cards" },
  { cls: "shadow-accent", label: "accent", use: "Contact venue cards" },
];

const decisions = [
  "Figma has no colour/text styles or variables — all tokens were derived from a script audit of every visible layer in Home, About and Contact.",
  "~45 text colours → 20 tokens. Near-identical cyans (#4db9d9, #4eb9d9, #4fbad9, #4fbada, #50bbda) → brand-soft; #183d67 → ink; #020305 → black; #646464 / #595959 → muted.",
  "~90 text style combinations → 14-step type scale. Display sizes scale with the screen (--u) but never drop below a readable minimum on mobile.",
  "25 corner radii → 8 steps. Pill shapes at 85 / 106 / 268 px all render as the same pill.",
  "Gilroy ExtraBold (FAQ title) is a paid font → Plus Jakarta Sans 800. Swap back if you own a Gilroy web licence.",
  "FAQ template colours (#1b1139, #363049, #35332f, green #52bd95 icon) look like leftovers from a template — proposed: replace with navy / body-muted.",
  "The layer named “Footer” (Blog, Service, +1 (234) numbers, En/Es) is unused template content; the visible footer is built from separate layers.",
  "Spacing: the design is absolutely positioned (no auto-layout spacing scale). Desktop layouts use Figma coordinates × --u; everything else uses Tailwind's 4 px scale.",
];

/* ------------------------------------------------------------------ */

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-glass-border py-14">
      <h2 className="mb-8 font-display text-h4 text-navy">{title}</h2>
      {children}
    </section>
  );
}

export default function StyleGuidePage() {
  return (
    <div className={`${inter.variable} ${aboutFontVariables} bg-white`}>
      <div className="container-site pt-36 pb-24">
        {/* Intro */}
        <p className="font-body text-eyebrow text-black uppercase">Design system</p>
        <h1 className="mt-3 font-display text-display-lg">
          <span className="text-navy">STYLE </span>
          <span className="text-gradient-heading">GUIDE</span>
        </h1>
        <p className="mt-4 max-w-2xl font-body text-copy text-body-muted">
          Every colour, font, size, radius and effect used in the One Global Figma design, consolidated into tokens.
          All values live in <code className="rounded-xs bg-mist px-1.5 py-0.5 text-ink">src/app/globals.css</code> and{" "}
          <code className="rounded-xs bg-mist px-1.5 py-0.5 text-ink">src/lib/fonts.ts</code>.
        </p>
        <nav aria-label="Style guide sections" className="mt-8 flex flex-wrap gap-2">
          {["colors", "gradients", "fonts", "type", "components", "surfaces", "layout", "decisions"].map((s) => (
            <a
              key={s}
              href={`#${s}`}
              className="rounded-pill border border-glass-edge px-4 py-1.5 text-copy-sm text-ink capitalize hover:bg-ice"
            >
              {s}
            </a>
          ))}
        </nav>

        {/* Colours */}
        <Section id="colors" title="Colours">
          <div className="space-y-10">
            {colorGroups.map((g) => (
              <div key={g.name}>
                <h3 className="mb-4 font-sans text-lead font-medium text-navy">{g.name}</h3>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {g.colors.map((c) => (
                    <div key={c.token} className="overflow-hidden rounded-lg border border-black/5 bg-white shadow-glow-soft">
                      <div className={`h-20 ${c.cls}`} />
                      <div className="p-3">
                        <p className="font-sans text-copy-sm font-semibold text-navy">{c.token}</p>
                        <p className="font-mono text-caption text-muted">
                          {c.hex} · {c.cls.replace("bg-", "*-")}
                        </p>
                        <p className="mt-1 text-caption text-muted-strong">{c.use}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* Gradients */}
        <Section id="gradients" title="Gradients">
          <div className="grid gap-4 md:grid-cols-2">
            {gradients.map((g) => (
              <div key={g.name} className="rounded-lg border border-black/5 p-5 shadow-glow-soft">
                <p className={`font-display text-h3 ${g.name}`}>{g.sample}</p>
                <p className="mt-2 font-mono text-caption text-ink">{g.name}</p>
                <p className="text-caption text-muted">
                  {g.spec} — {g.use}
                </p>
              </div>
            ))}
            {bgGradients.map((g) => (
              <div key={g.name} className="overflow-hidden rounded-lg border border-black/5 shadow-glow-soft">
                <div className={`h-20 ${g.name}`} />
                <div className="p-4">
                  <p className="font-mono text-caption text-ink">{g.name}</p>
                  <p className="text-caption text-muted">
                    {g.spec} — {g.use}
                  </p>
                </div>
              </div>
            ))}
            <div className="relative overflow-hidden rounded-lg border border-black/5 p-5 shadow-glow-soft">
              <div className="hero-haze absolute inset-0" />
              <p className="text-ghost relative font-jakarta text-[72px] leading-none font-bold tracking-[0.08em]">GHOST</p>
              <p className="relative mt-2 font-mono text-caption text-ink">text-ghost · hero-haze</p>
              <p className="relative text-caption text-muted">Faint background words + hero background haze</p>
            </div>
          </div>
        </Section>

        {/* Fonts */}
        <Section id="fonts" title="Font families">
          <div className="divide-y divide-glass-border overflow-hidden rounded-lg border border-glass-border">
            {families.map((f) => (
              <div key={f.name} className="grid gap-3 p-5 md:grid-cols-[220px_1fr]">
                <div>
                  <p className="font-sans text-copy-sm font-semibold text-navy">{f.name}</p>
                  <p className="text-caption text-muted">{f.role}</p>
                  <p className="font-mono text-caption text-ink">{f.cls}</p>
                </div>
                <div className="flex flex-wrap items-baseline gap-x-8 gap-y-2">
                  {f.weights.map((w) => (
                    <span key={w.l} className={`${f.cls} ${w.w} text-[28px] text-navy`}>
                      Aa Hospitality <span className="font-sans text-caption font-normal not-italic text-muted">{w.l}</span>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* Type scale */}
        <Section id="type" title="Type scale">
          <div className="space-y-6">
            {typeScale.map((t) => (
              <div key={t.label} className="grid items-baseline gap-2 md:grid-cols-[180px_1fr]">
                <div>
                  <p className="font-mono text-caption text-ink">text-{t.label}</p>
                  <p className="text-caption text-muted">{t.spec}</p>
                </div>
                <p className={t.cls}>{t.sample}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* Components */}
        <Section id="components" title="Components">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="rounded-lg border border-glass-border p-6">
              <p className="mb-4 font-mono text-caption text-ink">&lt;PillButton&gt; · &lt;ArrowButton&gt;</p>
              <div className="flex flex-wrap items-center gap-4">
                <PillButton href="#components" className="h-[52px] w-[138px] text-[17px]">
                  Contact Us
                </PillButton>
                <ArrowButton href="#components">Plan an Events</ArrowButton>
                <ArrowButton href="#components">KNOW MORE</ArrowButton>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-lg border border-glass-border p-6">
              <div className="hero-haze absolute inset-0" />
              <p className="relative mb-4 font-mono text-caption text-ink">Glass badge</p>
              <div className="relative h-[126px] w-[127px]">
                <Image src="/images/hero/badge-fill.png" alt="" width={111} height={100} className="absolute top-[13px] left-[10px]" />
                <span className="absolute inset-0 rounded-full border-[0.5px] border-glass-edge bg-glass backdrop-blur-[12px]" />
                <Image src="/images/hero/badge-ring.svg" alt="" width={127} height={126} className="absolute inset-0 motion-safe:animate-[spin_24s_linear_infinite]" />
                <span className="absolute top-[45px] left-[12px] w-[104px] text-center font-dm text-[14px] leading-[1.172] font-semibold text-white">
                  EXPLORE OUR BRANDS
                </span>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-lg border border-glass-border p-6 md:col-span-2">
              <div className="hero-haze absolute inset-0" />
              <p className="relative mb-4 font-mono text-caption text-ink">Glass header pill (class “glass”)</p>
              <div className="glass relative flex h-[72px] items-center justify-between rounded-pill px-6">
                <Image src="/images/hero/logo.png" alt="One Global Hospitality" width={91} height={50} className="h-[50px] w-auto" />
                <div className="hidden gap-10 text-[18px] sm:flex">
                  <span className="text-gradient-nav font-semibold">HOME</span>
                  <span className="text-text">About</span>
                  <span className="text-text">Brands</span>
                </div>
                <PillButton href="#components" className="h-[52px]">
                  Contact Us
                </PillButton>
              </div>
            </div>

            {/* Brand card */}
            <div className="rounded-lg border border-glass-border p-6">
              <p className="mb-4 font-mono text-caption text-ink">Brand card · rounded-xl · shadow-glow</p>
              <div className="relative h-[325px] w-[274px] overflow-hidden rounded-xl border-[0.5px] border-black/10 shadow-glow">
                <div className="h-[259px] bg-gradient-to-br from-brand-deep via-brand to-sky" aria-hidden />
                <div className="bg-gradient-card-fade absolute inset-x-0 bottom-0 h-[110px] px-5 pt-3">
                  <p className="font-body text-label text-muted-strong uppercase">Gaming &amp; entertainment</p>
                  <p className="font-body text-[20px] leading-[26px] text-[#0c224a]">The Game Junction</p>
                  <p className="font-body text-[12px] leading-[21px] text-muted">Everyday play, Endless possibilities</p>
                </div>
              </div>
            </div>

            {/* FAQ + contact card */}
            <div className="space-y-6 rounded-lg border border-glass-border p-6">
              <p className="font-mono text-caption text-ink">FAQ card · shadow-float · font-inter</p>
              <div className="flex items-center gap-4 rounded-xs bg-white p-6 shadow-float">
                <span className="relative h-[18px] w-[18px] shrink-0" aria-hidden>
                  <span className="absolute top-[7.5px] left-0 h-[3px] w-[18px] rounded-full bg-navy/80" />
                  <span className="absolute top-0 left-[7.5px] h-[18px] w-[3px] rounded-full bg-navy/80" />
                </span>
                <p className="font-inter text-[18px] leading-[1.3] font-semibold text-navy">
                  Where can I host a birthday or corporate party in Delhi NCR?
                </p>
              </div>
              <p className="font-mono text-caption text-ink">Venue card · shadow-accent</p>
              <div className="overflow-hidden rounded-lg bg-white shadow-accent">
                <div className="bg-gradient-to-r from-[#57c4e1] to-[#40aace] px-5 py-4 text-white">
                  <p className="font-body text-[14px] font-bold tracking-[2px]">COFFEE &amp; CAFÉ</p>
                  <p className="font-body text-[28px] leading-9 font-bold">THE LUXE CAFÉ</p>
                </div>
                <p className="px-5 py-4 font-body text-[13px] font-bold tracking-[1.2px] text-ink-black">ADDRESS</p>
              </div>
            </div>

            {/* Band + eyebrow/title */}
            <div className="overflow-hidden rounded-lg border border-glass-border md:col-span-2">
              <p className="p-6 pb-3 font-mono text-caption text-ink">Marquee band · bg-gradient-band · text-band</p>
              <div className="bg-gradient-band flex h-[62px] items-center gap-6 overflow-hidden px-6 whitespace-nowrap">
                {Array.from({ length: 4 }, (_, i) => (
                  <span key={i} className="flex items-center gap-6 font-display text-band text-white">
                    HOSPITALITY &amp; PHILOSOPHY <span className="h-2 w-2 rounded-full bg-white" />
                  </span>
                ))}
              </div>
              <div className="p-6">
                <p className="font-mono text-caption text-ink">Section header pattern</p>
                <p className="mt-4 font-body text-eyebrow text-black uppercase">About us</p>
                <h3 className="mt-2 font-display text-h2">
                  <span className="text-navy">A NEW </span>
                  <span className="text-gradient-heading">DIMENSION</span>
                  <span className="text-navy"> OF HOSPITALITY</span>
                </h3>
                <p className="mt-3 max-w-xl font-body text-copy text-body-muted">
                  Each One Global Hospitality brand serves a different mood and budget, but all three share the same
                  promise: quality, safety and genuinely warm service.
                </p>
              </div>
            </div>

            {/* About page fonts preview */}
            <div className="rounded-lg border border-glass-border p-6 md:col-span-2">
              <p className="mb-4 font-mono text-caption text-ink">About page — founder block fonts</p>
              <p className="font-script text-[64px] leading-none text-brand">Our</p>
              <p className="mt-4 font-serif text-[40px] font-medium text-navy">Mr. Naresh Dhoundiyal</p>
              <p className="font-rustic text-[16px] tracking-[0.27em] text-muted-strong">FOUNDER &amp; MANAGING DIRECTOR</p>
              <p className="mt-3 max-w-xl font-serif text-[22px] text-body-muted italic">
                “Hospitality, for me, is about creating experiences that bring people closer.”
              </p>
            </div>
          </div>
        </Section>

        {/* Surfaces */}
        <Section id="surfaces" title="Radii, shadows & blur">
          <h3 className="mb-4 font-sans text-lead font-medium text-navy">Radii</h3>
          <div className="mb-10 flex flex-wrap gap-4">
            {radii.map((r) => (
              <div key={r.cls} className="text-center">
                <div className={`h-20 w-24 border-2 border-brand bg-ice ${r.cls}`} />
                <p className="mt-2 font-mono text-caption text-ink">{r.label}</p>
              </div>
            ))}
          </div>
          <h3 className="mb-4 font-sans text-lead font-medium text-navy">Shadows</h3>
          <div className="mb-10 grid grid-cols-2 gap-6 md:grid-cols-4">
            {shadows.map((s) => (
              <div key={s.cls} className={`rounded-lg bg-white p-5 ${s.cls}`}>
                <p className="font-mono text-caption text-ink">{s.cls}</p>
                <p className="text-caption text-muted">{s.use}</p>
              </div>
            ))}
          </div>
          <h3 className="mb-4 font-sans text-lead font-medium text-navy">Glass blur</h3>
          <div className="relative h-40 overflow-hidden rounded-xl">
            <div className="bg-gradient-band absolute inset-0" />
            <div className="absolute top-6 left-10 h-24 w-24 rounded-full bg-navy" />
            <div className="absolute top-10 left-40 h-16 w-40 rounded-pill bg-ice" />
            <div className="glass absolute inset-y-6 right-6 left-1/3 flex items-center justify-center rounded-xl">
              <p className="font-mono text-caption text-white">glass · blur 12px · white 6%</p>
            </div>
          </div>
        </Section>

        {/* Layout */}
        <Section id="layout" title="Layout & spacing">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              ["--u", "1 Figma px. min(100vw / 1512, 100svh / 860). Desktop layouts use calc(N * var(--u)) so they match Figma coordinates at any screen size."],
              ["Breakpoint", "lg (1024 px) switches from stacked mobile flow to the Figma desktop layout."],
              ["Spacing", "No spacing scale in Figma (absolute positioning). Outside Figma-coordinate layouts use Tailwind's 4 px scale."],
              ["Container", "container-site: 1266 Figma px wide on desktop (same as the header pill, ~84% of the screen), full width minus 16 px gutters on mobile. Change --container-site-width in globals.css to resize every page."],
              ["Z-layers", "Section backgrounds −z-20 → 3D canvas z −1 → content → header z-50."],
              ["Motion", "GSAP + Lenis. Elements with js-reveal fade in on load; prefers-reduced-motion skips all intros."],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg border border-glass-border p-5">
                <p className="font-mono text-copy-sm text-ink">{k}</p>
                <p className="mt-1 text-copy-sm text-muted-strong">{v}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* Decisions */}
        <Section id="decisions" title="Figma audit & decisions">
          <ol className="list-decimal space-y-3 pl-5 font-body text-copy text-body-muted marker:text-brand">
            {decisions.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ol>
        </Section>
      </div>
    </div>
  );
}
