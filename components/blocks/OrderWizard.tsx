"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { AssetGlyph } from "@/components/ui/AssetGlyph";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";
import { RateMovement } from "@/components/ui/RateMovement";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { directionBySlug, assetById, reserveByMethod } from "@/lib/mock/fixtures";
import { useLiveRate, useTick } from "@/lib/hooks";
import { formatAmount, formatRate } from "@/lib/format";
import { createDemoOrder } from "@/lib/mock/orders";
import type { Asset } from "@/lib/mock/types";
import { cn } from "@/lib/utils";

const STEPS = ["Сумма", "Реквизиты", "Контакты", "Подтверждение"];

const parseNum = (s: string) => {
  const n = Number(s.replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};
const digits = (s: string) => s.replace(/\D/g, "");
const groupCard = (s: string) => digits(s).slice(0, 16).replace(/(.{4})/g, "$1 ").trim();

/* ---- payout field config by destination channel (ТЗ §17.1 requisiteSchema) -- */
type FieldType = "text" | "card" | "tel" | "select";
interface Field {
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  options?: string[];
  optional?: boolean;
  validate: (v: string) => string | null;
}

function payoutFields(to: Asset): Field[] {
  switch (to.channel) {
    case "CARD":
      return [
        { name: "card", label: "Номер карты", type: "card", placeholder: "0000 0000 0000 0000", validate: (v) => (digits(v).length === 16 ? null : "Введите 16 цифр карты") },
        { name: "holder", label: "Имя держателя", type: "text", placeholder: "ИВАН ИВАНОВ", validate: (v) => (/^[А-Яа-яЁё\s-]{4,}$/.test(v.trim()) ? null : "Имя как на карте, кириллицей") },
      ];
    case "SBP":
      return [
        { name: "phone", label: "Номер телефона", type: "tel", placeholder: "+7 900 000-00-00", validate: (v) => (/^\+?\d[\d\s-]{9,}$/.test(v.trim()) ? null : "Введите номер телефона") },
        { name: "bank", label: "Банк получателя", type: "select", options: ["Сбербанк", "Т-Банк", "Альфа-Банк", "ВТБ", "Райффайзен"], validate: (v) => (v ? null : "Выберите банк") },
      ];
    case "CRYPTO": {
      const f: Field[] = [
        { name: "address", label: `Адрес кошелька${to.network ? ` · ${to.network}` : ""}`, type: "text", placeholder: `Адрес сети ${to.network ?? ""}`.trim(), validate: (v) => (v.trim().length >= 20 ? null : "Введите адрес кошелька") },
      ];
      if (to.network === "TON") {
        f.push({ name: "memo", label: "MEMO / тег", type: "text", placeholder: "необязательно", optional: true, validate: () => null });
      }
      return f;
    }
    case "CASH":
      return [
        { name: "city", label: "Город", type: "select", options: ["Москва"], validate: (v) => (v ? null : "Выберите город") },
        { name: "name", label: "Имя", type: "text", placeholder: "Как к вам обращаться", validate: (v) => (v.trim().length >= 2 ? null : "Укажите имя") },
        { name: "contact", label: "Telegram для связи", type: "text", placeholder: "@username", validate: (v) => (v.trim().length >= 2 ? null : "Укажите контакт") },
      ];
    default:
      return [];
  }
}

export function OrderWizard({
  initialSlug,
  initialAmount,
}: {
  initialSlug: string;
  initialAmount?: number;
}) {
  const router = useRouter();
  const direction = directionBySlug(initialSlug)!;
  const from = assetById(direction.fromId)!;
  const to = assetById(direction.toId)!;

  const rate = useLiveRate(direction.id, direction.rate);
  const tick = useTick(direction.id);
  const fee = direction.networkFee;
  const reserve = reserveByMethod(direction.toId)?.balance ?? 0;

  const [step, setStep] = useState(0);
  const [fromText, setFromText] = useState(
    initialAmount ? String(initialAmount) : String(direction.limits.minFrom * 10)
  );
  const [payout, setPayout] = useState<Record<string, string>>({});
  const [contactType, setContactType] = useState<"email" | "tg">("email");
  const [contactValue, setContactValue] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fields = useMemo(() => payoutFields(to), [to]);

  const amountFrom = parseNum(fromText);
  const amountTo = Math.max(0, amountFrom * rate - fee);
  const { minFrom, maxFrom } = direction.limits;

  const amountError =
    amountFrom <= 0
      ? "Введите сумму"
      : amountFrom < minFrom
        ? `Минимум ${formatAmount(minFrom, from.precision)} ${from.short}`
        : amountFrom > maxFrom
          ? `Максимум ${formatAmount(maxFrom, from.precision)} ${from.short}`
          : amountTo > reserve
            ? "Недостаточно резерва направления"
            : null;

  const payoutValid = fields.every((f) => f.validate(payout[f.name] ?? "") === null);
  const contactValid =
    consent &&
    (contactType === "email"
      ? /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contactValue.trim())
      : /^@?[A-Za-z0-9_]{4,}$/.test(contactValue.trim()));

  const stepValid = step === 0 ? !amountError : step === 1 ? payoutValid : step === 2 ? contactValid : true;

  function next() {
    if (!stepValid) return;
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  }
  function back() {
    setStep((s) => Math.max(0, s - 1));
  }

  function submit() {
    setSubmitting(true);
    const order = createDemoOrder({
      direction,
      amountFrom,
      amountTo: Math.round(amountTo * 10 ** to.precision) / 10 ** to.precision,
      rateFixed: rate,
      payout,
      contact: contactType === "email" ? { email: contactValue.trim() } : { tgId: contactValue.trim() },
    });
    router.push(`/order/${order.id}`);
  }

  return (
    <div className="container-rail grid grid-cols-1 gap-6 py-8 lg:grid-cols-[1fr_360px]">
      {/* main column */}
      <div>
        <Stepper step={step} />

        <div className="panel mt-5 p-5 md:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
            >
              {step === 0 && (
                <StepAmount
                  from={from}
                  to={to}
                  fromText={fromText}
                  onFromText={setFromText}
                  amountTo={amountTo}
                  rate={rate}
                  tickDir={tick?.dir ?? "flat"}
                  limits={direction.limits}
                  reserve={reserve}
                  error={amountError}
                />
              )}
              {step === 1 && (
                <StepRequisites to={to} fields={fields} payout={payout} setPayout={setPayout} />
              )}
              {step === 2 && (
                <StepContacts
                  type={contactType}
                  setType={setContactType}
                  value={contactValue}
                  setValue={setContactValue}
                  consent={consent}
                  setConsent={setConsent}
                />
              )}
              {step === 3 && (
                <StepConfirm
                  from={from}
                  to={to}
                  amountFrom={amountFrom}
                  amountTo={amountTo}
                  rate={rate}
                  fields={fields}
                  payout={payout}
                  contactType={contactType}
                  contactValue={contactValue}
                  payWindowSec={direction.payWindowSec}
                />
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex items-center justify-between gap-3">
            {step > 0 ? (
              <Button variant="ghost" onClick={back}>
                <Icon name="arrow-right" size={16} className="rotate-180" /> Назад
              </Button>
            ) : (
              <span />
            )}
            {step < STEPS.length - 1 ? (
              <Button onClick={next} disabled={!stepValid}>
                Далее <Icon name="arrow-right" size={16} />
              </Button>
            ) : (
              <Button onClick={submit} disabled={submitting}>
                {submitting ? "Создаём…" : "Создать заявку"}
                {!submitting && <Icon name="check" size={16} />}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* summary aside */}
      <OrderSummary
        from={from}
        to={to}
        amountFrom={amountFrom}
        amountTo={amountTo}
        rate={rate}
        tickDir={tick?.dir ?? "flat"}
        payWindowSec={direction.payWindowSec}
      />
    </div>
  );
}

/* ============================== sub-components ============================== */

function Stepper({ step }: { step: number }) {
  return (
    <ol className="flex items-center gap-2">
      {STEPS.map((label, i) => {
        const done = i < step;
        const active = i === step;
        return (
          <li key={label} className="flex flex-1 items-center gap-2">
            <span
              className={cn(
                "grid h-7 w-7 shrink-0 place-items-center rounded-pill border text-xs font-semibold transition-colors",
                done && "border-accent bg-accent text-[color:var(--accent-ink)]",
                active && "border-accent text-accent",
                !done && !active && "border-[color:var(--line)] text-text-muted"
              )}
            >
              {done ? <Icon name="check" size={14} /> : i + 1}
            </span>
            <span className={cn("hidden text-sm sm:block", active ? "text-text" : "text-text-muted")}>{label}</span>
            {i < STEPS.length - 1 && <span className="h-px flex-1 bg-[var(--line)]" />}
          </li>
        );
      })}
    </ol>
  );
}

function StepAmount(props: {
  from: Asset;
  to: Asset;
  fromText: string;
  onFromText: (v: string) => void;
  amountTo: number;
  rate: number;
  tickDir: "up" | "down" | "flat";
  limits: { minFrom: number; maxFrom: number };
  reserve: number;
  error: string | null;
}) {
  const { from, to, fromText, onFromText, amountTo, rate, tickDir, limits, reserve, error } = props;
  return (
    <div>
      <h2 className="text-lg font-semibold">Сумма обмена</h2>
      <div className="mt-1 flex items-center gap-2 text-sm text-text-dim">
        <AssetGlyph asset={from} size="sm" />
        {from.short}
        <Icon name="arrow-right" size={14} className="text-text-faint" />
        <AssetGlyph asset={to} size="sm" />
        {to.name}
      </div>

      <div className="mt-4 rounded-md border bg-surface-2 px-3 py-2.5">
        <div className="mb-1 text-xs text-text-muted">Отдаёте</div>
        <div className="flex items-center gap-2">
          <input
            inputMode="decimal"
            value={fromText}
            onChange={(e) => onFromText(e.target.value)}
            className="num min-w-0 flex-1 bg-transparent text-2xl font-semibold tabular-nums outline-none"
          />
          <span className="text-sm font-medium text-text-dim">{from.short}</span>
        </div>
      </div>

      <div className="mt-2 rounded-md border bg-surface px-3 py-2.5">
        <div className="mb-1 text-xs text-text-muted">Получаете</div>
        <div className="flex items-center gap-2">
          <AnimatedNumber
            value={amountTo}
            format={(n) => formatAmount(n, to.precision)}
            className="flex-1 text-2xl font-semibold text-accent"
          />
          <span className="text-sm font-medium text-text-dim">{to.symbol ?? to.short}</span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="inline-flex items-center gap-1.5 text-text-dim">
          <span className="num">1 {from.short} = {formatRate(rate)} {to.symbol ?? to.short}</span>
          <RateMovement dir={tickDir} />
        </span>
        <span className="num text-xs text-text-muted">
          лимит {formatAmount(limits.minFrom, from.precision)}–{formatAmount(limits.maxFrom, from.precision)} {from.short}
        </span>
      </div>
      <div className="num mt-1 text-xs text-text-muted">
        Резерв: {formatAmount(reserve, to.precision)} {to.symbol ?? to.short}
      </div>

      {error && <p className="mt-3 text-sm text-neg">{error}</p>}
    </div>
  );
}

function StepRequisites({
  to,
  fields,
  payout,
  setPayout,
}: {
  to: Asset;
  fields: Field[];
  payout: Record<string, string>;
  setPayout: (v: Record<string, string>) => void;
}) {
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  function set(name: string, value: string) {
    setPayout({ ...payout, [name]: value });
  }
  return (
    <div>
      <h2 className="text-lg font-semibold">Реквизиты получения</h2>
      <p className="mt-1 text-sm text-text-dim">
        Куда отправить {to.name}. Проверьте данные — выплата уходит именно на эти реквизиты.
      </p>
      <div className="mt-4 space-y-4">
        {fields.map((f) => {
          const raw = payout[f.name] ?? "";
          const err = touched[f.name] ? f.validate(raw) : null;
          return (
            <label key={f.name} className="block">
              <span className="mb-1.5 block text-sm text-text-dim">
                {f.label}
                {f.optional && <span className="text-text-muted"> · необязательно</span>}
              </span>
              {f.type === "select" ? (
                <select
                  value={raw}
                  onChange={(e) => set(f.name, e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, [f.name]: true }))}
                  className="h-11 w-full rounded-md border bg-surface-2 px-3 text-sm outline-none focus:border-accent"
                >
                  <option value="">Выберите…</option>
                  {f.options!.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              ) : (
                <input
                  value={f.type === "card" ? groupCard(raw) : raw}
                  inputMode={f.type === "card" || f.type === "tel" ? "numeric" : "text"}
                  onChange={(e) => set(f.name, f.type === "card" ? groupCard(e.target.value) : e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, [f.name]: true }))}
                  placeholder={f.placeholder}
                  className={cn(
                    "h-11 w-full rounded-md border bg-surface-2 px-3 text-sm outline-none focus:border-accent placeholder:text-text-faint",
                    f.type === "card" && "num tracking-wide",
                    err && "border-[color:var(--neg)]"
                  )}
                />
              )}
              {err && <span className="mt-1 block text-xs text-neg">{err}</span>}
            </label>
          );
        })}
      </div>
    </div>
  );
}

function StepContacts({
  type,
  setType,
  value,
  setValue,
  consent,
  setConsent,
}: {
  type: "email" | "tg";
  setType: (t: "email" | "tg") => void;
  value: string;
  setValue: (v: string) => void;
  consent: boolean;
  setConsent: (v: boolean) => void;
}) {
  return (
    <div>
      <h2 className="text-lg font-semibold">Контакт для связи</h2>
      <p className="mt-1 text-sm text-text-dim">
        Пришлём ссылку на заявку и статусы обмена.
      </p>

      <div className="mt-4 inline-flex rounded-md border bg-surface-2 p-1">
        {(["email", "tg"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setType(t)}
            className={cn(
              "rounded-sm px-4 py-1.5 text-sm transition-colors",
              type === t ? "bg-accent text-[color:var(--accent-ink)]" : "text-text-dim hover:text-text"
            )}
          >
            {t === "email" ? "Email" : "Telegram"}
          </button>
        ))}
      </div>

      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={type === "email" ? "you@example.com" : "@username"}
        inputMode={type === "email" ? "email" : "text"}
        className="mt-4 h-11 w-full rounded-md border bg-surface-2 px-3 text-sm outline-none focus:border-accent placeholder:text-text-faint"
      />

      <label className="mt-5 flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="peer sr-only"
        />
        <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-[5px] border border-strong transition-colors peer-checked:border-accent peer-checked:bg-accent peer-checked:text-[color:var(--accent-ink)]">
          {consent && <Icon name="check" size={13} />}
        </span>
        <span className="text-sm text-text-dim">
          Соглашаюсь с{" "}
          <Link href="/rules" className="text-accent hover:underline">правилами сервиса</Link>{" "}
          и{" "}
          <Link href="/aml-kyc" className="text-accent hover:underline">политикой AML/KYC</Link>.
        </span>
      </label>
    </div>
  );
}

function StepConfirm(props: {
  from: Asset;
  to: Asset;
  amountFrom: number;
  amountTo: number;
  rate: number;
  fields: Field[];
  payout: Record<string, string>;
  contactType: "email" | "tg";
  contactValue: string;
  payWindowSec: number;
}) {
  const { from, to, amountFrom, amountTo, rate, fields, payout, contactType, contactValue, payWindowSec } = props;
  return (
    <div>
      <h2 className="text-lg font-semibold">Подтверждение</h2>
      <p className="mt-1 text-sm text-text-dim">Проверьте заявку перед созданием.</p>

      <dl className="mt-4 divide-y divide-[color:var(--line)] rounded-md border">
        <Row label="Отдаёте">
          <span className="num">{formatAmount(amountFrom, from.precision)} {from.short}</span>
        </Row>
        <Row label="Получаете">
          <span className="num text-accent">{formatAmount(amountTo, to.precision)} {to.symbol ?? to.short}</span>
        </Row>
        <Row label="Курс">
          <span className="num">1 {from.short} = {formatRate(rate)} {to.symbol ?? to.short}</span>
        </Row>
        {fields.map((f) => {
          const v = payout[f.name];
          if (!v) return null;
          const shown = f.type === "card" ? maskCard(v) : v;
          return (
            <Row key={f.name} label={f.label}>
              <span className="num truncate">{shown}</span>
            </Row>
          );
        })}
        <Row label="Контакт">
          <span className="num">{contactType === "tg" ? contactValue : contactValue}</span>
        </Row>
      </dl>

      <div className="mt-4 flex items-start gap-2 rounded-md border border-accent bg-[var(--accent-soft)] px-3 py-2.5 text-sm text-text-dim">
        <Icon name="clock" size={16} className="mt-0.5 shrink-0 text-accent" />
        Курс зафиксируется при создании заявки на {Math.round(payWindowSec / 60)} минут — время на оплату.
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-2.5">
      <dt className="shrink-0 text-sm text-text-muted">{label}</dt>
      <dd className="min-w-0 text-right text-sm text-text">{children}</dd>
    </div>
  );
}

function OrderSummary(props: {
  from: Asset;
  to: Asset;
  amountFrom: number;
  amountTo: number;
  rate: number;
  tickDir: "up" | "down" | "flat";
  payWindowSec: number;
}) {
  const { from, to, amountFrom, amountTo, rate, tickDir, payWindowSec } = props;
  return (
    <aside className="lg:sticky lg:top-24 lg:self-start">
      <div className="panel p-5">
        <span className="text-xs font-medium uppercase tracking-wider text-text-muted">Ваш обмен</span>
        <div className="mt-3 flex items-center gap-3">
          <AssetGlyph asset={from} size="md" />
          <Icon name="arrow-right" size={16} className="text-text-faint" />
          <AssetGlyph asset={to} size="md" />
        </div>
        <div className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-text-muted">Отдаёте</span>
            <span className="num">{formatAmount(amountFrom, from.precision)} {from.short}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-muted">Получаете</span>
            <AnimatedNumber value={amountTo} format={(n) => `${formatAmount(n, to.precision)} ${to.symbol ?? to.short}`} className="text-accent" />
          </div>
          <div className="flex justify-between border-t pt-2">
            <span className="inline-flex items-center gap-1 text-text-muted">курс <StatusDot tone="accent" className="ml-0.5" /></span>
            <span className="inline-flex items-center gap-1.5">
              <span className="num text-text-dim">{formatRate(rate)}</span>
              <RateMovement dir={tickDir} />
            </span>
          </div>
        </div>
        <p className="mt-4 text-xs text-text-muted">
          Окно оплаты {Math.round(payWindowSec / 60)} мин · поздняя оплата пересчитывается по правилам направления.
        </p>
      </div>
    </aside>
  );
}

function maskCard(v: string): string {
  const d = digits(v);
  if (d.length < 8) return v;
  return `${d.slice(0, 4)} •••• •••• ${d.slice(-4)}`;
}
