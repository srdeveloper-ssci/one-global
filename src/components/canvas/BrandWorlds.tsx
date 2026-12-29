"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { isLowPowerDevice } from "@/lib/webgl";
import { brandWorldsFragment, brandWorldsVertex } from "@/shaders/brandWorlds";

/**
 * The Brands page panel (see shaders/brandWorlds), drawn in the shared canvas under the DOM copy.
 * Place + size come from `anchor`; `progress` runs 0 → brands − 1, its fraction being the change
 * from one brand to the next. Mount inside its own <Suspense>: textures suspend.
 * Phones (stacked layout): drawn only during a change. In between the DOM version, which is the
 * same picture, shows instead: it scrolls exactly with the page and costs nothing. `data-live` on
 * the anchor hides the DOM version, once the canvas has the change on screen.
 */

export type World = { image: string; bg: string; accent: string; focus: [number, number]; focusPhone?: [number, number] };

/** The lighter copy of a brand photo that phones load. */
export const phoneImage = (src: string) => src.replace(".webp", "-sm.webp");

type Props = {
  anchor: React.RefObject<HTMLElement | null>;
  progress: React.RefObject<number>;
  worlds: World[];
  onReady?: () => void;
};

// raw sRGB: THREE.Color would convert to linear
const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return new THREE.Vector3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

export default function BrandWorlds({ anchor, progress, worlds, onReady }: Props) {
  const [small] = useState(() => window.innerWidth < 1024);
  const textures = useTexture(
    worlds.map((w) => (small ? phoneImage(w.image) : w.image)),
    (loaded) => {
      (Array.isArray(loaded) ? loaded : [loaded]).forEach((t) => {
        t.colorSpace = THREE.NoColorSpace;
        t.minFilter = THREE.LinearFilter;
        t.generateMipmaps = false;
      });
    },
  );

  const looks = useMemo(
    () =>
      worlds.map((w, i) => {
        const img = textures[i].image as { width: number; height: number };
        return {
          tex: textures[i],
          img: new THREE.Vector2(img.width, img.height),
          focus: new THREE.Vector2(...w.focus),
          focusPhone: new THREE.Vector2(...(w.focusPhone ?? w.focus)),
          bg: rgb(w.bg),
          accent: rgb(w.accent),
        };
      }),
    [worlds, textures],
  );

  const uniforms = useMemo(
    () => ({
      uTex0: { value: looks[0].tex },
      uTex1: { value: looks[0].tex },
      uImg0: { value: looks[0].img },
      uImg1: { value: looks[0].img },
      uFocus0: { value: looks[0].focus },
      uFocus1: { value: looks[0].focus },
      uBg0: { value: looks[0].bg },
      uBg1: { value: looks[0].bg },
      uAccent: { value: looks[0].accent },
      uSize: { value: new THREE.Vector2(1, 1) },
      uRadius: { value: 0 },
      uProgress: { value: 0 },
      uStacked: { value: 0 },
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2() },
    }),
    [looks],
  );

  useEffect(() => onReady?.(), [onReady]);

  const mesh = useRef<THREE.Mesh>(null);
  const live = useRef(0); // phones: frames drawn in the current change

  useFrame((state, delta) => {
    const el = anchor.current;
    const m = mesh.current;
    if (!el || !m) return;

    const stacked = window.innerWidth < 1024;
    const p = progress.current;
    const changing = p % 1 > 0.0005 && p % 1 < 0.9995;
    if (stacked && !changing) {
      if (live.current) el.removeAttribute("data-live"); // the DOM version is back; the canvas goes a frame later
      else m.visible = false;
      live.current = 0;
      return;
    }
    if (stacked && ++live.current === 2) el.setAttribute("data-live", "");
    if (!stacked && live.current) {
      el.removeAttribute("data-live");
      live.current = 0;
    }

    const { width: W, height: H } = state.size;
    const rect = el.getBoundingClientRect();
    m.visible = rect.bottom > 0 && rect.top < H && rect.width > 0;
    if (!m.visible) return;

    const upp = state.viewport.height / H; // world units per CSS px at z = 0
    m.position.set((rect.left + rect.width / 2 - W / 2) * upp, -(rect.top + rect.height / 2 - H / 2) * upp, 0);
    m.scale.set(rect.width * upp, rect.height * upp, 1);

    const u = (m.material as THREE.ShaderMaterial).uniforms;
    const i = Math.min(Math.floor(p), looks.length - 1);
    const a = looks[i];
    const b = looks[Math.min(i + 1, looks.length - 1)];
    u.uTex0.value = a.tex;
    u.uImg0.value = a.img;
    u.uFocus0.value = stacked ? a.focusPhone : a.focus;
    u.uBg0.value = a.bg;
    u.uTex1.value = b.tex;
    u.uImg1.value = b.img;
    u.uFocus1.value = stacked ? b.focusPhone : b.focus;
    u.uBg1.value = b.bg;
    u.uAccent.value = b.accent;
    u.uProgress.value = p - i;

    u.uSize.value.set(rect.width, rect.height);
    // the panel's CSS radius, times any scale it is under
    u.uRadius.value = parseFloat(getComputedStyle(el).borderTopLeftRadius) * (rect.width / el.offsetWidth);
    u.uStacked.value = stacked ? 1 : 0;
    u.uTime.value += delta;
    if (!isLowPowerDevice()) {
      const ease = 1 - Math.exp(-3 * delta);
      u.uPointer.value.lerp(state.pointer, ease);
    }
  });

  return (
    <mesh ref={mesh} visible={false} renderOrder={2}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        vertexShader={brandWorldsVertex}
        fragmentShader={brandWorldsFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
