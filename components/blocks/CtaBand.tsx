"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Icon } from "@/components/ui/Icon";
import { StatusDot } from "@/components/ui/StatusDot";

/** Closing conversion band — gives the landing a strong finish before the
 *  footer. Mint glow + blueprint backing, two clear actions. */
export function CtaBand() {
  return (
    <section className="container-rail py-16 sm:py-24">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="panel relative overflow-hidden px-6 py-14 text-center sm:px-12 sm:py-20"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_120%_at_50%_-20%,var(--accent-soft),transparent_55%)]" />
        <div className="blueprint pointer-events-none absolute inset-0 opacity-30" />

        <div className="relative mx-auto max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-pill border bg-surface/60 px-3 py-1 text-xs text-text-dim backdrop-blur">
            <StatusDot tone="pos" /> Курс фиксируется на время оплаты
          </span>
          <h2 className="mt-5 text-[var(--fs-h1)] font-semibold tracking-tight">
            Готовы обменять<span className="text-accent">?</span>
          </h2>
          <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-text-dim">
            Рассчитайте обмен за пару секунд — без регистрации и скрытых комиссий.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/order/new"
              className="inline-flex h-12 items-center gap-2 rounded-md bg-accent px-6 font-medium text-[color:var(--accent-ink)] shadow-[0_8px_24px_-10px_var(--accent-glow)] transition-all hover:bg-accent-bright active:scale-[0.98]"
            >
              Рассчитать обмен <Icon name="arrow-right" size={18} />
            </Link>
            <Link
              href="/rates"
              className="inline-flex h-12 items-center gap-2 rounded-md border border-strong px-6 text-text transition-colors hover:border-accent hover:text-accent"
            >
              Смотреть курсы
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
