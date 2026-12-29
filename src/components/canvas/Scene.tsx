"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor, Preload, StatsGl } from "@react-three/drei";
import { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { gsap } from "@/lib/gsap";
import { isLowPowerDevice } from "@/lib/webgl";
import { r3f, sceneStarted } from "./tunnel";

const isDev = process.env.NODE_ENV === "development";

/**
 * Phones: runs the 3D from GSAP's ticker, ahead of GSAP itself. The 3D measures its DOM anchors
 * every frame; doing that before any animation has written styles means the layout is still clean
 * and the reads cost nothing (after the writes, each frame had to lay the page out again).
 * Also holds 120 Hz screens to 60 draws a second.
 */
function PhoneLoop() {
  const advance = useThree((s) => s.advance);
  useEffect(() => {
    let clock = 0;
    let last = 0;
    const tick = (time: number) => {
      const dt = time - last;
      if (dt < 0.01) return;
      last = time;
      clock += Math.min(dt, 0.1);
      advance(clock);
    };
    gsap.ticker.add(tick, false, true);
    return () => gsap.ticker.remove(tick);
  }, [advance]);
  return null;
}

const anyMeshShown = (o: THREE.Object3D): boolean => o.visible && ((o as THREE.Mesh).isMesh || o.children.some(anyMeshShown));

const PENDING = 1; // camera layer 0 is what gets drawn

/**
 * Draws the scene only while something in it is showing; the last frame before that clears the canvas.
 * Meshes that have just been mounted stay on a layer the camera doesn't see until their shaders
 * are built in the background: drawing them at once would freeze the page until they are.
 */
function DrawWhenShown() {
  const drawn = useRef(true);
  const known = useRef(new WeakSet<THREE.Object3D>());
  useFrame(({ gl, scene, camera }) => {
    const fresh: THREE.Object3D[] = [];
    scene.traverse((o) => {
      if (!(o as THREE.Mesh).isMesh || known.current.has(o)) return;
      known.current.add(o);
      o.layers.set(PENDING);
      fresh.push(o);
    });
    if (fresh.length) {
      const show = () => fresh.forEach((o) => o.layers.set(0));
      gl.compileAsync(scene, camera).then(show, show);
    }
    const shown = scene.children.some(anyMeshShown);
    if (shown || drawn.current) gl.render(scene, camera);
    drawn.current = shown;
  }, 1);
  return null;
}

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
  useEffect(sceneStarted, []);

  return (
    <Canvas
      // 100lvh, not inset:0: on phones the visible height changes as the URL bar hides/shows, and
      // resizing the canvas (drawing buffer + render targets) mid-scroll causes visible hitches
      style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100lvh", zIndex: -1, pointerEvents: "none" }}
      dpr={dpr}
      frameloop={gpu.low ? "never" : "always"}
      gl={{ antialias: gpu.antialias, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, 6], fov: 35, near: 0.1, far: 100 }}
      eventSource={typeof document !== "undefined" ? document.body : undefined}
      eventPrefix="client"
      // Khronos PBR Neutral keeps brand colours closer to the CSS/Figma values than ACES
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.debug.checkShaderErrors = isDev; // the check makes the page wait for every shader
        gl.localClippingEnabled = true; // sections can clip their 3D to their own bounds
      }}
    >
      {gpu.low && <PhoneLoop />}
      <DrawWhenShown />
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
