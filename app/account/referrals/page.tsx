import { Icon } from "@/components/ui/Icon";
import { Badge } from "@/components/ui/Badge";
import { CopyButton } from "@/components/ui/CopyButton";
import {
  accountUser,
  referrals,
  referralStats,
  loyaltyTiers,
} from "@/lib/mock/account";
import { formatCount, formatCompactRub, formatReviewDate, formatAmount } from "@/lib/format";
import { brand } from "@/lib/brand/brand.config";

export const metadata = { title: "Партнёрам" };

export default function ReferralsPage() {
  const refLink = `${brand.domain}/r/${accountUser.refCode}`;
  const current = loyaltyTiers.find((t) => t.tier === accountUser.loyaltyTier)!;
  const next = loyaltyTiers.find((t) => t.tier === accountUser.loyaltyTier + 1);
  const progress = next
    ? Math.min(1, (accountUser.volumeRub - current.fromVolume) / (next.fromVolume - current.fromVolume))
    : 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="mb-1 text-xl font-semibold">Партнёрская программа</h1>
        <p className="text-sm text-text-dim">
          Делитесь ссылкой — получаете часть нашей комиссии с каждого обмена приглашённых.
        </p>
      </div>

      {/* link + stats */}
      <section className="panel p-5">
        <div className="text-xs text-text-muted">Ваша реферальная ссылка</div>
        <div className="mt-2 flex items-center justify-between gap-2 rounded-md border bg-surface-2 px-3 py-2.5">
          <span className="num min-w-0 flex-1 truncate text-sm text-text">{refLink}</span>
          <CopyButton value={refLink} label="ссылку" className="shrink-0" />
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3">
          <Stat label="Приглашено" value={formatCount(referralStats.invited)} />
          <Stat label="Активных" value={formatCount(referralStats.active)} />
          <Stat label="Заработано" value={`${formatCount(referralStats.earnedRub)} ₽`} accent />
        </div>
      </section>

      {/* loyalty */}
      <section className="panel p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Уровень лояльности</h2>
          <Badge variant="accent">{current.name}</Badge>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-pill bg-surface-3">
          <div
            className="h-full rounded-pill bg-accent"
            style={{ width: `${Math.round(progress * 100)}%`, boxShadow: "0 0 8px var(--accent-glow)" }}
          />
        </div>
        {next ? (
          <p className="num mt-2 text-sm text-text-dim">
            До уровня «{next.name}» осталось{" "}
            <span className="text-text">{formatCompactRub(next.fromVolume - accountUser.volumeRub)}</span> объёма
          </p>
        ) : (
          <p className="mt-2 text-sm text-text-dim">Максимальный уровень достигнут.</p>
        )}

        <div className="mt-4 grid gap-px overflow-hidden rounded-md border bg-[color:var(--line)] sm:grid-cols-2 lg:grid-cols-4">
          {loyaltyTiers.map((t) => (
            <div
              key={t.tier}
              className={
                "bg-surface p-3 " + (t.tier === accountUser.loyaltyTier ? "ring-1 ring-inset ring-[color:var(--line-accent)]" : "")
              }
            >
              <div className="flex items-center gap-2 text-sm font-medium">
                {t.name}
                {t.tier === accountUser.loyaltyTier && <Icon name="check" size={14} className="text-accent" />}
              </div>
              <div className="num mt-1 text-xs text-text-muted">от {formatCompactRub(t.fromVolume)}</div>
              <div className="mt-1 text-xs text-text-dim">{t.perk}</div>
            </div>
          ))}
        </div>
      </section>

      {/* history */}
      <section>
        <h2 className="mb-3 font-semibold">Приглашённые</h2>
        <div className="overflow-hidden rounded-lg border">
          <div className="hidden grid-cols-[1.4fr_1fr_1fr_1fr] gap-4 border-b px-4 py-2.5 text-xs uppercase tracking-wider text-text-muted sm:grid">
            <span>Пользователь</span>
            <span>Дата</span>
            <span>Объём</span>
            <span className="text-right">Доход</span>
          </div>
          {referrals.map((r, i) => (
            <div
              key={r.name}
              className={
                "grid grid-cols-2 gap-x-4 gap-y-1 px-4 py-3 text-sm sm:grid-cols-[1.4fr_1fr_1fr_1fr] sm:items-center" +
                (i < referrals.length - 1 ? " border-b" : "")
              }
            >
              <span className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-pill bg-surface-2 text-xs font-semibold text-text-dim">
                  {r.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="truncate text-text">{r.name}</span>
              </span>
              <span className="num text-text-muted">{formatReviewDate(r.date)}</span>
              <span className="num text-text-dim">{formatAmount(r.volumeRub, 0)} ₽</span>
              <span className="num text-right text-accent">+{formatAmount(r.earnRub, 0)} ₽</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-md border bg-surface-2 px-3 py-2.5">
      <div className={"num text-lg font-semibold" + (accent ? " text-accent" : "")}>{value}</div>
      <div className="text-xs text-text-muted">{label}</div>
    </div>
  );
}
