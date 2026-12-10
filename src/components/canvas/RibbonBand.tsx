"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { ribbonBandFragment, ribbonBandVertex } from "@/shaders/ribbonBand";

/**
 * Marquee band drawn as a twisted, glossy 3D ribbon (Home Philosophy section).
 *
 * Position + size come from a DOM anchor (the CSS band, which stays in the DOM for SEO and
 * as the no-WebGL fallback; the section hides it once `onReady` fires). The band text is
 * drawn into a canvas texture in the anchor's own font, then scrolls through the shader.
 *
 * Motion: the band unrolls as it scrolls in, a gentle twist travels along it, and both the
 * twist and the marquee speed up with scroll velocity.
 */

type Props = {
  anchor: React.RefObject<HTMLElement | null>;
  text: string;
  /** marquee direction: 1 = text moves left, -1 = right */
  dir?: number;
  /** offsets the twist so two bands never move in step */
  phase?: number;
  onReady?: () => void;
};

// Figma band proportions (text 25 on a 62.2 band; 15 gap, 8.5 dot, 15 gap)
const FONT_RATIO = 25 / 62.2;
const GAP = 15 / 25;
const DOT = 8.5 / 25;
const TEX_H = 128;
const SPEED = 45; // CSS px per second at rest

const srgb = (hex: string) => {
  const c = new THREE.Color();
  c.setStyle(hex, THREE.NoColorSpace); // keep raw sRGB values (shader writes them as-is)
  return new THREE.Vector3(c.r, c.g, c.b);
};

const clamp01 = (x: number) => THREE.MathUtils.clamp(x, 0, 1);

/** One repeat unit: "TEXT  •  " in white, transparent background */
async function makeTextTexture(text: string, fontFamily: string) {
  const fontPx = TEX_H * FONT_RATIO;
  const font = `${fontPx}px ${fontFamily}`;
  await document.fonts.load(font, text).catch(() => undefined);

  const ctx = document.createElement("canvas").getContext("2d")!;
  ctx.font = font;
  const m = ctx.measureText(text);
  const gap = fontPx * GAP;
  const dot = fontPx * DOT;
  const w = Math.ceil(m.width + gap * 2 + dot);

  const canvas = ctx.canvas;
  canvas.width = w;
  canvas.height = TEX_H;
  ctx.font = font; // resizing resets the context
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "alphabetic";
  // centre the capitals vertically
  const capY = TEX_H / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  ctx.fillText(text, 0, capY);
  ctx.beginPath();
  ctx.arc(m.width + gap + dot / 2, TEX_H / 2, dot / 2, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

export default function RibbonBand({ anchor, text, dir = 1, phase = 0, onReady }: Props) {
  const isMobile = useThree((s) => s.size.width < 768);
  const reducedMotion = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);
  useEffect(() => {
    const textEl = anchor.current?.querySelector<HTMLElement>("[data-band-text]");
    if (!textEl) return;
    let tex: THREE.CanvasTexture | undefined;
    let cancelled = false;
    makeTextTexture(text, getComputedStyle(textEl).fontFamily).then((t) => {
      if (cancelled) return t.dispose();
      tex = t;
      setTexture(t);
    });
    return () => {
      cancelled = true;
      tex?.dispose();
    };
  }, [anchor, text]);

  useEffect(() => {
    if (texture) onReady?.();
  }, [texture, onReady]);

  // Initial values only: per-frame updates go through the mesh's material
  const initialUniforms = useMemo(
    () => ({
      uText: { value: null as THREE.Texture | null },
      uSize: { value: new THREE.Vector2(1, 1) },
      uRepeat: { value: 1 },
      uOffset: { value: 0 },
      uTime: { value: 0 },
      uTwist: { value: 0 },
      uUnroll: { value: reducedMotion ? 0 : 1 },
      uWave: { value: 0 },
      uPhase: { value: phase },
      uOpacity: { value: reducedMotion ? 1 : 0 },
      uColA: { value: srgb("#4e89b2") },
      uColB: { value: srgb("#4dcbe7") },
    }),
    [reducedMotion, phase],
  );

  const mesh = useRef<THREE.Mesh>(null);
  const motion = useRef({ shown: reducedMotion ? 1 : 0, lastTop: NaN, velocity: 0, offset: 0, time: 0 });

  useFrame((state, delta) => {
    const el = anchor.current;
    const m = mesh.current;
    if (!el || !m || !texture) return;
    const u = (m.material as THREE.ShaderMaterial).uniforms;
    const s = motion.current;

    const { width: W, height: H } = state.size;
    const rect = el.getBoundingClientRect();

    // Scroll velocity (CSS px / s) from the anchor's movement
    const dt = Math.max(delta, 1 / 240);
    const v = Number.isNaN(s.lastTop) ? 0 : (s.lastTop - rect.top) / dt;
    s.lastTop = rect.top;
    s.velocity = THREE.MathUtils.damp(s.velocity, THREE.MathUtils.clamp(v, -4000, 4000), 6, delta);

    const visible = rect.bottom > -rect.height * 2 && rect.top < H + rect.height * 2 && rect.width > 0;
    m.visible = visible;
    if (!visible) return;

    const upp = state.viewport.height / H; // world units per CSS px at z = 0
    m.position.set((rect.left + rect.width / 2 - W / 2) * upp, -(rect.top + rect.height / 2 - H / 2) * upp, 0);
    u.uSize.value.set(rect.width * upp, rect.height * upp);
    u.uText.value = texture;

    // Text unit width in CSS px at this band height → repeats across the band
    const img = texture.image as HTMLCanvasElement;
    const unitPx = img.width * (rect.height / img.height);
    u.uRepeat.value = rect.width / unitPx;

    if (reducedMotion) return;

    // Entrance: 0 when the band reaches the viewport bottom, 1 once it is 45% up the screen
    const target = clamp01((H - rect.top) / (H * 0.45));
    s.shown = THREE.MathUtils.damp(s.shown, target, 2.6, delta);
    const p = s.shown;
    u.uUnroll.value = (1 - p) * (1 - p);
    u.uOpacity.value = clamp01(p * 3);

    // Marquee: steady drift, pushed along by scrolling
    const speed = dir * SPEED + s.velocity * 0.22;
    s.offset += (speed * delta) / unitPx;
    u.uOffset.value = s.offset;

    // Twist + undulation grow with scroll speed
    const rush = clamp01(Math.abs(s.velocity) / 2200);
    s.time += delta * (1 + rush * 2.5);
    u.uTime.value = s.time;
    u.uTwist.value = (isMobile ? 0.16 : 0.22) + rush * 0.75;
    u.uWave.value = 0.12 + rush * 0.35;
  });

  return (
    <mesh ref={mesh} visible={false} renderOrder={1} frustumCulled={false}>
      <planeGeometry args={[1, 1, isMobile ? 120 : 260, 1]} />
      <shaderMaterial
        vertexShader={ribbonBandVertex}
        fragmentShader={ribbonBandFragment}
        uniforms={initialUniforms}
        side={THREE.DoubleSide}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
