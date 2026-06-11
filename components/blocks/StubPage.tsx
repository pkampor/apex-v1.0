import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { Badge } from "@/components/ui/Badge";

/**
 * Placeholder for routes wired up now but built in later iterations (Промт №1:
 * all routes clickable, nothing 404s). Deliberately on-brand, not a blank page.
 */
export function StubPage({
  title,
  description,
  iteration,
  cta,
}: {
  title: string;
  description: string;
  iteration?: string;
  cta?: { href: string; label: string };
}) {
  return (
    <div className="container-rail py-16 md:py-24">
      <div className="panel relative mx-auto max-w-2xl overflow-hidden p-8 md:p-12">
        <div className="blueprint pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative">
          {iteration && (
            <Badge variant="accent" className="mb-4">
              {iteration}
            </Badge>
          )}
          <h1 className="text-[var(--fs-h1)]">{title}</h1>
          <p className="mt-3 max-w-md text-text-dim">{description}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            {cta && (
              <Link
                href={cta.href}
                className="inline-flex h-11 items-center gap-2 rounded-md bg-accent px-5 text-sm font-semibold text-[color:var(--accent-ink)] transition-colors hover:bg-accent-bright"
              >
                {cta.label}
                <Icon name="arrow-right" size={16} />
              </Link>
            )}
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm text-accent transition-colors hover:text-accent-bright"
            >
              <Icon name="arrow-right" size={16} className="rotate-180" />
              На главную
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
