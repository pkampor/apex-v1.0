import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type Variant = "accent" | "pos" | "neg" | "warn" | "neutral" | "outline";

const styles: Record<Variant, string> = {
  accent: "bg-[var(--accent-soft)] text-accent border-accent",
  pos: "bg-[var(--pos-soft)] text-pos border-[color:var(--pos)]/30",
  neg: "bg-[var(--neg-soft)] text-neg border-[color:var(--neg)]/30",
  warn: "bg-[var(--warn-soft)] text-warn border-[color:var(--warn)]/30",
  neutral: "bg-surface-2 text-text-dim border",
  outline: "bg-transparent text-text-dim border-strong",
};

export function Badge({
  children,
  variant = "neutral",
  className,
}: {
  children: ReactNode;
  variant?: Variant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-0.5 text-xs font-medium leading-none",
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
