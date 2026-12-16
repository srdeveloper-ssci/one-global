"use client";

import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor, Preload, StatsGl } from "@react-three/drei";
import { Suspense, useState } from "react";
import * as THREE from "three";
import { isLowPowerDevice } from "@/lib/webgl";
import { r3f } from "./tunnel";

const isDev = process.env.NODE_ENV === "development";

/**
 * The single persistent WebGL canvas that sits behind every page.
 * 3D elements for each section get mounted inside <Suspense> later.
 */
export default function Scene() {
  // Phones: cap the pixel ratio (a 3× screen would otherwise shade 9 pixels per CSS px), and skip
  // MSAA on dense screens where it is barely visible. Scene is client-only, so window is defined.
  const [gpu] = useState(() => {
    const low = isLowPowerDevice();
    const native = window.devicePixelRatio || 1;
    const max = Math.min(native, low ? 1.5 : 2);
    return { low, max, antialias: !low || native < 2 };
  });
  // Drops to 1× (and back) when the frame rate stays low / recovers
  const [dpr, setDpr] = useState(gpu.max);

  return (
    <Canvas
      // 100lvh, not inset:0: on phones the visible height changes as the URL bar hides/shows, and
      // resizing the canvas (drawing buffer + render targets) mid-scroll causes visible hitches
      style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100lvh", zIndex: -1, pointerEvents: "none" }}
      dpr={dpr}
      gl={{ antialias: gpu.antialias, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, 6], fov: 35, near: 0.1, far: 100 }}
      eventSource={typeof document !== "undefined" ? document.body : undefined}
      eventPrefix="client"
      // Khronos PBR Neutral keeps brand colours closer to the CSS/Figma values than ACES
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.localClippingEnabled = true; // sections can clip their 3D to their own bounds
      }}
    >
      <PerformanceMonitor
        flipflops={3}
        onDecline={() => setDpr(1)}
        onIncline={() => setDpr(gpu.max)}
        onFallback={() => setDpr(1)}
      />
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 4]} intensity={0.5} />

      <Suspense fallback={null}>
        {/* Procedural studio lighting (no HDR download): soft white strips
            give the glossy ribbon its streak highlights, icy tint keeps it on-brand */}
        <Environment resolution={gpu.low ? 128 : 256} frames={1}>
          <color attach="background" args={["#9cc9e3"]} />
          <Lightformer form="rect" intensity={2.2} position={[0, 5, -1]} rotation-x={Math.PI / 2} scale={[12, 4, 1]} />
          <Lightformer form="rect" intensity={1.6} position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[10, 1.5, 1]} />
          <Lightformer form="rect" intensity={1.6} position={[5, 0, 1]} rotation-y={-Math.PI / 2} scale={[10, 1.5, 1]} />
          <Lightformer form="rect" intensity={1.2} color="#e0f9ff" position={[2, 2, 6]} scale={[6, 4, 1]} />
          <Lightformer form="rect" intensity={0.8} color="#1b5e89" position={[0, -4, 0]} rotation-x={-Math.PI / 2} scale={[12, 6, 1]} />
        </Environment>
        {/* 3D objects sent from pages via <Three> */}
        <r3f.Out />
        <Preload all />
      </Suspense>

      {/* Dev-only FPS/GPU monitor (r3f-perf breaks Turbopack dev — don't use it) */}
      {isDev && <StatsGl className="!fixed !top-auto !bottom-2 !left-2" />}
    </Canvas>
  );
}
