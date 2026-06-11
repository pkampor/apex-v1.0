import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { Icon } from "@/components/ui/Icon";
import { Badge } from "@/components/ui/Badge";
import { brand } from "@/lib/brand/brand.config";

const COLS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Сервис",
    links: [
      { href: "/rates", label: "Курсы" },
      { href: "/reserves", label: "Резервы" },
      { href: "/reviews", label: "Отзывы" },
    ],
  },
  {
    title: "Правовое",
    links: [
      { href: "/rules", label: "Правила сервиса" },
      { href: "/aml-kyc", label: "AML / KYC" },
      { href: "/contacts", label: "Контакты" },
    ],
  },
  {
    title: "Кабинет",
    links: [
      { href: "/account/orders", label: "Мои заявки" },
      { href: "/account/referrals", label: "Партнёрам" },
      { href: "/account/settings", label: "Настройки" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative mt-20 border-t pb-28 pt-14 md:pb-14">
      <div className="container-rail">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-text-muted">
              {brand.footer.legalNote}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {brand.badges.map((b) => (
                <Badge key={b.id} variant="outline">
                  {b.label}
                </Badge>
              ))}
            </div>
          </div>

          {COLS.map((col) => (
            <div key={col.title}>
              <h4 className="mb-3 text-xs font-medium uppercase tracking-wider text-text-muted">
                {col.title}
              </h4>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-sm text-text-dim transition-colors hover:text-accent"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t pt-6 text-sm text-text-muted md:flex-row md:items-center">
          <span className="num">
            © 2026 {brand.footer.legalName} · {brand.domain}
          </span>
          <div className="flex items-center gap-4">
            <a
              href={`https://t.me/${brand.contacts.telegramChannel.replace("@", "")}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-text-dim transition-colors hover:text-accent"
            >
              <Icon name="telegram" size={18} />
              Канал курсов
            </a>
            <a
              href={`mailto:${brand.contacts.supportEmail}`}
              className="text-text-dim transition-colors hover:text-accent"
            >
              {brand.contacts.supportEmail}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
