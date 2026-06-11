import Link from "next/link";
import { brand } from "@/lib/brand/brand.config";
import { cn } from "@/lib/utils";

/** Brand lockup. Monogram mark is drawn from tokens, so it re-skins for free. */
export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-2.5", className)} aria-label={brand.name}>
      <span className="relative grid h-8 w-8 place-items-center">
        <svg viewBox="0 0 32 32" className="h-8 w-8">
          <rect x="1" y="1" width="30" height="30" rx="8" fill="var(--bg-surface-2)" stroke="var(--line-accent)" />
          {/* two converging strokes — the "vector" mark / exchange metaphor */}
          <path d="M9 9l7 14 7-14" fill="none" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="absolute inset-0 rounded-[8px] opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ boxShadow: "0 0 16px -2px var(--accent-glow)" }} />
      </span>
      {!compact && (
        <span className="font-display text-lg font-semibold tracking-tight">{brand.name}</span>
      )}
    </Link>
  );
}
