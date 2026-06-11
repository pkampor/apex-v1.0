import { cn } from "@/lib/utils";

/** Deterministic PRNG from a string seed (mulberry32) — same chart every render,
 *  SSR-safe (no Math.random at render time). */
function seeded(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** Tiny price-history sparkline. Pure SVG, no JS at runtime — colour follows the
 *  overall trend (mint up / red down). */
export function Sparkline({
  seed,
  points = 26,
  className,
}: {
  seed: string;
  points?: number;
  className?: string;
}) {
  const rng = seeded(seed);
  const vals: number[] = [];
  let v = 0.5;
  for (let i = 0; i < points; i++) {
    v += (rng() - 0.5) * 0.24;
    v = Math.max(0.08, Math.min(0.92, v));
    vals.push(v);
  }
  const up = vals[vals.length - 1] >= vals[0];
  const color = up ? "var(--pos)" : "var(--neg)";

  const W = 100;
  const H = 32;
  const step = W / (points - 1);
  const line = vals
    .map((y, i) => `${i ? "L" : "M"}${(i * step).toFixed(1)} ${((1 - y) * H).toFixed(1)}`)
    .join(" ");
  const gid = `spark-${up ? "u" : "d"}`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className={cn("block", className)}
      aria-hidden
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L ${W} ${H} L 0 ${H} Z`} fill={`url(#${gid})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
