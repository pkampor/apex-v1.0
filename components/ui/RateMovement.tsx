"use client";

import { motion } from "framer-motion";
import type { MoveDir } from "@/lib/mock/ticker";
import { cn } from "@/lib/utils";

/** Up/down rate-movement marker — colour carries the meaning (green/red).
 *  Re-keyed on `dir` so the glyph pops only when the rate actually flips
 *  direction (the live-ticker accent). Degrades to a fade under reduced-motion
 *  via the root <MotionConfig>. */
export function RateMovement({
  dir,
  className,
}: {
  dir: MoveDir;
  className?: string;
}) {
  const isUp = dir === "up";
  const isDown = dir === "down";
  return (
    <motion.span
      key={dir}
      aria-hidden
      initial={{ scale: 0.7, opacity: 0.4 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 600, damping: 24 }}
      className={cn(
        "num inline-flex h-4 w-3 items-center justify-center text-[10px] leading-none",
        isUp && "text-pos",
        isDown && "text-neg",
        !isUp && !isDown && "text-text-faint",
        className
      )}
    >
      {isUp ? "▲" : isDown ? "▼" : "—"}
    </motion.span>
  );
}
