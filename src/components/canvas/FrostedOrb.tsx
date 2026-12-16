"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { MeshTransmissionMaterial } from "@react-three/drei";
import * as THREE from "three";
import { useLowPower } from "@/lib/webgl";
import { MAIN, createRibbon, setReveal } from "./RibbonGlobe";

/**
 * About section orb (Figma "Ellipse 22012" + glass "Blur_bottom", 406 × 385).
 * A frosted glass sphere with a small copy of the hero ribbon globe spinning
 * inside it. The frosted refraction blurs the ribbon into the soft navy/cyan
 * clouds of the Figma orb, keeping the "ribbon thread" going between sections.
 *
 * Position + size come from a DOM anchor (like RibbonGlobe). As the anchor
 * scrolls into view the orb grows in and the inner ribbon draws itself on.
 */

const clamp01 = (x: number) => THREE.MathUtils.clamp(x, 0, 1);
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

/**
 * Tileable normal map of tiny random dimples: the pebbled "frosted glass"
 * surface of the Figma orb. Built once from a seeded PRNG (deterministic).
 */
function createFrostNormalMap(size = 256, dots = 2600) {
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  const h = new Float32Array(size * size);
  for (let i = 0; i < dots; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const r = 0.8 + rand() * 1.8;
    const R = Math.ceil(r * 2);
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const x = (Math.floor(cx) + dx + size) % size;
        const y = (Math.floor(cy) + dy + size) % size;
        const d2 = (Math.floor(cx) + dx - cx) ** 2 + (Math.floor(cy) + dy - cy) ** 2;
        h[y * size + x] += Math.exp(-d2 / (r * r));
      }
    }
  }

  const data = new Uint8Array(size * size * 4);
  const at = (x: number, y: number) => h[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = at(x - 1, y) - at(x + 1, y);
      const ny = at(x, y - 1) - at(x, y + 1);
      const len = Math.hypot(nx, ny, 1);
      const o = (y * size + x) * 4;
      data[o] = ((nx / len) * 0.5 + 0.5) * 255;
      data[o + 1] = ((ny / len) * 0.5 + 0.5) * 255;
      data[o + 2] = ((1 / len) * 0.5 + 0.5) * 255;
      data[o + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 5); // sphere UVs span 2π × π
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

/*
 * Phones: a cheap stand-in for MeshTransmissionMaterial. The transmission material renders the
 * whole scene a second time every frame, and at the few samples a phone can afford its rough
 * blur turns into visible grain. This shader is one pass: a milky, semi-opaque shell (the inner
 * ribbon reads through it softly, like through frosted glass), a cyan fresnel rim, a soft sheen,
 * and a faint static grain for the pebbled surface.
 */
const frostVertex = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vP;
  void main() {
    vP = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const frostFragment = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vP;
  float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
  void main() {
    vec3 n = normalize(vN);
    float ndv = clamp(dot(n, normalize(vV)), 0.0, 1.0);
    float fres = pow(1.0 - ndv, 2.4);
    vec3 col = mix(vec3(0.925, 0.968, 0.995), vec3(0.72, 0.89, 0.96), fres);
    col += 0.06 * smoothstep(0.55, 1.0, dot(n, normalize(vec3(-0.45, 0.6, 0.65)))); // soft top-left sheen
    col -= 0.035 * hash(floor(vP * 180.0)); // pebbled grain
    float a = mix(0.62, 0.9, fres);
    gl_FragColor = vec4(col, a);
  }
`;

export default function FrostedOrb({ anchor }: { anchor: React.RefObject<HTMLElement | null> }) {
  // Lighter ribbon than the hero one: it is seen blurred through glass anyway
  const ribbon = useMemo(() => createRibbon({ ...MAIN, segments: 260, widthSegs: 3, halfWidth: 0.3 }), []);
  useEffect(() => () => ribbon.geometry.dispose(), [ribbon]);

  const isMobile = useThree((s) => s.size.width < 768);
  const lowPower = useLowPower();
  const reducedMotion = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  const glassBg = useMemo(() => new THREE.Color("#ffffff"), []);
  const frost = useMemo(() => (lowPower ? null : createFrostNormalMap()), [lowPower]);
  const frostScale = useMemo(() => new THREE.Vector2(0.45, 0.45), []);
  useEffect(() => () => frost?.dispose(), [frost]);

  const root = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const glass = useRef<React.ComponentRef<typeof MeshTransmissionMaterial>>(null);
  const shown = useRef(reducedMotion ? 1 : 0); // smoothed 0 → 1 entrance

  useFrame((state, delta) => {
    const el = anchor.current;
    if (!el || !root.current || !tilt.current || !spin.current) return;

    const { width: W, height: H } = state.size;
    const rect = el.getBoundingClientRect();

    // Off screen: hide, and stop the glass from re-rendering the scene into its buffer
    const visible = rect.bottom > -40 && rect.top < H + 40 && rect.width > 0;
    root.current.visible = visible;
    if (glass.current) glass.current.visible = visible;
    if (!visible) return;

    const upp = state.viewport.height / H; // world units per CSS px at z = 0
    root.current.position.set((rect.left + rect.width / 2 - W / 2) * upp, -(rect.top + rect.height / 2 - H / 2) * upp, 0);

    // Entrance progress: 0 when the anchor top hits the viewport bottom, 1 once it's 55% up the screen
    const target = reducedMotion ? 1 : clamp01((H - rect.top) / (H * 0.55));
    shown.current = THREE.MathUtils.damp(shown.current, target, 4, delta);
    const p = easeOut(shown.current);

    const radius = (Math.min(rect.width, rect.height) / 2) * upp;
    root.current.scale.setScalar(radius * (0.78 + 0.22 * p));

    // Mouse tilt
    const px = state.pointer.x;
    const py = state.pointer.y;
    tilt.current.rotation.x = THREE.MathUtils.damp(tilt.current.rotation.x, 0.45 - py * 0.25, 2.5, delta);
    tilt.current.rotation.z = THREE.MathUtils.damp(tilt.current.rotation.z, 0.3 - px * 0.2, 2.5, delta);

    // Inner ribbon: draws on as the orb enters, idles + turns with scroll
    setReveal(ribbon, p);
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    spin.current.rotation.y = t * 0.25 + (1 - p) * -2.2 + rect.top * 0.0015;
  });

  return (
    <group ref={root}>
      {/* Frosted glass shell (Figma: textured, blurred glass with a hairline cyan rim) */}
      <mesh>
        <sphereGeometry args={[1, lowPower || isMobile ? 48 : 96, lowPower || isMobile ? 48 : 96]} />
        {/* Phones: one-pass frost shader. Desktop: matte rough transmission, no clearcoat/specular so the studio lights don't glint on it */}
        {lowPower ? (
          <shaderMaterial vertexShader={frostVertex} fragmentShader={frostFragment} transparent depthWrite={false} />
        ) : (
          <MeshTransmissionMaterial
            ref={glass}
            background={glassBg}
            samples={isMobile ? 3 : 6}
            resolution={isMobile ? 256 : 512}
            transmission={1}
            roughness={0.75}
            thickness={1.4}
            ior={1.25}
            chromaticAberration={0}
            anisotropicBlur={0.15}
            distortion={0.35}
            distortionScale={0.6}
            temporalDistortion={reducedMotion ? 0 : 0.04}
            color="#eaf6fe"
            attenuationColor="#bfe8f7"
            attenuationDistance={2.2}
            normalMap={frost ?? undefined}
            normalScale={frostScale}
            clearcoat={0}
            specularIntensity={0.12}
            envMapIntensity={0.15}
          />
        )}
      </mesh>

      {/* Ribbon globe inside the glass */}
      <group ref={tilt} rotation={[0.45, 0, 0.3]} scale={0.62}>
        <group ref={spin}>
          <mesh geometry={ribbon.geometry}>
            <meshStandardMaterial color="#2cb6e0" roughness={0.95} envMapIntensity={0.35} side={THREE.FrontSide} />
          </mesh>
          <mesh geometry={ribbon.geometry}>
            <meshStandardMaterial color="#123d7a" roughness={1} envMapIntensity={0.25} side={THREE.BackSide} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
