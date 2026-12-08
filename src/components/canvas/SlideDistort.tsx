"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { gsap } from "@/lib/gsap";
import { slideDistortFragment, slideDistortVertex } from "@/shaders/slideDistort";

/**
 * Experiences carousel image, drawn in the shared canvas so slide changes can use a
 * liquid distortion sweep (see shaders/slideDistort). Position + size come from a DOM
 * anchor (like RibbonGlobe / FrostedOrb); the anchor keeps the real <img> for SEO and
 * the no-WebGL fallback. Mount inside its own <Suspense> — textures suspend.
 */

type Props = {
  anchor: React.RefObject<HTMLElement | null>;
  urls: string[];
  index: number;
  /** +1 = moving forward (sweep left → right), -1 = back */
  dir: number;
  /** Figma corner radius as a fraction of the plane width (18 / 394) */
  radiusRatio: number;
  onReady?: () => void;
};

const clamp01 = (x: number) => THREE.MathUtils.clamp(x, 0, 1);

export default function SlideDistort({ anchor, urls, index, dir, radiusRatio, onReady }: Props) {
  const textures = useTexture(urls, (loaded) => {
    (Array.isArray(loaded) ? loaded : [loaded]).forEach((t) => {
      t.colorSpace = THREE.NoColorSpace; // sample raw sRGB, write raw → matches the <img>
      t.minFilter = THREE.LinearFilter;
      t.generateMipmaps = false;
    });
  });

  const reducedMotion = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  const size = (t: THREE.Texture) => {
    const img = t.image as { width: number; height: number };
    return new THREE.Vector2(img.width, img.height);
  };

  // Initial values only: later updates go through mat.current.uniforms (refs may be mutated)
  const initialUniforms = useMemo(
    () => ({
      uTex0: { value: textures[index] },
      uTex1: { value: textures[index] },
      uImg0: { value: size(textures[index]) },
      uImg1: { value: size(textures[index]) },
      uSize: { value: new THREE.Vector2(1, 1) },
      uRadius: { value: 0 },
      uProgress: { value: 1 },
      uReveal: { value: reducedMotion ? 1 : 0 },
      uDir: { value: 1 },
      uTime: { value: 0 },
    }),
    // built once per texture set; slide changes update the material's uniforms directly
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [textures],
  );
  const mat = useRef<THREE.ShaderMaterial>(null);

  useEffect(() => onReady?.(), [onReady]);

  // Slide change → sweep from the shown image to the new one
  const shownIndex = useRef(index);
  useEffect(() => {
    const from = shownIndex.current;
    const u = mat.current?.uniforms;
    if (from === index || !u) return;
    shownIndex.current = index;
    u.uTex0.value = textures[from];
    u.uImg0.value = size(textures[from]);
    u.uTex1.value = textures[index];
    u.uImg1.value = size(textures[index]);
    u.uDir.value = dir;
    const tween = gsap.fromTo(
      u.uProgress,
      { value: 0 },
      { value: 1, duration: reducedMotion ? 0 : 1.5, ease: "power2.inOut" },
    );
    return () => {
      tween.progress(1).kill();
    };
  }, [index, dir, textures, reducedMotion]);

  const mesh = useRef<THREE.Mesh>(null);
  const reveal = useRef(reducedMotion ? 1 : 0);

  useFrame((state, delta) => {
    const el = anchor.current;
    const m = mesh.current;
    if (!el || !m) return;
    const u = (m.material as THREE.ShaderMaterial).uniforms;

    const { width: W, height: H } = state.size;
    const rect = el.getBoundingClientRect();
    const visible = rect.bottom > 0 && rect.top < H && rect.width > 0;
    m.visible = visible;
    if (!visible) return;

    const upp = state.viewport.height / H; // world units per CSS px at z = 0
    m.position.set((rect.left + rect.width / 2 - W / 2) * upp, -(rect.top + rect.height / 2 - H / 2) * upp, 0);
    m.scale.set(rect.width * upp, rect.height * upp, 1);

    u.uSize.value.set(rect.width, rect.height);
    u.uRadius.value = rect.width * radiusRatio;
    if (!reducedMotion) u.uTime.value += delta;

    // Scroll entrance: 0 when the image top meets the viewport bottom, 1 at 45% up the screen
    const target = reducedMotion ? 1 : clamp01((H - rect.top) / (H * 0.45));
    reveal.current = THREE.MathUtils.damp(reveal.current, target, 3, delta);
    u.uReveal.value = reveal.current;
  });

  return (
    <mesh ref={mesh} renderOrder={2}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={mat}
        vertexShader={slideDistortVertex}
        fragmentShader={slideDistortFragment}
        uniforms={initialUniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
