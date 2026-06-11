"use client";

import { useMemo, useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { AssetGlyph } from "@/components/ui/AssetGlyph";
import { Icon } from "@/components/ui/Icon";
import type { Asset, AssetGroup } from "@/lib/mock/types";
import { cn } from "@/lib/utils";

const GROUP_LABEL: Record<AssetGroup, string> = {
  crypto: "Криптовалюта",
  card: "Банковские карты",
  sbp: "СБП",
  cash: "Наличные",
};
const GROUP_ORDER: AssetGroup[] = ["crypto", "card", "sbp", "cash"];

/** Currency picker — bottom-sheet on mobile, with search + grouping (Промт №1). */
export function CurrencySheet({
  open,
  onClose,
  title,
  options,
  selectedId,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  options: Asset[];
  selectedId: string;
  onSelect: (asset: Asset) => void;
}) {
  const [q, setQ] = useState("");

  const grouped = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const filtered = needle
      ? options.filter((a) =>
          [a.name, a.short, a.code, a.network ?? ""]
            .join(" ")
            .toLowerCase()
            .includes(needle)
        )
      : options;
    return GROUP_ORDER.map((g) => ({
      group: g,
      items: filtered.filter((a) => a.group === g),
    })).filter((s) => s.items.length > 0);
  }, [options, q]);

  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <div className="sticky top-0 z-10 border-b bg-overlay px-5 pb-3">
        <div className="flex items-center gap-2 rounded-md border bg-surface-2 px-3">
          <Icon name="search" size={18} className="text-text-muted" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Поиск валюты или банка"
            className="h-11 w-full bg-transparent text-sm outline-none placeholder:text-text-muted"
          />
        </div>
      </div>

      <div className="px-3 pb-4 pt-2">
        {grouped.length === 0 && (
          <p className="px-2 py-8 text-center text-sm text-text-muted">
            Ничего не найдено
          </p>
        )}
        {grouped.map((section) => (
          <div key={section.group} className="mb-2">
            <p className="px-2 py-2 text-xs font-medium uppercase tracking-wider text-text-muted">
              {GROUP_LABEL[section.group]}
            </p>
            <div className="flex flex-col">
              {section.items.map((a) => {
                const active = a.id === selectedId;
                return (
                  <button
                    key={a.id}
                    onClick={() => {
                      onSelect(a);
                      onClose();
                    }}
                    className={cn(
                      "flex min-h-[52px] items-center gap-3 rounded-md px-2 text-left transition-colors",
                      active ? "bg-[var(--accent-soft)]" : "hover:bg-surface-2"
                    )}
                  >
                    <AssetGlyph asset={a} size="md" />
                    <span className="flex-1">
                      <span className="block text-sm font-medium">{a.name}</span>
                      <span className="block text-xs text-text-muted">
                        {a.network ? `${a.short} · ${a.network}` : a.short}
                      </span>
                    </span>
                    {active && (
                      <Icon name="check" size={18} className="text-accent" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </Sheet>
  );
}
