"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { AssetGlyph } from "@/components/ui/AssetGlyph";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { StatusDot } from "@/components/ui/StatusDot";
import { Skeleton } from "@/components/ui/Skeleton";
import { CopyButton } from "@/components/ui/CopyButton";
import { FauxQR } from "@/components/ui/FauxQR";
import { assetById } from "@/lib/mock/fixtures";
import { formatAmount, formatRate, formatTimer } from "@/lib/format";
import {
  getDemoOrder,
  persistOrder,
  STATUS_META,
  TIMELINE,
  type OrderDetail,
  type StatusTone,
} from "@/lib/mock/orders";
import type { OrderStatus } from "@/lib/mock/types";
import { brand } from "@/lib/brand/brand.config";
import { cn } from "@/lib/utils";

const toneToBadge: Record<StatusTone, "warn" | "pos" | "neg" | "neutral" | "accent"> = {
  warn: "warn",
  pos: "pos",
  neg: "neg",
  info: "accent",
  muted: "neutral",
};

interface ChatMsg {
  id: number;
  who: "system" | "operator" | "you";
  text: string;
}

export function OrderView({ id }: { id: string }) {
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [now, setNow] = useState(0);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [draft, setDraft] = useState("");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Load on the client only (sessionStorage) → no SSR/hydration mismatch.
  useEffect(() => {
    const o = getDemoOrder(id);
    setOrder(o);
    setNow(Date.now());
    setMessages([
      { id: 1, who: "system", text: `Заявка ${o.id} создана. Оплатите по реквизитам в течение отведённого времени.` },
    ]);
    return () => timers.current.forEach(clearTimeout);
  }, [id]);

  // Countdown while awaiting payment.
  useEffect(() => {
    if (!order || order.status !== "AWAITING_PAYMENT") return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [order]);

  // Expire on timeout.
  useEffect(() => {
    if (!order || order.status !== "AWAITING_PAYMENT") return;
    if (now && now >= order.expiresAt) update({ status: "EXPIRED" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now]);

  if (!order) {
    return (
      <div className="container-rail py-10">
        <Skeleton className="h-8 w-64" />
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
          <Skeleton className="h-96 rounded-lg" />
          <Skeleton className="h-72 rounded-lg" />
        </div>
      </div>
    );
  }

  const from = assetById(order.fromId)!;
  const to = assetById(order.toId)!;
  const meta = STATUS_META[order.status];
  const secondsLeft = Math.max(0, Math.floor((order.expiresAt - now) / 1000));
  const lowTime = secondsLeft < 120;
  const isTerminal = ["COMPLETED", "EXPIRED", "CANCELLED", "REJECTED"].includes(order.status);

  function update(patch: Partial<OrderDetail>) {
    setOrder((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...patch };
      persistOrder(next);
      return next;
    });
  }

  // "Я оплатил" → simulate the live status progression over the WS channel.
  function markPaid() {
    update({ status: "PAYMENT_RECEIVED", paidAt: Date.now() });
    setMessages((m) => [...m, { id: Date.now(), who: "operator", text: "Оплату видим, проверяем поступление. Это займёт пару минут." }]);
    const steps: { delay: number; status: OrderStatus }[] = [
      { delay: 2500, status: "AML_CHECK" },
      { delay: 5500, status: "PROCESSING" },
      { delay: 8500, status: "COMPLETED" },
    ];
    steps.forEach(({ delay, status }) => {
      timers.current.push(
        setTimeout(() => {
          update({ status });
          if (status === "COMPLETED") {
            setMessages((m) => [...m, { id: Date.now(), who: "system", text: "Обмен завершён. Спасибо, что выбрали нас!" }]);
          }
        }, delay)
      );
    });
  }

  function cancel() {
    timers.current.forEach(clearTimeout);
    update({ status: "CANCELLED" });
  }

  function send() {
    const text = draft.trim();
    if (!text) return;
    setMessages((m) => [...m, { id: Date.now(), who: "you", text }]);
    setDraft("");
    timers.current.push(
      setTimeout(
        () => setMessages((m) => [...m, { id: Date.now() + 1, who: "operator", text: "Принято, на связи. Если что-то понадобится — пишите здесь." }]),
        1400
      )
    );
  }

  return (
    <div className="container-rail py-8">
      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/rates" className="grid h-9 w-9 place-items-center rounded-md border text-text-dim hover:text-text">
            <Icon name="arrow-right" size={18} className="rotate-180" />
          </Link>
          <div>
            <h1 className="num text-xl font-semibold tracking-tight md:text-2xl">{order.id}</h1>
            <span className="text-xs text-text-muted">Карточка заявки</span>
          </div>
        </div>
        <Badge variant={toneToBadge[meta.tone]}>
          <StatusDot tone={meta.tone === "info" ? "accent" : meta.tone === "muted" ? "muted" : meta.tone} pulse={!isTerminal} />
          {meta.label}
        </Badge>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
        {/* main */}
        <div className="space-y-6">
          {/* timeline */}
          <div className="panel p-5">
            <Timeline status={order.status} />
          </div>

          {/* payment / states */}
          {order.status === "AWAITING_PAYMENT" && (
            <PaymentPanel order={order} secondsLeft={secondsLeft} lowTime={lowTime} onPaid={markPaid} onCancel={cancel} />
          )}

          {(order.status === "PAYMENT_RECEIVED" || order.status === "AML_CHECK" || order.status === "PROCESSING") && (
            <div className="panel flex items-center gap-4 p-5">
              <span className="relative grid h-11 w-11 place-items-center">
                <span className="absolute inset-0 animate-pulse-dot rounded-pill bg-[var(--accent-soft)]" />
                <Icon name="bolt" size={22} className="relative text-accent" />
              </span>
              <div>
                <div className="font-semibold">{STATUS_META[order.status].label}</div>
                <p className="text-sm text-text-dim">
                  Обрабатываем обмен. Статус обновляется автоматически — закрывать страницу не нужно.
                </p>
              </div>
            </div>
          )}

          {order.status === "COMPLETED" && <CompletedPanel order={order} from={from} to={to} />}

          {(order.status === "EXPIRED" || order.status === "CANCELLED") && (
            <div className="panel p-5">
              <div className="flex items-center gap-3">
                <Icon name="clock" size={22} className="text-neg" />
                <div className="font-semibold">{STATUS_META[order.status].label}</div>
              </div>
              <p className="mt-2 text-sm text-text-dim">
                {order.status === "EXPIRED"
                  ? "Время на оплату истекло, курс больше не зафиксирован."
                  : "Заявка отменена. Средства не списаны."}
              </p>
              <Link href="/" className="mt-4 inline-flex">
                <Button variant="outline" size="sm">Создать новую заявку</Button>
              </Link>
            </div>
          )}

          {/* chat */}
          <Chat messages={messages} draft={draft} setDraft={setDraft} onSend={send} />
        </div>

        {/* summary aside */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="panel p-5">
            <span className="text-xs font-medium uppercase tracking-wider text-text-muted">Детали обмена</span>
            <div className="mt-3 flex items-center gap-3">
              <AssetGlyph asset={from} size="md" />
              <Icon name="arrow-right" size={16} className="text-text-faint" />
              <AssetGlyph asset={to} size="md" />
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <SummaryRow label="Отдаёте">
                <span className="num">{formatAmount(order.amountFrom, from.precision)} {from.short}</span>
              </SummaryRow>
              <SummaryRow label="Получаете">
                <span className="num text-accent">{formatAmount(order.amountTo, to.precision)} {to.symbol ?? to.short}</span>
              </SummaryRow>
              <SummaryRow label="Курс (зафиксирован)">
                <span className="num">{formatRate(order.rateFixed)} {to.symbol ?? to.short}</span>
              </SummaryRow>
            </dl>
          </div>
          <p className="px-1 text-xs text-text-muted">
            Вопросы по заявке — в чате выше или {brand.contacts.telegramBot} в Telegram.
          </p>
        </aside>
      </div>
    </div>
  );
}

/* ============================== sub-components ============================== */

function Timeline({ status }: { status: OrderStatus }) {
  const failed = ["EXPIRED", "CANCELLED", "REJECTED"].includes(status);
  const currentIdx = TIMELINE.indexOf(status);
  return (
    <ol className="flex items-center">
      {TIMELINE.map((s, i) => {
        const done = currentIdx > i || status === "COMPLETED";
        const active = currentIdx === i;
        return (
          <li key={s} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              <span
                className={cn(
                  "grid h-7 w-7 place-items-center rounded-pill border text-xs transition-colors",
                  done && "border-accent bg-accent text-[color:var(--accent-ink)]",
                  active && !done && "border-accent text-accent",
                  !done && !active && "border-[color:var(--line)] text-text-muted"
                )}
              >
                {done ? <Icon name="check" size={13} /> : i + 1}
              </span>
              <span className={cn("hidden text-center text-[11px] leading-tight sm:block", active || done ? "text-text-dim" : "text-text-muted")}>
                {STATUS_META[s].label}
              </span>
            </div>
            {i < TIMELINE.length - 1 && (
              <span className={cn("mx-1 h-px flex-1 transition-colors", currentIdx > i ? "bg-accent" : "bg-[var(--line)]")} />
            )}
          </li>
        );
      })}
      {failed && (
        <li className="ml-3 hidden text-xs text-neg sm:block">· {STATUS_META[status].label}</li>
      )}
    </ol>
  );
}

function PaymentPanel({
  order,
  secondsLeft,
  lowTime,
  onPaid,
  onCancel,
}: {
  order: OrderDetail;
  secondsLeft: number;
  lowTime: boolean;
  onPaid: () => void;
  onCancel: () => void;
}) {
  const p = order.payin;
  return (
    <div className="panel overflow-hidden">
      {/* timer bar */}
      <div className={cn("flex items-center justify-between px-5 py-3", lowTime ? "bg-[var(--neg-soft)]" : "bg-[var(--warn-soft)]")}>
        <span className="inline-flex items-center gap-2 text-sm text-text-dim">
          <Icon name="clock" size={16} className={lowTime ? "text-neg" : "text-warn"} />
          Оплатите в течение
        </span>
        <span className={cn("num text-lg font-semibold tabular-nums", lowTime ? "text-neg" : "text-warn")}>
          {formatTimer(secondsLeft)}
        </span>
      </div>

      <div className="p-5">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-sm text-text-muted">Сумма к оплате</span>
          <span className="flex items-center gap-2">
            <span className="num text-2xl font-semibold">{formatAmount(p.amount, assetById(order.fromId)!.precision)}</span>
            <span className="text-sm text-text-dim">{assetById(order.fromId)!.short}</span>
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
          <div className="space-y-3">
            {p.kind === "crypto" && (
              <>
                <Requisite label={`Адрес${p.network ? ` · ${p.network}` : ""}`} value={p.address!} mono />
                <p className="text-xs text-text-muted">
                  Отправьте точную сумму одним переводом. Подтверждений сети: {p.confirmations}.
                </p>
              </>
            )}
            {p.kind === "card" && (
              <>
                <Requisite label={`Карта · ${p.bank}`} value={p.card!} mono />
                <Requisite label="Получатель" value={p.holder!} />
                <p className="text-xs text-text-muted">Переводите точную сумму без комментария к платежу.</p>
              </>
            )}
            {p.kind === "sbp" && (
              <>
                <Requisite label={`СБП · ${p.bank}`} value={p.phone!} mono />
                <Requisite label="Получатель" value={p.holder!} />
              </>
            )}
          </div>

          {(p.kind === "crypto" || p.kind === "sbp") && (
            <div className="justify-self-center sm:justify-self-end">
              <FauxQR value={p.address ?? p.phone ?? order.id} />
              <p className="mt-1.5 text-center text-[11px] text-text-muted">Сканируйте для оплаты</p>
            </div>
          )}
        </div>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <Button onClick={onPaid} size="lg" className="flex-1">
            <Icon name="check" size={18} /> Я оплатил
          </Button>
          <Button onClick={onCancel} variant="outline" size="lg">Отменить</Button>
        </div>
      </div>
    </div>
  );
}

function Requisite({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="rounded-md border bg-surface-2 px-3 py-2.5">
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="text-xs text-text-muted">{label}</span>
        <CopyButton value={value} label={label} />
      </div>
      <div className={cn("break-all text-sm text-text", mono && "num")}>{value}</div>
    </div>
  );
}

function CompletedPanel({ order, from, to }: { order: OrderDetail; from: ReturnType<typeof assetById>; to: ReturnType<typeof assetById> }) {
  const [rated, setRated] = useState(0);
  const refLink = `${brand.domain}/r/AX7K2`;
  return (
    <div className="panel overflow-hidden">
      <div className="flex items-center gap-3 border-b bg-[var(--pos-soft)] px-5 py-4">
        <span className="grid h-10 w-10 place-items-center rounded-pill bg-pos text-[color:var(--bg-base)]">
          <Icon name="check" size={22} />
        </span>
        <div>
          <div className="font-semibold">Обмен завершён</div>
          <p className="num text-sm text-text-dim">
            {to && formatAmount(order.amountTo, to.precision)} {to?.symbol ?? to?.short} отправлены на ваши реквизиты
          </p>
        </div>
      </div>
      <div className="p-5">
        <div className="text-sm text-text-dim">Оцените обмен</div>
        <div className="mt-2 inline-flex gap-1" role="radiogroup" aria-label="Оценка">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`${n}`}
              aria-checked={rated === n}
              role="radio"
              onClick={() => setRated(n)}
              className="cursor-pointer p-0.5 transition-transform hover:scale-110"
            >
              <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden>
                <path
                  d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 18.9 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9L12 2.5z"
                  fill={n <= rated ? "var(--accent)" : "var(--bg-surface-3)"}
                />
              </svg>
            </button>
          ))}
        </div>
        {rated > 0 && (
          <p className="mt-2 text-sm text-pos">Спасибо за оценку!</p>
        )}

        <div className="mt-5 rounded-md border border-accent bg-[var(--accent-soft)] p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-accent">
            <Icon name="bolt" size={16} /> Приглашайте друзей
          </div>
          <p className="mt-1 text-sm text-text-dim">Делитесь ссылкой и получайте часть нашей комиссии с их обменов.</p>
          <div className="mt-3 flex items-center justify-between gap-2 rounded-md border bg-surface-2 px-3 py-2">
            <span className="num min-w-0 flex-1 truncate text-sm">{refLink}</span>
            <CopyButton value={refLink} label="реферальную ссылку" className="shrink-0" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Chat({
  messages,
  draft,
  setDraft,
  onSend,
}: {
  messages: ChatMsg[];
  draft: string;
  setDraft: (v: string) => void;
  onSend: () => void;
}) {
  return (
    <div className="panel flex flex-col overflow-hidden">
      <header className="flex items-center justify-between border-b px-5 py-3">
        <span className="inline-flex items-center gap-2 text-sm font-medium">
          <StatusDot tone="pos" /> Чат с оператором
        </span>
        <span className="text-xs text-text-muted">обычно отвечаем за пару минут</span>
      </header>
      <div className="flex max-h-72 flex-col gap-2.5 overflow-y-auto px-5 py-4">
        {messages.map((m) => (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "max-w-[80%] rounded-md px-3 py-2 text-sm",
              m.who === "you" && "self-end bg-accent text-[color:var(--accent-ink)]",
              m.who === "operator" && "self-start border bg-surface-2 text-text",
              m.who === "system" && "self-center bg-transparent text-center text-xs text-text-muted"
            )}
          >
            {m.text}
          </motion.div>
        ))}
      </div>
      <div className="flex items-center gap-2 border-t p-3">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onSend()}
          placeholder="Сообщение оператору…"
          className="h-10 flex-1 rounded-md border bg-surface-2 px-3 text-sm outline-none focus:border-accent placeholder:text-text-muted"
        />
        <Button onClick={onSend} size="sm" disabled={!draft.trim()}>
          <Icon name="arrow-right" size={16} />
        </Button>
      </div>
    </div>
  );
}

function SummaryRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-text-muted">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
