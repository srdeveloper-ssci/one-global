"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * FAQ "subtle floating glass": a few small glossy glass shapes drifting in the side
 * margins. Cheap on purpose — no transmission pass: on the white page there is nothing
 * to refract, so a clear-coated, iridescent, semi-transparent physical material catching
 * the studio environment reads as glass at a fraction of the cost.
 *
 * Positions are in Figma px of the 1512-wide design frame (x) and of the section height
 * (y, `frameH`), mapped onto the anchor's rect every frame.
 */

export type GlassPiece = {
  shape: "torus" | "capsule" | "gem";
  /** centre, Figma px within the frame */
  x: number;
  y: number;
  /** diameter, Figma px */
  size: number;
  /** scroll parallax strength (px of drift across the section's pass) */
  depth: number;
  /** hide on small screens */
  desktopOnly?: boolean;
};

const clamp01 = (x: number) => THREE.MathUtils.clamp(x, 0, 1);

function Geometry({ shape, lowPoly }: { shape: GlassPiece["shape"]; lowPoly: boolean }) {
  const s = lowPoly ? 0.6 : 1;
  if (shape === "torus") return <torusGeometry args={[0.36, 0.14, Math.round(24 * s), Math.round(64 * s)]} />;
  if (shape === "capsule") return <capsuleGeometry args={[0.22, 0.5, Math.round(10 * s), Math.round(24 * s)]} />;
  return <icosahedronGeometry args={[0.46, 0]} />;
}

export default function FloatingGlass({
  anchor,
  pieces,
  frameH,
}: {
  anchor: React.RefObject<HTMLElement | null>;
  pieces: GlassPiece[];
  frameH: number;
}) {
  const isMobile = useThree((s) => s.size.width < 1024);
  const reducedMotion = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  const shown = pieces.filter((p) => !(isMobile && p.desktopOnly));

  const refs = useRef<(THREE.Group | null)[]>([]);
  const enter = useRef(reducedMotion ? 1 : 0);

  useFrame((state, delta) => {
    const el = anchor.current;
    if (!el) return;
    const { width: W, height: H } = state.size;
    const rect = el.getBoundingClientRect();
    const visible = rect.bottom > -100 && rect.top < H + 100 && rect.width > 0;
    const upp = state.viewport.height / H;
    const t = reducedMotion ? 0 : state.clock.elapsedTime;

    // 0 → 1 as the section comes up the screen; pass = −1…1 while it crosses the viewport
    enter.current = THREE.MathUtils.damp(enter.current, reducedMotion ? 1 : clamp01((H - rect.top) / (H * 0.6)), 3, delta);
    const e = 1 - Math.pow(1 - enter.current, 3);
    const pass = THREE.MathUtils.clamp((rect.top + rect.height / 2 - H / 2) / H, -1, 1);

    const scale = rect.width / 1512; // CSS px per Figma px
    shown.forEach((p, i) => {
      const g = refs.current[i];
      if (!g) return;
      g.visible = visible;
      if (!visible) return;
      const px = rect.left + p.x * scale;
      const py = rect.top + (p.y / frameH) * rect.height + pass * p.depth + Math.sin(t * 0.8 + i * 2.1) * 8;
      g.position.set((px - W / 2) * upp, -(py - H / 2) * upp, 0);
      const r = Math.max(p.size * scale, isMobile ? 46 : 0) * upp;
      g.scale.setScalar(r * (0.4 + 0.6 * e));
      g.rotation.set(0.6 + t * 0.21 + i, t * 0.33 + i * 1.7 - pass * 0.8, 0.3 + Math.sin(t * 0.4 + i) * 0.3);
    });
  });

  return shown.map((p, i) => (
    <group
      key={`${p.shape}-${p.x}`}
      ref={(g) => {
        refs.current[i] = g;
      }}
      visible={false}
    >
      <mesh>
        <Geometry shape={p.shape} lowPoly={isMobile} />
        <meshPhysicalMaterial
          color="#cdeefe"
          roughness={0.06}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.05}
          iridescence={0.6}
          iridescenceIOR={1.3}
          envMapIntensity={1.6}
          transparent
          opacity={0.55}
          depthWrite={false}
          flatShading={p.shape === "gem"}
        />
      </mesh>
    </group>
  ));
}
