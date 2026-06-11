"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { AssetGlyph } from "@/components/ui/AssetGlyph";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { RateMovement } from "@/components/ui/RateMovement";
import { Sparkline } from "@/components/ui/Sparkline";
import { directions, assetById } from "@/lib/mock/fixtures";
import { useLiveRate, useTick } from "@/lib/hooks";
import { formatRate } from "@/lib/format";
import type { Direction } from "@/lib/mock/types";
import { cn } from "@/lib/utils";

const popular = directions.filter((d) => d.status === "ACTIVE" && d.popular);

const BADGE: Record<NonNullable<Direction["badge"]>, { label: string; variant: "accent" | "pos" | "warn" }> = {
  profitable: { label: "выгодно", variant: "accent" },
  fast: { label: "быстро", variant: "pos" },
  new: { label: "ново", variant: "warn" },
};

export function PopularDirections() {
  return (
    <section className="container-rail py-14">
      <SectionHeading
        eyebrow="Маршруты"
        title="Популярные направления"
        link={{ href: "/rates", label: "Все курсы" }}
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {popular.map((d) => (
          <DirectionCard key={d.id} direction={d} />
        ))}
      </div>
    </section>
  );
}

function DirectionCard({ direction }: { direction: Direction }) {
  const from = assetById(direction.fromId)!;
  const to = assetById(direction.toId)!;
  const rate = useLiveRate(direction.id, direction.rate);
  const tick = useTick(direction.id);
  const badge = direction.badge ? BADGE[direction.badge] : null;

  // #2 — flash the figure green/red for a beat whenever the live rate ticks.
  const [flash, setFlash] = useState<"up" | "down" | null>(null);
  const prev = useRef(rate);
  useEffect(() => {
    if (rate === prev.current) return;
    setFlash(rate > prev.current ? "up" : "down");
    prev.current = rate;
    const t = setTimeout(() => setFlash(null), 650);
    return () => clearTimeout(t);
  }, [rate]);

  return (
    <Link
      href={`/exchange/${direction.slug}`}
      className="group panel relative flex flex-col gap-4 overflow-hidden p-4 transition-colors hover:border-accent"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AssetGlyph asset={from} size="sm" />
          <Icon name="arrow-right" size={16} className="text-text-faint" />
          <AssetGlyph asset={to} size="sm" />
        </div>
        {badge && <Badge variant={badge.variant}>{badge.label}</Badge>}
      </div>

      <div>
        <div className="text-sm text-text-dim">
          {from.short} → {to.name}
        </div>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-xs text-text-muted">1 {from.short} =</span>
          <AnimatedNumber
            value={rate}
            format={(n) => `${formatRate(n)} ${to.symbol ?? to.short}`}
            className={cn(
              "text-lg font-semibold transition-colors duration-300",
              flash === "up" ? "text-pos" : flash === "down" ? "text-neg" : "text-text"
            )}
          />
          <RateMovement dir={tick?.dir ?? "flat"} />
        </div>
      </div>

      <span className="inline-flex items-center gap-1 text-sm text-accent opacity-0 transition-opacity group-hover:opacity-100">
        Обменять <Icon name="arrow-right" size={15} />
      </span>

      {/* #9 — 24h price sparkline, revealed on hover along the card's base */}
      <Sparkline
        seed={direction.id}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-12 opacity-0 transition-opacity duration-300 [mask-image:linear-gradient(to_top,#000,transparent)] group-hover:opacity-100"
      />
    </Link>
  );
}
