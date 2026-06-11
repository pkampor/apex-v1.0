import { AssetGlyph } from "@/components/ui/AssetGlyph";
import { Badge } from "@/components/ui/Badge";
import { StatusDot } from "@/components/ui/StatusDot";
import { reserves, assetById } from "@/lib/mock/fixtures";
import { formatAmount } from "@/lib/format";
import type { AssetGroup } from "@/lib/mock/types";

const GROUP_LABEL: Record<AssetGroup, string> = {
  crypto: "Криптовалюта",
  card: "Банковские карты",
  sbp: "СБП",
  cash: "Наличные",
};
const ORDER: AssetGroup[] = ["crypto", "card", "sbp", "cash"];

/** Reserve monitoring (ТЗ §/reserves). Fill bar is relative to the largest
 *  reserve in the same group — a quick visual read of relative depth. */
export function ReservesView() {
  const groups = ORDER.map((g) => {
    const items = reserves.filter((r) => r.group === g);
    const max = Math.max(...items.map((r) => r.balance), 1);
    return { group: g, items, max };
  }).filter((s) => s.items.length > 0);

  return (
    <div className="container-rail py-8">
      <div className="mb-5 flex items-center gap-2 text-sm text-text-dim">
        <StatusDot tone="pos" />
        Все резервы в наличии · обновлено только что
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {groups.map(({ group, items, max }) => (
          <section key={group} className="panel overflow-hidden">
            <header className="flex items-center justify-between border-b px-4 py-3">
              <h2 className="text-sm font-semibold">{GROUP_LABEL[group]}</h2>
              <span className="num text-xs text-text-muted">{items.length}</span>
            </header>
            <div className="divide-y divide-[color:var(--line)]">
              {items.map((r) => {
                const asset = assetById(r.methodId);
                const fill = Math.max(0.06, r.balance / max);
                const low = fill < 0.35;
                return (
                  <div key={r.methodId} className="px-4 py-3.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        {asset && <AssetGlyph asset={asset} size="sm" />}
                        <span className="truncate text-sm text-text">{r.name}</span>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <span className="num text-sm text-text-dim">
                          {formatAmount(r.balance, r.code === "RUB" ? 0 : 2)}{" "}
                          {r.symbol ?? r.code}
                        </span>
                        <Badge variant={low ? "warn" : "pos"}>
                          {low ? "ниже среднего" : "в наличии"}
                        </Badge>
                      </div>
                    </div>
                    {/* depth meter */}
                    <div className="mt-2.5 h-1 overflow-hidden rounded-pill bg-surface-3">
                      <div
                        className="h-full rounded-pill"
                        style={{
                          width: `${Math.round(fill * 100)}%`,
                          background: low ? "var(--warn)" : "var(--accent)",
                          boxShadow: low ? "none" : "0 0 8px var(--accent-glow)",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <p className="mt-4 px-1 text-xs text-text-muted">
        Резервы отражают доступный объём для выплат по каждому направлению. Если
        резерв ниже суммы обмена, калькулятор предупредит об этом до создания заявки.
      </p>
    </div>
  );
}
