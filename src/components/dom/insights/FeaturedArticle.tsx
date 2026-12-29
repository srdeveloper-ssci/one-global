"use client";

import Image from "next/image";
import { Suspense, useRef } from "react";
import { inter } from "@/lib/fonts";
import { gsap, useGSAP } from "@/lib/gsap";
import { useHasWebGL } from "@/lib/webgl";
import { Three } from "@/components/canvas/tunnel";
import GlossStars from "@/components/canvas/GlossStars";

/*
 * Featured news article — Figma 3332:1148, y 801 → 2328. Column 1333 wide, centred: photo
 * (499 × 439) + headline panel, then a side label with the article beside it.
 *
 * PHOTO is a PLACEHOLDER: Figma has only a grey box. Until the award photo arrives, the slot
 * shows a 3D glossy star (GlossStars). Set PHOTO to the image and the star goes away.
 * Copy is as in Figma, minus its broken line before "Chapter 3."
 */
const PHOTO: { src: string; alt: string } | null = null;

const georgia = "font-[Georgia,'Times_New_Roman',serif] text-navy";

export default function FeaturedArticle() {
  const root = useRef<HTMLElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const star = useRef<HTMLDivElement>(null);
  const webgl = useHasWebGL();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-rise]").forEach((el) => {
          gsap.fromTo(
            el,
            { autoAlpha: 0, y: 36 },
            { autoAlpha: 1, y: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } },
          );
        });
        const wipe = (sel: string, from: gsap.TweenVars, to: gsap.TweenVars) =>
          gsap.fromTo(sel, from, { ...to, duration: 1.3, ease: "power3.inOut", scrollTrigger: { trigger: sel, start: "top 88%", once: true } });
        wipe(".ina-panel", { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" });
        wipe(".ina-rule", { scaleX: 0 }, { scaleX: 1 });
        wipe(".ina-bar", { scaleY: 0 }, { scaleY: 1 });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-labelledby="featured-label"
      className={`${inter.variable} relative py-12 lg:pt-[calc(61*var(--u))] lg:pb-[calc(130*var(--u))]`}
    >
      {!PHOTO && webgl && (
        <Three defer={root}>
          <Suspense fallback={null}>
            <GlossStars section={slot} stars={[{ anchor: star, roll: -0.35, dir: 1, phase: 1.2 }]} />
          </Suspense>
        </Three>
      )}

      <div className="mx-auto w-full px-(--gutter) lg:w-[calc(1333*var(--u))] lg:px-0">
        {/* Arial Bold 25.5, tracking 5% */}
        <h2 id="featured-label" data-rise className="font-body text-[20px] leading-[1.2] font-bold tracking-[0.05em] text-black lg:text-[calc(25.5*var(--u))]">
          Featured News Article
        </h2>

        <article aria-labelledby="article-title">
          <div className="mt-6 grid gap-4 lg:mt-[calc(49*var(--u))] lg:grid-cols-[calc(499*var(--u))_1fr] lg:gap-[calc(20*var(--u))]">
            <div ref={slot} className="relative aspect-[499/439] overflow-hidden max-lg:aspect-[4/3]">
              {PHOTO ? (
                <Image src={(PHOTO as { src: string }).src} alt={(PHOTO as { alt: string }).alt} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" />
              ) : (
                <>
                  <div aria-hidden className="absolute inset-0 -z-20 bg-[radial-gradient(circle_at_50%_42%,#ffffff_0%,#e0f8ff_48%,#a9e2f3_100%)]" />
                  <div ref={star} aria-hidden className="absolute top-1/2 left-1/2 w-[56%] -translate-x-1/2 -translate-y-1/2">
                    <div className="aspect-square">
                      {!webgl && <Image src="/images/brands-page/star-large.webp" alt="" width={638} height={624} className="size-full rotate-[20deg]" />}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="ina-panel bg-linear-to-b from-[#e0f8ff] to-white px-6 py-8 lg:pt-[calc(58*var(--u))] lg:pr-[calc(60*var(--u))] lg:pb-0 lg:pl-[calc(42*var(--u))]">
              {/* Georgia 50 / 1.122 */}
              <h3 id="article-title" className={`${georgia} text-[clamp(28px,7.6vw,42px)] leading-[1.16] lg:text-[calc(50*var(--u))] lg:leading-[1.122]`}>
                Aryan Dhoundiyal Recognised as a Big Dream Maker at the Big Dream Makers Conclave &amp; Awards – Chapter&nbsp;3.
              </h3>
              <p className="mt-5 max-w-[400px] text-[17px] leading-[1.45] font-light tracking-[-0.02em] text-black lg:mt-[calc(35*var(--u))] lg:max-w-[calc(400*var(--u))] lg:text-[calc(20*var(--u))] lg:leading-[1.37] lg:tracking-[-0.04em]">
                Celebrating achievement, vision and entrepreneurial excellence at One Global Hospitality.
              </p>
            </div>
          </div>

          <div className="mt-12 grid gap-8 lg:mt-[calc(97*var(--u))] lg:grid-cols-[calc(561*var(--u))_calc(772*var(--u))] lg:gap-0">
            {/* Side label; follows the article down the page on desktop */}
            <div className="lg:sticky lg:top-[calc(150*var(--u))] lg:self-start">
              <div aria-hidden className="ina-rule h-px w-[250px] origin-left bg-brand lg:w-[calc(250*var(--u))]" />
              <p data-rise className="mt-4 flex items-center gap-2 font-body text-[19px] font-bold tracking-[0.05em] text-[#2f91b6] lg:mt-[calc(17*var(--u))] lg:gap-[calc(8*var(--u))] lg:text-[calc(25.5*var(--u))] lg:leading-[calc(26*var(--u))]">
                <span aria-hidden className="size-[7px] rounded-full bg-brand lg:size-[calc(7*var(--u))]" />
                Company News
              </p>
              <p data-rise className="mt-2 font-body text-[19px] tracking-[0.05em] text-black lg:mt-[calc(18*var(--u))] lg:text-[calc(25.5*var(--u))] lg:leading-[calc(26*var(--u))]">
                One Global Hospitality
              </p>
            </div>

            <div>
              {/* Georgia 45 / 1.122 */}
              <h4 data-rise className={`${georgia} text-[clamp(25px,6.6vw,36px)] leading-[1.18] lg:text-[calc(45*var(--u))] lg:leading-[1.122]`}>
                Celebrating Achievement, Vision &amp; Entrepreneurial Excellence
              </h4>
              {/* Inter Light 25 / 1.37 */}
              <div className="mt-7 space-y-5 font-inter text-[18px] leading-[1.55] font-light tracking-[-0.02em] text-black lg:mt-[calc(82*var(--u))] lg:space-y-[calc(34*var(--u))] lg:text-[calc(25*var(--u))] lg:leading-[1.37] lg:tracking-[-0.04em]">
                <p data-rise>
                  One Global Hospitality proudly celebrates a significant achievement as its founder, Aryan Dhoundiyal,
                  receives recognition at the Big Dream Makers Conclave &amp; Awards Chapter&nbsp;3.
                </p>
                <p data-rise>
                  Aryan Dhoundiyal was honoured with the title of{" "}
                  <strong className="font-semibold">
                    Big Dream Maker in the Category of Young Achiever &amp; Luxury Lifestyle Entrepreneur of One Global
                    Hospitality,
                  </strong>{" "}
                  recognising his entrepreneurial journey and contribution to the hospitality and luxury lifestyle space.
                </p>
                <p data-rise>
                  The prestigious event celebrated individuals who are shaping new opportunities through their vision,
                  dedication, and entrepreneurial spirit. This recognition marks an important milestone in the journey
                  of One Global Hospitality and reflects its commitment to creating unique experiences across
                  hospitality, entertainment, and lifestyle ventures.
                </p>
              </div>
              {/* Pull line: 785 × 161, 4px navy bar */}
              <div className="relative mt-10 bg-linear-to-r from-[#e0f8ff] to-white py-6 pr-4 pl-6 lg:mt-[calc(50*var(--u))] lg:flex lg:h-[calc(161*var(--u))] lg:items-center lg:py-0 lg:pl-[calc(30*var(--u))]">
                <span aria-hidden className="ina-bar absolute inset-y-0 left-0 w-1 origin-top bg-navy lg:w-[calc(4*var(--u))]" />
                <p data-rise className={`${georgia} text-[clamp(21px,5.8vw,34px)] leading-[1.25] lg:text-[calc(45*var(--u))] lg:leading-[1.122]`}>
                  A milestone worth celebrating.
                  <br />A vision that continues to grow.
                </p>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
