"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { AssetGlyph } from "@/components/ui/AssetGlyph";
import { Icon } from "@/components/ui/Icon";
import { StatusDot } from "@/components/ui/StatusDot";
import { directions, assetById } from "@/lib/mock/fixtures";
import { formatAmount } from "@/lib/format";

const ACTIVE = directions.filter((d) => d.status === "ACTIVE");

type Item = {
  key: number;
  fromId: string;
  toId: string;
  amountFrom: number;
  amountTo: number;
  mins: number;
};

let counter = 0;
function makeItem(): Item {
  const d = ACTIVE[Math.floor(Math.random() * ACTIVE.length)];
  const span = Math.min(d.limits.maxFrom, d.limits.minFrom * 30);
  const amountFrom = d.limits.minFrom + Math.random() * (span - d.limits.minFrom);
  return {
    key: counter++,
    fromId: d.fromId,
    toId: d.toId,
    amountFrom,
    amountTo: amountFrom * d.rate,
    mins: Math.floor(Math.random() * 4),
  };
}

/** Pseudo-realtime feed of recent exchanges — anonymous, builds social proof
 *  with a live pulse. One setInterval prepends a row every few seconds; SSR
 *  renders nothing (no Math.random mismatch) until mounted. */
export function ActivityFeed() {
  const [items, setItems] = useState<Item[]>([]);
  const fresh = useRef(true);

  useEffect(() => {
    setItems(Array.from({ length: 5 }, makeItem));
    const id = setInterval(() => {
      fresh.current = true;
      setItems((prev) => [makeItem(), ...prev].slice(0, 5));
    }, 3400);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="container-rail py-16 sm:py-20">
      <SectionHeading
        eyebrow={
          <span className="inline-flex items-center gap-1.5">
            <StatusDot tone="pos" /> Сейчас обменивают
          </span>
        }
        title="Живой поток обменов"
      />
      <div className="panel divide-y divide-[color:var(--line)] overflow-hidden">
        <AnimatePresence initial={false}>
          {items.map((it, idx) => {
            const from = assetById(it.fromId)!;
            const to = assetById(it.toId)!;
            return (
              <motion.div
                key={it.key}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center gap-3 px-4 py-3.5"
              >
                <div className="flex shrink-0 items-center gap-1.5">
                  <AssetGlyph asset={from} size="sm" />
                  <Icon name="arrow-right" size={13} className="text-text-faint" />
                  <AssetGlyph asset={to} size="sm" />
                </div>
                <div className="num min-w-0 flex-1 truncate text-sm text-text-dim">
                  {formatAmount(it.amountFrom, from.precision)} {from.short}
                  <span className="text-text-faint"> → </span>
                  {formatAmount(it.amountTo, to.precision)} {to.symbol ?? to.short}
                </div>
                <span className="hidden shrink-0 items-center gap-1.5 text-xs text-pos sm:inline-flex">
                  <Icon name="check" size={13} /> выполнен
                </span>
                <span className="num shrink-0 text-xs text-text-muted">
                  {idx === 0 ? "только что" : `${it.mins + idx} мин назад`}
                </span>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {items.length === 0 && <div className="h-[296px]" />}
      </div>
    </section>
  );
}
