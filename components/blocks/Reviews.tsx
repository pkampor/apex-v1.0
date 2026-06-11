"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { getReviews } from "@/lib/mock/api";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Skeleton } from "@/components/ui/Skeleton";
import { Stars } from "@/components/ui/Stars";
import { ReviewCard } from "./ReviewCard";
import { cn } from "@/lib/utils";

type Filter = "all" | "BESTCHANGE" | "INTERNAL";
const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "Все" },
  { key: "BESTCHANGE", label: "BestChange" },
  { key: "INTERNAL", label: "Сайт" },
];

export function Reviews() {
  const { data, isLoading } = useQuery({ queryKey: ["reviews"], queryFn: getReviews });
  const [filter, setFilter] = useState<Filter>("all");

  const avg = useMemo(() => {
    if (!data?.length) return 0;
    return data.reduce((s, r) => s + r.rating, 0) / data.length;
  }, [data]);

  const dist = useMemo(() => {
    const counts = [0, 0, 0, 0, 0]; // index 0 = ★1 … 4 = ★5
    (data ?? []).forEach((r) => {
      const i = Math.min(5, Math.max(1, Math.round(r.rating))) - 1;
      counts[i]++;
    });
    const total = data?.length || 1;
    return [5, 4, 3, 2, 1].map((star) => ({
      star,
      pct: Math.round((counts[star - 1] / total) * 100),
    }));
  }, [data]);

  const shown = useMemo(
    () => (data ?? []).filter((r) => filter === "all" || r.source === filter).slice(0, 6),
    [data, filter]
  );

  return (
    <section className="container-rail py-14">
      <SectionHeading
        eyebrow="Доверие"
        title="Отзывы клиентов"
        link={{ href: "/reviews", label: "Все отзывы" }}
      />

      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-[auto_1fr] sm:items-center">
        {/* rating summary + distribution */}
        <div className="flex items-center gap-5 rounded-lg border bg-surface px-5 py-4">
          <div className="text-center">
            <div className="num text-4xl font-semibold leading-none text-accent">
              {avg.toFixed(1)}
            </div>
            <div className="mt-2 flex justify-center">
              <Stars rating={Math.round(avg)} />
            </div>
            <div className="mt-1.5 text-xs text-text-muted">{data?.length ?? 0} отзывов</div>
          </div>
          <div className="hidden min-w-[160px] flex-1 flex-col gap-1.5 border-l pl-5 sm:flex">
            {dist.map((d) => (
              <div key={d.star} className="flex items-center gap-2">
                <span className="num w-2 text-xs text-text-muted">{d.star}</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-pill bg-surface-2">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${d.pct}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
                    className="h-full rounded-pill bg-accent"
                  />
                </div>
                <span className="num w-9 text-right text-xs text-text-muted">{d.pct}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* source filters */}
        <div className="flex flex-wrap gap-1.5 sm:justify-end">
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
      </div>

      {isLoading ? (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((r, i) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: (i % 3) * 0.08, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="transition-transform hover:-translate-y-1"
            >
              <ReviewCard review={r} />
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}
