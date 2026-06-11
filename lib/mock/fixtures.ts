import type { Asset, Direction, Review, ReserveItem, ServiceStats } from "./types";

/* =============================================================================
   Mock fixtures. Built once, lives until the real backend lands. Values are
   plausible for the USDT↔RUB anchor market (ТЗ §37). Rates here are the
   *showcase base*; lib/mock/ticker.ts random-walks them live on the client.
   ========================================================================== */

/** Selectable sides (PaymentMethods). id = method code per ТЗ §17. */
export const assets: Asset[] = [
  // ---- Crypto ----
  { id: "USDT_TRC20", code: "USDT", name: "Tether", short: "USDT", network: "TRC20", channel: "CRYPTO", group: "crypto", type: "CRYPTO", precision: 2, icon: "usdt", tint: "#26a17b" },
  { id: "USDT_ERC20", code: "USDT", name: "Tether", short: "USDT", network: "ERC20", channel: "CRYPTO", group: "crypto", type: "CRYPTO", precision: 2, icon: "usdt", tint: "#26a17b" },
  { id: "USDT_TON", code: "USDT", name: "Tether", short: "USDT", network: "TON", channel: "CRYPTO", group: "crypto", type: "CRYPTO", precision: 2, icon: "usdt", tint: "#26a17b" },
  { id: "BTC", code: "BTC", name: "Bitcoin", short: "BTC", network: "Bitcoin", channel: "CRYPTO", group: "crypto", type: "CRYPTO", precision: 6, icon: "btc", tint: "#f7931a" },
  { id: "ETH", code: "ETH", name: "Ethereum", short: "ETH", network: "ERC20", channel: "CRYPTO", group: "crypto", type: "CRYPTO", precision: 5, icon: "eth", tint: "#8a92b2" },
  { id: "TON", code: "TON", name: "Toncoin", short: "TON", network: "TON", channel: "CRYPTO", group: "crypto", type: "CRYPTO", precision: 3, icon: "ton", tint: "#0098ea" },

  // ---- Cards (RUB) ----
  { id: "SBER_RUB", code: "RUB", name: "Сбербанк", short: "Сбер", channel: "CARD", group: "card", type: "FIAT", precision: 0, symbol: "₽", icon: "sber", tint: "#21a038" },
  { id: "TBANK_RUB", code: "RUB", name: "Т-Банк", short: "Т-Банк", channel: "CARD", group: "card", type: "FIAT", precision: 0, symbol: "₽", icon: "tbank", tint: "#ffdd2d" },
  { id: "ALFA_RUB", code: "RUB", name: "Альфа-Банк", short: "Альфа", channel: "CARD", group: "card", type: "FIAT", precision: 0, symbol: "₽", icon: "alfa", tint: "#ef3124" },

  // ---- СБП ----
  { id: "SBP_RUB", code: "RUB", name: "СБП", short: "СБП", channel: "SBP", group: "sbp", type: "FIAT", precision: 0, symbol: "₽", icon: "sbp", tint: "#5b2d8e" },

  // ---- Cash ----
  { id: "CASH_MSK_RUB", code: "RUB", name: "Наличные Москва", short: "Нал. МСК", channel: "CASH", group: "cash", type: "FIAT", precision: 0, symbol: "₽", icon: "cash", tint: "#2fe0a8" },
];

export const assetById = (id: string): Asset | undefined =>
  assets.find((a) => a.id === id);

/** 15 directions. `rate` = units of `to` per 1 unit of `from`. */
export const directions: Direction[] = [
  { id: "d01", slug: "usdt-trc20-to-sber-rub", fromId: "USDT_TRC20", toId: "SBER_RUB", status: "ACTIVE", rate: 79.25, limits: { minFrom: 50, maxFrom: 15000, maxPerOrder: 15000 }, networkFee: 0, payWindowSec: 1200, popular: true, badge: "profitable" },
  { id: "d02", slug: "usdt-trc20-to-sbp-rub", fromId: "USDT_TRC20", toId: "SBP_RUB", status: "ACTIVE", rate: 79.1, limits: { minFrom: 50, maxFrom: 12000, maxPerOrder: 12000 }, networkFee: 0, payWindowSec: 1200, popular: true, badge: "fast" },
  { id: "d03", slug: "usdt-trc20-to-tbank-rub", fromId: "USDT_TRC20", toId: "TBANK_RUB", status: "ACTIVE", rate: 78.95, limits: { minFrom: 50, maxFrom: 12000, maxPerOrder: 12000 }, networkFee: 0, payWindowSec: 1200, popular: true },
  { id: "d04", slug: "usdt-erc20-to-alfa-rub", fromId: "USDT_ERC20", toId: "ALFA_RUB", status: "ACTIVE", rate: 78.8, limits: { minFrom: 100, maxFrom: 12000, maxPerOrder: 12000 }, networkFee: 0, payWindowSec: 1500, popular: false },
  { id: "d05", slug: "usdt-ton-to-sbp-rub", fromId: "USDT_TON", toId: "SBP_RUB", status: "ACTIVE", rate: 78.7, limits: { minFrom: 50, maxFrom: 10000, maxPerOrder: 10000 }, networkFee: 0, payWindowSec: 1200, popular: false, badge: "new" },

  { id: "d06", slug: "sber-rub-to-usdt-trc20", fromId: "SBER_RUB", toId: "USDT_TRC20", status: "ACTIVE", rate: 0.01242, limits: { minFrom: 5000, maxFrom: 1200000, maxPerOrder: 1200000 }, networkFee: 1, payWindowSec: 1200, popular: true, badge: "profitable" },
  { id: "d07", slug: "sbp-rub-to-usdt-trc20", fromId: "SBP_RUB", toId: "USDT_TRC20", status: "ACTIVE", rate: 0.0124, limits: { minFrom: 5000, maxFrom: 900000, maxPerOrder: 900000 }, networkFee: 1, payWindowSec: 1200, popular: true },
  { id: "d08", slug: "alfa-rub-to-usdt-trc20", fromId: "ALFA_RUB", toId: "USDT_TRC20", status: "ACTIVE", rate: 0.01238, limits: { minFrom: 5000, maxFrom: 900000, maxPerOrder: 900000 }, networkFee: 1, payWindowSec: 1200, popular: false },

  { id: "d09", slug: "btc-to-usdt-trc20", fromId: "BTC", toId: "USDT_TRC20", status: "ACTIVE", rate: 96420.5, limits: { minFrom: 0.001, maxFrom: 2, maxPerOrder: 2 }, networkFee: 1, payWindowSec: 1800, popular: true },
  { id: "d10", slug: "usdt-trc20-to-btc", fromId: "USDT_TRC20", toId: "BTC", status: "ACTIVE", rate: 0.00001016, limits: { minFrom: 100, maxFrom: 150000, maxPerOrder: 150000 }, networkFee: 0.00004, payWindowSec: 1800, popular: false },
  { id: "d11", slug: "eth-to-usdt-trc20", fromId: "ETH", toId: "USDT_TRC20", status: "ACTIVE", rate: 3598.4, limits: { minFrom: 0.02, maxFrom: 40, maxPerOrder: 40 }, networkFee: 1, payWindowSec: 1800, popular: false },
  { id: "d12", slug: "eth-to-sber-rub", fromId: "ETH", toId: "SBER_RUB", status: "ACTIVE", rate: 284600, limits: { minFrom: 0.02, maxFrom: 25, maxPerOrder: 25 }, networkFee: 0, payWindowSec: 1800, popular: false },
  { id: "d13", slug: "ton-to-sbp-rub", fromId: "TON", toId: "SBP_RUB", status: "ACTIVE", rate: 410.2, limits: { minFrom: 20, maxFrom: 40000, maxPerOrder: 40000 }, networkFee: 0, payWindowSec: 1200, popular: false, badge: "new" },
  { id: "d14", slug: "btc-to-sber-rub", fromId: "BTC", toId: "SBER_RUB", status: "ACTIVE", rate: 7585000, limits: { minFrom: 0.001, maxFrom: 1.5, maxPerOrder: 1.5 }, networkFee: 0, payWindowSec: 1800, popular: false, badge: "profitable" },
  { id: "d15", slug: "usdt-trc20-to-cash-msk-rub", fromId: "USDT_TRC20", toId: "CASH_MSK_RUB", status: "ACTIVE", rate: 79.4, limits: { minFrom: 500, maxFrom: 50000, maxPerOrder: 50000 }, networkFee: 0, payWindowSec: 3600, popular: false, badge: "fast" },
];

export const directionBySlug = (slug: string): Direction | undefined =>
  directions.find((d) => d.slug === slug);

export const directionById = (id: string): Direction | undefined =>
  directions.find((d) => d.id === id);

/** Public reserves per payout method (displayCap already applied). */
export const reserves: ReserveItem[] = [
  { methodId: "SBER_RUB", code: "RUB", name: "Сбербанк", group: "card", symbol: "₽", balance: 18_500_000 },
  { methodId: "TBANK_RUB", code: "RUB", name: "Т-Банк", group: "card", symbol: "₽", balance: 9_200_000 },
  { methodId: "ALFA_RUB", code: "RUB", name: "Альфа-Банк", group: "card", symbol: "₽", balance: 7_400_000 },
  { methodId: "SBP_RUB", code: "RUB", name: "СБП", group: "sbp", symbol: "₽", balance: 14_300_000 },
  { methodId: "CASH_MSK_RUB", code: "RUB", name: "Наличные МСК", group: "cash", symbol: "₽", balance: 6_000_000 },
  { methodId: "USDT_TRC20", code: "USDT", name: "USDT TRC20", group: "crypto", balance: 1_250_000 },
  { methodId: "BTC", code: "BTC", name: "Bitcoin", group: "crypto", balance: 12.48 },
  { methodId: "ETH", code: "ETH", name: "Ethereum", group: "crypto", balance: 184.6 },
  { methodId: "TON", code: "TON", name: "Toncoin", group: "crypto", balance: 96_200 },
];

export const reserveByMethod = (methodId: string): ReserveItem | undefined =>
  reserves.find((r) => r.methodId === methodId);

/** Reviews — unified feed with source badge "BestChange" / "Сайт" (ТЗ §32.1). */
export const reviews: Review[] = [
  { id: "r1", source: "BESTCHANGE", author: "Дмитрий К.", rating: 5, text: "Меняю USDT на Сбер регулярно. Курс держат, выплата пришла за 8 минут. Лучший по скорости из тех, что пробовал.", date: "2026-06-09", directionLabel: "USDT TRC20 → Сбер" },
  { id: "r2", source: "INTERNAL", author: "Anna_M", rating: 5, text: "Первый раз меняла крупную сумму, переживала. Оператор в чате всё подсказал, резерв был на месте. Спасибо.", date: "2026-06-09", directionLabel: "СБП → USDT TRC20", reply: "Спасибо за доверие! Рады, что всё прошло гладко." },
  { id: "r3", source: "BESTCHANGE", author: "Сергей В.", rating: 5, text: "Курс лучше многих в списке BestChange, без скрытых комиссий. Всё прозрачно, как написано — так и вышло.", date: "2026-06-08", directionLabel: "USDT TRC20 → СБП" },
  { id: "r4", source: "BESTCHANGE", author: "Игорь П.", rating: 4, text: "Всё ок, но ночью ждал подтверждения чуть дольше обычного. Днём работают быстро.", date: "2026-06-08", directionLabel: "BTC → USDT TRC20" },
  { id: "r5", source: "INTERNAL", author: "kotov.eth", rating: 5, text: "ETH вывел на карту без вопросов. Адрес и сумма совпали до копейки, фиксация курса честная.", date: "2026-06-07", directionLabel: "ETH → Сбер" },
  { id: "r6", source: "BESTCHANGE", author: "Марина Л.", rating: 5, text: "Пользуюсь второй месяц. Стабильно, поддержка отвечает быстро, резервы всегда в наличии.", date: "2026-06-07", directionLabel: "USDT TRC20 → Т-Банк" },
  { id: "r7", source: "INTERNAL", author: "trader_99", rating: 5, text: "Понравился калькулятор — видно лимиты и резерв сразу. Обмен TON на СБП занял минут пять.", date: "2026-06-06", directionLabel: "TON → СБП" },
  { id: "r8", source: "BESTCHANGE", author: "Алексей Ф.", rating: 5, text: "Менял наличные в Москве, всё чётко по записи. Сумма совпала, без торга на месте. Рекомендую.", date: "2026-06-05", directionLabel: "USDT TRC20 → Наличные МСК" },
  { id: "r9", source: "BESTCHANGE", author: "Вероника", rating: 4, text: "Хороший сервис, единственное — хотелось бы больше банков для вывода. По скорости претензий нет.", date: "2026-06-05", directionLabel: "USDT ERC20 → Альфа" },
];

/** Public service statistics (ТЗ §32.2). Each metric may be hidden by admin. */
export const stats: ServiceStats = {
  online: true,
  ordersTotal: 184_920,
  ordersToday: 412,
  avgProcessingMin: 11,
  volume30dRub: 1_280_000_000,
  workingSince: "2021-03-01",
  payoutSlaMin: 15,
};
