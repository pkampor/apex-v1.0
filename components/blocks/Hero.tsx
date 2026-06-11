import { HeroVisual } from "@/components/three/HeroVisual";
import { Calculator } from "./Calculator";
import { StatusDot } from "@/components/ui/StatusDot";
import { Icon } from "@/components/ui/Icon";
import { stats } from "@/lib/mock/fixtures";

/** Hero: offer + status strip + the live 3D field, with the calculator up front. */
export function Hero() {
  return (
    <section className="relative isolate overflow-hidden pb-10 pt-8 md:pb-16 md:pt-14">
      {/* single app canvas / poster, behind everything */}
      <div className="absolute inset-x-0 top-0 -z-10 h-[520px] md:h-[640px]">
        <HeroVisual />
      </div>

      <div className="container-rail">
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-[1.05fr_0.95fr] md:gap-12">
          {/* left — offer */}
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-pill border bg-surface/60 px-3 py-1 text-xs text-text-dim backdrop-blur">
              <StatusDot tone="pos" />
              Сервис онлайн · круглосуточно
            </span>

            <h1 className="mt-5 text-[var(--fs-display)] font-semibold leading-[1.04] tracking-tight">
              Обмен криптовалюты
              <br />
              <span className="text-accent">по точному курсу</span>
            </h1>

            <p className="mt-5 max-w-md text-base leading-relaxed text-text-dim">
              USDT, BTC, ETH ↔ карты и СБП. Фиксируем курс на время оплаты,
              показываем лимиты и резерв до заявки. Без скрытых комиссий.
            </p>

            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-sm">
              <StripItem icon="clock" label="Среднее время">
                ~{stats.avgProcessingMin} мин
              </StripItem>
              <StripItem icon="shield" label="Выплата">
                ≤ {stats.payoutSlaMin} мин в часы работы
              </StripItem>
              <StripItem icon="bolt" label="Работаем с">
                {stats.workingSince.slice(0, 4)} года
              </StripItem>
            </div>
          </div>

          {/* right — calculator (never hidden under the fold) */}
          <div className="relative">
            <Calculator />
          </div>
        </div>
      </div>
    </section>
  );
}

function StripItem({
  icon,
  label,
  children,
}: {
  icon: "clock" | "shield" | "bolt";
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-md border bg-surface/60 text-accent">
        <Icon name={icon} size={18} />
      </span>
      <span className="leading-tight">
        <span className="block text-xs text-text-muted">{label}</span>
        <span className="num block text-text">{children}</span>
      </span>
    </div>
  );
}
