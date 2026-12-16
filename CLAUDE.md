@AGENTS.md

# One Global Hospitality — 3D website

Marketing site for One Global Hospitality (Delhi NCR; brands: The Luxe Café, The Game Luxe, The Game Junction).
Built from a flat Figma design, reinterpreted as a **Level B 3D site**: readable HTML content on top of one persistent WebGL scene.

- Figma file: `tuT8iB9faWD0PMXdkYewoI` (home page frame node `2401:11389`). No Figma variables — tokens in `globals.css` were read from the hero layers via get_design_context.
- Figma frames (page "websites"): Home `2401:11389` (dup `3056:1031`), About `2867:1092` (mobile `2838:1524`), Contact `2913:1671`, Brands `2877:1418` (empty), New Insight — none yet.
- Fonts (Figma): Audiowide (display), Poppins (UI/body), Plus Jakarta Sans 700 (ghost words), DM Sans 600 (badges), Arial (hero paragraph).

## Stack
Next.js 16 (App Router, Turbopack, `cacheComponents`) · TypeScript · Tailwind v4 · three + @react-three/fiber + drei + postprocessing · GSAP + ScrollTrigger (`@/lib/gsap`) · Lenis smooth scroll · zustand · leva + drei StatsGl (dev only; do NOT use r3f-perf — breaks Turbopack dev source maps).

## Architecture
- `src/components/canvas/Scene.tsx` — the ONE fixed `<Canvas>` behind all pages (loaded client-only via `CanvasRoot`). Never create a second Canvas; pages send 3D into it with `<Three>…</Three>` from `@/components/canvas/tunnel` (tunnel-rat). See `src/app/example/` for the reference pattern.
- `src/components/providers/SmoothScroll.tsx` — Lenis driven by GSAP ticker; writes scroll progress to `useScrollStore`.
- `src/components/dom/` — HTML sections. `src/shaders/` — GLSL. `public/models|textures|images` — assets (compress `.glb` with gltf-transform, Draco/Meshopt).
- Always import gsap/ScrollTrigger from `@/lib/gsap` (plugins registered there).

## 3D concept ("the ribbon thread")
The glossy blue ribbon globe from the hero is the through-line: it unwinds on scroll and reappears per section.
0 Loader: animated logo (ribbons wrap into globe = "O"). 1 Hero: procedural ribbon globe. 2 About: glass crystal (MeshTransmissionMaterial) behind tilt cards. 3 Brands: floating cards + glass brand icons. 4 Experiences: curved carousel + distortion transition. 5 Philosophy marquees: twisted 3D ribbon bands with text. 6 "People feel": curved arc gallery. 7 FAQ: flat, subtle floating glass. 8 Contact: 3D glass rings. 9 Footer: mini globe.
All 3D is procedural/code-built — no Blender models yet.

## Layout conventions
- `--u` (globals.css) = one Figma px. Desktop (lg+) places elements at Figma coords: `lg:left-[calc(108*var(--u))]`. Mobile uses normal flow.
- 3D objects tied to layout read a DOM **anchor** element's rect every frame (see `RibbonGlobe` + `Hero`), and clip to their `<section>` bottom.
- Canvas is `z-index:-1`; `<main>` has no z-index. Section backgrounds that must sit *under* the 3D use `-z-20`. Only `<html>` has a background (a body bg would cover them).
- Intro-animated elements use class `js-reveal` (hidden until GSAP shows them; `<noscript>` fallback in layout).
- Lenis must be driven via `useLenis()` inside `<ReactLenis>` (SmoothScroll.tsx) — reading the instance from a ref in the parent is null on first render and breaks wheel scrolling.

## Status
- Done: Header (shared), Home hero (`src/components/dom/home/Hero.tsx`, `src/components/canvas/RibbonGlobe.tsx`), Home About (`About.tsx` + `canvas/FrostedOrb.tsx`: MeshTransmissionMaterial sphere with a mini ribbon globe inside; Figma y 900→1950), Home Brands (`Brands.tsx`, Figma y 1950→2790; DOM-only floating/tilt cards, photos pre-cropped to the Figma card frame in `public/images/brands/`). Home Experiences (`Experiences.tsx`, Figma y 2790→3524; 5-slide carousel, main photo drawn by `canvas/SlideDistort.tsx` + `shaders/slideDistort.ts` with a liquid sweep between slides; Figma designs slide 01 only — slides 02–05 copy/photos are PLACEHOLDERS marked in `SLIDES`). Home Philosophy (`Philosophy.tsx`, Figma y 3524→4501: both marquee bands + "PEOPLE FEEL" card collage; bands drawn by `canvas/RibbonBand.tsx` + `shaders/ribbonBand.ts` as twisted ribbons with a canvas-text texture, CSS band = anchor/fallback; collage fans in along an arc, mobile = horizontal swipe strip at `--k:0.8px`). Home FAQ (`Faq.tsx`, Figma y 4501→5101: 2-column accordion, list in normal flow so opening grows the section; `canvas/FloatingGlass.tsx` = cheap clear-coat glass shapes, no transmission; answers 2–5 + question 5 are PLACEHOLDERS; template colours swapped for navy/body-muted per style-guide audit). Home Contact (`Contact.tsx`, Figma y 5101→5666; corner "glass ribbon globe" images replaced by `canvas/GlassRibbons.tsx`: hero ribbon spiral with real thickness (outer/inner faces + side walls), custom glass shader with a procedural studio reflection; each globe's spiral axis is a view-space direction (`axis`), x anchored to the section edges so globes hug the screen edges on any viewport). Footer (`src/components/dom/Footer.tsx`, shared via layout; Figma y 5666→6200; the template footer node 2612:1173 below it is unused; social links + /privacy /terms are PLACEHOLDERS). Home page is complete top to bottom. About page (`src/app/about/page.tsx`, components in `src/components/dom/about/`): Hero, Intro, Story, VisionMission, CoreValues, Founder + Home's `Contact` reused; Figma y ranges noted in each file; assets in `public/images/about-page/`; `HazeBlob` = the scattered blue haze image. Founder LinkedIn URL is a PLACEHOLDER; the founder glass panel has no portrait in Figma. Next: Contact page (`2913:1671`). Ghost words on mobile: centre with a flex wrapper, not `-translate-x-1/2` (GSAP transforms fight it). Brands' "glass brand icons" 3D is not built yet.
- Phones/tablets: `useLowPower()` / `isLowPowerDevice()` from `@/lib/webgl` (coarse pointer or < 768px) → lighter 3D: canvas DPR ≤ 1.5 + PerformanceMonitor drop to 1×, no MSAA on dense screens, FrostedOrb uses a one-pass frost shader instead of MeshTransmissionMaterial, fewer ribbon segments. Canvas is `height: 100lvh` (not `inset:0`) so the mobile URL bar doesn't resize it mid-scroll. Avoid `backdrop-filter` over moving content on mobile, and keep always-running GSAP loops few there.
- GSAP: if an element also has a scrubbed tween on its transform, use `fromTo` (not `from`) for its entrance — `from` recorded the wrong end value (About cards were stuck 90px off).
- WebGL check for image fallbacks: `useHasWebGL()` from `@/lib/webgl`. `ArrowButton disc="drop"` = KNOW MORE style (disc hangs under the pill). `<GlassBadge>` (`@/components/ui/GlassBadge`) = round glass "EXPLORE OUR BRANDS" / "OUR BRANDS ↓" badge.
- Don't nest `&::before` inside `@utility` in globals.css — it silently breaks the CSS build (Turbopack keeps serving the stale sheet). Use a plain class instead (see `.bracket-tag`).
- Design tokens: `globals.css` (`@theme` colours/type/radii/shadows + `@utility` gradients, `glass`), fonts in `src/lib/fonts.ts` (core in layout; Inter + About fonts are per-page `.variable`). Showcase + audit notes at `/style-guide`. Use tokens (`text-navy`, `text-h2`, `rounded-xl`, `shadow-glow`, `<PillButton>`/`<ArrowButton>` from `@/components/ui/Button`) — not raw hex.
- Page content goes in `container-site` (global container = header pill width, 1266u; `--container-site-width` / `--gutter` in globals.css).
- Font-size tokens are `text-copy`/`text-copy-sm` (not `text-body`, which is a colour).
- WebGL pieces that load textures (`useTexture`) need their own `<Suspense>` inside `<Three>`, or they suspend every other 3D object in the shared canvas. Mutate shader uniforms via the material/mesh ref (React Compiler lint rejects mutating `useMemo` values).
- Inside repeated cards, `[--k:1px] lg:[--k:var(--u)]` lets one set of Figma numbers size both mobile and desktop (see `Brands.tsx`).
- Turbopack (OneDrive folder) sometimes misses `globals.css` edits — if new tokens don't show, make a real content change to the file (a plain `touch` is not enough).
- Copy questions open: About intro lists 4 brands incl. "Snow Village" (Home says 3); "EVERY BRANDS." (grammar), "COMES PLAY" (another Figma frame says "COMES TO PLAY"), "Plan an Events".

## Rules
- Keep text in the DOM (SEO/accessibility); 3D is decoration and motion.
- Mobile: lighter scene, respect `prefers-reduced-motion`. Target 60fps on mid-range phones.
- Known design issues to fix in copy: "SPEACIAL", "PHILOSPHY", "PROPOSA"; footer has template placeholder contacts.
