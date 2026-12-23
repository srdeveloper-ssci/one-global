import {
  Audiowide,
  Average,
  Beau_Rivage,
  DM_Sans,
  Faustina,
  Geist,
  Inter,
  Moderustic,
  Plus_Jakarta_Sans,
  Poppins,
} from "next/font/google";

/*
 * Every font used in the Figma file (audit of Home, About, Contact frames).
 * Core fonts load on every page (see app/layout.tsx). "Page" fonts are only
 * applied — and therefore only downloaded — where a page adds their
 * `.variable` class to its wrapper.
 *
 * Arial (body copy in Figma) is a system font: no download, falls back to
 * Helvetica / Arimo / Liberation Sans.
 * Gilroy ExtraBold (FAQ title) is a paid font → substituted with Plus Jakarta Sans 800.
 */

// ── Core ─────────────────────────────────────────────────────────────
export const audiowide = Audiowide({ weight: "400", subsets: ["latin"], variable: "--font-audiowide", display: "swap" });

export const poppins = Poppins({
  weight: ["200", "300", "400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-poppins",
  display: "swap",
});

export const jakarta = Plus_Jakarta_Sans({
  weight: ["700", "800"],
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const dmSans = DM_Sans({ weight: "600", subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });

export const coreFontVariables = [audiowide, poppins, jakarta, dmSans].map((f) => f.variable).join(" ");

// ── Page-specific ────────────────────────────────────────────────────
/** Home About section: "Rooted in Noida" tag (Geist) + big quote mark (Average) */
export const geist = Geist({ weight: "400", subsets: ["latin"], variable: "--font-geist-sans", display: "swap" });
export const average = Average({ weight: "400", subsets: ["latin"], variable: "--font-average", display: "swap" });

export const homeAboutFontVariables = [geist, average].map((f) => f.variable).join(" ");

/** Home FAQ cards + Insights article (300) */
export const inter = Inter({ weight: ["300", "400", "600"], subsets: ["latin"], variable: "--font-inter", display: "swap" });

/** About page: script "Our", founder name + quote, small-caps labels */
export const beauRivage = Beau_Rivage({ weight: "400", subsets: ["latin"], variable: "--font-beau-rivage", display: "swap" });
export const faustina = Faustina({
  weight: ["500"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-faustina",
  display: "swap",
});
export const moderustic = Moderustic({ weight: "400", subsets: ["latin"], variable: "--font-moderustic", display: "swap" });

export const aboutFontVariables = [beauRivage, faustina, moderustic].map((f) => f.variable).join(" ");
