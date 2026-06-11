/**
 * Brand configuration — the ONE file to change to re-skin the product.
 *
 * Mirrors the future server-driven BrandConfig (ТЗ Прил. Б §31): name, logos,
 * colours (CSS vars in styles/tokens.css), domains, contacts, socials, footer
 * texts, bot handle. The app reads this object, never string-literal brand
 * facts. When the backend lands, this is replaced by a fetched payload of the
 * same shape.
 *
 * DECISION: brand/domain not finalised in the docs (Прил. В §38) — using the
 * working name "VEKTOR" as instructed in Промт №1.
 */

export interface BrandConfig {
  name: string;
  /** Short mark used in the logo lockup. */
  monogram: string;
  tagline: string;
  /** Primary domain, shown in footer / share. */
  domain: string;
  contacts: {
    telegramBot: string;
    telegramChannel: string;
    supportEmail: string;
  };
  socials: { label: string; href: string }[];
  /** Anchor (hero/default) direction slug — USDT TRC20 → Sber RUB (ТЗ §37). */
  anchorDirectionSlug: string;
  footer: {
    legalName: string;
    legalNote: string;
  };
  /** Trust badges shown in footer / reviews (placeholder art). */
  badges: { id: string; label: string }[];
}

export const brand: BrandConfig = {
  name: "VEKTOR",
  monogram: "V",
  tagline: "Точный инструмент для обмена",
  domain: "vektor.exchange",
  contacts: {
    telegramBot: "@vektor_exchange_bot",
    telegramChannel: "@vektor_rates",
    supportEmail: "support@vektor.exchange",
  },
  socials: [
    { label: "Telegram", href: "https://t.me/vektor_exchange_bot" },
    { label: "Канал курсов", href: "https://t.me/vektor_rates" },
  ],
  anchorDirectionSlug: "usdt-trc20-to-sber-rub",
  footer: {
    legalName: "VEKTOR Exchange",
    legalNote:
      "Сервис обмена цифровых активов. Операции выполняются согласно правилам сервиса и политике AML/KYC.",
  },
  badges: [
    { id: "bestchange", label: "BestChange" },
    { id: "guarantee", label: "Гарант-сервис" },
  ],
};
