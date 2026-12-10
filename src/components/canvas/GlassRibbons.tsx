"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { MAIN, createRibbon } from "./RibbonGlobe";

/**
 * Contact "3D glass rings" — Figma's "Transparent glass ribbon globe" render (the same
 * globe as the hero's, in clear glass) built in 3D: the hero ribbon spiral (same generator
 * and turns) given real glass thickness — outer + inner faces and side walls — so the band
 * edges catch light like the render. Shaded by a small custom shader (no transmission pass:
 * the page behind is white): a procedural studio reflection, fresnel, and bright walls.
 *
 * Each globe tilts its spiral axis toward the viewer (small loops facing the section
 * centre, as in Figma), draws itself on as the section scrolls in, then turns slowly.
 *
 * Placement: y and size from the 1512-wide design frame (`anchor`); x is measured from the
 * nearest edge of the full-width section (`edge`), so the globes stay cut by the screen
 * edges on any viewport, as in Figma. Mobile uses its own corner placement.
 */

export type GlassGlobe = {
  /** centre + radius, Figma px (x < 756 = from the left edge, else from the right) */
  x: number;
  y: number;
  r: number;
  /** mobile: centre as a fraction of the section's width / height, radius in CSS px */
  m: { x: number; y: number; r: number };
  /** direction the spiral's axis (small-loop pole) points, in view space: in Figma it points
   *  up and toward the section centre, ~45° toward the viewer */
  axis: [number, number, number];
  /** spin direction / phase so the pair never mirror each other exactly */
  dir: 1 | -1;
  phase: number;
};

const clamp01 = (x: number) => THREE.MathUtils.clamp(x, 0, 1);
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

const THICKNESS = 0.045; // glass depth, fraction of the globe radius

/** Hero spiral with thickness: outer face, inner face, and a wall along each long edge.
 *  Indices are grouped per segment along the ribbon so drawRange can draw it on. */
function createGlassRibbon(segments: number, widthSegs: number) {
  const base = createRibbon({ ...MAIN, segments, widthSegs, halfWidth: 0.22 });
  const { rest } = base;
  base.geometry.dispose();

  const cols = widthSegs + 1;
  const rows = segments + 1;
  const faceCount = rows * cols;
  const wallCount = rows * 2;
  const total = faceCount * 2 + wallCount * 2;

  const pos = new Float32Array(total * 3);
  const across = new Float32Array(total); // −1…1 across the band (faces)
  const wall = new Float32Array(total); // 1 on the side walls

  const kIn = 1 - THICKNESS;
  const INNER = faceCount;
  const WALL_A = faceCount * 2;
  const WALL_B = WALL_A + wallCount;

  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const k = i * cols + j;
      const s = -1 + (2 * j) / widthSegs;
      for (let c = 0; c < 3; c++) {
        pos[k * 3 + c] = rest[k * 3 + c];
        pos[(INNER + k) * 3 + c] = rest[k * 3 + c] * kIn;
      }
      across[k] = s;
      across[INNER + k] = s;
    }
    // walls: [outer, inner] pairs along each long edge
    for (const [startIdx, j] of [
      [WALL_A, 0],
      [WALL_B, cols - 1],
    ] as const) {
      const k = i * cols + j;
      const o = startIdx + i * 2;
      for (let c = 0; c < 3; c++) {
        pos[o * 3 + c] = rest[k * 3 + c];
        pos[(o + 1) * 3 + c] = rest[k * 3 + c] * kIn;
      }
      across[o] = across[o + 1] = j === 0 ? -1 : 1;
      wall[o] = wall[o + 1] = 1;
    }
  }

  const index: number[] = [];
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < widthSegs; j++) {
      const a = i * cols + j;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      index.push(a, b, c, b, d, c); // outer
      index.push(
        INNER + a,
        INNER + c,
        INNER + b,
        INNER + b,
        INNER + c,
        INNER + d,
      ); // inner
    }
    for (const w of [WALL_A, WALL_B]) {
      const o0 = w + i * 2;
      const o1 = o0 + 2;
      index.push(o0, o1, o0 + 1, o0 + 1, o1, o1 + 1);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geometry.setAttribute("aAcross", new THREE.BufferAttribute(across, 1));
  geometry.setAttribute("aWall", new THREE.BufferAttribute(wall, 1));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const indicesPerSegment = (widthSegs * 4 + 4) * 3;
  return { geometry, segments, indicesPerSegment };
}

const glassVertex = /* glsl */ `
  attribute float aAcross;
  attribute float aWall;
  varying vec3 vN;
  varying vec3 vV;
  varying float vAcross;
  varying float vWall;
  void main() {
    vAcross = aAcross;
    vWall = aWall;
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
  varying float vWall;

  // Procedural studio: deep-blue floor, bright sky, soft boxes top and sides
  vec3 studio(vec3 r) {
    vec3 c = mix(vec3(0.1, 0.36, 0.56), vec3(0.93, 0.98, 1.0), smoothstep(-0.85, 0.05, r.y));
    c += vec3(1.0) * smoothstep(0.72, 0.86, r.y) * 0.7;                   // top soft box
    c += vec3(0.85, 0.97, 1.0) * smoothstep(0.8, 0.93, abs(r.x)) * 0.55;  // side strips
    c = mix(c, vec3(0.25, 0.74, 0.86), smoothstep(0.55, 0.0, abs(r.y + 0.12)) * 0.3); // cyan horizon
    c -= vec3(0.2, 0.12, 0.05) * smoothstep(0.55, 1.0, sin(r.x * 7.0 + r.z * 4.0)); // streaky reflections
    return c;
  }

  void main() {
    vec3 n = normalize(vN);
    vec3 v = normalize(vV);
    if (dot(n, v) < 0.0) n = -n; // double-sided
    float ndv = clamp(dot(n, v), 0.0, 1.0);
    float fres = pow(1.0 - ndv, 2.2);

    vec3 refl = studio(reflect(-v, n));
    vec3 refr = studio(refract(-v, n, 0.67));       // fake refraction: what the glass bends in
    vec3 col = mix(refr, refl, 0.25 + 0.6 * fres);

    // crisp band edges on the faces, and bright glass walls
    float d = abs(vAcross);
    float edge = max(smoothstep(0.93, 1.0, d), vWall * 0.55);
    col = mix(col, vec3(0.1, 0.36, 0.58), edge * 0.5);
    float glint = pow(max(dot(n, normalize(vec3(-0.3, 0.75, 0.6) + v)), 0.0), 120.0)
                + 0.6 * pow(max(dot(n, normalize(vec3(0.6, -0.1, 0.8) + v)), 0.0), 60.0);
    col += vec3(1.0) * glint;

    float a = 0.3 + fres * 0.45 + edge * 0.4 + glint * 0.8;
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), clamp(a, 0.0, 0.95) * uOpacity);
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
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  const glass = useMemo(
    () => createGlassRibbon(isMobile ? 300 : 560, isMobile ? 3 : 5),
    [isMobile],
  );
  useEffect(() => () => glass.geometry.dispose(), [glass]);

  const uniforms = useMemo(() => ({ uOpacity: { value: 1 } }), []);
  // Rotation taking the spiral's +Y pole onto each globe's axis
  const orientations = useMemo(
    () =>
      globes.map((g) =>
        new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          new THREE.Vector3(...g.axis).normalize(),
        ),
      ),
    [globes],
  );

  const roots = useRef<(THREE.Group | null)[]>([]);
  const spins = useRef<(THREE.Group | null)[]>([]);
  const shown = useRef(reducedMotion ? 1 : 0);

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
    const target = reducedMotion
      ? 1
      : clamp01((H * 0.9 - sec.top) / (H * 0.55));
    shown.current = THREE.MathUtils.damp(shown.current, target, 2.2, delta);
    const p = easeOut(shown.current);
    glass.geometry.setDrawRange(
      0,
      Math.ceil(p * glass.segments) * glass.indicesPerSegment,
    );

    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    const u = rect.width / 1512; // CSS px per Figma px

    globes.forEach((g, i) => {
      const root = roots.current[i];
      const spin = spins.current[i];
      if (!root || !spin) return;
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

      // a little lean toward the pointer; the spiral spins around its own axis (inner group)
      root.rotation.x = THREE.MathUtils.damp(
        root.rotation.x,
        -state.pointer.y * 0.15,
        2.5,
        delta,
      );
      root.rotation.y = THREE.MathUtils.damp(
        root.rotation.y,
        state.pointer.x * 0.15,
        2.5,
        delta,
      );
      spin.rotation.y =
        g.phase + g.dir * (t * 0.22 + (1 - p) * -2.4 + sec.top * 0.0012);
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
      <group quaternion={orientations[i]}>
        <group
          ref={(el) => {
            spins.current[i] = el;
          }}
        >
          <mesh geometry={glass.geometry} renderOrder={3}>
            <shaderMaterial
              vertexShader={glassVertex}
              fragmentShader={glassFragment}
              uniforms={uniforms}
              transparent
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>
      </group>
    </group>
  ));
}
