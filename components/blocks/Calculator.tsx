"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CurrencySheet } from "./CurrencySheet";
import { AssetGlyph } from "@/components/ui/AssetGlyph";
import { Icon } from "@/components/ui/Icon";
import { StatusDot } from "@/components/ui/StatusDot";
import { RateMovement } from "@/components/ui/RateMovement";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { assets, directions, assetById, reserveByMethod } from "@/lib/mock/fixtures";
import { useLiveRate, useTick } from "@/lib/hooks";
import { formatAmount, formatRate } from "@/lib/format";
import { brand } from "@/lib/brand/brand.config";
import { cn } from "@/lib/utils";

const parseNum = (s: string) => {
  const n = Number(s.replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};
const toEditable = (n: number, precision: number) =>
  n === 0 ? "" : String(Math.round(n * 10 ** precision) / 10 ** precision);

// Active directions only; selectable pairs are constrained to ones that exist.
const active = directions.filter((d) => d.status === "ACTIVE");
const fromOptions = assets.filter((a) => active.some((d) => d.fromId === a.id));
const toOptionsFor = (fromId: string) =>
  assets.filter((a) => active.some((d) => d.fromId === fromId && d.toId === a.id));
const resolveDir = (fromId: string, toId: string) =>
  active.find((d) => d.fromId === fromId && d.toId === toId);

// Anchor default: USDT TRC20 → Сбер (ТЗ §37).
const anchor = active.find((d) => d.slug === brand.anchorDirectionSlug) ?? active[0];

export function Calculator({ initialSlug }: { initialSlug?: string } = {}) {
  // Prefill to a specific direction when embedded on its SEO page; else anchor.
  const start = (initialSlug && active.find((d) => d.slug === initialSlug)) || anchor;
  const [fromId, setFromId] = useState(start.fromId);
  const [toId, setToId] = useState(start.toId);
  const [side, setSide] = useState<"from" | "to">("from");
  const [amount, setAmount] = useState(1000);
  const [rawText, setRawText] = useState("1000");
  const [spin, setSpin] = useState(0);
  const [sheet, setSheet] = useState<null | "from" | "to">(null);

  const fromAsset = assetById(fromId)!;
  const toAsset = assetById(toId)!;
  const direction = resolveDir(fromId, toId) ?? anchor;

  const rate = useLiveRate(direction.id, direction.rate);
  const tick = useTick(direction.id);
  const fee = direction.networkFee;

  // Derive both sides from the single active amount + the live rate.
  const fromNum = side === "from" ? amount : rate ? (amount + fee) / rate : 0;
  const toNum = side === "to" ? amount : Math.max(0, amount * rate - fee);

  const reserve = reserveByMethod(direction.toId)?.balance ?? 0;
  const { minFrom, maxFrom } = direction.limits;

  const belowMin = fromNum > 0 && fromNum < minFrom;
  const aboveMax = fromNum > maxFrom;
  const noReserve = toNum > reserve;
  const valid = fromNum > 0 && !belowMin && !aboveMax && !noReserve;

  const error = belowMin
    ? `Минимум ${formatAmount(minFrom, fromAsset.precision)} ${fromAsset.symbol ?? fromAsset.short}`
    : aboveMax
      ? `Максимум ${formatAmount(maxFrom, fromAsset.precision)} ${fromAsset.symbol ?? fromAsset.short}`
      : noReserve
        ? "Недостаточно резерва направления"
        : null;

  function changeFrom(v: string) {
    setSide("from");
    setRawText(v);
    setAmount(parseNum(v));
  }
  function changeTo(v: string) {
    setSide("to");
    setRawText(v);
    setAmount(parseNum(v));
  }
  function focusSide(s: "from" | "to") {
    if (side === s) return;
    const val = s === "from" ? fromNum : toNum;
    setSide(s);
    setAmount(val);
    setRawText(toEditable(val, (s === "from" ? fromAsset : toAsset).precision));
  }

  function pickFrom(a: { id: string }) {
    setFromId(a.id);
    if (!resolveDir(a.id, toId)) {
      const next = toOptionsFor(a.id)[0];
      if (next) setToId(next.id);
    }
    setSide("from");
  }
  function pickTo(a: { id: string }) {
    setToId(a.id);
    setSide("from");
  }
  function reverse() {
    const newFrom = toId;
    const newTo = fromId;
    setSpin((s) => s + 1);
    setFromId(newFrom);
    setToId(resolveDir(newFrom, newTo) ? newTo : toOptionsFor(newFrom)[0]?.id ?? newTo);
    setSide("from");
    setAmount(toNum);
    setRawText(toEditable(toNum, assetById(newFrom)!.precision));
  }

  const fromValue = side === "from" ? rawText : formatAmount(fromNum, fromAsset.precision);
  const toValue = side === "to" ? rawText : formatAmount(toNum, toAsset.precision);

  return (
    <div className="panel relative overflow-hidden p-4 shadow-lg sm:p-5">
      <div className="blueprint pointer-events-none absolute inset-0 opacity-60" />

      <div className="relative">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-text-muted">
            Калькулятор обмена
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-text-dim">
            <StatusDot tone="accent" /> курс live
          </span>
        </div>

        {/* Отдаёте */}
        <Field
          label="Отдаёте"
          asset={fromAsset}
          value={fromValue}
          active={side === "from"}
          onFocus={() => focusSide("from")}
          onChange={changeFrom}
          onPick={() => setSheet("from")}
        />

        {/* reverse */}
        <div className="relative z-10 my-[-10px] flex justify-center">
          <motion.button
            onClick={reverse}
            aria-label="Поменять направление"
            animate={{ rotate: spin * 180 }}
            transition={{ type: "spring", stiffness: 380, damping: 22 }}
            className="grid h-10 w-10 place-items-center rounded-pill border border-strong bg-surface-2 text-accent shadow-md hover:border-accent"
          >
            <Icon name="swap" size={18} />
          </motion.button>
        </div>

        {/* Получаете */}
        <Field
          label="Получаете"
          asset={toAsset}
          value={toValue}
          active={side === "to"}
          onFocus={() => focusSide("to")}
          onChange={changeTo}
          onPick={() => setSheet("to")}
        />

        {/* rate + meta */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-y-2 rounded-md border bg-surface-2/60 px-3 py-2 text-sm">
          <span className="inline-flex items-center gap-1.5 text-text-dim">
            <span className="num text-text">1 {fromAsset.short}</span>
            <Icon name="arrow-right" size={14} className="text-text-faint" />
            <AnimatedNumber
              value={rate}
              format={(n) => `${formatRate(n)} ${toAsset.symbol ?? toAsset.short}`}
              className="text-text"
            />
            <RateMovement dir={tick?.dir ?? "flat"} />
          </span>
          <span className="num text-xs text-text-muted">
            лимит {formatAmount(minFrom, fromAsset.precision)}–
            {formatAmount(maxFrom, fromAsset.precision)} {fromAsset.short}
          </span>
        </div>

        <div className="mt-2 flex items-center justify-between px-1 text-xs">
          <span className="text-text-muted">
            Резерв:{" "}
            <span className="num text-text-dim">
              {formatAmount(reserve, toAsset.precision)} {toAsset.symbol ?? toAsset.short}
            </span>
          </span>
          {fee > 0 && (
            <span className="text-text-muted">
              Сеть:{" "}
              <span className="num text-text-dim">
                {formatAmount(fee, toAsset.precision)} {toAsset.short}
              </span>
            </span>
          )}
        </div>

        {/* error / CTA */}
        <div className="mt-4">
          {error && (
            <p className="mb-2 text-center text-xs text-neg" role="alert">
              {error}
            </p>
          )}
          {valid ? (
            <Link
              href={`/order/new?slug=${direction.slug}&amount=${Math.round(fromNum * 10 ** fromAsset.precision) / 10 ** fromAsset.precision}`}
              className="flex h-[52px] w-full items-center justify-center gap-2 rounded-md bg-accent text-base font-semibold text-[color:var(--accent-ink)] shadow-[0_8px_24px_-10px_var(--accent-glow)] transition-all hover:bg-accent-bright active:scale-[0.99]"
            >
              Обменять
              <Icon name="arrow-right" size={18} />
            </Link>
          ) : (
            <div className="flex h-[52px] w-full cursor-not-allowed items-center justify-center rounded-md border bg-surface-2 text-base font-semibold text-text-muted">
              Обменять
            </div>
          )}
        </div>
      </div>

      <CurrencySheet
        open={sheet === "from"}
        onClose={() => setSheet(null)}
        title="Отдаёте"
        options={fromOptions}
        selectedId={fromId}
        onSelect={pickFrom}
      />
      <CurrencySheet
        open={sheet === "to"}
        onClose={() => setSheet(null)}
        title="Получаете"
        options={toOptionsFor(fromId)}
        selectedId={toId}
        onSelect={pickTo}
      />
    </div>
  );
}

/* ---- one side of the calculator ---- */
function Field({
  label,
  asset,
  value,
  active,
  onFocus,
  onChange,
  onPick,
}: {
  label: string;
  asset: ReturnType<typeof assetById>;
  value: string;
  active: boolean;
  onFocus: () => void;
  onChange: (v: string) => void;
  onPick: () => void;
}) {
  if (!asset) return null;
  return (
    <div
      className={cn(
        "rounded-md border bg-surface-2 px-3 py-2.5 transition-colors",
        active ? "border-accent" : "border-[color:var(--line)]"
      )}
    >
      <div className="mb-1 text-xs text-text-muted">{label}</div>
      <div className="flex items-center gap-3">
        <input
          inputMode="decimal"
          value={value}
          onFocus={onFocus}
          onChange={(e) => onChange(e.target.value)}
          placeholder="0"
          className="num min-w-0 flex-1 bg-transparent text-2xl font-semibold tabular-nums outline-none placeholder:text-text-faint"
        />
        <button
          onClick={onPick}
          className="flex shrink-0 items-center gap-2 rounded-md border bg-surface-3 py-1.5 pl-1.5 pr-2.5 transition-colors hover:border-accent"
        >
          <AssetGlyph asset={asset} size="sm" />
          <span className="text-sm font-medium">{asset.short}</span>
          <Icon name="chevron" size={14} className="rotate-90 text-text-muted" />
        </button>
      </div>
    </div>
  );
}
