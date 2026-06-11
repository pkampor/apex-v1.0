/**
 * Mock REST layer. Signatures mirror ТЗ Прил. А §18 so the swap to the real
 * API is mechanical. Each call resolves after 150–400 ms to mimic the network
 * and let skeletons breathe. Quote math follows §6.2/§19; live rate comes from
 * the ticker so quotes reflect the same numbers the showcase is showing.
 */

import {
  assets,
  assetById,
  directions,
  directionById,
  directionBySlug,
  reserves,
  reserveByMethod,
  reviews,
  stats,
} from "./fixtures";
import { getRate } from "./ticker";
import {
  ApiError,
  type CreateOrderInput,
  type Direction,
  type Order,
  type Quote,
  type QuoteBreakdown,
} from "./types";

const delay = (min = 150, max = 400) =>
  new Promise<void>((res) => setTimeout(res, min + Math.random() * (max - min)));

function roundTo(value: number, precision: number): number {
  const f = Math.pow(10, precision);
  return Math.round(value * f) / f;
}

/* ---- GET /directions ------------------------------------------------------ */
export async function getDirections(): Promise<Direction[]> {
  await delay();
  return directions.filter((d) => d.status === "ACTIVE");
}

/* ---- GET /directions/:slug ------------------------------------------------ */
export async function getDirection(slug: string): Promise<Direction> {
  await delay();
  const d = directionBySlug(slug);
  if (!d) throw new ApiError("NOT_FOUND", "Направление не найдено");
  return d;
}

export async function getPopularDirections(): Promise<Direction[]> {
  await delay();
  return directions.filter((d) => d.status === "ACTIVE" && d.popular);
}

/* ---- POST /quote ----------------------------------------------------------
   Accepts amountFrom OR amountTo (bidirectional calculator). Returns amounts,
   live rate, transparent breakdown, limits and payout-side reserve. Limit and
   reserve *validation* is left to the UI (inline hints) so live recalc stays
   smooth on every keystroke; hard errors are enforced at createOrder. ------- */
export interface QuoteArgs {
  directionId: string;
  amountFrom?: number;
  amountTo?: number;
}

export async function quote(args: QuoteArgs): Promise<Quote> {
  await delay(120, 320);
  const d = directionById(args.directionId);
  if (!d) throw new ApiError("NOT_FOUND", "Направление не найдено");
  if (d.status !== "ACTIVE")
    throw new ApiError("DIRECTION_PAUSED", "Направление временно на паузе");

  const to = assetById(d.toId)!;
  const from = assetById(d.fromId)!;
  const rate = getRate(d.id) || d.rate;

  let amountFrom: number;
  let amountTo: number;
  if (args.amountTo != null) {
    amountTo = args.amountTo;
    amountFrom = roundTo((amountTo + d.networkFee) / rate, from.precision);
  } else {
    amountFrom = args.amountFrom ?? 0;
    amountTo = roundTo(amountFrom * rate - d.networkFee, to.precision);
  }
  if (amountTo < 0) amountTo = 0;

  // Synthetic-but-plausible breakdown for transparency (ТЗ §6.2).
  const marginPct = amountFrom >= d.limits.maxFrom * 0.4 ? 2.2 : 2.6; // volume tier
  const tier = amountFrom >= d.limits.maxFrom * 0.4 ? 2 : 1;
  const reserveItem = reserveByMethod(d.toId);
  const reserveLow =
    reserveItem != null && amountTo > reserveItem.balance * 0.4;
  const corrections: QuoteBreakdown["corrections"] = reserveLow
    ? [{ type: "RESERVE", pct: 0.5 }]
    : [];
  const base = roundTo(rate / (1 - marginPct / 100), to.precision + 2);

  return {
    quoteId: `q_${Math.random().toString(36).slice(2, 11)}`,
    directionId: d.id,
    amountFrom,
    amountTo,
    rate,
    breakdown: { base, marginPct, tier, corrections, rounding: "FLOOR_PROFIT" },
    limits: d.limits,
    reserve: reserveItem?.balance ?? 0,
    ttl: 60,
    createdAt: Date.now(),
  };
}

/* ---- POST /orders ---------------------------------------------------------
   Validates the quote (limits, reserve, expiry) and fixes the rate. ------- */
const orderStore = new Map<string, Order>();

function makeOrderId(): string {
  const d = new Date();
  const yy = String(d.getFullYear()).slice(2);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const n = String(Math.floor(Math.random() * 99999)).padStart(5, "0");
  return `EX-${yy}${mm}${dd}-${n}`;
}

export async function createOrder(
  input: CreateOrderInput & { quote: Quote }
): Promise<Order> {
  await delay(200, 450);
  const q = input.quote;
  if (Date.now() - q.createdAt > q.ttl * 1000)
    throw new ApiError("QUOTE_EXPIRED", "Курс устарел, обновите расчёт");
  if (q.amountFrom < q.limits.minFrom)
    throw new ApiError("AMOUNT_BELOW_MIN", "Сумма меньше минимальной");
  if (q.amountFrom > q.limits.maxFrom)
    throw new ApiError("AMOUNT_ABOVE_MAX", "Сумма больше максимальной");
  if (q.amountTo > q.reserve)
    throw new ApiError("RESERVE_INSUFFICIENT", "Недостаточно резерва направления");

  const d = directionById(q.directionId)!;
  const order: Order = {
    id: makeOrderId(),
    directionId: q.directionId,
    status: "AWAITING_PAYMENT",
    amountFrom: q.amountFrom,
    amountTo: q.amountTo,
    rateFixed: q.rate,
    expiresAt: Date.now() + d.payWindowSec * 1000,
  };
  orderStore.set(order.id, order);
  return order;
}

/* ---- GET /orders/:id ------------------------------------------------------ */
export async function getOrder(id: string): Promise<Order> {
  await delay();
  const o = orderStore.get(id);
  if (!o) throw new ApiError("NOT_FOUND", "Заявка не найдена");
  return o;
}

/* ---- GET /rates ----------------------------------------------------------- */
export async function getRates() {
  await delay();
  return directions
    .filter((d) => d.status === "ACTIVE")
    .map((d) => ({ directionId: d.id, slug: d.slug, rate: getRate(d.id) || d.rate }));
}

/* ---- GET /reserves -------------------------------------------------------- */
export async function getReserves() {
  await delay();
  return reserves;
}

/* ---- reviews / stats (home trust block) ----------------------------------- */
export async function getReviews() {
  await delay();
  return reviews;
}

export async function getStats() {
  await delay(120, 260);
  return stats;
}

export async function getAssets() {
  await delay();
  return assets;
}
