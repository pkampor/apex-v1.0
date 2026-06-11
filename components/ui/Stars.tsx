/** Star rating mark (SVG, no emoji). Filled = accent, empty = surface. */
export function Stars({ rating, size = 13 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${rating} из 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden>
          <path
            d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 18.9 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9L12 2.5z"
            fill={i < rating ? "var(--accent)" : "var(--bg-surface-3)"}
          />
        </svg>
      ))}
    </span>
  );
}
