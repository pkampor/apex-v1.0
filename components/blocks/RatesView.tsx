"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AssetGlyph } from "@/components/ui/AssetGlyph";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { StatusDot } from "@/components/ui/StatusDot";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { RateMovement } from "@/components/ui/RateMovement";
import { directions, assetById, reserveByMethod } from "@/lib/mock/fixtures";
import { useLiveRate, useTick } from "@/lib/hooks";
import { formatRate, formatAmount } from "@/lib/format";
import type { Asset, Direction } from "@/lib/mock/types";
import { cn } from "@/lib/utils";

type Cat = "all" | "buy" | "sell" | "cross";

const CATS: { key: Cat; label: string }[] = [
  { key: "all", label: "Все" },
  { key: "buy", label: "Покупка крипты" },
  { key: "sell", label: "Продажа крипты" },
  { key: "cross", label: "Кросс-обмен" },
];

function categoryOf(from: Asset, to: Asset): Exclude<Cat, "all"> {
  if (from.type === "FIAT" && to.type === "CRYPTO") return "buy";
  if (from.type === "CRYPTO" && to.type === "FIAT") return "sell";
  return "cross";
}

const active = directions.filter((d) => d.status === "ACTIVE");

export function RatesView() {
  const [cat, setCat] = useState<Cat>("all");
  const [q, setQ] = useState("");

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return active
      .map((d) => ({ d, from: assetById(d.fromId)!, to: assetById(d.toId)! }))
      .filter(({ from, to }) => {
        if (cat !== "all" && categoryOf(from, to) !== cat) return false;
        if (!needle) return true;
        return [from.name, from.short, from.code, to.name, to.short, to.code, from.network ?? "", to.network ?? ""]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      });
  }, [cat, q]);

  return (
    <div className="container-rail py-8">
      {/* controls */}
      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {CATS.map((c) => (
            <button
              key={c.key}
              onClick={() => setCat(c.key)}
              className={cn(
                "rounded-pill border px-3 py-1.5 text-sm transition-colors",
                cat === c.key
                  ? "border-accent bg-[var(--accent-soft)] text-accent"
                  : "border-[color:var(--line)] text-text-dim hover:text-text"
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 rounded-md border bg-surface px-3 md:w-72">
          <Icon name="search" size={18} className="text-text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Поиск направления"
            className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-text-muted"
          />
        </div>
      </div>

      {/* table header (desktop) */}
      <div className="hidden grid-cols-[1.6fr_1.1fr_1.2fr_1.1fr_auto] items-center gap-4 px-4 pb-2 text-xs uppercase tracking-wider text-text-muted md:grid">
        <span>Направление</span>
        <span>Курс</span>
        <span>Лимиты</span>
        <span>Резерв</span>
        <span className="inline-flex items-center gap-1.5 justify-self-end normal-case tracking-normal">
          <StatusDot tone="accent" /> live
        </span>
      </div>

      <div className="overflow-hidden rounded-lg border">
        {rows.map(({ d, from, to }, i) => (
          <RateRow key={d.id} d={d} from={from} to={to} last={i === rows.length - 1} />
        ))}
        {rows.length === 0 && (
          <p className="px-4 py-10 text-center text-sm text-text-muted">
            Ничего не найдено
          </p>
        )}
      </div>
      <p className="num mt-3 px-1 text-xs text-text-muted">
        Показано направлений: {rows.length} из {active.length}
      </p>
    </div>
  );
}

function RateRow({
  d,
  from,
  to,
  last,
}: {
  d: Direction;
  from: Asset;
  to: Asset;
  last: boolean;
}) {
  const rate = useLiveRate(d.id, d.rate);
  const tick = useTick(d.id);
  const reserve = reserveByMethod(d.toId)?.balance ?? 0;

  return (
    <Link
      href={`/exchange/${d.slug}`}
      className={cn(
        "group grid grid-cols-1 gap-2 px-4 py-3.5 transition-colors hover:bg-surface-2 md:grid-cols-[1.6fr_1.1fr_1.2fr_1.1fr_auto] md:items-center md:gap-4",
        !last && "border-b"
      )}
    >
      {/* направление */}
      <div className="flex items-center gap-2.5">
        <AssetGlyph asset={from} size="sm" />
        <Icon name="arrow-right" size={15} className="text-text-faint" />
        <AssetGlyph asset={to} size="sm" />
        <span className="ml-1 text-sm">
          <span className="text-text">{from.short}</span>
          <span className="text-text-muted"> → {to.short}</span>
          {d.badge === "profitable" && (
            <Badge variant="accent" className="ml-2 align-middle">выгодно</Badge>
          )}
        </span>
      </div>

      {/* курс */}
      <div className="flex items-center gap-1.5 md:block">
        <span className="text-xs text-text-muted md:hidden">Курс:</span>
        <span className="inline-flex items-center gap-1.5">
          <AnimatedNumber
            value={rate}
            format={(n) => `${formatRate(n)}`}
            className="text-sm text-text"
          />
          <span className="text-xs text-text-muted">{to.symbol ?? to.short}</span>
          <RateMovement dir={tick?.dir ?? "flat"} />
        </span>
      </div>

      {/* лимиты */}
      <div className="flex items-center gap-1.5 md:block">
        <span className="text-xs text-text-muted md:hidden">Лимиты:</span>
        <span className="num text-sm text-text-dim">
          {formatAmount(d.limits.minFrom, from.precision)}–
          {formatAmount(d.limits.maxFrom, from.precision)} {from.short}
        </span>
      </div>

      {/* резерв */}
      <div className="flex items-center gap-1.5 md:block">
        <span className="text-xs text-text-muted md:hidden">Резерв:</span>
        <span className="num text-sm text-text-dim">
          {formatAmount(reserve, to.precision)} {to.symbol ?? to.short}
        </span>
      </div>

      {/* action */}
      <span className="hidden items-center gap-1 justify-self-end text-sm text-accent opacity-0 transition-opacity group-hover:opacity-100 md:inline-flex">
        Обменять <Icon name="arrow-right" size={15} />
      </span>
    </Link>
  );
}
