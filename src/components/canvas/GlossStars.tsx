"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useLowPower } from "@/lib/webgl";

/**
 * Brands hero "glossy stars" — Figma's two puffy four-point star images, built in 3D.
 * One procedural geometry shared by every star, with a small custom shader: cyan-to-ice body,
 * soft-box reflections, and edges that fade over the last pixels so outlines stay smooth.
 *
 * Placement: each star is centred on its DOM anchor and its tips touch the anchor's box,
 * so layout (desktop and mobile) lives in the HTML. Stars are clipped at the section bottom.
 */

export type GlossStar = {
  anchor: React.RefObject<HTMLElement | null>;
  /** resting roll, radians (Figma: the large star leans right, the small one left) */
  roll: number;
  /** sway direction / phase so the pair never move together */
  dir: 1 | -1;
  phase: number;
};

/*
 * The star is the inside of (1 − x²)(1 − y²) = K·|xy|: four arms that end in points, with
 * smooth concave sides. Its puffed-up height comes from the same formula, so the surface has
 * no creases along the arms, and normals are taken from it exactly.
 */
const K = 12.4; // higher = thinner arms
const DEPTH = 0.24; // half thickness at the centre
const REACH = 0.45; // how far out the body stays fat before thinning into the arms

/** Height squared at (x, y); 0 on the outline. */
function height2(x: number, y: number) {
  const f = ((1 - x * x) * (1 - y * y)) ** 2 - (K * x * y) ** 2;
  const thin = DEPTH / (1 + (x * x + y * y) / (REACH * REACH));
  return f * thin * thin;
}

/** Closed surface: rings run from the front centre, round the outline, to the back centre. */
function createStar(perArm: number, rings: number) {
  const cols = perArm * 4;
  const pos: number[] = [];
  const nrm: number[] = [];
  const n = new THREE.Vector3();
  const E = 1e-4;
  const push = (x: number, y: number, side: number) => {
    const z = side * Math.sqrt(Math.max(height2(x, y), 0));
    pos.push(x, y, z);
    // surface z² = height2(x, y) → normal (−∂x, −∂y, 2z)
    n.set((height2(x - E, y) - height2(x + E, y)) / (2 * E), (height2(x, y - E) - height2(x, y + E)) / (2 * E), 2 * z);
    if (n.lengthSq() < 1e-14) n.set(x, y, 0); // the very tips
    n.normalize();
    nrm.push(n.x, n.y, n.z);
  };

  push(0, 0, 1);
  for (let i = 1; i < rings; i++) {
    const a = (i / rings) * Math.PI;
    for (let j = 0; j < cols; j++) {
      // samples bunch up at the tips, where the outline turns sharply
      const t = (j % perArm) / perArm;
      const th = (Math.floor(j / perArm) + t - (Math.sin(t * Math.PI * 2) / (Math.PI * 2)) * 0.92) * (Math.PI / 2);
      const cos = Math.cos(th);
      const sin = Math.sin(th);
      const cs = Math.abs(cos * sin);
      const B = 1 + K * cs;
      const edge = Math.sqrt(2 / (B + Math.sqrt(B * B - 4 * cs * cs))); // outline radius at this angle
      const d = edge * Math.sin(a);
      push(cos * d, sin * d, i * 2 <= rings ? 1 : -1);
    }
  }
  push(0, 0, -1);

  const index: number[] = [];
  const at = (ring: number, j: number) => 1 + (ring - 1) * cols + (j % cols);
  const last = 1 + (rings - 1) * cols;
  for (let j = 0; j < cols; j++) {
    index.push(0, at(1, j), at(1, j + 1));
    for (let i = 1; i < rings - 1; i++) {
      index.push(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j), at(i + 1, j + 1), at(i, j + 1));
    }
    index.push(at(rings - 1, j), last, at(rings - 1, j + 1));
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
  g.setIndex(index);
  return g;
}

const starVertex = /* glsl */ `
  varying float vWorldY;
  varying vec3 vN;
  varying vec3 vV;
  varying vec2 vP;
  void main() {
    vP = position.xy;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
    vWorldY = (modelMatrix * vec4(position, 1.0)).y;
  }
`;

const starFragment = /* glsl */ `
  uniform float uBottom; // section bottom, world units: nothing is drawn below it
  varying float vWorldY;
  varying vec3 vN;
  varying vec3 vV;
  varying vec2 vP;

  void main() {
    if (vWorldY < uBottom) discard;
    vec3 n = normalize(vN);
    float ndv = clamp(dot(n, normalize(vV)), 0.0, 1.0);
    vec3 r = reflect(-normalize(vV), n);

    // Figma star: cyan at the top arm → ice at the bottom one
    vec3 col = mix(vec3(0.66, 0.95, 0.99), vec3(0.23, 0.76, 0.92), smoothstep(-0.75, 0.7, vP.y));
    // form: lit from above, deeper cyan where the surface turns down and away
    col = mix(col, vec3(0.12, 0.6, 0.8), smoothstep(0.1, -0.85, n.y) * 0.34 + pow(1.0 - ndv, 3.0) * 0.3);
    col += vec3(0.3, 0.2, 0.12) * smoothstep(0.1, 0.9, n.y) * 0.45;
    // glossy reflections: a big soft box above-left, a strip on the right, a low bounce
    col = mix(col, vec3(1.0), smoothstep(0.8, 0.95, dot(r, normalize(vec3(-0.5, 0.75, 0.45)))) * 0.85);
    col = mix(col, vec3(1.0), smoothstep(0.9, 0.985, dot(r, normalize(vec3(0.85, 0.35, 0.4)))) * 0.75);
    col = mix(col, vec3(0.86, 0.99, 1.0), smoothstep(0.86, 0.98, dot(r, normalize(vec3(0.25, -0.85, 0.45)))) * 0.55);

    // fade over roughly the last pixel and a half of the outline
    float a = smoothstep(0.0, clamp(fwidth(ndv) * 1.5, 0.02, 0.6), ndv);
    gl_FragColor = vec4(col, a);
  }
`;

export default function GlossStars({
  section,
  stars,
}: {
  section: React.RefObject<HTMLElement | null>;
  stars: GlossStar[];
}) {
  const low = useLowPower();
  const geometry = useMemo(() => (low ? createStar(24, 24) : createStar(48, 48)), [low]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const reducedMotion = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const uniforms = useMemo(() => stars.map(() => ({ uBottom: { value: -1e6 } })), [stars]);
  const shown = useRef(reducedMotion ? 1 : 0);

  useFrame((state, delta) => {
    const sec = section.current?.getBoundingClientRect();
    if (!sec) return;
    const { width: W, height: H } = state.size;
    const upp = state.viewport.height / H; // world units per CSS px at z = 0
    const bottom = (H / 2 - sec.bottom) * upp;
    const visible = sec.bottom > 0 && sec.top < H;
    if (visible) shown.current = THREE.MathUtils.damp(shown.current, 1, 2.4, delta);
    const p = shown.current;
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    const px = reducedMotion ? 0 : state.pointer.x;
    const py = reducedMotion ? 0 : state.pointer.y;
    const scroll = reducedMotion ? 0 : -sec.top / H; // 0 at the top, 1 a screen down

    stars.forEach((s, i) => {
      const m = meshes.current[i];
      const r = s.anchor.current?.getBoundingClientRect();
      if (!m || !r) return;
      m.visible = visible;
      if (!visible) return;
      (m.material as THREE.ShaderMaterial).uniforms.uBottom.value = bottom;
      const bob = Math.sin(t * 0.8 + s.phase) * r.height * 0.025;
      m.position.set((r.left + r.width / 2 - W / 2) * upp, -(r.top + r.height / 2 + bob - H / 2) * upp, 0);
      m.scale.setScalar(Math.max((r.width / 2) * upp * p, 1e-4));
      const ry = s.dir * (0.28 * Math.sin(t * 0.55 + s.phase) + (1 - p) * 3 + scroll * 1.6) + px * 0.3;
      const rx = 0.16 * Math.sin(t * 0.43 + s.phase * 2) - py * 0.25;
      m.rotation.set(
        THREE.MathUtils.damp(m.rotation.x, rx, 4, delta),
        THREE.MathUtils.damp(m.rotation.y, ry, 4, delta),
        s.roll + s.dir * scroll * 0.5,
      );
    });
  });

  return stars.map((s, i) => (
    <mesh
      key={s.phase}
      ref={(el) => {
        meshes.current[i] = el;
      }}
      geometry={geometry}
      visible={false}
    >
      <shaderMaterial vertexShader={starVertex} fragmentShader={starFragment} uniforms={uniforms[i]} transparent />
    </mesh>
  ));
}
