"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { usePrefersReducedMotion, useMediaQuery, useMounted } from "@/lib/hooks";
import { HeroPoster } from "./HeroPoster";

// One canvas, lazily loaded, never SSR'd. Poster shows while it loads.
const HeroCanvas = dynamic(() => import("./HeroCanvas"), {
  ssr: false,
  loading: () => <HeroPoster />,
});

/**
 * Decides 3D vs static poster (ТЗ 3D budget):
 *   - prefers-reduced-motion → poster
 *   - viewport < 768px       → poster (3D OFF on mobile by default)
 *   - weak device            → poster (heuristic over the first ~1.1s:
 *                              idle rAF FPS + hardwareConcurrency)
 * Same on-screen composition either way, so there's no layout shift.
 */
export function HeroVisual() {
  const mounted = useMounted();
  const reduced = usePrefersReducedMotion();
  const isMobile = useMediaQuery("(max-width: 767px)");
  const [deviceOk, setDeviceOk] = useState<boolean | null>(null);

  useEffect(() => {
    if (reduced || isMobile) return; // no need to probe; poster anyway
    let raf = 0;
    let frames = 0;
    const start = performance.now();
    const cores =
      typeof navigator !== "undefined" ? navigator.hardwareConcurrency ?? 4 : 4;
    const tick = (now: number) => {
      frames++;
      if (now - start < 1100) {
        raf = requestAnimationFrame(tick);
      } else {
        const fps = frames / ((now - start) / 1000);
        setDeviceOk(fps >= 48 && cores >= 4);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced, isMobile]);

  const use3D = mounted && !reduced && !isMobile && deviceOk === true;

  return (
    <div className="absolute inset-0" aria-hidden>
      {use3D ? <HeroCanvas /> : <HeroPoster />}
      {/* vignette so the canvas grounds into the page and text stays legible */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(80% 60% at 50% 40%, transparent, var(--bg-base) 92%), linear-gradient(to bottom, transparent 55%, var(--bg-base))",
        }}
      />
    </div>
  );
}
