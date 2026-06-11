import { directions, assetById } from "@/lib/mock/fixtures";
import { formatRate } from "@/lib/format";
import { Icon } from "@/components/ui/Icon";
import { StatusDot } from "@/components/ui/StatusDot";

export const metadata = { title: "Нет соединения" };

/**
 * Offline screen served by the SW when navigation fails. Shows the last known
 * showcase rates with an "as of" note (Промт №1 PWA foundation).
 */
export default function OfflinePage() {
  const popular = directions.filter((d) => d.popular).slice(0, 5);
  return (
    <div className="container-rail py-16 md:py-24">
      <div className="mx-auto max-w-lg">
        <span className="inline-flex items-center gap-2 rounded-pill border bg-surface px-3 py-1 text-xs text-text-dim">
          <StatusDot tone="warn" pulse={false} /> Нет соединения
        </span>
        <h1 className="mt-5 text-[var(--fs-h1)]">Вы офлайн</h1>
        <p className="mt-3 text-text-dim">
          Не удалось связаться с сервером. Ниже — последние известные курсы. Они
          обновятся автоматически, как только соединение вернётся.
        </p>

        <div className="panel mt-8 divide-y divide-[color:var(--line)]">
          {popular.map((d) => {
            const from = assetById(d.fromId)!;
            const to = assetById(d.toId)!;
            return (
              <div key={d.id} className="flex items-center justify-between px-4 py-3">
                <span className="text-sm text-text-dim">
                  {from.short} <Icon name="arrow-right" size={13} className="inline text-text-faint" /> {to.short}
                </span>
                <span className="num text-sm text-text">
                  {formatRate(d.rate)} {to.symbol ?? to.short}
                </span>
              </div>
            );
          })}
        </div>

        <p className="num mt-3 px-1 text-xs text-text-muted">
          Актуальность: на момент последнего сеанса
        </p>
      </div>
    </div>
  );
}
