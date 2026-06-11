"use client";

import { motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Parallax } from "@/components/ui/Parallax";

const STEPS: { n: string; title: string; text: string; icon: IconName }[] = [
  {
    n: "01",
    title: "Рассчитайте обмен",
    text: "Выберите направление в калькуляторе. Курс, лимиты и резерв видны сразу — без сюрпризов.",
    icon: "rates",
  },
  {
    n: "02",
    title: "Создайте заявку",
    text: "Укажите реквизиты получения и контакт. Курс фиксируется на время оплаты.",
    icon: "orders",
  },
  {
    n: "03",
    title: "Получите средства",
    text: "Оплатите по реквизитам — выплата уходит в среднем за 11 минут. Статус виден в реальном времени.",
    icon: "bolt",
  },
];

export function HowItWorks() {
  return (
    <section className="container-rail py-16 sm:py-24">
      <SectionHeading
        eyebrow="Процесс"
        title="Как это работает"
        link={{ href: "/order/new", label: "Начать обмен" }}
      />
      {/* #10 — a light pulse runs along the wire, tying the three steps into a flow */}
      <div className="relative mb-6 hidden h-px w-full overflow-hidden bg-[color:var(--line)] md:block">
        <div className="absolute inset-0 animate-flow bg-[linear-gradient(90deg,transparent,var(--accent),transparent)] bg-[length:38%_100%] bg-no-repeat" />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
        {STEPS.map((s, i) => (
          <motion.div
            key={s.n}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: i * 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="group relative"
          >
            <div className="panel relative h-full overflow-hidden p-6 transition-colors hover:border-[color:var(--line-accent)] sm:p-7">
              {/* oversized ghost number — parallaxes on scroll (#3, desktop) */}
              <Parallax
                distance={18}
                className="num pointer-events-none absolute -right-1 -top-4 select-none text-[5.5rem] font-bold leading-none text-text-faint/40"
              >
                {s.n}
              </Parallax>
              {/* accent hairline that sweeps across on hover */}
              <span className="absolute inset-x-0 top-0 h-px w-0 bg-accent transition-all duration-500 ease-out group-hover:w-full" />

              <span className="relative grid h-11 w-11 place-items-center rounded-md border bg-surface/60 text-accent transition-colors group-hover:border-[color:var(--line-accent)]">
                <Icon name={s.icon} size={22} />
              </span>
              <h3 className="relative mt-5 text-lg font-semibold">{s.title}</h3>
              <p className="relative mt-2 max-w-xs text-sm leading-relaxed text-text-dim">
                {s.text}
              </p>
            </div>

            {/* flow connector sitting in the gutter to the next step (desktop) */}
            {i < STEPS.length - 1 && (
              <span className="absolute -right-3.5 top-1/2 z-10 hidden -translate-y-1/2 text-text-faint md:block">
                <Icon name="arrow-right" size={18} />
              </span>
            )}
          </motion.div>
        ))}
      </div>
    </section>
  );
}
