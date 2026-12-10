"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { MAIN, createRibbon, setReveal } from "./RibbonGlobe";

/**
 * Contact "3D glass rings": the hero ribbon globe again (same generator), wound looser
 * and rendered as clear glass (custom shader below) — replaces Figma's "Transparent glass ribbon globe" images
 * in the section corners. Each globe draws itself on as the section scrolls in, then
 * turns slowly and leans toward the pointer.
 *
 * Desktop positions are Figma px in the 1512-wide frame (anchor = the section's design
 * frame). Mobile uses its own corner placement so the globes stay a readable size.
 */

export type GlassGlobe = {
  /** centre + radius, Figma px (desktop) */
  x: number;
  y: number;
  r: number;
  /** mobile: centre as a fraction of the frame's width / height, radius in CSS px */
  m: { x: number; y: number; r: number };
  /** spin direction / phase so the pair never mirror each other exactly */
  dir: 1 | -1;
  phase: number;
};

const clamp01 = (x: number) => THREE.MathUtils.clamp(x, 0, 1);

/* Clear glass in one cheap shader (no transmission pass — the page behind is white):
   a faint icy body, fresnel edges that deepen from cyan to brand blue at glancing angles
   (the ribbon's rims and turns, like Figma's glass render), and two sharp glints. */
const glassVertex = /* glsl */ `
  attribute float aAcross; // −1 … 1 across the ribbon width
  varying vec3 vN;
  varying vec3 vV;
  varying float vAcross;
  void main() {
    vAcross = aAcross;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
const glassFragment = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vN;
  varying vec3 vV;
  varying float vAcross;
  void main() {
    vec3 n = normalize(vN);
    vec3 v = normalize(vV);
    if (dot(n, v) < 0.0) n = -n;               // double-sided
    float f = 1.0 - clamp(dot(n, v), 0.0, 1.0);
    float rim = pow(f, 2.6);

    vec3 h1 = normalize(normalize(vec3(-0.4, 0.8, 0.7)) + v);
    vec3 h2 = normalize(normalize(vec3(0.7, -0.2, 0.6)) + v);
    float spec = pow(max(dot(n, h1), 0.0), 90.0) + 0.6 * pow(max(dot(n, h2), 0.0), 40.0);

    vec3 body = vec3(0.86, 0.95, 1.0);                                        // icy
    vec3 edge = mix(vec3(0.43, 0.77, 0.85), vec3(0.11, 0.37, 0.54), smoothstep(0.55, 1.0, f)); // #6fc4d9 → #1b5e89
    // crisp band edges: a thin bright line just inside a deeper blue one
    float d = abs(vAcross);
    float outer = smoothstep(0.86, 0.97, d);
    float inner = smoothstep(0.7, 0.82, d) * (1.0 - outer);
    rim = max(rim, outer * 0.75);

    vec3 col = mix(body, edge, smoothstep(0.15, 0.85, rim)) + spec + inner * 0.35;
    float a = 0.1 + rim * 0.8 + spec * 0.8 + inner * 0.12;
    gl_FragColor = vec4(min(col, vec3(1.0)), clamp(a, 0.0, 1.0) * uOpacity);
  }
`;
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

export default function GlassRibbons({
  anchor,
  globes,
}: {
  anchor: React.RefObject<HTMLElement | null>;
  globes: GlassGlobe[];
}) {
  const isMobile = useThree((s) => s.size.width < 1024);
  const reducedMotion = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  // Looser wind than the hero with open gaps between bands: an open glass coil, as in Figma
  const ribbon = useMemo(
    () =>
      createRibbon({
        ...MAIN,
        turns: 3.2,
        halfWidth: 0.17,
        segments: isMobile ? 260 : 480,
        widthSegs: isMobile ? 4 : 6,
      }),
    [isMobile],
  );
  useEffect(() => {
    // position across the ribbon per vertex (rows of widthSegs + 1, see createRibbon)
    const cols = ribbon.cfg.widthSegs + 1;
    const count = ribbon.along.length;
    const across = new Float32Array(count);
    for (let k = 0; k < count; k++) across[k] = -1 + (2 * (k % cols)) / ribbon.cfg.widthSegs;
    ribbon.geometry.setAttribute("aAcross", new THREE.BufferAttribute(across, 1));
    return () => ribbon.geometry.dispose();
  }, [ribbon]);

  const glassUniforms = useMemo(() => ({ uOpacity: { value: 1 } }), []);

  const roots = useRef<(THREE.Group | null)[]>([]);
  const spins = useRef<(THREE.Group | null)[]>([]);
  const shown = useRef(reducedMotion ? 1 : 0);

  useFrame((state, delta) => {
    const el = anchor.current;
    if (!el) return;
    const { width: W, height: H } = state.size;
    const rect = el.getBoundingClientRect();
    const visible = rect.bottom > -200 && rect.top < H + 200 && rect.width > 0;
    const upp = state.viewport.height / H;

    // Draw-on: starts as the section top passes 90% of the screen, done by 35%
    const target = reducedMotion ? 1 : clamp01((H * 0.9 - rect.top) / (H * 0.55));
    shown.current = THREE.MathUtils.damp(shown.current, target, 2.2, delta);
    const p = easeOut(shown.current);
    setReveal(ribbon, p);

    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    const scale = rect.width / 1512; // CSS px per Figma px (desktop frame)

    globes.forEach((g, i) => {
      const root = roots.current[i];
      const spin = spins.current[i];
      if (!root || !spin) return;
      root.visible = visible;
      if (!visible) return;

      const cx = isMobile ? rect.left + g.m.x * rect.width : rect.left + g.x * scale;
      const cy = isMobile ? rect.top + g.m.y * rect.height : rect.top + g.y * scale;
      const r = isMobile ? g.m.r : g.r * scale;
      root.position.set((cx - W / 2) * upp, -(cy - H / 2) * upp, 0);
      root.scale.setScalar(r * upp * (0.85 + 0.15 * p));

      // lean toward the pointer, turn slowly, and wind a little with scroll
      root.rotation.x = THREE.MathUtils.damp(root.rotation.x, 0.75 - state.pointer.y * 0.25, 2.5, delta); // pole toward the viewer: nested loops, as in Figma
      root.rotation.z = THREE.MathUtils.damp(root.rotation.z, g.dir * 0.25 - state.pointer.x * 0.2, 2.5, delta);
      spin.rotation.y = g.phase + g.dir * (t * 0.22 + (1 - p) * -2.4 + rect.top * 0.0012);
    });
  });

  return globes.map((g, i) => (
    <group
      key={`${g.x}-${g.y}`}
      ref={(el) => {
        roots.current[i] = el;
      }}
      visible={false}
    >
      <group
        ref={(el) => {
          spins.current[i] = el;
        }}
      >
        <mesh geometry={ribbon.geometry} renderOrder={3}>
          <shaderMaterial
            vertexShader={glassVertex}
            fragmentShader={glassFragment}
            uniforms={glassUniforms}
            transparent
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  ));
}
