"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";
import { directions, assetById } from "@/lib/mock/fixtures";
import { accountUser, kycLevels, initialAlerts, type RateAlert } from "@/lib/mock/account";
import { formatRate } from "@/lib/format";
import { cn } from "@/lib/utils";

const active = directions.filter((d) => d.status === "ACTIVE");
const labelFor = (slug: string) => {
  const d = active.find((x) => x.slug === slug);
  if (!d) return slug;
  return `${assetById(d.fromId)!.short} → ${assetById(d.toId)!.short}`;
};

export function AccountSettings() {
  const [email, setEmail] = useState(accountUser.email);
  const [emailDirty, setEmailDirty] = useState(false);
  const [tgLinked, setTgLinked] = useState(accountUser.telegramLinked);
  const [twoFa, setTwoFa] = useState(accountUser.twoFactor);
  const [alerts, setAlerts] = useState<RateAlert[]>(initialAlerts);

  // new-alert form
  const [slug, setSlug] = useState(active[0].slug);
  const [dir, setDir] = useState<"above" | "below">("above");
  const [target, setTarget] = useState("");

  // push notifications (// DECISION: real push needs VAPID + backend; here we
  // request permission and fire a local notification through the SW for demo)
  const [pushPerm, setPushPerm] = useState<NotificationPermission | "unsupported">("default");
  useEffect(() => {
    setPushPerm(typeof Notification === "undefined" ? "unsupported" : Notification.permission);
  }, []);

  async function enablePush() {
    if (pushPerm === "unsupported") return;
    setPushPerm(await Notification.requestPermission());
  }
  async function sendTestPush() {
    const opts: NotificationOptions = {
      body: "Курс USDT → Сбер достиг 80,00 ₽",
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      data: { url: "/rates" },
    };
    try {
      if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
        const reg = await navigator.serviceWorker.ready;
        reg.showNotification("VEKTOR", opts);
      } else {
        new Notification("VEKTOR", opts);
      }
    } catch {
      /* notification may be blocked at OS level — non-fatal for the demo */
    }
  }

  function addAlert() {
    const t = Number(target.replace(",", "."));
    if (!Number.isFinite(t) || t <= 0) return;
    setAlerts((a) => [...a, { id: `a${Date.now()}`, slug, direction: dir, target: t }]);
    setTarget("");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="mb-1 text-xl font-semibold">Настройки</h1>
        <p className="text-sm text-text-dim">Контакты, безопасность, верификация и уведомления о курсе.</p>
      </div>

      {/* contacts */}
      <Section title="Контактные данные">
        <label className="block">
          <span className="mb-1.5 block text-sm text-text-dim">Email</span>
          <div className="flex gap-2">
            <input
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailDirty(true);
              }}
              className="num h-11 min-w-0 flex-1 rounded-md border bg-surface-2 px-3 text-sm outline-none focus:border-accent"
            />
            <Button variant="subtle" className="shrink-0" disabled={!emailDirty} onClick={() => setEmailDirty(false)}>
              Сохранить
            </Button>
          </div>
        </label>

        <div className="flex items-center justify-between rounded-md border bg-surface-2 px-3 py-3">
          <div className="flex items-center gap-3">
            <Icon name="telegram" size={20} className="text-accent" />
            <div>
              <div className="text-sm font-medium">Telegram</div>
              <div className="num text-xs text-text-muted">
                {tgLinked ? accountUser.tgId : "не привязан"}
              </div>
            </div>
          </div>
          {tgLinked ? (
            <button onClick={() => setTgLinked(false)} className="text-sm text-text-dim hover:text-neg">
              Отвязать
            </button>
          ) : (
            <Button size="sm" onClick={() => setTgLinked(true)}>Привязать</Button>
          )}
        </div>
      </Section>

      {/* security */}
      <Section title="Безопасность">
        <Toggle
          label="Двухфакторная аутентификация"
          hint="Подтверждение входа и вывода через код"
          on={twoFa}
          onChange={setTwoFa}
        />
      </Section>

      {/* KYC */}
      <Section title="Верификация (KYC)">
        <div className="space-y-2.5">
          {kycLevels.map((l) => {
            const done = l.level <= accountUser.kycLevel;
            const isNext = l.level === accountUser.kycLevel + 1;
            return (
              <div key={l.level} className="flex items-center justify-between gap-3 rounded-md border bg-surface-2 px-3 py-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={cn(
                      "mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-pill border text-xs",
                      done ? "border-pos bg-[var(--pos-soft)] text-pos" : "border-[color:var(--line)] text-text-muted"
                    )}
                  >
                    {done ? <Icon name="check" size={13} /> : l.level}
                  </span>
                  <div>
                    <div className="text-sm text-text">L{l.level} · {l.name}</div>
                    <div className="text-xs text-text-muted">{l.desc}</div>
                  </div>
                </div>
                {done ? (
                  <Badge variant="pos">пройден</Badge>
                ) : isNext ? (
                  <Button size="sm" variant="outline">Пройти</Button>
                ) : (
                  <Icon name="lock" size={16} className="text-text-faint" />
                )}
              </div>
            );
          })}
        </div>
      </Section>

      {/* rate alerts */}
      <Section title="Уведомления о курсе">
        <p className="-mt-1 text-sm text-text-muted">
          Сообщим в Telegram, когда курс достигнет нужного значения.
        </p>

        {alerts.length > 0 && (
          <div className="space-y-2">
            {alerts.map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-3 rounded-md border bg-surface-2 px-3 py-2.5">
                <span className="flex items-center gap-2 text-sm">
                  <StatusDot tone="accent" pulse={false} />
                  <span className="text-text">{labelFor(a.slug)}</span>
                  <span className="text-text-muted">{a.direction === "above" ? "выше" : "ниже"}</span>
                  <span className="num text-text">{formatRate(a.target)}</span>
                </span>
                <button
                  onClick={() => setAlerts((list) => list.filter((x) => x.id !== a.id))}
                  aria-label="Удалить уведомление"
                  className="text-text-muted hover:text-neg"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* add form */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1.4fr_1fr_1fr_auto]">
          <select
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="h-11 rounded-md border bg-surface-2 px-3 text-sm outline-none focus:border-accent"
          >
            {active.map((d) => (
              <option key={d.slug} value={d.slug}>{labelFor(d.slug)}</option>
            ))}
          </select>
          <select
            value={dir}
            onChange={(e) => setDir(e.target.value as "above" | "below")}
            className="h-11 rounded-md border bg-surface-2 px-3 text-sm outline-none focus:border-accent"
          >
            <option value="above">выше</option>
            <option value="below">ниже</option>
          </select>
          <input
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            inputMode="decimal"
            placeholder="курс"
            className="num h-11 rounded-md border bg-surface-2 px-3 text-sm outline-none focus:border-accent placeholder:text-text-faint"
          />
          <Button onClick={addAlert} disabled={!target.trim()}>
            <Icon name="check" size={16} /> Добавить
          </Button>
        </div>
      </Section>

      {/* push */}
      <Section title="Push-уведомления">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm text-text">Уведомления в браузере</div>
            <div className="text-xs text-text-muted">Статусы заявок и срабатывание алертов о курсе</div>
          </div>
          {pushPerm === "granted" ? (
            <span className="inline-flex items-center gap-1.5 text-sm text-pos">
              <StatusDot tone="pos" /> Разрешены
            </span>
          ) : pushPerm === "denied" ? (
            <span className="text-sm text-text-muted">Заблокированы в браузере</span>
          ) : pushPerm === "unsupported" ? (
            <span className="text-sm text-text-muted">Не поддерживается</span>
          ) : (
            <Button size="sm" onClick={enablePush}>Включить</Button>
          )}
        </div>
        {pushPerm === "granted" && (
          <Button size="sm" variant="outline" onClick={sendTestPush}>
            <Icon name="bolt" size={15} /> Отправить тестовое
          </Button>
        )}
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="panel p-5">
      <h2 className="mb-4 font-semibold">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Toggle({
  label,
  hint,
  on,
  onChange,
}: {
  label: string;
  hint?: string;
  on: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <div className="text-sm text-text">{label}</div>
        {hint && <div className="text-xs text-text-muted">{hint}</div>}
      </div>
      <button
        role="switch"
        aria-checked={on}
        onClick={() => onChange(!on)}
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-pill border transition-colors",
          on ? "border-accent bg-accent" : "border-strong bg-surface-3"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-4 w-4 rounded-pill bg-[color:var(--bg-base)] transition-all",
            on ? "left-[22px]" : "left-0.5"
          )}
        />
      </button>
    </div>
  );
}
