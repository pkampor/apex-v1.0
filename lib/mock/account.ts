/**
 * Mock account data for the personal cabinet (ТЗ §18.2 /me/*). A single
 * "logged-in" demo user — no real auth this iteration. Shapes mirror the User
 * entity (§17): kycLevel 0→L2, loyaltyTier, refCode, referrals, rate alerts.
 */

import type { OrderStatus } from "./types";

export interface AccountUser {
  name: string;
  email: string;
  tgId?: string;
  kycLevel: 0 | 1 | 2;
  loyaltyTier: number;
  refCode: string;
  memberSince: string; // ISO
  twoFactor: boolean;
  telegramLinked: boolean;
  ordersTotal: number;
  volumeRub: number;
  inWork: number;
  cashbackRub: number;
}

export interface AccountOrder {
  id: string;
  slug: string;
  fromId: string;
  toId: string;
  amountFrom: number;
  amountTo: number;
  status: OrderStatus;
  date: string; // ISO
}

export interface Referral {
  name: string;
  date: string;
  volumeRub: number;
  earnRub: number;
}

export interface LoyaltyTier {
  tier: number;
  name: string;
  fromVolume: number;
  perk: string;
}

export interface KycLevelInfo {
  level: 0 | 1 | 2;
  name: string;
  desc: string;
}

export interface RateAlert {
  id: string;
  slug: string;
  direction: "above" | "below";
  target: number;
}

export const accountUser: AccountUser = {
  name: "Алексей",
  email: "alexey@example.com",
  tgId: "@alexey",
  kycLevel: 1,
  loyaltyTier: 2,
  refCode: "AX7K2",
  memberSince: "2024-08-12",
  twoFactor: false,
  telegramLinked: true,
  ordersTotal: 47,
  volumeRub: 3_820_000,
  inWork: 1,
  cashbackRub: 12_450,
};

export const accountOrders: AccountOrder[] = [
  { id: "EX-260611-04217", slug: "usdt-trc20-to-sber-rub", fromId: "USDT_TRC20", toId: "SBER_RUB", amountFrom: 1000, amountTo: 79_250, status: "AWAITING_PAYMENT", date: "2026-06-11" },
  { id: "EX-260610-03988", slug: "btc-to-usdt-trc20", fromId: "BTC", toId: "USDT_TRC20", amountFrom: 0.05, amountTo: 4815, status: "PROCESSING", date: "2026-06-10" },
  { id: "EX-260608-03641", slug: "sber-rub-to-usdt-trc20", fromId: "SBER_RUB", toId: "USDT_TRC20", amountFrom: 200_000, amountTo: 2480, status: "COMPLETED", date: "2026-06-08" },
  { id: "EX-260603-02790", slug: "usdt-trc20-to-sbp-rub", fromId: "USDT_TRC20", toId: "SBP_RUB", amountFrom: 2500, amountTo: 197_750, status: "COMPLETED", date: "2026-06-03" },
  { id: "EX-260529-02013", slug: "eth-to-sber-rub", fromId: "ETH", toId: "SBER_RUB", amountFrom: 1.2, amountTo: 341_520, status: "COMPLETED", date: "2026-05-29" },
  { id: "EX-260522-01455", slug: "ton-to-sbp-rub", fromId: "TON", toId: "SBP_RUB", amountFrom: 800, amountTo: 328_160, status: "COMPLETED", date: "2026-05-22" },
  { id: "EX-260514-00872", slug: "usdt-trc20-to-tbank-rub", fromId: "USDT_TRC20", toId: "TBANK_RUB", amountFrom: 1500, amountTo: 118_425, status: "REFUND", date: "2026-05-14" },
];

export const referrals: Referral[] = [
  { name: "Дмитрий К.", date: "2026-06-09", volumeRub: 420_000, earnRub: 1_680 },
  { name: "Марина Л.", date: "2026-06-04", volumeRub: 180_000, earnRub: 720 },
  { name: "Сергей В.", date: "2026-05-28", volumeRub: 95_000, earnRub: 380 },
  { name: "Anna_M", date: "2026-05-21", volumeRub: 310_000, earnRub: 1_240 },
  { name: "kotov.eth", date: "2026-05-12", volumeRub: 64_000, earnRub: 256 },
];

export const referralStats = { invited: 14, active: 6, earnedRub: 12_450 };

export const loyaltyTiers: LoyaltyTier[] = [
  { tier: 0, name: "База", fromVolume: 0, perk: "Базовый курс" },
  { tier: 1, name: "Серебро", fromVolume: 500_000, perk: "−0,2% к курсу" },
  { tier: 2, name: "Золото", fromVolume: 2_000_000, perk: "−0,4% к курсу" },
  { tier: 3, name: "Платина", fromVolume: 5_000_000, perk: "−0,6% + приоритет" },
];

export const kycLevels: KycLevelInfo[] = [
  { level: 0, name: "Базовый", desc: "Email — обмены в пределах базового лимита" },
  { level: 1, name: "Документы", desc: "Паспорт и селфи — повышенные лимиты" },
  { level: 2, name: "Расширенный", desc: "Адрес и источник средств — крупные суммы" },
];

export const initialAlerts: RateAlert[] = [
  { id: "a1", slug: "usdt-trc20-to-sber-rub", direction: "above", target: 80 },
  { id: "a2", slug: "btc-to-usdt-trc20", direction: "below", target: 95_000 },
];
