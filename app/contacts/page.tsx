import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Icon, type IconName } from "@/components/ui/Icon";
import { StatusDot } from "@/components/ui/StatusDot";
import { CopyButton } from "@/components/ui/CopyButton";
import { brand } from "@/lib/brand/brand.config";
import { legalEntity, supportHours } from "@/lib/content/company";

export const metadata = {
  title: "Контакты",
  description: "Связь с поддержкой VEKTOR: Telegram, email, время работы и реквизиты компании.",
};

const channels: { icon: IconName; title: string; value: string; href?: string; copy?: string }[] = [
  { icon: "telegram", title: "Telegram-бот", value: brand.contacts.telegramBot, href: `https://t.me/${brand.contacts.telegramBot.replace("@", "")}` },
  { icon: "telegram", title: "Канал курсов", value: brand.contacts.telegramChannel, href: `https://t.me/${brand.contacts.telegramChannel.replace("@", "")}` },
  { icon: "shield", title: "Email поддержки", value: brand.contacts.supportEmail, copy: brand.contacts.supportEmail },
];

export default function ContactsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Поддержка"
        title="Контакты"
        description="На связи круглосуточно. Самый быстрый способ — Telegram-бот: там же статусы заявок и уведомления о курсе."
      />

      <div className="container-rail space-y-6 py-8">
        {/* featured telegram CTA */}
        <a
          href={`https://t.me/${brand.contacts.telegramBot.replace("@", "")}`}
          target="_blank"
          rel="noreferrer"
          className="panel group relative flex items-center gap-4 overflow-hidden p-5 transition-colors hover:border-accent md:p-6"
        >
          <div className="blueprint pointer-events-none absolute inset-0 opacity-40" />
          <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-md bg-[var(--accent-soft)] text-accent">
            <Icon name="telegram" size={28} />
          </span>
          <div className="relative min-w-0 flex-1">
            <div className="flex items-center gap-2 text-base font-semibold text-text">
              Написать в Telegram
              <span className="inline-flex items-center gap-1 text-xs font-normal text-pos">
                <StatusDot tone="pos" /> онлайн
              </span>
            </div>
            <p className="mt-0.5 text-sm text-text-dim">
              Самый быстрый канал — отвечаем {supportHours.avgReply}. Здесь же статусы заявок.
            </p>
          </div>
          <Icon name="arrow-right" size={20} className="relative shrink-0 text-accent transition-transform group-hover:translate-x-0.5" />
        </a>

        {/* channels */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {channels.map((c) => (
            <div key={c.title} className="panel flex flex-col gap-3 p-5">
              <span className="grid h-10 w-10 place-items-center rounded-md bg-surface-2 text-accent">
                <Icon name={c.icon} size={20} />
              </span>
              <div>
                <div className="text-xs text-text-muted">{c.title}</div>
                <div className="num mt-0.5 truncate text-sm text-text">{c.value}</div>
              </div>
              {c.href ? (
                <a
                  href={c.href}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-auto inline-flex items-center gap-1.5 text-sm text-accent hover:text-accent-bright"
                >
                  Открыть <Icon name="arrow-right" size={15} />
                </a>
              ) : (
                <div className="mt-auto">
                  <CopyButton value={c.copy!} label={c.title} />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* hours */}
        <section className="panel p-5">
          <h2 className="mb-4 font-semibold">Время работы</h2>
          <dl className="grid gap-4 sm:grid-cols-3">
            <Hours label="Поддержка">
              <span className="inline-flex items-center gap-1.5">
                <StatusDot tone="pos" /> {supportHours.support}
              </span>
            </Hours>
            <Hours label="Обмен">{supportHours.exchange}</Hours>
            <Hours label="Среднее время ответа">{supportHours.avgReply}</Hours>
          </dl>
        </section>

        {/* legal entity */}
        <section className="panel p-5">
          <h2 className="mb-4 font-semibold">Реквизиты компании</h2>
          <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
            <Req label="Наименование" value={`${legalEntity.name} (${legalEntity.form})`} />
            <Req label="Регистрационный номер" value={legalEntity.regNumber} mono />
            <Req label="Юрисдикция" value={legalEntity.jurisdiction} />
            <Req label="Адрес" value={legalEntity.address} />
          </dl>
          <p className="mt-5 text-sm text-text-muted">
            Условия обслуживания описаны в{" "}
            <Link href="/rules" className="text-accent hover:underline">Правилах сервиса</Link>{" "}
            и{" "}
            <Link href="/aml-kyc" className="text-accent hover:underline">Политике AML/KYC</Link>.
          </p>
        </section>

        {/* FAQ */}
        <section>
          <h2 className="mb-4 font-semibold">Частые вопросы</h2>
          <div className="divide-y divide-[color:var(--line)] overflow-hidden rounded-lg border">
            {[
              { q: "Как быстро отвечает поддержка?", a: `В среднем ${supportHours.avgReply}, круглосуточно и без выходных.` },
              { q: "Можно решить вопрос по конкретной заявке?", a: "Да — в карточке заявки есть чат с оператором, переписка привязана к заявке." },
              { q: "Работаете в выходные?", a: "Поддержка на связи 24/7. Обмен выполняется по расписанию направления; крипта ↔ крипта доступна круглосуточно." },
            ].map((f) => (
              <details key={f.q} className="group px-4">
                <summary className="flex cursor-pointer list-none items-center justify-between py-3.5 text-sm font-medium">
                  {f.q}
                  <Icon name="chevron" size={16} className="rotate-90 text-text-muted transition-transform group-open:rotate-[270deg]" />
                </summary>
                <p className="pb-4 text-sm leading-relaxed text-text-dim">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

function Hours({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-md border bg-surface-2 px-4 py-3">
      <dt className="text-xs text-text-muted">{label}</dt>
      <dd className="mt-1 text-sm text-text">{children}</dd>
    </div>
  );
}

function Req({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-text-muted">{label}</dt>
      <dd className={"mt-0.5 text-sm text-text" + (mono ? " num" : "")}>{value}</dd>
    </div>
  );
}
