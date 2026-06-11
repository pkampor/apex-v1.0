import Link from "next/link";
import { AssetGlyph } from "@/components/ui/AssetGlyph";
import { Icon } from "@/components/ui/Icon";
import { OrderStatusBadge } from "@/components/ui/OrderStatusBadge";
import { assetById } from "@/lib/mock/fixtures";
import { formatAmount, formatReviewDate } from "@/lib/format";
import type { AccountOrder } from "@/lib/mock/account";

/** One row in the account order history. Links to the order card; offers a
 *  one-tap "repeat" deep-link into the wizard (ТЗ §/account/orders). */
export function AccountOrderRow({ order, last }: { order: AccountOrder; last?: boolean }) {
  const from = assetById(order.fromId)!;
  const to = assetById(order.toId)!;
  return (
    <div className={cnRow(last)}>
      <Link href={`/order/${order.id}`} className="flex min-w-0 flex-1 items-center gap-3">
        <div className="flex shrink-0 items-center gap-1.5">
          <AssetGlyph asset={from} size="sm" />
          <Icon name="arrow-right" size={13} className="text-text-faint" />
          <AssetGlyph asset={to} size="sm" />
        </div>
        <div className="min-w-0">
          <div className="num truncate text-sm text-text">{order.id}</div>
          <div className="num text-xs text-text-muted">
            {formatAmount(order.amountFrom, from.precision)} {from.short} →{" "}
            {formatAmount(order.amountTo, to.precision)} {to.symbol ?? to.short}
          </div>
        </div>
      </Link>

      <div className="flex shrink-0 items-center gap-3">
        <span className="num hidden text-xs text-text-muted sm:block">
          {formatReviewDate(order.date)}
        </span>
        <OrderStatusBadge status={order.status} />
        <Link
          href={`/order/new?slug=${order.slug}&amount=${order.amountFrom}`}
          aria-label="Повторить обмен"
          className="hidden h-8 w-8 place-items-center rounded-md border text-text-dim transition hover:border-accent hover:text-accent active:scale-90 md:grid"
        >
          <Icon name="swap" size={16} />
        </Link>
      </div>
    </div>
  );
}

function cnRow(last?: boolean) {
  return `flex items-center justify-between gap-3 px-4 py-3.5${last ? "" : " border-b"}`;
}
