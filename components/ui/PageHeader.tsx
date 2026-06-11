import type { ReactNode } from "react";

/** Standard top-of-page header for inner (non-home) routes. */
export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="border-b">
      <div className="container-rail py-10 md:py-14">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            {eyebrow && (
              <span className="mb-2 block text-xs font-medium uppercase tracking-wider text-accent">
                {eyebrow}
              </span>
            )}
            <h1 className="text-[var(--fs-h1)]">{title}</h1>
            {description && (
              <p className="mt-3 text-text-dim">{description}</p>
            )}
          </div>
          {children && <div className="shrink-0">{children}</div>}
        </div>
      </div>
    </div>
  );
}
