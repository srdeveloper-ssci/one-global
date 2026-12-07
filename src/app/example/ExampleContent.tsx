"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useScrollStore } from "@/lib/store";
import { Three } from "@/components/canvas/tunnel";
import ExampleScene from "./ExampleScene";

const sections = [
  { kicker: "01 — 3D", title: "React Three Fiber", body: "The blue knot and glass orbs render in the single persistent canvas behind the page." },
  { kicker: "02 — Scroll", title: "Lenis + ScrollTrigger", body: "Smooth scroll feeds the same progress value to GSAP and the 3D scene. Watch the knot travel." },
  { kicker: "03 — Glass", title: "Transmission material", body: "The orbs use MeshTransmissionMaterial — the same look planned for the crystal and contact rings." },
  { kicker: "04 — Mouse", title: "Pointer parallax", body: "Move your mouse: the scene tilts. Content stays plain HTML, so it remains readable and SEO-friendly." },
];

export default function ExampleContent() {
  const root = useRef<HTMLDivElement>(null);
  const progress = useScrollStore((s) => s.progress);

  useGSAP(
    () => {
      gsap.from(".hero-line", { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.12 });
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) => {
        gsap.from(el, {
          y: 60,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 80%" },
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <Three>
        <ExampleScene />
      </Three>

      {/* Scroll progress bar */}
      <div className="fixed inset-x-0 top-0 z-50 h-1 bg-brand/15">
        <div className="h-full bg-brand" style={{ width: `${progress * 100}%` }} />
      </div>

      <section className="flex min-h-screen flex-col items-start justify-center px-8 md:px-20">
        <p className="mb-4 text-xs tracking-[0.4em] text-brand uppercase">Stack check</p>
        <h1 className="text-5xl leading-[1.05] font-bold md:text-7xl">
          <span className="block overflow-hidden"><span className="hero-line block">A new dimension</span></span>
          <span className="block overflow-hidden"><span className="hero-line block text-brand">of hospitality.</span></span>
        </h1>
        <p className="mt-6 text-sm text-ink/60">Scroll ↓</p>
      </section>

      {sections.map((s, i) => (
        <section
          key={s.title}
          className={`flex min-h-screen items-center px-8 md:px-20 ${i % 2 ? "justify-start" : "justify-end"}`}
        >
          <div className="reveal max-w-md rounded-3xl border border-white/70 bg-white/55 p-8 shadow-xl shadow-brand/10 backdrop-blur-xl">
            <p className="mb-3 text-xs tracking-[0.3em] text-brand uppercase">{s.kicker}</p>
            <h2 className="mb-3 text-3xl font-bold">{s.title}</h2>
            <p className="text-ink/70">{s.body}</p>
          </div>
        </section>
      ))}

      <section className="flex min-h-[70vh] items-center justify-center">
        <p className="reveal text-2xl font-semibold text-brand">Everything works. ✓</p>
      </section>
    </div>
  );
}
