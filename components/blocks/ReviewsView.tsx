"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getReviews } from "@/lib/mock/api";
import { Skeleton } from "@/components/ui/Skeleton";
import { Stars } from "@/components/ui/Stars";
import { ReviewCard } from "./ReviewCard";
import { cn } from "@/lib/utils";

type Filter = "all" | "BESTCHANGE" | "INTERNAL";
const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "Все источники" },
  { key: "BESTCHANGE", label: "BestChange" },
  { key: "INTERNAL", label: "Сайт" },
];

export function ReviewsView() {
  const { data, isLoading } = useQuery({ queryKey: ["reviews"], queryFn: getReviews });
  const [filter, setFilter] = useState<Filter>("all");

  const summary = useMemo(() => {
    const list = data ?? [];
    const avg = list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0;
    const dist = [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: list.filter((r) => r.rating === star).length,
    }));
    const bc = list.filter((r) => r.source === "BESTCHANGE").length;
    const site = list.filter((r) => r.source === "INTERNAL").length;
    return { avg, dist, bc, site, total: list.length };
  }, [data]);

  const shown = useMemo(
    () => (data ?? []).filter((r) => filter === "all" || r.source === filter),
    [data, filter]
  );

  return (
    <div className="container-rail grid grid-cols-1 gap-6 py-8 lg:grid-cols-[300px_1fr]">
      {/* summary */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="panel p-5">
          {isLoading ? (
            <Skeleton className="h-40 w-full" />
          ) : (
            <>
              <div className="flex items-end gap-3">
                <span className="num text-5xl font-semibold leading-none text-accent">
                  {summary.avg.toFixed(1)}
                </span>
                <div className="pb-1">
                  <Stars rating={Math.round(summary.avg)} size={16} />
                  <p className="num mt-1 text-xs text-text-muted">
                    {summary.total} отзывов
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-1.5">
                {summary.dist.map((d) => (
                  <div key={d.star} className="flex items-center gap-2">
                    <span className="num w-3 text-xs text-text-muted">{d.star}</span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-pill bg-surface-3">
                      <div
                        className="h-full rounded-pill bg-accent"
                        style={{
                          width: `${summary.total ? (d.count / summary.total) * 100 : 0}%`,
                        }}
                      />
                    </div>
                    <span className="num w-5 text-right text-xs text-text-muted">
                      {d.count}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2 border-t pt-4">
                <SourceStat label="BestChange" value={summary.bc} />
                <SourceStat label="Сайт" value={summary.site} />
              </div>
            </>
          )}
        </div>
      </aside>

      {/* feed */}
      <div>
        <div className="mb-5 flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={cn(
                "rounded-pill border px-3 py-1.5 text-sm transition-colors",
                filter === f.key
                  ? "border-accent bg-[var(--accent-soft)] text-accent"
                  : "border-[color:var(--line)] text-text-dim hover:text-text"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-40 rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {shown.map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SourceStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border bg-surface-2 px-3 py-2">
      <div className="num text-lg font-semibold">{value}</div>
      <div className="text-xs text-text-muted">{label}</div>
    </div>
  );
}
