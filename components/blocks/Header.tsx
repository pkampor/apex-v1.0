"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { Icon } from "@/components/ui/Icon";
import { StatusDot } from "@/components/ui/StatusDot";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { brand } from "@/lib/brand/brand.config";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/rates", label: "Курсы" },
  { href: "/reserves", label: "Резервы" },
  { href: "/reviews", label: "Отзывы" },
  { href: "/rules", label: "Правила" },
  { href: "/contacts", label: "Контакты" },
];

/** Desktop header; compresses on scroll. Tab-bar takes over on mobile. */
export function Header() {
  const [compact, setCompact] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-[var(--z-header)] border-b transition-all duration-[var(--dur)]",
        compact
          ? "border-[color:var(--line)] bg-[color:var(--bg-base)]/85 backdrop-blur-xl"
          : "border-transparent bg-transparent"
      )}
    >
      <div
        className="container-rail flex items-center justify-between"
        style={{ height: compact ? "var(--header-h-compact)" : "var(--header-h)" }}
      >
        <Logo />

        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-sm px-3 py-2 text-sm transition-colors",
                  isActive ? "text-accent" : "text-text-dim hover:text-text"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-pill border bg-surface/60 px-2.5 py-1 text-xs text-text-dim lg:inline-flex">
            <StatusDot tone="pos" /> онлайн
          </span>
          <ThemeToggle />
          <a
            href={`https://t.me/${brand.contacts.telegramBot.replace("@", "")}`}
            target="_blank"
            rel="noreferrer"
            aria-label="Telegram-бот"
            className="hidden h-10 w-10 place-items-center rounded-md text-text-dim hover:bg-surface-2 hover:text-text md:grid"
          >
            <Icon name="telegram" size={20} />
          </a>
          <Link
            href="/account"
            aria-label="Личный кабинет"
            className={cn(
              "hidden h-10 w-10 place-items-center rounded-md border transition-colors md:grid",
              pathname.startsWith("/account")
                ? "border-accent text-accent"
                : "border-[color:var(--line)] text-text-dim hover:border-strong hover:text-text"
            )}
          >
            <Icon name="profile" size={20} />
          </Link>
          <Link
            href="/order/new"
            className="hidden h-10 items-center gap-2 rounded-md bg-accent px-4 text-sm font-semibold text-[color:var(--accent-ink)] transition-colors hover:bg-accent-bright md:inline-flex"
          >
            Создать обмен
          </Link>
        </div>
      </div>
    </header>
  );
}
