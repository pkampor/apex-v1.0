import Link from "next/link";
import { notFound } from "next/navigation";
import { Calculator } from "@/components/blocks/Calculator";
import { AssetGlyph } from "@/components/ui/AssetGlyph";
import { Icon } from "@/components/ui/Icon";
import { Badge } from "@/components/ui/Badge";
import { directions, directionBySlug, assetById, stats } from "@/lib/mock/fixtures";
import { formatAmount, formatRate } from "@/lib/format";

export function generateStaticParams() {
  return directions.filter((d) => d.status === "ACTIVE").map((d) => ({ slug: d.slug }));
}

function labels(slug: string) {
  const d = directionBySlug(slug);
  if (!d) return null;
  const from = assetById(d.fromId)!;
  const to = assetById(d.toId)!;
  const fromLabel = from.network ? `${from.short} ${from.network}` : from.short;
  return { d, from, to, fromLabel, toLabel: to.name };
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const l = labels(params.slug);
  if (!l) return { title: "Направление не найдено" };
  return {
    title: `Обмен ${l.fromLabel} на ${l.toLabel}`,
    description: `Обменять ${l.fromLabel} на ${l.toLabel} по выгодному курсу. Фиксация курса, прозрачные лимиты и резерв.`,
  };
}

export default function ExchangeDirectionPage({ params }: { params: { slug: string } }) {
  const l = labels(params.slug);
  if (!l) notFound();
  const { d, from, to, fromLabel, toLabel } = l;

  const related = directions
    .filter((x) => x.status === "ACTIVE" && x.id !== d.id && (x.fromId === d.fromId || x.toId === d.toId))
    .slice(0, 4);

  const steps = [
    { n: "01", t: "Рассчитайте сумму", d: `Введите сумму в калькуляторе — курс ${fromLabel} → ${toLabel}, лимиты и резерв видны сразу.` },
    { n: "02", t: "Создайте заявку", d: "Укажите реквизиты получения и контакт. Курс зафиксируется на время оплаты." },
    { n: "03", t: "Получите средства", d: `Оплатите по реквизитам — выплата в ${toLabel} уходит в среднем за ${stats.avgProcessingMin} минут.` },
  ];

  const faq = [
    { q: "Сколько занимает обмен?", a: `В рабочее время выплата уходит в среднем за ${stats.avgProcessingMin} минут после поступления оплаты.` },
    { q: "Какие лимиты на направление?", a: `От ${formatAmount(d.limits.minFrom, from.precision)} до ${formatAmount(d.limits.maxFrom, from.precision)} ${from.short} на одну заявку.` },
    { q: "Курс зафиксирован?", a: "Да. Курс фиксируется при создании заявки на время оплаты — скрытых пересчётов нет." },
    { q: "Нужна ли верификация?", a: "Для базовых сумм достаточно email (уровень L0). Для крупных операций может потребоваться KYC." },
  ];

  return (
    <div className="container-rail py-8">
      {/* breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-text-muted">
        <Link href="/" className="hover:text-text">Главная</Link>
        <Icon name="chevron" size={12} />
        <Link href="/rates" className="hover:text-text">Курсы</Link>
        <Icon name="chevron" size={12} />
        <span className="text-text-dim">{from.short} → {to.short}</span>
      </nav>

      <div className="mt-4 flex items-center gap-3">
        <AssetGlyph asset={from} size="md" />
        <Icon name="arrow-right" size={18} className="text-text-faint" />
        <AssetGlyph asset={to} size="md" />
        {d.badge === "profitable" && <Badge variant="accent">выгодный курс</Badge>}
      </div>
      <h1 className="mt-3 text-[var(--fs-h1)]">Обмен {fromLabel} на {toLabel}</h1>
      <p className="mt-3 max-w-2xl text-text-dim">
        Быстрый обмен {fromLabel} на {toLabel} по точному курсу. Курс фиксируется на время оплаты,
        лимиты и резерв направления видны до создания заявки.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_380px]">
        {/* calculator — first on mobile, right rail on desktop */}
        <aside className="lg:order-2 lg:col-start-2 lg:row-start-1 lg:sticky lg:top-24 lg:self-start">
          <Calculator initialSlug={d.slug} />
        </aside>

        {/* content */}
        <div className="space-y-10 lg:order-1 lg:col-start-1 lg:row-start-1">
          <section>
            <h2 className="text-lg font-semibold md:text-xl">Как обменять {from.short} на {to.short}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {steps.map((s) => (
                <div key={s.n} className="panel p-4">
                  <span className="num text-2xl font-semibold text-accent/80">{s.n}</span>
                  <h3 className="mt-3 text-sm font-semibold">{s.t}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-text-dim">{s.d}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold md:text-xl">Почему VEKTOR</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                { t: "Точный курс", d: "Live-курс без скрытых комиссий, фиксация на время оплаты." },
                { t: "Резервы в наличии", d: `Доступный резерв по направлению виден до заявки.` },
                { t: "Быстрая выплата", d: `В среднем ${stats.avgProcessingMin} минут в рабочее время.` },
                { t: "Поддержка 24/7", d: "Оператор на связи в чате заявки и в Telegram." },
              ].map((a) => (
                <li key={a.t} className="panel flex gap-3 p-4">
                  <Icon name="check" size={18} className="mt-0.5 shrink-0 text-accent" />
                  <div>
                    <div className="text-sm font-medium">{a.t}</div>
                    <div className="text-sm text-text-dim">{a.d}</div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold md:text-xl">Вопросы и ответы</h2>
            <div className="mt-4 divide-y divide-[color:var(--line)] overflow-hidden rounded-lg border">
              {faq.map((f) => (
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

          {related.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold md:text-xl">Похожие направления</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {related.map((r) => {
                  const rf = assetById(r.fromId)!;
                  const rt = assetById(r.toId)!;
                  return (
                    <Link
                      key={r.id}
                      href={`/exchange/${r.slug}`}
                      className="panel flex items-center justify-between gap-3 p-3.5 transition-colors hover:border-accent"
                    >
                      <span className="flex items-center gap-2">
                        <AssetGlyph asset={rf} size="sm" />
                        <Icon name="arrow-right" size={14} className="text-text-faint" />
                        <AssetGlyph asset={rt} size="sm" />
                        <span className="ml-1 text-sm">{rf.short} → {rt.short}</span>
                      </span>
                      <span className="num text-xs text-text-muted">{formatRate(r.rate)} {rt.symbol ?? rt.short}</span>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
