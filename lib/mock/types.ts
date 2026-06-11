/**
 * Domain types for the mock layer. Field names mirror ТЗ Прил. А §17 (Prisma
 * model) and §18 (REST contracts) so that swapping the mock for the real REST
 * is a drop-in. Leaf-level shapes the docs leave open are decided here in the
 * spirit of the spec and marked with // DECISION.
 */

export type CurrencyType = "CRYPTO" | "FIAT";
export type Channel = "CRYPTO" | "CARD" | "SBP" | "BANK_ACCOUNT" | "CASH";
export type DirStatus = "ACTIVE" | "PAUSED" | "HIDDEN" | "DISABLED";

/** Selector groupings used by the bottom-sheet (ТЗ §21.2 bot flow, reused on web). */
export type AssetGroup = "crypto" | "card" | "sbp" | "cash";

export const ORDER_STATUSES = [
  "NEW",
  "AWAITING_PAYMENT",
  "PAYMENT_RECEIVED",
  "AML_CHECK",
  "PROCESSING",
  "COMPLETED",
  "ON_HOLD",
  "REFUND",
  "REJECTED",
  "EXPIRED",
  "CANCELLED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Documented error codes (ТЗ §18.5) — surfaced as human text in the UI. */
export type QuoteErrorCode =
  | "DIRECTION_PAUSED"
  | "AMOUNT_BELOW_MIN"
  | "AMOUNT_ABOVE_MAX"
  | "RESERVE_INSUFFICIENT"
  | "QUOTE_EXPIRED";

/**
 * A selectable side of an exchange = PaymentMethod (currency + channel + network).
 * `id` is the method code, e.g. "USDT_TRC20" / "SBER_RUB" (ТЗ §17 examples).
 */
export interface Asset {
  id: string;
  code: string; // currency code: "USDT", "RUB", "BTC"
  name: string; // display name: "Tether", "Сбербанк"
  short: string; // chip label: "USDT", "Сбер"
  network?: string; // "TRC20" | "ERC20" | "TON" ...
  channel: Channel;
  group: AssetGroup;
  type: CurrencyType;
  precision: number;
  symbol?: string; // "₽", "$"
  /** icon key resolved by components/ui/AssetGlyph */
  icon: string;
  /** brand tint for the glyph chip (kept out of tokens — per-asset, not theme) */
  tint: string;
}

export interface DirectionLimits {
  minFrom: number;
  maxFrom: number;
  maxPerOrder: number;
}

export interface Direction {
  id: string;
  slug: string; // "usdt-trc20-to-sber-rub"
  fromId: string;
  toId: string;
  status: DirStatus;
  /** showcase rate: units of `to` per 1 unit of `from` */
  rate: number;
  limits: DirectionLimits;
  /** network fee charged on the payout side, in `to` units (0 for fiat) */
  networkFee: number;
  payWindowSec: number;
  popular: boolean;
  /** marketing badge, BestChange-style */
  badge?: "profitable" | "fast" | "new";
}

export interface ReserveItem {
  methodId: string;
  code: string;
  name: string;
  group: AssetGroup;
  symbol?: string;
  /** balance with §17 displayCap already applied */
  balance: number;
}

export interface QuoteBreakdown {
  base: number;
  marginPct: number;
  tier?: number;
  corrections: { type: "TIME" | "RESERVE" | "LOYALTY" | "MANUAL" | "BC_POSITION"; pct: number }[];
  rounding: string;
}

export interface Quote {
  quoteId: string;
  directionId: string;
  amountFrom: number;
  amountTo: number;
  rate: number;
  breakdown: QuoteBreakdown;
  limits: DirectionLimits;
  /** reserve available on the payout side, in `to` units */
  reserve: number;
  ttl: number; // seconds the quote is valid (docs: 60)
  createdAt: number; // epoch ms (client clock) for countdown
}

export interface Review {
  id: string;
  source: "INTERNAL" | "BESTCHANGE"; // → badge "Сайт" / "BestChange"
  author: string;
  rating: number; // 1..5
  text: string;
  date: string; // ISO
  directionLabel?: string;
  reply?: string; // service public reply (ТЗ §32.1)
}

export interface ServiceStats {
  online: boolean;
  ordersTotal: number;
  ordersToday: number;
  avgProcessingMin: number;
  volume30dRub?: number; // optional metric (may be hidden, ТЗ §32.2)
  workingSince: string; // ISO date — "работаем с …"
  /** anchor SLA surfaced as trust metric (ТЗ §26): payout ≤ N min in hours */
  payoutSlaMin: number;
}

/** REST envelope (ТЗ §18). Mock api throws ApiError instead of returning ok:false. */
export class ApiError extends Error {
  constructor(public code: QuoteErrorCode | "NOT_FOUND", message: string) {
    super(message);
    this.name = "ApiError";
  }
}

export interface CreateOrderInput {
  quoteId: string;
  payout: Record<string, string>;
  contact: { email?: string; tgId?: string };
}

export interface Order {
  id: string; // EX-YYMMDD-XXXXX
  directionId: string;
  status: OrderStatus;
  amountFrom: number;
  amountTo: number;
  rateFixed: number;
  expiresAt: number; // epoch ms
}
