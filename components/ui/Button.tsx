import { cn } from "@/lib/utils";
import { forwardRef, type ButtonHTMLAttributes } from "react";

type Variant = "primary" | "ghost" | "outline" | "subtle";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 font-medium select-none transition-all duration-[var(--dur-fast)] ease-out disabled:opacity-40 disabled:pointer-events-none active:scale-[0.985]";

const variants: Record<Variant, string> = {
  // Flat accent fill — no candy gradients (ТЗ §7.4).
  // its own drop-shadow (utilities layer) would otherwise eat the global
  // :focus-visible glow — re-assert the focus ring for keyboard users.
  primary:
    "bg-accent text-[color:var(--accent-ink)] hover:bg-accent-bright shadow-[0_8px_24px_-10px_var(--accent-glow)] focus-visible:shadow-[var(--glow-focus)]",
  ghost: "text-text-dim hover:text-text hover:bg-surface-2",
  outline: "border border-strong text-text hover:border-accent hover:text-accent",
  subtle: "bg-surface-2 text-text hover:bg-surface-3 border",
};

const sizes: Record<Size, string> = {
  // all ≥44px tall on the interactive sizes (touch targets, Промт №1)
  sm: "h-9 px-3 text-sm rounded-sm",
  md: "h-11 px-4 text-sm rounded-md",
  lg: "h-[52px] px-6 text-base rounded-md",
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = "primary", size = "md", className, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      className={cn(base, variants[variant], sizes[size], className)}
      {...props}
    />
  );
});
