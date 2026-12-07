"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { MeshTransmissionMaterial } from "@react-three/drei";
import * as THREE from "three";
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

export default function FrostedOrb({ anchor }: { anchor: React.RefObject<HTMLElement | null> }) {
  // Lighter ribbon than the hero one: it is seen blurred through glass anyway
  const ribbon = useMemo(() => createRibbon({ ...MAIN, segments: 260, widthSegs: 3, halfWidth: 0.3 }), []);
  useEffect(() => () => ribbon.geometry.dispose(), [ribbon]);

  const isMobile = useThree((s) => s.size.width < 768);
  const reducedMotion = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  const glassBg = useMemo(() => new THREE.Color("#ffffff"), []);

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
        <sphereGeometry args={[1, isMobile ? 48 : 96, isMobile ? 48 : 96]} />
        <MeshTransmissionMaterial
          ref={glass}
          background={glassBg}
          samples={isMobile ? 3 : 6}
          resolution={isMobile ? 256 : 512}
          transmission={1}
          roughness={0.42}
          thickness={1.2}
          ior={1.35}
          chromaticAberration={0.06}
          anisotropicBlur={0.35}
          distortion={0.55}
          distortionScale={0.7}
          temporalDistortion={reducedMotion ? 0 : 0.06}
          color="#eaf6fe"
          attenuationColor="#bfe8f7"
          attenuationDistance={2.2}
          clearcoat={1}
          clearcoatRoughness={0.25}
          envMapIntensity={0.9}
        />
      </mesh>

      {/* Ribbon globe inside the glass */}
      <group ref={tilt} rotation={[0.45, 0, 0.3]} scale={0.62}>
        <group ref={spin}>
          <mesh geometry={ribbon.geometry}>
            <meshStandardMaterial color="#2cb6e0" roughness={0.4} envMapIntensity={1} side={THREE.FrontSide} />
          </mesh>
          <mesh geometry={ribbon.geometry}>
            <meshStandardMaterial color="#123d7a" roughness={0.55} envMapIntensity={0.7} side={THREE.BackSide} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
