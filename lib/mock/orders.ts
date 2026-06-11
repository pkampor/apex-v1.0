/**
 * Client-side order store for the demo. The real flow is POST /orders →
 * GET /orders/:id (ТЗ §18); here we persist a created order to sessionStorage
 * so it survives reloads / deep links / offline (PWA) without a backend. When
 * the API lands this whole file is replaced by fetches against the same shapes.
 *
 * // DECISION: payin requisites + addresses below are static demo values; the
 * real ones come from our requisite pool / deposit-address service (ТЗ §17).
 */

import { directionBySlug, directionById, assetById } from "./fixtures";
import type { Asset, Direction, OrderStatus } from "./types";

export type PayinKind = "crypto" | "card" | "sbp";

export interface Payin {
  kind: PayinKind;
  /** what the client must pay, in `from` units */
  amount: number;
  asset: string; // from short
  address?: string;
  network?: string;
  confirmations?: number;
  card?: string;
  bank?: string;
  holder?: string;
  phone?: string;
}

export interface OrderDetail {
  id: string;
  directionId: string;
  directionSlug: string;
  fromId: string;
  toId: string;
  status: OrderStatus;
  amountFrom: number;
  amountTo: number;
  rateFixed: number;
  payWindowSec: number;
  createdAt: number;
  expiresAt: number;
  paidAt?: number;
  payin: Payin;
  payout: Record<string, string>;
  contact: { email?: string; tgId?: string };
}

/* ---- status presentation (ТЗ §20 state machine) ---- */
export type StatusTone = "warn" | "info" | "pos" | "neg" | "muted";

export const STATUS_META: Record<OrderStatus, { label: string; tone: StatusTone }> = {
  NEW: { label: "Создана", tone: "muted" },
  AWAITING_PAYMENT: { label: "Ожидает оплаты", tone: "warn" },
  PAYMENT_RECEIVED: { label: "Оплата получена", tone: "info" },
  AML_CHECK: { label: "Проверка AML", tone: "info" },
  PROCESSING: { label: "Выплата", tone: "info" },
  COMPLETED: { label: "Завершена", tone: "pos" },
  ON_HOLD: { label: "На паузе", tone: "warn" },
  REFUND: { label: "Возврат", tone: "warn" },
  REJECTED: { label: "Отклонена", tone: "neg" },
  EXPIRED: { label: "Время истекло", tone: "neg" },
  CANCELLED: { label: "Отменена", tone: "neg" },
};

/** Happy-path timeline shown on the order card. */
export const TIMELINE: OrderStatus[] = [
  "AWAITING_PAYMENT",
  "PAYMENT_RECEIVED",
  "AML_CHECK",
  "PROCESSING",
  "COMPLETED",
];

/* ---- static demo payin requisites by source asset ---- */
const CRYPTO_ADDR: Record<string, { address: string; network: string; confirmations: number }> = {
  USDT_TRC20: { address: "TXk7Yq9Lm2Vr8nPq4Wc3dFh6Jb1Ks5Gpz", network: "TRON · TRC20", confirmations: 1 },
  USDT_ERC20: { address: "0x9F4aE2c7B1d83A6e0C5f72B9a4D1e8C3b6F0a2D7", network: "Ethereum · ERC20", confirmations: 12 },
  USDT_TON: { address: "UQA8c2Vn4Kp7Rb9Lm3Qf6Wd1Hs5Gj0Tx8Yc2Vn4Kp7Rb", network: "TON", confirmations: 1 },
  BTC: { address: "bc1q9f4ae2c7b1d83a6e0c5f72b9a4d1e8c3b6f0a2d7xkq", network: "Bitcoin", confirmations: 2 },
  ETH: { address: "0x3B6f0A2d7C5f72B9a4D1e8C9F4aE2c7B1d83A6e0", network: "Ethereum · ERC20", confirmations: 12 },
  TON: { address: "UQB7Rb9Lm3Qf6Wd1Hs5Gj0Tx8Yc2Vn4Kp7A8c2Vn4Kp7Rb", network: "TON", confirmations: 1 },
};

function buildPayin(from: Asset, amount: number): Payin {
  if (from.type === "CRYPTO") {
    const c = CRYPTO_ADDR[from.id] ?? CRYPTO_ADDR.USDT_TRC20;
    return { kind: "crypto", amount, asset: from.short, address: c.address, network: c.network, confirmations: c.confirmations };
  }
  if (from.channel === "SBP") {
    return { kind: "sbp", amount, asset: from.symbol ?? from.short, phone: "+7 905 123-45-67", bank: "Т-Банк", holder: "Алексей В." };
  }
  // card
  const card = from.id === "TBANK_RUB" ? "2200 7001 2345 6789" : from.id === "ALFA_RUB" ? "5486 7320 1198 4456" : "2202 2050 7788 1234";
  return { kind: "card", amount, asset: from.symbol ?? from.short, card, bank: from.name, holder: "Алексей В." };
}

const KEY = (id: string) => `vektor:order:${id}`;

export interface CreateArgs {
  direction: Direction;
  amountFrom: number;
  amountTo: number;
  rateFixed: number;
  payout: Record<string, string>;
  contact: { email?: string; tgId?: string };
}

function makeOrderId(): string {
  const d = new Date();
  const yy = String(d.getFullYear()).slice(2);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const n = String(Math.floor(Math.random() * 99999)).padStart(5, "0");
  return `EX-${yy}${mm}${dd}-${n}`;
}

/** POST /orders (mock) — fixes the rate and persists the order client-side. */
export function createDemoOrder(args: CreateArgs): OrderDetail {
  const from = assetById(args.direction.fromId)!;
  const now = Date.now();
  const order: OrderDetail = {
    id: makeOrderId(),
    directionId: args.direction.id,
    directionSlug: args.direction.slug,
    fromId: args.direction.fromId,
    toId: args.direction.toId,
    status: "AWAITING_PAYMENT",
    amountFrom: args.amountFrom,
    amountTo: args.amountTo,
    rateFixed: args.rateFixed,
    payWindowSec: args.direction.payWindowSec,
    createdAt: now,
    expiresAt: now + args.direction.payWindowSec * 1000,
    payin: buildPayin(from, args.amountFrom),
    payout: args.payout,
    contact: args.contact,
  };
  if (typeof sessionStorage !== "undefined") {
    sessionStorage.setItem(KEY(order.id), JSON.stringify(order));
  }
  return order;
}

/** GET /orders/:id (mock). Falls back to a synthesised order so shared links /
 *  reloads always render something sensible. */
export function getDemoOrder(id: string): OrderDetail {
  if (typeof sessionStorage !== "undefined") {
    const raw = sessionStorage.getItem(KEY(id));
    if (raw) {
      try {
        return JSON.parse(raw) as OrderDetail;
      } catch {
        /* fall through to synth */
      }
    }
  }
  // synthesise from the anchor direction
  const d = directionBySlug("usdt-trc20-to-sber-rub") ?? directionById("d01")!;
  const from = assetById(d.fromId)!;
  const now = Date.now();
  const amountFrom = 1000;
  return {
    id,
    directionId: d.id,
    directionSlug: d.slug,
    fromId: d.fromId,
    toId: d.toId,
    status: "AWAITING_PAYMENT",
    amountFrom,
    amountTo: Math.round((amountFrom * d.rate - d.networkFee) * 100) / 100,
    rateFixed: d.rate,
    payWindowSec: d.payWindowSec,
    createdAt: now,
    expiresAt: now + d.payWindowSec * 1000,
    payin: buildPayin(from, amountFrom),
    payout: {},
    contact: {},
  };
}

export function persistOrder(order: OrderDetail) {
  if (typeof sessionStorage !== "undefined") {
    sessionStorage.setItem(KEY(order.id), JSON.stringify(order));
  }
}
