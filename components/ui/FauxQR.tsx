/**
 * Deterministic QR-style matrix rendered from a string. A visual placeholder
 * for the demo — // DECISION: a real QR encoder lands with the order flow on
 * the backend (no scanning intended here). Looks like a QR (finder squares +
 * pseudo-random modules) so the order card reads correctly.
 */
function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function FauxQR({ value, size = 132 }: { value: string; size?: number }) {
  const N = 21; // classic QR v1 grid
  const cell = size / N;
  let seed = hash(value);
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  const isFinder = (x: number, y: number) => {
    const inBox = (ox: number, oy: number) =>
      x >= ox && x < ox + 7 && y >= oy && y < oy + 7;
    return inBox(0, 0) || inBox(N - 7, 0) || inBox(0, N - 7);
  };

  const cells: JSX.Element[] = [];
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      let on = false;
      if (isFinder(x, y)) {
        const lx = x >= N - 7 ? x - (N - 7) : x;
        const ly = y >= N - 7 ? y - (N - 7) : y;
        const ring = Math.min(lx, ly, 6 - lx, 6 - ly);
        on = ring === 0 || ring === 2 || ring === 3; // border + center
      } else {
        on = rng() > 0.55;
      }
      if (on) {
        cells.push(
          <rect key={`${x}-${y}`} x={x * cell} y={y * cell} width={cell} height={cell} fill="#0a0b0d" />
        );
      }
    }
  }

  return (
    <div className="inline-block rounded-md bg-white p-2" aria-hidden>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <rect width={size} height={size} fill="#fff" />
        {cells}
      </svg>
    </div>
  );
}
