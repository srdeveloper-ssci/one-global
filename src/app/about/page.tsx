import type { Metadata } from "next";
import { aboutFontVariables } from "@/lib/fonts";
import AboutHero from "@/components/dom/about/Hero";
import AboutIntro from "@/components/dom/about/Intro";
import AboutStory from "@/components/dom/about/Story";
import VisionMission from "@/components/dom/about/VisionMission";
import CoreValues from "@/components/dom/about/CoreValues";
import Founder from "@/components/dom/about/Founder";
import Contact from "@/components/dom/home/Contact";

export const metadata: Metadata = {
  title: "About Us — One Global Hospitality",
  description:
    "Discover One Global Hospitality: our story, vision and mission, core values and founder. Experience-led dining and entertainment destinations across Delhi NCR.",
};

/* Figma frame "About US" (2867:1092). The "Get in touch" block is the same as Home's. */
export default function AboutPage() {
  return (
    <div className={aboutFontVariables}>
      <AboutHero />
      <AboutIntro />
      <AboutStory />
      <VisionMission />
      <CoreValues />
      <Founder />
      <Contact />
    </div>
  );
}
