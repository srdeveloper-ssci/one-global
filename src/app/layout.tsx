import type { Metadata } from "next";
import "./globals.css";
import SmoothScroll from "@/components/providers/SmoothScroll";
import CanvasRoot from "@/components/canvas/CanvasRoot";
import Header from "@/components/dom/Header";
import Footer from "@/components/dom/Footer";
import { coreFontVariables } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "One Global Hospitality — Where North India Comes to Play, Eat and Unwind",
  description:
    "One Global Hospitality is a Delhi NCR hospitality company behind The Luxe Café, The Game Luxe and The Game Junction.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${coreFontVariables} antialiased`}
    >
      <body>
        {/* If JS is off, never leave intro-animated content hidden */}
        <noscript>
          <style>{`.js-reveal{visibility:visible!important}`}</style>
        </noscript>
        <SmoothScroll>
          {/* Persistent 3D layer (fixed, z-index -1: above page backgrounds, below content) */}
          <CanvasRoot />
          <Header />
          {/* HTML content layer — no z-index on purpose, so section backgrounds can sit beneath the canvas.
              overflow-x-clip: decorative blobs and 100vw-wide frames must not make the page scroll sideways (clip, unlike hidden, keeps position:sticky working) */}
          <main className="relative overflow-x-clip">{children}</main>
          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}
