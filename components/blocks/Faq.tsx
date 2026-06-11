"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Icon } from "@/components/ui/Icon";

const QA: { q: string; a: string }[] = [
  {
    q: "Это безопасно?",
    a: "Да. Курс фиксируется на время оплаты, резервы и лимиты видны до заявки, а статус обмена виден в реальном времени. Мы не запрашиваем доступ к вашим кошелькам — только реквизиты получения.",
  },
  {
    q: "Сколько времени занимает обмен?",
    a: "В среднем 11 минут. В часы работы выплата уходит не дольше чем за 15 минут после подтверждения оплаты. Время зависит от сети и загрузки платёжной системы.",
  },
  {
    q: "Нужна ли регистрация?",
    a: "Нет. Обмен можно создать без регистрации — достаточно указать реквизиты получения и контакт для уведомлений. Личный кабинет нужен лишь для истории и реферальной программы.",
  },
  {
    q: "Какие комиссии?",
    a: "Курс уже включает нашу маржу — скрытых комиссий нет. Возможна сетевая комиссия блокчейна, она показывается в калькуляторе до создания заявки.",
  },
  {
    q: "Что если курс изменится во время оплаты?",
    a: "Ничего — курс зафиксирован на весь срок оплаты заявки. Сумма к получению, которую вы видели при создании, останется неизменной.",
  },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="container-rail py-16 sm:py-20">
      <SectionHeading eyebrow="Вопросы" title="Частые вопросы" />
      <div className="mx-auto max-w-2xl divide-y divide-[color:var(--line)] overflow-hidden rounded-lg border">
        {QA.map((item, i) => {
          const isOpen = open === i;
          return (
            <div key={i} className="bg-surface">
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-surface-2"
              >
                <span className="font-medium">{item.q}</span>
                <Icon
                  name="chevron"
                  size={18}
                  className={`shrink-0 text-text-muted transition-transform duration-[var(--dur)] ${isOpen ? "rotate-90 text-accent" : ""}`}
                />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="px-5 pb-4 text-sm leading-relaxed text-text-dim">{item.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
