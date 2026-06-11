import { cn } from "@/lib/utils";

type Tone = "pos" | "neg" | "warn" | "accent" | "muted";

const toneVar: Record<Tone, string> = {
  pos: "var(--pos)",
  neg: "var(--neg)",
  warn: "var(--warn)",
  accent: "var(--accent)",
  muted: "var(--text-muted)",
};

/** Pulsing status indicator dot — "сервис онлайн", "курс live" (ТЗ §7.4). */
export function StatusDot({
  tone = "pos",
  pulse = true,
  className,
}: {
  tone?: Tone;
  pulse?: boolean;
  className?: string;
}) {
  const color = toneVar[tone];
  return (
    <span className={cn("relative inline-flex h-2 w-2", className)}>
      {pulse && (
        <span
          className="absolute inline-flex h-full w-full rounded-full opacity-60 animate-pulse-dot"
          style={{ backgroundColor: color }}
        />
      )}
      <span
        className="relative inline-flex h-2 w-2 rounded-full"
        style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}` }}
      />
    </span>
  );
}
