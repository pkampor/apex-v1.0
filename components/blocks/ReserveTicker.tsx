import { reserves } from "@/lib/mock/fixtures";
import { formatAmount } from "@/lib/format";
import { StatusDot } from "@/components/ui/StatusDot";

/** Compact reserves ticker — a Bloomberg-style scrolling strip (Промт №1 §5). */
export function ReserveTicker() {
  const row = [...reserves, ...reserves]; // duplicated for a seamless loop

  return (
    <section className="border-y bg-surface/40">
      <div className="container-rail flex items-center gap-4 py-3">
        <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-text-muted">
          <StatusDot tone="pos" /> Резервы
        </span>
        <div className="group relative flex-1 overflow-hidden">
          {/* edge fades */}
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[color:var(--bg-base)] to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[color:var(--bg-base)] to-transparent" />
          <div className="flex w-max animate-marquee gap-6 group-hover:[animation-play-state:paused]">
            {row.map((r, i) => (
              <span key={`${r.methodId}-${i}`} className="inline-flex items-center gap-2 whitespace-nowrap text-sm">
                <span className="text-text-muted">{r.name}</span>
                <span className="num text-text-dim">
                  {formatAmount(r.balance, r.code === "RUB" ? 0 : 2)}{" "}
                  {r.symbol ?? r.code}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
