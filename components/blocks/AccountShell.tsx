"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Badge } from "@/components/ui/Badge";
import { accountUser, loyaltyTiers } from "@/lib/mock/account";
import { cn } from "@/lib/utils";

const NAV: { href: string; label: string; icon: IconName }[] = [
  { href: "/account", label: "Обзор", icon: "profile" },
  { href: "/account/orders", label: "Заявки", icon: "orders" },
  { href: "/account/referrals", label: "Партнёрам", icon: "bolt" },
  { href: "/account/settings", label: "Настройки", icon: "lock" },
];

export function AccountShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const tier = loyaltyTiers.find((t) => t.tier === accountUser.loyaltyTier);

  return (
    <div className="container-rail py-8">
      {/* user header */}
      <div className="flex flex-wrap items-center gap-4 border-b pb-6">
        <span className="grid h-14 w-14 place-items-center rounded-pill bg-surface-2 text-xl font-semibold text-accent ring-1 ring-[color:var(--line-accent)]">
          {accountUser.name.slice(0, 1)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold">{accountUser.name}</h1>
            {tier && <Badge variant="accent">{tier.name}</Badge>}
            <Badge variant={accountUser.kycLevel >= 1 ? "pos" : "neutral"}>
              KYC L{accountUser.kycLevel}
            </Badge>
          </div>
          <p className="num mt-0.5 truncate text-sm text-text-muted">{accountUser.email}</p>
        </div>
        <button className="hidden items-center gap-2 rounded-md border px-3 py-2 text-sm text-text-dim hover:text-text sm:inline-flex">
          Выйти
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[220px_1fr]">
        {/* nav */}
        <nav className="no-scrollbar -mx-1 flex min-w-0 gap-1 overflow-x-auto px-1 lg:sticky lg:top-24 lg:mx-0 lg:flex-col lg:self-start lg:px-0">
          {NAV.map((item) => {
            const active = item.href === "/account" ? pathname === "/account" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2.5 text-sm transition-colors lg:w-full",
                  active ? "bg-[var(--accent-soft)] text-accent" : "text-text-dim hover:bg-surface-2 hover:text-text"
                )}
              >
                <Icon name={item.icon} size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
