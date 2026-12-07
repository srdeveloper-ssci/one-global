import Hero from "@/components/dom/home/Hero";
import About from "@/components/dom/home/About";

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      {/* Placeholder so the scroll can continue — Brands section goes here next */}
      <div id="brands" aria-hidden className="h-screen" />
    </>
  );
}
