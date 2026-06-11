"use client";

import { useEffect, useRef } from "react";
import { animate } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { cn } from "@/lib/utils";

/**
 * A number that "flows" between values instead of snapping — the core of the
 * live-product feel (Промт №1). Tweens the displayed figure with framer-motion
 * while the DOM width stays stable (mono + tabular-nums), so there's no layout
 * jitter. Honours prefers-reduced-motion by snapping.
 */
export function AnimatedNumber({
  value,
  format,
  className,
  duration = 0.5,
}: {
  value: number;
  format: (n: number) => string;
  className?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(value);
  const fmt = useRef(format);
  fmt.current = format;
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (reduced || prev.current === value) {
      node.textContent = fmt.current(value);
      prev.current = value;
      return;
    }
    const controls = animate(prev.current, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        node.textContent = fmt.current(v);
      },
    });
    prev.current = value;
    return () => controls.stop();
  }, [value, reduced, duration]);

  return (
    <span ref={ref} className={cn("num tabular-nums", className)}>
      {format(value)}
    </span>
  );
}
