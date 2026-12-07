"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float, MeshTransmissionMaterial } from "@react-three/drei";
import * as THREE from "three";
import { useScrollStore } from "@/lib/store";

/** Demo 3D: glossy blue knot driven by scroll + mouse, with floating glass orbs. */
export default function ExampleScene() {
  const group = useRef<THREE.Group>(null);
  const knot = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    // Read scroll without re-rendering React
    const p = useScrollStore.getState().progress;
    if (!group.current || !knot.current) return;

    knot.current.rotation.x += delta * 0.15;
    knot.current.rotation.y = THREE.MathUtils.damp(knot.current.rotation.y, p * Math.PI * 4, 4, delta);

    // Travel left/right and shrink as the page scrolls
    const x = Math.sin(p * Math.PI * 2) * 1.6;
    group.current.position.x = THREE.MathUtils.damp(group.current.position.x, x, 3, delta);
    const s = 1 - p * 0.4;
    group.current.scale.setScalar(THREE.MathUtils.damp(group.current.scale.x, s, 3, delta));

    // Subtle mouse parallax
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -state.pointer.y * 0.3, 3, delta);
    group.current.rotation.z = THREE.MathUtils.damp(group.current.rotation.z, state.pointer.x * 0.2, 3, delta);
  });

  return (
    <group ref={group}>
      <mesh ref={knot}>
        <torusKnotGeometry args={[0.8, 0.22, 256, 48, 2, 3]} />
        <meshPhysicalMaterial
          color="#1fa3e0"
          metalness={0.2}
          roughness={0.12}
          clearcoat={1}
          clearcoatRoughness={0.05}
        />
      </mesh>

      {[
        [-1.9, 0.9, -0.5, 0.35],
        [1.8, -0.8, 0.3, 0.45],
        [1.4, 1.2, -1, 0.25],
      ].map(([x, y, z, r], i) => (
        <Float key={i} speed={1.5 + i * 0.4} floatIntensity={1.2} rotationIntensity={0.6}>
          <mesh position={[x, y, z]}>
            <sphereGeometry args={[r, 64, 64]} />
            <MeshTransmissionMaterial
              thickness={0.6}
              roughness={0.05}
              transmission={1}
              ior={1.3}
              chromaticAberration={0.06}
              backside
              color="#eaf6fd"
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
}
