import { Badge } from "./Badge";
import { StatusDot } from "./StatusDot";
import { STATUS_META, type StatusTone } from "@/lib/mock/orders";
import type { OrderStatus } from "@/lib/mock/types";

const toneToBadge: Record<StatusTone, "warn" | "pos" | "neg" | "neutral" | "accent"> = {
  warn: "warn",
  pos: "pos",
  neg: "neg",
  info: "accent",
  muted: "neutral",
};
const toneToDot: Record<StatusTone, "warn" | "pos" | "neg" | "accent" | "muted"> = {
  warn: "warn",
  pos: "pos",
  neg: "neg",
  info: "accent",
  muted: "muted",
};

const TERMINAL: OrderStatus[] = ["COMPLETED", "EXPIRED", "CANCELLED", "REJECTED"];

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const meta = STATUS_META[status];
  return (
    <Badge variant={toneToBadge[meta.tone]}>
      <StatusDot tone={toneToDot[meta.tone]} pulse={!TERMINAL.includes(status)} />
      {meta.label}
    </Badge>
  );
}
