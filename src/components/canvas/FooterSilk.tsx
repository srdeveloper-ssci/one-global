"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Footer background animation: soft silk ribbons flowing across the footer panel,
 * echoing the panel's ribbon artwork (and the site's ribbon thread). A single
 * full-panel shader plane, positioned from a DOM anchor (the panel) like SlideDistort.
 *
 * Each ribbon is a wavy curve running upper-left → lower-right with a bright hairline
 * edge and a soft body; waves travel along the curves, light runs down each edge, a cyan
 * glow wanders behind, and the ribbons bow a little around the pointer.
 * Kept faint so the footer text stays readable. Reduced motion: frozen.
 */

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform float uTime;
  uniform float uAspect;   // panel width / height
  uniform vec2 uPointer;   // panel uv, (-1, -1) when away
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv;
    float t = uTime;
    vec2 m = (p - uPointer) * vec2(uAspect, 1.0);
    float pull = 0.05 * exp(-dot(m, m) * 6.0);   // ribbons bow around the pointer

    float edge = 0.0;
    float body = 0.0;
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float speed = 0.55 + 0.12 * fi;                    // visible, continuous flow
      float c = 1.05 - 0.14 * fi                         // stacked down the panel
              - 0.42 * p.x                               // upper-left → lower-right
              + 0.08 * sin(p.x * (2.2 + 0.3 * fi) - t * speed + fi * 1.9)   // waves travel left → right
              + 0.025 * sin(p.x * 6.5 - t * speed * 1.7 + fi * 3.1)
              + pull;
      float d = p.y - c;
      float w = 0.004 + 0.002 * sin(p.x * 3.0 - t * 0.9 + fi);   // hairline width breathes
      edge += exp(-d * d / (w * w)) * (0.55 + 0.45 * sin(p.x * 4.0 - t * 1.4 + fi * 2.0)); // light runs along the edge
      body += smoothstep(0.1, 0.0, abs(d + 0.05)) * 0.34;        // soft sheet under the edge
    }

    // a slow cyan glow wandering behind the ribbons
    vec2 g = (p - vec2(0.5 + 0.38 * sin(t * 0.22), 0.45 + 0.22 * cos(t * 0.29))) * vec2(uAspect, 1.0);
    float glow = exp(-dot(g, g) * 1.6) * 0.26;

    vec3 col = mix(vec3(0.3, 0.79, 0.91), vec3(1.0), clamp(edge + body * 2.0, 0.0, 1.0));
    float a = clamp(edge * 0.8 + body + glow, 0.0, 0.75);
    a *= smoothstep(0.0, 0.12, 1.0 - p.y);   // fade in from the panel's top edge
    gl_FragColor = vec4(col, a * uOpacity);
  }
`;

export default function FooterSilk({ anchor }: { anchor: React.RefObject<HTMLElement | null> }) {
  const reducedMotion = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  const uniforms = useMemo(
    () => ({
      uTime: { value: 12 },
      uAspect: { value: 3 },
      uPointer: { value: new THREE.Vector2(-1, -1) },
      uOpacity: { value: 0 },
    }),
    [],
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

    // fade in as the footer comes up
    const shown = THREE.MathUtils.clamp((H - rect.top) / (H * 0.4), 0, 1);
    u.uOpacity.value = THREE.MathUtils.damp(u.uOpacity.value, shown, 3, delta);
    if (!reducedMotion) u.uTime.value += delta;
  });

  return (
    <mesh ref={mesh} visible={false} renderOrder={0}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent depthWrite={false} />
    </mesh>
  );
}
