"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { getStats } from "@/lib/mock/api";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatusDot } from "@/components/ui/StatusDot";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { Icon, type IconName } from "@/components/ui/Icon";
import { formatCount, formatCompactRub } from "@/lib/format";

type Tile = {
  key: string;
  label: string;
  value: number;
  format: (n: number) => string;
  icon: IconName;
  live?: boolean;
};

/** Counts up from 0 → value on mount (the figures are the protagonist). Reuses
 *  AnimatedNumber's tween; snaps instantly under reduced-motion. */
function CountUp({ value, format }: { value: number; format: (n: number) => string }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(value));
    return () => cancelAnimationFrame(id);
  }, [value]);
  return (
    <AnimatedNumber
      value={shown}
      format={format}
      duration={1.1}
      className="block whitespace-nowrap text-[1.85rem] font-semibold leading-none tracking-tight sm:text-[2.05rem]"
    />
  );
}

/**
 * Public statistics (ТЗ §32.2). Honest counters — each metric may be hidden by
 * the backend, so every tile is rendered conditionally on its value.
 */
export function TrustStats() {
  const { data, isLoading } = useQuery({ queryKey: ["stats"], queryFn: getStats });

  const tiles: Tile[] = [];
  if (data) {
    tiles.push({ key: "today", label: "Обменов сегодня", value: data.ordersToday, format: formatCount, icon: "bolt", live: true });
    tiles.push({ key: "total", label: "Обменов всего", value: data.ordersTotal, format: formatCount, icon: "exchange" });
    tiles.push({ key: "avg", label: "Среднее время", value: data.avgProcessingMin, format: (n) => `~${Math.round(n)} мин`, icon: "clock" });
    if (data.volume30dRub != null) {
      tiles.push({ key: "vol", label: "Объём за 30 дней", value: data.volume30dRub, format: formatCompactRub, icon: "rates" });
    }
  }

  return (
    <section className="container-rail py-16 sm:py-20">
      <div className="panel relative overflow-hidden">
        <div className="blueprint pointer-events-none absolute inset-0 opacity-40" />
        {/* faint mint glow bleeding in from the top-left corner */}
        <div className="pointer-events-none absolute -left-24 -top-28 h-56 w-56 rounded-full bg-[radial-gradient(circle,var(--accent-soft),transparent_70%)]" />
        <div className="relative grid grid-cols-1 divide-y divide-[color:var(--line)] sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="p-6 sm:p-8">
                  <Skeleton className="h-9 w-9 rounded-md" />
                  <Skeleton className="mt-5 h-9 w-32" />
                  <Skeleton className="mt-3 h-3 w-24" />
                </div>
              ))
            : tiles.map((t, i) => (
                <motion.div
                  key={t.key}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ delay: i * 0.08, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="group relative p-6 sm:p-8"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <span className="grid h-9 w-9 place-items-center rounded-md border bg-surface/60 text-accent transition-colors group-hover:border-[color:var(--line-accent)]">
                      <Icon name={t.icon} size={18} />
                    </span>
                    {t.live && <StatusDot tone="accent" />}
                  </div>
                  <CountUp value={t.value} format={t.format} />
                  <span className="mt-2.5 block text-xs text-text-muted">{t.label}</span>
                </motion.div>
              ))}
        </div>
      </div>
    </section>
  );
}
