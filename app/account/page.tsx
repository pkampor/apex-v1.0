import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { StatusDot } from "@/components/ui/StatusDot";
import { CopyButton } from "@/components/ui/CopyButton";
import { AccountOrderRow } from "@/components/blocks/AccountOrderRow";
import { accountUser, accountOrders, referralStats, kycLevels } from "@/lib/mock/account";
import { formatCount, formatCompactRub } from "@/lib/format";
import { brand } from "@/lib/brand/brand.config";

export default function AccountDashboard() {
  const recent = accountOrders.slice(0, 4);
  const refLink = `${brand.domain}/r/${accountUser.refCode}`;
  const nextKyc = kycLevels.find((l) => l.level > accountUser.kycLevel);

  const tiles = [
    { label: "Всего обменов", value: formatCount(accountUser.ordersTotal) },
    { label: "Объём", value: formatCompactRub(accountUser.volumeRub) },
    { label: "В работе", value: formatCount(accountUser.inWork) },
    { label: "Кешбэк", value: `${formatCount(accountUser.cashbackRub)} ₽` },
  ];

  return (
    <div className="space-y-6">
      {/* stat tiles */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="panel p-4">
            <div className="text-xs text-text-muted">{t.label}</div>
            <div className="num mt-1.5 text-xl font-semibold tracking-tight">{t.value}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* KYC */}
        <section className="panel p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Верификация</h2>
            <span className="text-xs text-text-muted">Уровень {accountUser.kycLevel}</span>
          </div>
          <ol className="mt-4 space-y-2.5">
            {kycLevels.map((l) => {
              const done = l.level <= accountUser.kycLevel;
              return (
                <li key={l.level} className="flex items-start gap-3">
                  <span
                    className={
                      "mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-pill border text-xs " +
                      (done
                        ? "border-pos bg-[var(--pos-soft)] text-pos"
                        : "border-[color:var(--line)] text-text-muted")
                    }
                  >
                    {done ? <Icon name="check" size={13} /> : l.level}
                  </span>
                  <div>
                    <div className="text-sm text-text">L{l.level} · {l.name}</div>
                    <div className="text-xs text-text-muted">{l.desc}</div>
                  </div>
                </li>
              );
            })}
          </ol>
          {nextKyc && (
            <Link
              href="/account/settings"
              className="mt-4 inline-flex items-center gap-1.5 text-sm text-accent hover:text-accent-bright"
            >
              Пройти L{nextKyc.level} <Icon name="arrow-right" size={15} />
            </Link>
          )}
        </section>

        {/* referral teaser */}
        <section className="panel p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Реферальная программа</h2>
            <Link href="/account/referrals" className="text-sm text-text-dim hover:text-accent">
              Подробнее
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Mini label="Приглашено" value={formatCount(referralStats.invited)} />
            <Mini label="Заработано" value={`${formatCount(referralStats.earnedRub)} ₽`} />
          </div>
          <div className="mt-4 flex items-center justify-between gap-2 rounded-md border bg-surface-2 px-3 py-2">
            <span className="num min-w-0 flex-1 truncate text-sm">{refLink}</span>
            <CopyButton value={refLink} label="ссылку" className="shrink-0" />
          </div>
        </section>
      </div>

      {/* telegram */}
      <section className="panel flex items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-md bg-surface-2 text-accent">
            <Icon name="telegram" size={20} />
          </span>
          <div>
            <div className="font-medium">Telegram</div>
            <p className="text-sm text-text-muted">
              {accountUser.telegramLinked
                ? `Привязан · ${accountUser.tgId}`
                : "Получайте статусы заявок и уведомления о курсе"}
            </p>
          </div>
        </div>
        {accountUser.telegramLinked ? (
          <span className="inline-flex items-center gap-1.5 text-sm text-pos">
            <StatusDot tone="pos" /> Активен
          </span>
        ) : (
          <Link href="/account/settings" className="text-sm text-accent hover:text-accent-bright">
            Привязать
          </Link>
        )}
      </section>

      {/* recent orders */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Последние заявки</h2>
          <Link href="/account/orders" className="text-sm text-text-dim hover:text-accent">
            Все заявки
          </Link>
        </div>
        <div className="overflow-hidden rounded-lg border">
          {recent.map((o, i) => (
            <AccountOrderRow key={o.id} order={o} last={i === recent.length - 1} />
          ))}
        </div>
      </section>
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border bg-surface-2 px-3 py-2.5">
      <div className="num text-lg font-semibold">{value}</div>
      <div className="text-xs text-text-muted">{label}</div>
    </div>
  );
}
