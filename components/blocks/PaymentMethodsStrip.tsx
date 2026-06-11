import { assets } from "@/lib/mock/fixtures";
import { AssetGlyph } from "@/components/ui/AssetGlyph";

/** Infinite logo strip of supported banks & networks — a calm trust signal with
 *  a little motion. Pure CSS marquee (compositor-only), pauses on hover. */
export function PaymentMethodsStrip() {
  // one chip per distinct payment side; doubled for a seamless loop
  const row = [...assets, ...assets];

  return (
    <section className="border-y bg-surface/30">
      <div className="container-rail flex items-center gap-5 py-4">
        <span className="hidden shrink-0 text-xs font-medium uppercase tracking-wider text-text-muted sm:inline">
          Работаем с
        </span>
        <div className="group relative flex-1 overflow-hidden">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[color:var(--bg-base)] to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[color:var(--bg-base)] to-transparent" />
          <div className="flex w-max animate-marquee gap-3 group-hover:[animation-play-state:paused]">
            {row.map((a, i) => (
              <span
                key={`${a.id}-${i}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-pill border bg-surface px-3 py-1.5"
              >
                <AssetGlyph asset={a} size="sm" />
                <span className="whitespace-nowrap text-sm text-text-dim">{a.name}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
