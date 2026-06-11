"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Icon, type IconName } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

/**
 * Native-style bottom tab bar (mobile only). Centre "Создать" is the larger
 * primary CTA. Respects safe-area-inset-bottom; targets ≥ 44px (Промт №1).
 */
const TABS: { href: string; label: string; icon: IconName; center?: boolean }[] = [
  { href: "/", label: "Обмен", icon: "exchange" },
  { href: "/account/orders", label: "Заявки", icon: "orders" },
  { href: "/order/new", label: "Создать", icon: "swap", center: true },
  { href: "/rates", label: "Курсы", icon: "rates" },
  { href: "/account", label: "Профиль", icon: "profile" },
];

export function MobileTabBar() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-[var(--z-tabbar)] border-t bg-[color:var(--bg-base)]/92 backdrop-blur-xl md:hidden"
      style={{ paddingBottom: "var(--safe-bottom)" }}
    >
      <ul className="mx-auto flex max-w-md items-stretch justify-around px-2" style={{ height: "var(--tabbar-h)" }}>
        {TABS.map((tab) => {
          const isActive =
            tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);

          if (tab.center) {
            return (
              <li key={tab.href} className="flex items-center">
                <Link
                  href={tab.href}
                  aria-label={tab.label}
                  className="grid h-14 w-14 -translate-y-3 place-items-center rounded-pill bg-accent text-[color:var(--accent-ink)] shadow-[0_10px_30px_-6px_var(--accent-glow)] active:scale-95"
                >
                  <Icon name={tab.icon} size={24} />
                </Link>
              </li>
            );
          }

          return (
            <li key={tab.href} className="flex flex-1">
              <Link
                href={tab.href}
                className="relative flex min-h-[44px] flex-1 flex-col items-center justify-center gap-1 pt-1 text-text-muted"
              >
                {isActive && (
                  <motion.span
                    layoutId="tab-active"
                    className="absolute top-0 h-0.5 w-8 rounded-pill bg-accent"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <Icon
                  name={tab.icon}
                  size={22}
                  className={cn("transition-colors", isActive && "text-accent")}
                />
                <span className={cn("text-[10px] leading-none transition-colors", isActive && "text-text")}>
                  {tab.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
