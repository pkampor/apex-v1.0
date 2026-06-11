/**
 * Lightweight animated poster — the same two counter-flowing streams as
 * HeroScene, but as plain SVG drifting via CSS transforms (compositor-only, no
 * JS, no WebGL). This is what the mobile hero shows, so phones still get a live
 * particle field at near-zero cost; it's also the weak-GPU / canvas-loading
 * fallback. Under prefers-reduced-motion the global rule freezes it to a static
 * poster. Colours come from tokens.
 */

// One tile of dots spanning x 0..1000. Rendered twice side-by-side and slid by
// a full tile width so the loop is seamless.
function tile(rows: number, cols: number, yBase: number, color: string, opacity: number) {
  const out: JSX.Element[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = (c / cols) * 1000; // 0..(<1000) so the tiled copy continues cleanly
      const y = yBase + Math.sin(c * 0.5 + r) * 14 + r * 9;
      out.push(
        <circle
          key={`${color}-${r}-${c}`}
          cx={x}
          cy={y}
          r={0.9 + ((c * 7 + r) % 3) * 0.4}
          fill={color}
          opacity={opacity * (0.4 + ((c + r) % 4) / 6)}
        />
      );
    }
  }
  return out;
}

function Stream({
  rows,
  cols,
  yBase,
  color,
  opacity,
  className,
}: {
  rows: number;
  cols: number;
  yBase: number;
  color: string;
  opacity: number;
  className: string;
}) {
  const dots = tile(rows, cols, yBase, color, opacity);
  return (
    <g className={className}>
      <g>{dots}</g>
      <g transform="translate(1000 0)">{dots}</g>
    </g>
  );
}

export function HeroPoster() {
  return (
    <svg
      viewBox="0 0 1000 460"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      aria-hidden
    >
      {/* mint stream drifts right, steel stream drifts left — value moving both ways */}
      <Stream rows={5} cols={64} yBase={150} color="var(--accent)" opacity={0.85} className="animate-stream-r" />
      <Stream rows={5} cols={64} yBase={250} color="#3b6f86" opacity={0.7} className="animate-stream-l" />
      <path
        d="M0 175 Q250 130 500 175 T1000 175"
        fill="none"
        stroke="var(--accent)"
        strokeOpacity="0.25"
        strokeWidth="1"
      />
      <path
        d="M0 285 Q250 330 500 285 T1000 285"
        fill="none"
        stroke="#3b6f86"
        strokeOpacity="0.25"
        strokeWidth="1"
      />
    </svg>
  );
}
