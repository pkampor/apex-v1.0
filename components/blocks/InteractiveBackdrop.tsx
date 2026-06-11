"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks";

/**
 * A single page-wide interactive backdrop sitting behind all content (fixed,
 * z-index −1, shows through the transparent section backgrounds). A cursor
 * "flashlight" reveals the blueprint grid in a halo and drags a soft mint glow
 * along with it.
 *
 * Deliberately cheap — the halo is a fixed-size layer moved with translate3d
 * (compositor-only, NO repaint even while dragging the cursor). The only JS is
 * one passive pointermove that, rAF-throttled, writes two CSS variables. Zero
 * work while the cursor is still, no animation loop, no canvas. Touch /
 * reduced-motion get a static glow with no listener at all.
 */
export function InteractiveBackdrop() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [mode, setMode] = useState<"static" | "interactive">("static");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const hoverable = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (reduced || !hoverable) {
      setMode("static");
      return;
    }
    setMode("interactive");

    let raf = 0;
    let x = window.innerWidth / 2;
    let y = window.innerHeight * 0.3;
    const apply = () => {
      raf = 0;
      el.style.setProperty("--mx", `${x}px`);
      el.style.setProperty("--my", `${y}px`);
      el.style.setProperty("--active", "1");
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return (
    <div ref={ref} aria-hidden className="interactive-backdrop" data-mode={mode}>
      <div className="interactive-backdrop__halo" />
    </div>
  );
}
