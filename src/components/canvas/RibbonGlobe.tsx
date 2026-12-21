"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { gsap } from "@/lib/gsap";
import { useLowPower } from "@/lib/webgl";

/**
 * The hero "ribbon globe" — a procedural recreation of the Figma globe image:
 * one glossy ribbon spiralling around a sphere (cyan outside, navy inside),
 * plus a thin outer arc.
 *
 * Position + size come from a DOM "anchor" element, so the HTML layout decides
 * where the globe sits on every screen size. Scrolling unwinds the spiral.
 */

export type RibbonConfig = {
  turns: number; // how many times the ribbon wraps around
  phi0: number; // start polar angle (0 = top pole)
  phi1: number; // end polar angle (π = bottom pole)
  theta0: number; // start longitude
  halfWidth: number; // half ribbon width (radians on a unit sphere)
  radius: number;
  segments: number; // samples along the ribbon
  widthSegs: number; // samples across the ribbon (gives it curvature)
  taper: number; // fraction of length over which the ends thin out
};

export const MAIN: RibbonConfig = {
  turns: 4,
  phi0: 0.06 * Math.PI,
  phi1: 0.93 * Math.PI,
  theta0: 0,
  halfWidth: 0.24,
  radius: 1,
  segments: 720,
  widthSegs: 6,
  taper: 0.09,
};

export const ARC: RibbonConfig = {
  turns: 0.06,
  phi0: 0.14 * Math.PI,
  phi1: 0.9 * Math.PI,
  theta0: -0.3,
  halfWidth: 0.032,
  radius: 1.07,
  segments: 160,
  widthSegs: 2,
  taper: 0.18,
};

type Ribbon = {
  cfg: RibbonConfig;
  geometry: THREE.BufferGeometry;
  rest: Float32Array; // resting (fully wound) positions
  along: Float32Array; // 0→1 position along the ribbon, per vertex
};

const TAU = Math.PI * 2;

// Resting pose: spiral axis almost upright, top pole tipped toward the viewer
// so the small top loop reads as an opening (as in the Figma hero).
const TILT_X = 0.48;
const TILT_Z = 0.24;

export function createRibbon(cfg: RibbonConfig): Ribbon {
  const cols = cfg.widthSegs + 1;
  const rows = cfg.segments + 1;
  const rest = new Float32Array(rows * cols * 3);
  const along = new Float32Array(rows * cols);

  const P = new THREE.Vector3();
  const A = new THREE.Vector3();
  const B = new THREE.Vector3();
  const T = new THREE.Vector3();
  const N = new THREE.Vector3();
  const side = new THREE.Vector3();
  const Q = new THREE.Vector3();

  const path = (t: number, out: THREE.Vector3) => {
    const phi = THREE.MathUtils.lerp(cfg.phi0, cfg.phi1, t);
    const th = cfg.theta0 + cfg.turns * TAU * t;
    return out.set(Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th));
  };

  for (let i = 0; i < rows; i++) {
    const t = i / cfg.segments;
    path(t, P);
    path(Math.max(t - 1e-3, 0), A);
    path(Math.min(t + 1e-3, 1), B);
    T.subVectors(B, A).normalize(); // tangent along the ribbon
    N.copy(P).normalize(); // outward normal
    side.crossVectors(T, N).normalize(); // across the ribbon, on the sphere surface

    // Thinner near the poles, tapered at both ends
    const phi = THREE.MathUtils.lerp(cfg.phi0, cfg.phi1, t);
    const ends =
      THREE.MathUtils.smoothstep(t, 0, cfg.taper) * (1 - THREE.MathUtils.smoothstep(t, 1 - cfg.taper, 1));
    const hw = cfg.halfWidth * Math.pow(Math.sin(phi), 0.85) * (0.12 + 0.88 * ends);

    for (let j = 0; j < cols; j++) {
      const s = -1 + (2 * j) / cfg.widthSegs;
      Q.copy(P).addScaledVector(side, s * hw).normalize().multiplyScalar(cfg.radius);
      const k = i * cols + j;
      rest.set([Q.x, Q.y, Q.z], k * 3);
      along[k] = t;
    }
  }

  // Index order follows the ribbon, so drawRange can "draw it on" from start to end.
  const index: number[] = [];
  for (let i = 0; i < cfg.segments; i++) {
    for (let j = 0; j < cfg.widthSegs; j++) {
      const a = i * cols + j;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      index.push(a, b, c, b, d, c); // wound so front faces point outward
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(rest.slice(), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return { cfg, geometry, rest, along };
}

/** u = 0 → wound globe, u = 1 → spiral stretched, widened and twisted open. */
function unwind(r: Ribbon, u: number) {
  const pos = r.geometry.attributes.position as THREE.BufferAttribute;
  const out = pos.array as Float32Array;
  for (let k = 0; k < r.along.length; k++) {
    const x = r.rest[k * 3];
    const y = r.rest[k * 3 + 1];
    const z = r.rest[k * 3 + 2];
    const t = r.along[k];
    const ang = u * 1.1 * Math.PI * t;
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    const grow = 1 + u * (0.1 + 0.45 * t);
    out[k * 3] = (x * c - z * s) * grow;
    out[k * 3 + 1] = y * (1 + 0.55 * u) - u * 0.35 * t;
    out[k * 3 + 2] = (x * s + z * c) * grow;
  }
  pos.needsUpdate = true;
  r.geometry.computeVertexNormals();
}

export function setReveal(r: Ribbon, amount: number) {
  const tris = Math.ceil(THREE.MathUtils.clamp(amount, 0, 1) * r.cfg.segments) * r.cfg.widthSegs * 6;
  r.geometry.setDrawRange(0, tris);
}

const easeInOut = (x: number) => x * x * (3 - 2 * x);

export default function RibbonGlobe({ anchor }: { anchor: React.RefObject<HTMLElement | null> }) {
  // Phones: ~40% of the vertices (the spiral is re-shaped + re-lit on the CPU on every scroll frame)
  const lowPower = useLowPower();
  const main = useMemo(() => createRibbon(lowPower ? { ...MAIN, segments: 420, widthSegs: 4 } : MAIN), [lowPower]);
  // Clips the globe at the bottom edge of its <section> (hidden under the white fade there)
  const clipPlane = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), 1e6));
  const frontMat = useRef<THREE.Material>(null);
  const backMat = useRef<THREE.Material>(null);
  const arcMat = useRef<THREE.Material>(null);
  useEffect(() => {
    for (const m of [frontMat.current, backMat.current, arcMat.current]) {
      if (m) m.clippingPlanes = [clipPlane.current];
    }
  }, []);
  const arc = useMemo(() => createRibbon(lowPower ? { ...ARC, segments: 100 } : ARC), [lowPower]);

  const root = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);

  // Intro animation state (driven by GSAP, read every frame)
  const intro = useRef({ reveal: 0, spin: -2.4, scale: 0.82 });
  const lastU = useRef(-1);
  useEffect(() => {
    lastU.current = -1; // new geometry → re-apply the current unwind
  }, [main]);

  useEffect(
    () => () => {
      main.geometry.dispose();
      arc.geometry.dispose();
    },
    [main, arc],
  );

  useEffect(() => {
    const o = intro.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      Object.assign(o, { reveal: 1, spin: 0, scale: 1 });
      return;
    }
    const tween = gsap.to(o, { reveal: 1, spin: 0, scale: 1, duration: 2.8, ease: "power3.inOut", delay: 0.15 });
    return () => {
      tween.kill();
    };
  }, []);

  useFrame((state, delta) => {
    const el = anchor.current;
    if (!el || !root.current || !tilt.current || !spin.current) return;

    const { width: W, height: H } = state.size;
    const upp = state.viewport.height / H; // world units per CSS pixel at z = 0
    const rect = el.getBoundingClientRect();
    const scrollY = window.scrollY;
    const scrollU = THREE.MathUtils.clamp(scrollY / (H * 0.9), 0, 1);

    // Skip work once the globe has scrolled well out of view
    root.current.visible = rect.bottom > -rect.height * 0.5;
    if (!root.current.visible) return;

    // Follow the anchor, rising just slightly slower than the page (subtle depth)
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2 + scrollY * 0.12;
    const o = intro.current;
    root.current.position.set((cx - W / 2) * upp, -(cy - H / 2) * upp, 0);

    const section = el.closest("section");
    // Raised a little: parts of the ribbon nearer the camera project lower on screen (perspective)
    const clipY = section ? section.getBoundingClientRect().bottom - rect.height * 0.12 : Infinity;
    clipPlane.current.constant = Number.isFinite(clipY) ? (clipY - H / 2) * upp : 1e6; // keep y > section bottom
    root.current.scale.setScalar((rect.width / 2) * upp * 0.95 * o.scale * (1 - 0.12 * scrollU));

    // Mouse tilt on top of the base tilt (spiral axis leans to the upper right, toward the viewer)
    const px = state.pointer.x;
    const py = state.pointer.y;
    tilt.current.rotation.x = THREE.MathUtils.damp(tilt.current.rotation.x, TILT_X - py * 0.12, 3, delta);
    tilt.current.rotation.z = THREE.MathUtils.damp(tilt.current.rotation.z, TILT_Z - px * 0.1, 3, delta);

    // Slow idle spin + scroll spin
    const u = easeInOut(scrollU);
    spin.current.rotation.y = o.spin + state.clock.elapsedTime * 0.15 + u * 1.2;

    // Draw-on intro (the outer arc follows the main ribbon)
    setReveal(main, o.reveal);
    setReveal(arc, (o.reveal - 0.55) / 0.45);

    // Unwind only when the scroll value actually changed
    if (Math.abs(u - lastU.current) > 1e-4) {
      unwind(main, u);
      unwind(arc, u);
      lastU.current = u;
    }
  });

  return (
    <group ref={root}>
      <group ref={tilt} rotation={[TILT_X, 0, TILT_Z]}>
        <group ref={spin}>
          {/* Outside: satin sky-cyan with soft, broad highlights (Figma) */}
          <mesh geometry={main.geometry}>
            <meshPhysicalMaterial
              ref={frontMat}
              color="#2cc2de"
              roughness={0.34}
              metalness={0}
              clearcoat={0.6}
              clearcoatRoughness={0.3}
              sheen={0.6}
              sheenColor="#bdf3ff"
              sheenRoughness={0.5}
              envMapIntensity={1}
              side={THREE.FrontSide}
            />
          </mesh>
          {/* Inside: deep navy */}
          <mesh geometry={main.geometry}>
            <meshStandardMaterial
              ref={backMat}
              color="#0c2a5c"
              roughness={0.55}
              metalness={0.1}
              envMapIntensity={0.8}
              side={THREE.BackSide}
            />
          </mesh>
        </group>
        {/* Thin outer arc (stays put while the globe spins) */}
        <mesh geometry={arc.geometry}>
          <meshPhysicalMaterial
            ref={arcMat}
            color="#2fb6e2"
            roughness={0.25}
            clearcoat={1}
            envMapIntensity={0.9}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
}
