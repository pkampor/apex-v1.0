"use client";

import { useMemo, useState } from "react";
import { AccountOrderRow } from "./AccountOrderRow";
import { accountOrders } from "@/lib/mock/account";
import type { OrderStatus } from "@/lib/mock/types";
import { cn } from "@/lib/utils";

type Filter = "all" | "active" | "done" | "other";
const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "Все" },
  { key: "active", label: "Активные" },
  { key: "done", label: "Завершённые" },
  { key: "other", label: "Возвраты и отмены" },
];

const ACTIVE: OrderStatus[] = ["NEW", "AWAITING_PAYMENT", "PAYMENT_RECEIVED", "AML_CHECK", "PROCESSING", "ON_HOLD"];

function bucket(status: OrderStatus): Filter {
  if (ACTIVE.includes(status)) return "active";
  if (status === "COMPLETED") return "done";
  return "other";
}

export function AccountOrdersList() {
  const [filter, setFilter] = useState<Filter>("all");

  const rows = useMemo(
    () => accountOrders.filter((o) => filter === "all" || bucket(o.status) === filter),
    [filter]
  );

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              "rounded-pill border px-3 py-1.5 text-sm transition-colors",
              filter === f.key
                ? "border-accent bg-[var(--accent-soft)] text-accent"
                : "border-[color:var(--line)] text-text-dim hover:text-text"
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {rows.length > 0 ? (
        <div className="overflow-hidden rounded-lg border">
          {rows.map((o, i) => (
            <AccountOrderRow key={o.id} order={o} last={i === rows.length - 1} />
          ))}
        </div>
      ) : (
        <p className="rounded-lg border px-4 py-12 text-center text-sm text-text-muted">
          В этой категории заявок пока нет
        </p>
      )}
    </div>
  );
}
