"use client";

import { motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Icon, type IconName } from "@/components/ui/Icon";

const FEATURES: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "lock",
    title: "Курс зафиксирован",
    text: "Фиксируем курс на время оплаты — сумма к получению не меняется, пока вы платите.",
  },
  {
    icon: "shield",
    title: "Прозрачные резервы",
    text: "Резервы и лимиты по каждому направлению видны до создания заявки. Без сюрпризов.",
  },
  {
    icon: "bolt",
    title: "Быстрая выплата",
    text: "Средняя обработка — 11 минут, выплата в часы работы не дольше 15. Статус в реальном времени.",
  },
  {
    icon: "telegram",
    title: "Поддержка 24/7",
    text: "Оператор на связи круглосуточно — в чате заявки и в Telegram. Поможем на любом шаге.",
  },
];

export function WhyUs() {
  return (
    <section className="container-rail py-16 sm:py-20">
      <SectionHeading eyebrow="Преимущества" title="Почему выбирают нас" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: i * 0.08, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="group panel relative overflow-hidden p-5 transition-colors hover:border-[color:var(--line-accent)]"
          >
            <span className="absolute inset-x-0 top-0 h-px w-0 bg-accent transition-all duration-500 ease-out group-hover:w-full" />
            <span className="grid h-11 w-11 place-items-center rounded-md border bg-surface/60 text-accent transition-colors group-hover:border-[color:var(--line-accent)]">
              <Icon name={f.icon} size={22} />
            </span>
            <h3 className="mt-4 text-base font-semibold text-text">{f.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-text-dim">{f.text}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
