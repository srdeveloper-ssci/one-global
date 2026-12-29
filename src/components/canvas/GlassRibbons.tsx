"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { isLowPowerDevice } from "@/lib/webgl";

/**
 * Contact "Transparent glass ribbon globe" (Figma), left and right edge of the section.
 *
 * The model is built in Blender (`blender/glass_globe.py`): every glass strip traced from the
 * design render and lifted onto a sphere, with rounded glass thickness. The render's own glass
 * (refractions, studio reflections, transparency) is baked onto it, so at rest it looks exactly
 * like the design; the live part here is the movement plus a light that glides over the glass.
 *
 * The strips only line up as a globe from the front, so it sways instead of spinning round.
 * It is drawn with a flat (orthographic) projection: the page camera would otherwise see it
 * ~30° from the side at the screen edges, turned and stretched.
 *
 * Placement: y and size from the 1512-wide design frame (`anchor`); x is measured from the
 * nearest edge of the full-width section (`edge`), so the globes stay cut by the screen
 * edges on any viewport, as in Figma. Mobile uses its own corner placement.
 */

const MODEL = "/models/glass-globe.glb";
// half-size copies for phones/tablets, where a globe is only ~200 device px across
const TEXTURES_SMALL = ["/textures/glass-globe-front-512.webp", "/textures/glass-globe-back-512.webp"];
const TEXTURES = ["/textures/glass-globe-front.webp", "/textures/glass-globe-back.webp"];

export type GlassGlobe = {
  /** centre + radius, Figma px (x < 756 = from the left edge, else from the right) */
  x: number;
  y: number;
  r: number;
  /** mobile: centre as a fraction of the section's width / height, radius in CSS px */
  m: { x: number; y: number; r: number };
  /** flip left-right (the design's small loop faces right; mirrored, it faces left) */
  mirror?: boolean;
  /** turn within the picture plane, degrees counter-clockwise (clockwise when mirrored) */
  roll?: number;
  /** offset of the idle sway, so a pair never moves in step */
  phase: number;
};

const clamp01 = (x: number) => THREE.MathUtils.clamp(x, 0, 1);
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

const vertexShader = /* glsl */ `
  attribute vec2 uv1; // 0..1 along the strip, 1 on the back half of the globe
  varying vec2 vUv;
  varying vec2 vStrip;
  varying vec3 vN;
  void main() {
    vUv = uv;
    vStrip = uv1;
    vN = normalMatrix * normal;
    vec4 centre = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    vec3 off = (modelViewMatrix * vec4(position, 1.0)).xyz - centre.xyz;
    gl_Position = projectionMatrix * centre;
    // depth is squeezed: with a constant w the back half would land beyond the far plane
    gl_Position.xyz += off * vec3(projectionMatrix[0][0], projectionMatrix[1][1], projectionMatrix[2][2] * 0.05);
  }
`;

// Colours are sRGB values written straight out (textures are sampled raw, no tone mapping)
const fragmentShader = /* glsl */ `
  uniform sampler2D uFront;
  uniform sampler2D uBack;
  uniform float uReveal;
  uniform float uSweep;
  varying vec2 vUv;
  varying vec2 vStrip;
  varying vec3 vN;
  void main() {
    if (vStrip.x > uReveal) discard;
    vec4 glass = vStrip.y > 0.5 ? texture2D(uBack, vUv) : texture2D(uFront, vUv);

    // Moving light: a soft diagonal band of reflection gliding over the glass
    vec3 n = normalize(vN);
    if (n.z < 0.0) n = -n;
    float band = dot(n.xy, vec2(0.8, 0.6)) - uSweep;
    float light = exp(-band * band * 60.0) * 0.2 + exp(-band * band * 900.0) * 0.16;
    light *= vStrip.y > 0.5 ? 0.35 : 1.0;

    float a = glass.a + light * (1.0 - glass.a) * 0.6;
    gl_FragColor = vec4(min(glass.rgb + light, 1.0), a);
  }
`;

export default function GlassRibbons({
  anchor,
  edge,
  globes,
}: {
  anchor: React.RefObject<HTMLElement | null>;
  edge: React.RefObject<HTMLElement | null>;
  globes: GlassGlobe[];
}) {
  const isMobile = useThree((s) => s.size.width < 1024);
  const reducedMotion = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  const { nodes } = useGLTF(MODEL) as unknown as { nodes: Record<string, THREE.Mesh> };
  const geometry = nodes.GlassGlobe.geometry;
  const textures = useMemo(() => (isLowPowerDevice() ? TEXTURES_SMALL : TEXTURES), []);
  const [front, back] = useTexture(textures, (loaded) => {
    for (const t of loaded) {
      t.colorSpace = THREE.NoColorSpace;
      t.flipY = false; // glTF UV convention
      t.anisotropy = 4;
      t.needsUpdate = true;
    }
  });
  const uniforms = useMemo(
    () => globes.map(() => ({ uFront: { value: front }, uBack: { value: back }, uReveal: { value: 0 }, uSweep: { value: 2 } })),
    [globes, front, back],
  );

  const roots = useRef<(THREE.Group | null)[]>([]);
  const sways = useRef<(THREE.Group | null)[]>([]);
  // each mesh gets its own copy of the uniforms, so both materials are updated every frame
  const depthMats = useRef<(THREE.ShaderMaterial | null)[]>([]);
  const mats = useRef<(THREE.ShaderMaterial | null)[]>([]);
  const shown = useRef(reducedMotion ? 1 : 0);
  const pointer = useRef({ x: 0, y: 0 });

  useFrame((state, delta) => {
    const frame = anchor.current;
    const section = edge.current;
    if (!frame || !section) return;
    const { width: W, height: H } = state.size;
    const rect = frame.getBoundingClientRect();
    const sec = section.getBoundingClientRect();
    const visible = sec.bottom > -200 && sec.top < H + 200 && sec.width > 0;
    const upp = state.viewport.height / H;

    // Draw-on: starts as the section top passes 90% of the screen, done by 35%
    const target = reducedMotion ? 1 : clamp01((H * 0.9 - sec.top) / (H * 0.55));
    shown.current = THREE.MathUtils.damp(shown.current, target, 2.2, delta);
    const p = shown.current > 0.995 ? 1 : easeOut(shown.current);

    const t = state.clock.elapsedTime;
    const idle = reducedMotion ? 0 : 1; // reduced motion: hold the design's exact pose
    const u = rect.width / 1512; // CSS px per Figma px
    const look = pointer.current;
    look.x = THREE.MathUtils.damp(look.x, reducedMotion ? 0 : state.pointer.x, 2.5, delta);
    look.y = THREE.MathUtils.damp(look.y, reducedMotion ? 0 : state.pointer.y, 2.5, delta);
    // −1 … 1 as the section crosses the screen, 0 when it is centred (the design's pose)
    const travel = reducedMotion ? 0 : THREE.MathUtils.clamp((sec.top + sec.height / 2 - H / 2) / H, -1, 1);

    globes.forEach((g, i) => {
      const root = roots.current[i];
      const sway = sways.current[i];
      const mat = mats.current[i];
      const depthMat = depthMats.current[i];
      if (!root || !sway || !mat || !depthMat) return;
      root.visible = visible;
      if (!visible) return;

      const cx = isMobile
        ? sec.left + g.m.x * sec.width
        : g.x < 756
          ? sec.left + g.x * u
          : sec.right - (1512 - g.x) * u;
      const cy = isMobile ? sec.top + g.m.y * sec.height : rect.top + g.y * u;
      const r = isMobile ? g.m.r : g.r * u;
      root.position.set((cx - W / 2) * upp, -(cy - H / 2) * upp, 0);
      root.scale.setScalar(r * upp * (0.85 + 0.15 * p));

      const flip = g.mirror ? -1 : 1;
      sway.rotation.y = flip * (idle * Math.sin(t * 0.45 + g.phase) * 0.055 - (1 - p) * 0.6) + look.x * 0.07;
      sway.rotation.x = idle * Math.sin(t * 0.33 + g.phase * 1.7) * 0.03 - look.y * 0.05 + travel * 0.12;

      mat.uniforms.uReveal.value = depthMat.uniforms.uReveal.value = p * 1.001;
      // the light crosses about every 9 s and follows the pointer a little
      mat.uniforms.uSweep.value = reducedMotion ? 2 : (((t + g.phase * 2) % 9) / 9) * 3.4 - 1.7 + look.x * 0.15;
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
          sways.current[i] = el;
        }}
      >
        <group rotation-z={THREE.MathUtils.degToRad((g.mirror ? -1 : 1) * (g.roll ?? 0))} scale-x={g.mirror ? -1 : 1}>
          {/* Depth first, so only the nearest glass shows: the baked picture already contains
              what is seen through it */}
          <mesh geometry={geometry} renderOrder={3}>
            <shaderMaterial
              ref={(el) => {
                depthMats.current[i] = el;
              }}
              vertexShader={vertexShader}
              fragmentShader={fragmentShader}
              uniforms={uniforms[i]}
              transparent
              colorWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh geometry={geometry} renderOrder={4}>
            <shaderMaterial
              ref={(el) => {
                mats.current[i] = el;
              }}
              vertexShader={vertexShader}
              fragmentShader={fragmentShader}
              uniforms={uniforms[i]}
              transparent
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      </group>
    </group>
  ));
}
