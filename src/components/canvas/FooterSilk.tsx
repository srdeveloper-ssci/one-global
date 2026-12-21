"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

/**
 * Footer background animation: the Figma ribbon artwork itself (footer/bg.webp at the
 * Figma 32% opacity), drawn on a shader plane positioned from the DOM panel anchor
 * (like SlideDistort): the artwork drifts slowly, waves travel along the ribbons and a soft
 * light band sweeps across, so the panel visibly (but calmly) moves. At rest it is the Figma panel; nothing extra is drawn.
 * The ribbons also bow slightly around the pointer. Reduced motion: frozen.
 */

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uAspect;     // panel width / height
  uniform float uImgAspect;  // image width / height
  uniform vec2 uPointer;     // panel uv, (-1, -1) when away
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv;
    float t = uTime;

    // object-cover, zoomed 10% so the motion below never samples past the image edge
    vec2 s = uAspect > uImgAspect ? vec2(1.0, uImgAspect / uAspect) : vec2(uAspect / uImgAspect, 1.0);
    vec2 uv = (p - 0.5) * s / 1.1 + 0.5;

    // slow drift of the whole artwork, plus waves travelling along the ribbons
    // (upper-left -> lower-right). Max offset ~0.04 stays inside the 10% zoom margin.
    uv += vec2(0.018 * sin(t * 0.11), 0.01 * sin(t * 0.09 + 1.3));
    uv.y += 0.02 * sin(p.x * 2.4 - t * 0.5 + p.y * 1.3)
          + 0.007 * sin(p.x * 6.0 - t * 0.37);
    uv.x += 0.012 * sin(p.y * 3.0 + t * 0.31);

    // gentle bow around the pointer
    vec2 m = (p - uPointer) * vec2(uAspect, 1.0);
    uv.y += 0.012 * exp(-dot(m, m) * 6.0);

    vec3 col = texture2D(uMap, clamp(uv, 0.0, 1.0)).rgb;
    // a soft light band sweeping along the ribbons, so the motion reads even where they are faint
    float sheen = smoothstep(0.75, 1.0, sin(dot(p * vec2(uAspect, 1.0), vec2(1.1, -0.9)) * 2.2 - t * 0.45));
    gl_FragColor = vec4(col + sheen * 0.12, (0.32 + sheen * 0.06) * uOpacity);
  }
`;

export default function FooterSilk({ anchor }: { anchor: React.RefObject<HTMLElement | null> }) {
  const reducedMotion = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  const map = useTexture("/images/footer/bg.webp", (t) => {
    t.colorSpace = THREE.NoColorSpace; // sample raw sRGB, write raw → matches the <img>
    t.minFilter = THREE.LinearFilter;
    t.generateMipmaps = false;
  });
  const uniforms = useMemo(
    () => ({
      uMap: { value: map },
      uImgAspect: { value: 1024 / 338 },
      uTime: { value: 0 },
      uAspect: { value: 3 },
      uPointer: { value: new THREE.Vector2(-1, -1) },
      uOpacity: { value: 0 },
    }),
    [map],
  );
  const mesh = useRef<THREE.Mesh>(null);
  const pointer = useRef(new THREE.Vector2(-1, -1));

  useFrame((state, delta) => {
    const el = anchor.current;
    const m = mesh.current;
    if (!el || !m) return;
    const u = (m.material as THREE.ShaderMaterial).uniforms;
    const { width: W, height: H } = state.size;
    const rect = el.getBoundingClientRect();
    const visible = rect.bottom > 0 && rect.top < H && rect.width > 0;
    m.visible = visible;
    if (!visible) return;

    const upp = state.viewport.height / H;
    m.position.set((rect.left + rect.width / 2 - W / 2) * upp, -(rect.top + rect.height / 2 - H / 2) * upp, -0.01);
    m.scale.set(rect.width * upp, rect.height * upp, 1);
    u.uAspect.value = rect.width / rect.height;

    // pointer → panel uv (eased); parks off-panel when the pointer is elsewhere
    const px = ((state.pointer.x + 1) / 2) * W;
    const py = ((1 - state.pointer.y) / 2) * H;
    const inside = px >= rect.left && px <= rect.right && py >= rect.top && py <= rect.bottom;
    const tx = inside ? (px - rect.left) / rect.width : -1;
    const ty = inside ? 1 - (py - rect.top) / rect.height : -1;
    pointer.current.x = THREE.MathUtils.damp(pointer.current.x, tx, inside ? 4 : 1, delta);
    pointer.current.y = THREE.MathUtils.damp(pointer.current.y, ty, inside ? 4 : 1, delta);
    u.uPointer.value.copy(pointer.current);

    // quick fade in once the texture is up (the panel itself is static in Figma)
    u.uOpacity.value = THREE.MathUtils.damp(u.uOpacity.value, 1, 6, delta);
    if (!reducedMotion) u.uTime.value += delta;
  });

  return (
    <mesh ref={mesh} visible={false} renderOrder={0}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent depthWrite={false} />
    </mesh>
  );
}
