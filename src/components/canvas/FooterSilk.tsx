"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

/**
 * Slowly moving background artwork. By default the footer's: the Figma ribbon image itself
 * (footer/bg.webp at the Figma 32% opacity). Also used by the Brands hero (its own image, full
 * strength, a little more travel). It is drawn on a shader plane positioned from the DOM panel anchor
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
  uniform float uStrength;   // opacity of the artwork at rest
  uniform float uSheen;      // strength of the sweeping light band (1 = footer)
  uniform float uAmp;        // how far things move (1 = footer)
  uniform float uTop;        // 1: crop from the bottom (object-top), 0: centred
  varying vec2 vUv;

  uniform float uMirror;     // 1: the top-right of the artwork is repeated, turned 180deg, at the bottom left

  // the moving artwork at panel position p, time t
  vec3 art(vec2 p, vec2 pointer, float t) {

    // object-cover, zoomed 10% (x uAmp) so the motion below never samples past the image edge
    vec2 s = uAspect > uImgAspect ? vec2(1.0, uImgAspect / uAspect) : vec2(uAspect / uImgAspect, 1.0);
    vec2 uv = (p - 0.5) * s / (1.0 + 0.1 * uAmp) + vec2(0.5, mix(0.5, 1.0 - s.y * 0.5, uTop));

    // slow drift of the whole artwork, plus waves travelling along the ribbons
    // (upper-left -> lower-right). Max offset ~0.04 stays inside the 10% zoom margin.
    uv += uAmp * vec2(0.018 * sin(t * 0.11), 0.01 * sin(t * 0.09 + 1.3));
    uv.y += uAmp * (0.02 * sin(p.x * 2.4 - t * 0.5 + p.y * 1.3)
          + 0.007 * sin(p.x * 6.0 - t * 0.37));
    uv.x += uAmp * 0.012 * sin(p.y * 3.0 + t * 0.31);

    // gentle bow around the pointer
    vec2 m = (p - pointer) * vec2(uAspect, 1.0);
    uv.y += 0.012 * exp(-dot(m, m) * 6.0);

    return texture2D(uMap, clamp(uv, 0.0, 1.0)).rgb;
  }

  void main() {
    vec2 p = vUv;
    float t = uTime;
    vec3 col = art(p, uPointer, t);
    if (uMirror > 0.5) {
      // multiplied, so white stays clear and the two blues layer; its own time, so the sides differ
      // (raised 12% to clear the white fade along the section bottom)
      vec3 left = art(vec2(1.0 - p.x, 1.12 - p.y), vec2(1.0 - uPointer.x, 1.12 - uPointer.y), t + 9.0);
      col *= mix(vec3(1.0), left, smoothstep(0.55, 0.25, p.x));
    }
    // a soft light band sweeping along the ribbons, so the motion reads even where they are faint
    float sheen = uSheen * smoothstep(0.75, 1.0, sin(dot(p * vec2(uAspect, 1.0), vec2(1.1, -0.9)) * 2.2 - t * 0.45));
    gl_FragColor = vec4(col + sheen * 0.12, min(uStrength + sheen * 0.06, 1.0) * uOpacity);
  }
`;

type Props = {
  /** The DOM panel the artwork fills. */
  anchor: React.RefObject<HTMLElement | null>;
  src?: string;
  /** Image width / height. */
  imgAspect?: number;
  opacity?: number;
  /** How far things move (1 = footer). */
  amp?: number;
  /** Strength of the sweeping light band (1 = footer, 0 = none). */
  sheen?: number;
  /** Which part of the image stays when it is cropped (like object-position). */
  align?: "center" | "top";
  /** Repeat the top-right of the artwork, turned 180°, at the bottom left. */
  mirror?: boolean;
  /** Draw beneath every other see-through object, whatever its depth. */
  underlay?: boolean;
};

export default function FooterSilk({
  anchor,
  src = "/images/footer/bg.webp",
  imgAspect = 1024 / 338,
  opacity = 0.32,
  amp = 1,
  sheen = 1,
  align = "center",
  mirror = false,
  underlay = false,
}: Props) {
  const reducedMotion = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  const map = useTexture(src, (t) => {
    t.colorSpace = THREE.NoColorSpace; // sample raw sRGB, write raw → matches the <img>
    t.minFilter = THREE.LinearFilter;
    t.generateMipmaps = false;
  });
  const uniforms = useMemo(
    () => ({
      uMap: { value: map },
      uImgAspect: { value: imgAspect },
      uStrength: { value: opacity },
      uSheen: { value: sheen },
      uMirror: { value: mirror ? 1 : 0 },
      uAmp: { value: amp },
      uTop: { value: align === "top" ? 1 : 0 },
      uTime: { value: 0 },
      uAspect: { value: 3 },
      uPointer: { value: new THREE.Vector2(-1, -1) },
      uOpacity: { value: 0 },
    }),
    [map, imgAspect, opacity, amp, sheen, align, mirror],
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
    // an underlay covers a still <Image>: overlap its sides by 2px so no sliver shows there
    const over = underlay ? 4 : 0;
    m.scale.set((rect.width + over) * upp, rect.height * upp, 1);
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
    <mesh ref={mesh} visible={false} renderOrder={underlay ? -1 : 0}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent depthWrite={false} depthTest={!underlay} />
    </mesh>
  );
}
