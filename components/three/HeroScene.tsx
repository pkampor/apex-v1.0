"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Abstract generative scene: two counter-flowing particle streams that read as
 * an exchange — value moving both ways at once. Mint stream flows right, steel
 * stream flows left; both ride a gentle sine, the whole field parallaxes toward
 * the cursor, and particles near the cursor are pushed away (interactive).
 * ≤ ~30k particles, no textures, additive blending (ТЗ 3D budget).
 *
 * The canvas sits BEHIND the hero content (z-index), so R3F's own pointer never
 * fires — we track the cursor on `window` and map it into the canvas rect.
 */

const COUNT = 7000; // well under the 30k cap
const BOUND_X = 7;
const BAND_Y = 1.9;
const REPEL_RADIUS = 1.5; // world units
const REPEL_STRENGTH = 0.9;

type Particle = {
  dir: 1 | -1;
  speed: number;
  phase: number;
  amp: number;
  freq: number;
  baseY: number;
  z: number;
};

export function HeroScene() {
  const pointsRef = useRef<THREE.Points>(null);
  const groupRef = useRef<THREE.Group>(null);
  const gl = useThree((s) => s.gl);

  // Cursor in normalised canvas coords (-1..1); |value|>1 ⇒ outside ⇒ no effect.
  const mouse = useRef({ x: 5, y: 5, active: false });

  useEffect(() => {
    const el = gl.domElement;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mouse.current.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      mouse.current.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
      mouse.current.active = true;
    };
    const onLeave = () => {
      mouse.current.active = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, [gl]);

  const { positions, colors, params, baseX } = useMemo(() => {
    const positions = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const baseX = new Float32Array(COUNT);
    const params: Particle[] = [];

    const mint = new THREE.Color("#2fe0a8");
    const steel = new THREE.Color("#3b6f86");

    for (let i = 0; i < COUNT; i++) {
      const dir: 1 | -1 = i % 2 === 0 ? 1 : -1;
      const baseY = (dir === 1 ? 0.5 : -0.5) + (Math.random() - 0.5) * BAND_Y;
      const x = (Math.random() * 2 - 1) * BOUND_X;
      const z = (Math.random() - 0.5) * 3;
      params.push({
        dir,
        speed: 0.6 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        amp: 0.15 + Math.random() * 0.45,
        freq: 0.5 + Math.random() * 0.7,
        baseY,
        z,
      });
      baseX[i] = x;
      positions[i * 3] = x;
      positions[i * 3 + 1] = baseY;
      positions[i * 3 + 2] = z;

      const c = dir === 1 ? mint : steel;
      const depth = 0.45 + ((z + 1.5) / 3) * 0.55;
      colors[i * 3] = c.r * depth;
      colors[i * 3 + 1] = c.g * depth;
      colors[i * 3 + 2] = c.b * depth;
    }
    return { positions, colors, params, baseX };
  }, []);

  useFrame((state, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const dt = Math.min(delta, 0.05); // clamp on tab refocus
    const arr = pts.geometry.attributes.position.array as Float32Array;
    const t = state.clock.elapsedTime;

    // Cursor in world units on the z=0 plane.
    const m = mouse.current;
    const inside = m.active && Math.abs(m.x) <= 1.1 && Math.abs(m.y) <= 1.1;
    const cx = (m.x * state.viewport.width) / 2;
    const cy = (m.y * state.viewport.height) / 2;
    const r2 = REPEL_RADIUS * REPEL_RADIUS;

    for (let i = 0; i < COUNT; i++) {
      const p = params[i];
      let x = baseX[i] + p.dir * p.speed * dt;
      if (x > BOUND_X) x = -BOUND_X;
      else if (x < -BOUND_X) x = BOUND_X;
      baseX[i] = x;
      let y = p.baseY + Math.sin(x * p.freq + p.phase + t * 0.3) * p.amp;

      // Cursor repulsion — a soft push, recomputed each frame so it springs
      // back as the cursor moves away (no drift in the base flow).
      if (inside) {
        const dx = x - cx;
        const dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 < r2 && d2 > 1e-4) {
          const d = Math.sqrt(d2);
          const f = 1 - d / REPEL_RADIUS;
          const push = (REPEL_STRENGTH * f * f) / d;
          x += dx * push;
          y += dy * push;
        }
      }

      arr[i * 3] = x;
      arr[i * 3 + 1] = y;
    }
    pts.geometry.attributes.position.needsUpdate = true;

    // parallax of the whole field toward the cursor
    const g = groupRef.current;
    if (g) {
      const tx = inside ? m.x * 0.28 : 0;
      const ty = inside ? m.y * 0.16 : 0;
      g.rotation.y += (tx - g.rotation.y) * 0.05;
      g.rotation.x += (-ty - g.rotation.x) * 0.05;
    }
  });

  return (
    <group ref={groupRef}>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.035}
          sizeAttenuation
          vertexColors
          transparent
          opacity={0.9}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
