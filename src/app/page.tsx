import Hero from "@/components/dom/home/Hero";
import About from "@/components/dom/home/About";
import Brands from "@/components/dom/home/Brands";
import Experiences from "@/components/dom/home/Experiences";
import Philosophy from "@/components/dom/home/Philosophy";
import Faq from "@/components/dom/home/Faq";
import Contact from "@/components/dom/home/Contact";

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Brands />
      <Experiences />
      <Philosophy />
      <Faq />
      <Contact />
    </>
  );
}
