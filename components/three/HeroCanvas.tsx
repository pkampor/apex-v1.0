"use client";

import { Canvas } from "@react-three/fiber";
import { HeroScene } from "./HeroScene";

/**
 * The single <Canvas> of the whole app (Промт №1: one canvas, hero only).
 * DPR capped at 1.5, low-power GL, transparent so the page background shows
 * through. Default export so it can be dynamically imported with ssr:false.
 */
export default function HeroCanvas() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      camera={{ position: [0, 0, 6], fov: 52 }}
      style={{ width: "100%", height: "100%" }}
    >
      <HeroScene />
    </Canvas>
  );
}
