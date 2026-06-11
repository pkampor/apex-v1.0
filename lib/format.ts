/**
 * Number formatting. Numbers are the protagonist of this product, so all
 * money/rate output goes through here and is rendered in mono + tabular-nums.
 * Locale ru-RU: thin no-break group separator, comma decimals.
 */
import type { Asset } from "./mock/types";

const RU = "ru-RU";

/** Format an amount with an asset's precision and grouping. */
export function formatAmount(value: number, precision: number): string {
  return new Intl.NumberFormat(RU, {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  }).format(value);
}

/** Amount + unit/symbol, e.g. "38 625 ₽" or "5 000.00 USDT". */
export function formatAsset(value: number, asset: Asset): string {
  const n = formatAmount(value, asset.precision);
  return asset.symbol ? `${n} ${asset.symbol}` : `${n} ${asset.short}`;
}

/** Exchange rate — keeps enough significant digits for tiny crypto rates. */
export function formatRate(rate: number): string {
  const precision = rate >= 100 ? 2 : rate >= 1 ? 4 : rate >= 0.01 ? 5 : 8;
  return new Intl.NumberFormat(RU, {
    minimumFractionDigits: 2,
    maximumFractionDigits: precision,
  }).format(rate);
}

/** Compact big counters for the stats block: 184 920 → "184,9K", 1.28e9 → "1,28 млрд". */
export function formatCompactRub(value: number): string {
  if (value >= 1e9) return `${(value / 1e9).toFixed(2).replace(".", ",")} млрд ₽`;
  if (value >= 1e6) return `${(value / 1e6).toFixed(1).replace(".", ",")} млн ₽`;
  return `${formatAmount(value, 0)} ₽`;
}

export function formatCount(value: number): string {
  return new Intl.NumberFormat(RU).format(value);
}

/** mm:ss countdown for quote TTL / pay window. */
export function formatTimer(secondsLeft: number): string {
  const s = Math.max(0, Math.floor(secondsLeft));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

/** "работаем с 2021" from an ISO date. */
export function yearFrom(iso: string): string {
  return iso.slice(0, 4);
}

/** Relative "сегодня / N дн. назад" for review dates (demo-stable). */
export function formatReviewDate(iso: string): string {
  return new Intl.DateTimeFormat(RU, { day: "numeric", month: "long" }).format(
    new Date(iso)
  );
}
