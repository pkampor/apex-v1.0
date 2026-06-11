import { Badge } from "@/components/ui/Badge";
import { Stars } from "@/components/ui/Stars";
import { formatReviewDate } from "@/lib/format";
import type { Review } from "@/lib/mock/types";

export function ReviewCard({ review }: { review: Review }) {
  return (
    <article className="panel flex h-full flex-col gap-3 p-4 transition-colors hover:border-[color:var(--line-strong)]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-pill bg-surface-2 text-sm font-semibold text-text-dim">
            {review.author.slice(0, 1).toUpperCase()}
          </span>
          <div className="leading-tight">
            <div className="text-sm font-medium">{review.author}</div>
            <div className="num text-xs text-text-muted">
              {formatReviewDate(review.date)}
            </div>
          </div>
        </div>
        <Badge variant={review.source === "BESTCHANGE" ? "accent" : "neutral"}>
          {review.source === "BESTCHANGE" ? "BestChange" : "Сайт"}
        </Badge>
      </div>

      <Stars rating={review.rating} />

      <p className="text-sm leading-relaxed text-text-dim">{review.text}</p>

      {review.directionLabel && (
        <span className="num text-xs text-text-muted">{review.directionLabel}</span>
      )}

      {review.reply && (
        <div className="mt-1 rounded-md border-l-2 border-accent bg-surface-2 px-3 py-2 text-xs text-text-dim">
          <span className="font-medium text-accent">Ответ сервиса:</span> {review.reply}
        </div>
      )}
    </article>
  );
}
