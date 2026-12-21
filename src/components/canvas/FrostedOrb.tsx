"use client";

import { Suspense, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF, useTexture } from "@react-three/drei";
import * as THREE from "three";

/**
 * About section orb (Figma "Ellipse 22012" + glass "Blur_bottom", 406 × 385):
 * a frosted glass sphere full of soft navy / cyan / white clouds, hairline cyan rim.
 *
 * Built in Blender (`blender/about_orb.py`: rough glass shell + cloud volume), then baked
 * for the web (`blender/about_orb_bake.py`): the cloud colour seen through each point of
 * the sphere → `public/textures/about-orb-clouds.webp`, on the UV sphere `public/models/
 * about-orb.glb`. The glass itself is faked in one cheap pass here (milky veil toward the
 * silhouette, cyan rim, sheen, pebbled grain), so phones and desktops run the same shader.
 *
 * Position + size come from a DOM anchor (like RibbonGlobe). As the anchor scrolls into
 * view the orb grows and fades in; it turns slowly and tilts toward the pointer.
 */

const MODEL = "/models/about-orb.glb";
const CLOUDS = "/textures/about-orb-clouds.webp";

const clamp01 = (x: number) => THREE.MathUtils.clamp(x, 0, 1);
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

const vertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vP;
  void main() {
    vUv = uv;
    vP = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

// Colours are sRGB values written straight out (texture is sampled raw, no tone mapping)
const fragment = /* glsl */ `
  uniform sampler2D uClouds;
  uniform float uShow;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vP;
  float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
  void main() {
    vec3 n = normalize(vN);
    float ndv = clamp(dot(n, normalize(vV)), 0.0, 1.0);
    float edge = 1.0 - ndv;

    vec3 col = texture2D(uClouds, vUv).rgb;

    // Frosted glass scatters more toward the silhouette: milky veil
    col = mix(col, vec3(0.95, 0.976, 0.996), 0.6 * pow(edge, 2.2));
    // Soft top-left sheen
    col += 0.07 * smoothstep(0.6, 1.0, dot(n, normalize(vec3(-0.5, 0.6, 0.62))));
    // Hairline cyan rim
    col = mix(col, vec3(0.55, 0.86, 0.96), clamp(pow(edge, 12.0) * 3.0, 0.0, 1.0));
    // Pebbled frost grain
    col -= 0.025 * hash(floor(vP * 220.0));

    gl_FragColor = vec4(col, uShow);
  }
`;

function OrbBody({ anchor }: { anchor: React.RefObject<HTMLElement | null> }) {
  const { nodes } = useGLTF(MODEL) as unknown as { nodes: Record<string, THREE.Mesh> };
  const geometry = nodes.AboutOrb.geometry;
  const clouds = useTexture(CLOUDS, (t) => {
    t.colorSpace = THREE.NoColorSpace; // sample raw sRGB, write raw
    t.flipY = false; // glTF UV convention
    t.wrapS = THREE.RepeatWrapping;
    t.anisotropy = 4;
  });

  const reducedMotion = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  const uniforms = useMemo(() => ({ uClouds: { value: clouds }, uShow: { value: 0 } }), [clouds]);

  const root = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const shown = useRef(reducedMotion ? 1 : 0); // smoothed 0 → 1 entrance

  useFrame((state, delta) => {
    const el = anchor.current;
    if (!el || !root.current || !tilt.current || !spin.current || !mat.current) return;

    const { width: W, height: H } = state.size;
    const rect = el.getBoundingClientRect();

    const visible = rect.bottom > -40 && rect.top < H + 40 && rect.width > 0;
    root.current.visible = visible;
    if (!visible) return;

    const upp = state.viewport.height / H; // world units per CSS px at z = 0
    root.current.position.set((rect.left + rect.width / 2 - W / 2) * upp, -(rect.top + rect.height / 2 - H / 2) * upp, 0);

    // Entrance progress: 0 when the anchor top hits the viewport bottom, 1 once it's 55% up the screen
    const target = reducedMotion ? 1 : clamp01((H - rect.top) / (H * 0.55));
    shown.current = THREE.MathUtils.damp(shown.current, target, 4, delta);
    const p = easeOut(shown.current);

    const radius = (Math.min(rect.width, rect.height) / 2) * upp;
    root.current.scale.setScalar(radius * (0.82 + 0.18 * p));
    mat.current.uniforms.uShow.value = p;
    mat.current.transparent = p < 0.999;
    mat.current.depthWrite = p >= 0.999;

    // Pointer tilt (small: the clouds should drift, not wobble)
    tilt.current.rotation.x = THREE.MathUtils.damp(tilt.current.rotation.x, -state.pointer.y * 0.18, 2.5, delta);
    tilt.current.rotation.z = THREE.MathUtils.damp(tilt.current.rotation.z, -state.pointer.x * 0.12, 2.5, delta);

    // Slow turn + a little with scroll, so the clouds move behind the glass
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    spin.current.rotation.y = t * 0.08 + (1 - p) * -0.8 + rect.top * 0.0008;
  });

  return (
    <group ref={root}>
      <group ref={tilt}>
        <group ref={spin}>
          {/* Blender pose of the preview render: 8° about X, -20° about the vertical */}
          <mesh geometry={geometry} rotation={[0.14, -0.35, 0, "YXZ"]}>
            <shaderMaterial
              ref={mat}
              vertexShader={vertex}
              fragmentShader={fragment}
              uniforms={uniforms}
              transparent
              toneMapped={false}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/** Own Suspense: the model + texture must not suspend the rest of the shared canvas. */
export default function FrostedOrb({ anchor }: { anchor: React.RefObject<HTMLElement | null> }) {
  return (
    <Suspense fallback={null}>
      <OrbBody anchor={anchor} />
    </Suspense>
  );
}

useGLTF.preload(MODEL);
