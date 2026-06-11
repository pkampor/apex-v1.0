"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useMediaQuery, usePrefersReducedMotion } from "@/lib/hooks";

/**
 * Scroll-linked parallax for decorative layers. Cheap — framer's useScroll/
 * useTransform drive a transform on the compositor (no layout, rAF-batched).
 * Desktop-only and off under reduced-motion, so phones/battery are spared.
 */
export function Parallax({
  children,
  distance = 40,
  className,
}: {
  children: ReactNode;
  distance?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const desktop = useMediaQuery("(min-width: 768px)");
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [distance, -distance]);
  const enabled = desktop && !reduced;

  return (
    <motion.div ref={ref} style={enabled ? { y } : undefined} className={className}>
      {children}
    </motion.div>
  );
}
